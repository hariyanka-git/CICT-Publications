#!/usr/bin/env node
// Builds src/data/book-details.json: the catalogue entry of every book on the
// Books Room shelf, for its details panel. A book's id is `cat-<catalogue page>`,
// so each record comes from that book's own page and titles are never compared.
// Re-run with `npm run extract:details` after `npm run extract:books`.
//
// Text is read from the PDF's text operators rather than getTextContent(): pdf.js's
// merged items leave a run's last consonant+pulli out of their widths, which puts
// spaces inside Tamil words.

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { GLYPHS } from './catalogue-glyphs.mjs'
import { OVERRIDES } from './catalogue-overrides.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const PUBLICATIONS = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data/publications.json'), 'utf8'))
const SOURCE = PUBLICATIONS.sources.catalogue.file
const OUT = path.join(ROOT, 'src/data/book-details.json')

const UNREADABLE = '�'
const REPH = ''
const FOOTER_Y = 56
const HEADER_Y = 528
const HEADER_MIN_SIZE = 7.5
const COLUMN = 0.52 // of the page width: description to the left, details to the right
const DETAILS_MIN_SIZE = 7.4

/* ---------- unmapped glyphs ---------- */

const families = new Map()
function fontFamily(page, loadedName) {
  if (!families.has(loadedName)) {
    const name = `CatalogueFont${families.size}`
    GlobalFonts.register(Buffer.from(page.commonObjs.get(loadedName).data), name)
    families.set(loadedName, name)
  }
  return families.get(loadedName)
}

const keys = new Map()
function glyphKey(page, loadedName, fontChar) {
  const id = `${loadedName}|${fontChar}`
  if (!keys.has(id)) {
    const canvas = createCanvas(96, 96)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 96, 96)
    ctx.fillStyle = '#000'
    ctx.font = `48px ${fontFamily(page, loadedName)}`
    ctx.fillText(fontChar, 24, 64)
    const hash = crypto.createHash('sha1').update(ctx.getImageData(0, 0, 96, 96).data).digest('hex').slice(0, 12)
    keys.set(id, `${String(page.commonObjs.get(loadedName).name).replace(/^[A-Z]+\+/, '')}#${hash}`)
  }
  return keys.get(id)
}

/* ---------- text runs ---------- */

const mul = (a, b) => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
]
const IDENTITY = [1, 0, 0, 1, 0, 0]
const matrixOf = (args) => (Array.isArray(args[0]) || ArrayBuffer.isView(args[0]) ? [...args[0]] : [...args])

async function readRuns(page) {
  const ops = await page.getOperatorList()
  const raw = []
  const stack = []
  let state = { ctm: IDENTITY, font: null, fontSize: 0, hs: 1, charSp: 0, wordSp: 0, leading: 0 }
  let tm = IDENTITY
  let lm = IDENTITY
  const move = (x, y) => {
    lm = mul(lm, [1, 0, 0, 1, x, y])
    tm = lm
  }
  ops.fnArray.forEach((fn, i) => {
    const args = ops.argsArray[i]
    if (fn === OPS.save) stack.push({ ...state })
    else if (fn === OPS.restore) state = stack.pop() ?? state
    else if (fn === OPS.transform) state.ctm = mul(state.ctm, matrixOf(args))
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push({ ...state })
      if (args[0]) state.ctm = mul(state.ctm, [...args[0]])
    } else if (fn === OPS.paintFormXObjectEnd) state = stack.pop() ?? state
    else if (fn === OPS.beginText) {
      tm = IDENTITY
      lm = IDENTITY
    } else if (fn === OPS.setFont) {
      state.font = args[0]
      state.fontSize = args[1]
    } else if (fn === OPS.setHScale) state.hs = args[0] / 100
    else if (fn === OPS.setCharSpacing) state.charSp = args[0]
    else if (fn === OPS.setWordSpacing) state.wordSp = args[0]
    else if (fn === OPS.setLeading) state.leading = args[0]
    else if (fn === OPS.setTextMatrix) {
      tm = matrixOf(args)
      lm = tm
    } else if (fn === OPS.moveText) move(args[0], args[1])
    else if (fn === OPS.setLeadingMoveText) {
      state.leading = -args[1]
      move(args[0], args[1])
    } else if (fn === OPS.nextLine) move(0, -state.leading)
    else if (fn === OPS.showText) {
      const m = mul(state.ctm, tm)
      let str = ''
      let advance = 0
      for (const g of args[0]) {
        if (typeof g === 'number') {
          advance += (-g / 1000) * state.fontSize * state.hs
          if (-g > 200 && str && !str.endsWith(' ')) str += ' '
        } else if (g && typeof g === 'object') {
          if (g.unicode && g.unicode !== '\u0000') str += g.unicode
          else str += GLYPHS[glyphKey(page, state.font, g.fontChar)] ?? UNREADABLE
          advance += ((g.width / 1000) * state.fontSize + state.charSp + (g.isSpace ? state.wordSp : 0)) * state.hs
        }
      }
      if (str) raw.push({ str, x: m[4], y: m[5], w: advance * Math.hypot(m[0], m[1]), size: Math.abs(state.fontSize) * Math.hypot(m[2], m[3]) })
      tm = mul(tm, [1, 0, 0, 1, advance, 0])
    }
  })

  // fake-bold text is painted twice with a tiny offset
  const seen = new Map()
  const runs = []
  let spaceBefore = false
  for (const it of raw) {
    if (!it.str.trim()) {
      spaceBefore = true
      continue
    }
    const twins = seen.get(it.str) ?? []
    if (twins.some((t) => Math.abs(t.x - it.x) <= 1.2 && Math.abs(t.y - it.y) <= 1.2)) {
      spaceBefore = false
      continue
    }
    twins.push(it)
    seen.set(it.str, twins)
    runs.push({ ...it, spaceBefore })
    spaceBefore = false
  }
  return runs
}

/* ---------- lines ---------- */

const CONSONANT = '[க-ஹ]'
const PREFIX_SIGN = /^[ெேை]/
const TAMIL_END = /[஀-௿]$/
const TAMIL_START = /^[஀-௿]/

// ெ ே ை are stored before their consonant, in the order they are drawn.
function fixTamilOrder(runs) {
  runs.forEach((r, i) => {
    if (!PREFIX_SIGN.test(r.str)) return
    const sign = r.str[0]
    if (new RegExp(`^${CONSONANT}`).test(r.str[1] ?? '')) r.str = r.str[1] + sign + r.str.slice(2)
    else if (r.str.length === 1 && new RegExp(`^${CONSONANT}`).test(runs[i + 1]?.str ?? '')) {
      const next = runs[i + 1]
      next.str = next.str[0] + sign + next.str.slice(1)
      next.w += next.x - r.x
      next.x = r.x
      next.spaceBefore = r.spaceBefore
      r.str = ''
    }
  })
  return runs.filter((r) => r.str)
}

const DEVA_CONSONANT = '[क-हक़-य़]़?'
const DEVA_CLUSTER = `(?:${DEVA_CONSONANT}्)*${DEVA_CONSONANT}`

// ि is drawn before its consonant cluster and a reph after it; both are stored
// where they are drawn.
function fixDevanagari(text) {
  return text
    .replace(new RegExp(`(िं?)(${DEVA_CLUSTER})`, 'g'), '$2$1')
    .replace(new RegExp(`(${DEVA_CLUSTER})([ा-ौं]*)${REPH}`, 'g'), 'र्$1$2')
    .replace(/([।,])([\u0947\u0948]\u0902?)/g, '$2$1')
    .replace(/([।,])\u0902/g, '\u0902$1')
}

function joinRuns(runs) {
  let text = ''
  let end = -Infinity
  for (const r of runs) {
    const gap = r.x - end
    const tamil = TAMIL_END.test(text) && TAMIL_START.test(r.str)
    const space = text && (tamil ? gap > r.size * 0.1 : (r.spaceBefore && gap > -r.size * 0.1) || gap > r.size * 0.18)
    if (space && !text.endsWith(' ') && !r.str.startsWith(' ')) text += ' '
    text += r.str
    end = Math.max(end, r.x + r.w)
  }
  return fixDevanagari(text)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:)])/g, '$1')
    .replace(/\(\s+/g, '(')
    .trim()
    .normalize('NFC')
}

function toLines(runs) {
  const lines = []
  for (const r of [...runs].sort((a, b) => b.y - a.y)) {
    const line = lines.find((l) => Math.abs(l.y - r.y) <= Math.max(1.6, r.size * 0.3))
    if (line) line.runs.push(r)
    else lines.push({ y: r.y, runs: [r] })
  }
  return lines
    .sort((a, b) => b.y - a.y)
    .map((l) => {
      const sorted = fixTamilOrder([...l.runs].sort((a, b) => a.x - b.x))
      return {
        y: l.y,
        x: Math.min(...sorted.map((r) => r.x)),
        right: Math.max(...sorted.map((r) => r.x + r.w)),
        size: Math.max(...sorted.map((r) => r.size)),
        text: joinRuns(sorted),
      }
    })
    .filter((l) => l.text)
}

// A line ending well short of the column closes its paragraph.
function toParagraphs(lines) {
  if (!lines.length) return []
  const left = Math.min(...lines.map((l) => l.x))
  const edge = Math.max(...lines.map((l) => l.right))
  const out = []
  let current = ''
  for (const l of lines) {
    current = current ? `${current} ${l.text}` : l.text
    if (l.right < left + (edge - left) * 0.8) {
      out.push(current)
      current = ''
    }
  }
  if (current) out.push(current)
  return out
}

/* ---------- catalogue entry ---------- */

const ROLES = [
  [/^(editor,\s*translators?)$/i, ['editors', 'translators']],
  [/^(authors?)$/i, ['authors']],
  [/^(editors?|eds?\.?|comp\.,?\s*&\s*ed\.?)$/i, ['editors']],
  [/^(.*translators?|trs?\.?)$/i, ['translators']],
  [/^contributors?$/i, ['contributors']],
  [/^foreword$/i, ['foreword']],
  [/^introduction$/i, ['introduction']],
  [/^preface$/i, ['preface']],
  [/^co-?ordinators?$/i, ['coordinators']],
]

// "Name (Role), Name (Role); …". Names stay as printed, including several sharing
// one role; anything with no stated role stays in `credits`, never guessed.
function parseCredits(text) {
  const people = { authors: [], editors: [], translators: [], contributors: [], foreword: [], introduction: [], preface: [], coordinators: [], credits: [] }
  const tidy = (s) => s.replace(/^[\s,;/.]+|[\s,;/]+$/g, '').trim()
  let buffer = ''
  let cursor = 0
  for (const m of text.matchAll(/\(([^()]*)\)/g)) {
    const role = ROLES.find(([re]) => re.test(m[1].trim()))
    buffer += text.slice(cursor, m.index)
    cursor = m.index + m[0].length
    if (!role) {
      buffer += m[0]
      continue
    }
    // "A; B; C (Translators)" is one list; "A; B (Translator)" names B alone
    const parts = /s\.?$/i.test(m[1].trim()) ? [buffer] : buffer.split(';')
    const name = tidy(parts.pop())
    for (const p of parts.map(tidy).filter(Boolean)) people.credits.push(p)
    if (name) for (const field of role[1]) people[field].push(name)
    buffer = ''
  }
  buffer += text.slice(cursor)
  for (const p of buffer.split(';').map(tidy).filter(Boolean)) people.credits.push(p)
  return people
}

const LANGUAGE_NOTE = /^((?:In )?[A-Z][a-z]+(?: \([^)]*\))?(?: and [A-Z][a-z]+(?: \([^)]*\))?)?(?:; Foreword[^.]*)?[.;])\s*/
const PRINTING = /^\d+\s*(?:st|nd|rd|th)?\.?\s*(?:Rev\.|Reprint|Ed\b|Edition)/i
const PRINTING_SUFFIX = /\s*(\d(?:st|nd|rd|th)\.?\s*ed\.?,?\s*\d{4})\s*$/i

function parseDetails(lines) {
  const details = { pages: null, publicationNumber: null, series: null, priceText: null, isbn: null, binding: null, place: null, publisher: null, publicationYear: null, printing: [], notes: [] }
  for (const line of lines) {
    let m
    if (!details.pages && /\b(pages?|p\.)\b|\bcm\b/i.test(line)) details.pages = line
    else if (details.pages && !/\bcm\b/.test(details.pages) && /\bcm\b/.test(line)) details.pages += ` ${line}`
    else if ((m = line.match(/CICT\s*Publication,?\s*no\.?\s*(\d+(?:\s*-\s*[A-Z])?)?\s*\.?\s*;?\s*(.*)$/i))) {
      details.publicationNumber = m[1]?.replace(/\s+/g, '') ?? null
      details.series = m[2].replace(/\.$/, '').replace(/^[-\s]+$/, '').trim() || null
    } else if (/^Rs\b/i.test(line)) details.priceText = /\d/.test(line) ? line : null
    else if ((m = line.match(/ISBN[:\s]*([\dXx][\dXx\s-]*[\dXx])\s*(?:\((HB|PB)\))?/i))) {
      details.isbn = m[1].replace(/\s+/g, '')
      details.binding = m[2] ?? null
    } else if ((m = line.match(/^([^:]+):\s*(.+?),?\s*(\d{4})\.*$/))) {
      details.place = m[1].trim()
      details.publisher = m[2].trim()
      details.publicationYear = m[3]
    } else if (PRINTING.test(line)) details.printing.push(line)
    else if (/^\d{4}\.?$/.test(line) && details.printing.length) details.printing.push(`${details.printing.pop()} ${line}`)
    else if (/series$/i.test(line) && !details.series) details.series = line
    else if (!/volume set$/i.test(line)) details.notes.push(line)
  }
  return details
}

const TAMIL = /[஀-௿]/
const LATIN = /[A-Za-z]/

// Titles are printed as equal parts ("மருதம் / Marutam", "… = … = Latin: rest").
function splitTitle(text) {
  const parts = text.split(/\s+(?:=|\/)\s+/).map((t) => t.trim()).filter(Boolean)
  const pick = (test) => parts.filter(test).join(' / ') || null
  return {
    title: pick((t) => LATIN.test(t)),
    tamilTitle: pick((t) => TAMIL.test(t) && !LATIN.test(t)),
    otherTitle: pick((t) => !TAMIL.test(t) && !LATIN.test(t)),
  }
}

function parseEntry(runs, width, book) {
  const body = runs.filter((r) => r.y > FOOTER_Y)
  const isHeader = (r) => r.y >= HEADER_Y && r.size >= HEADER_MIN_SIZE
  const [subject, ...rest] = toLines(body.filter(isHeader))
  const others = body.filter((r) => !isHeader(r))

  const editionAt = rest.findIndex((l) => /edition/i.test(l.text))
  let titleLines
  let creditLines
  let edition = null
  if (editionAt >= 0) {
    titleLines = rest.slice(0, editionAt)
    edition = rest[editionAt].text
    creditLines = rest.slice(editionAt + 1)
  } else {
    const top = Math.max(...rest.map((l) => l.size))
    titleLines = rest.filter((l) => l.size >= top - 0.5)
    creditLines = rest.filter((l) => l.size < top - 0.5)
  }
  // a description that opens with a quoted verse can start level with the credits
  const verseAt = creditLines.findIndex((l) => /^["“]/.test(l.text))
  const quoted = verseAt >= 0 ? creditLines.splice(verseAt).map((l) => l.text) : []
  let creditText = creditLines.map((l) => l.text).join(' ')
  const note = !edition && /Tamil/.test(creditText) && creditText.match(LANGUAGE_NOTE)
  if (note) {
    edition = note[1]
    creditText = creditText.slice(note[0].length)
  }

  // a print line can sit at the foot of the description column
  const trailingPrinting = []
  const leftLines = toLines(others.filter((r) => r.x < width * COLUMN))
    .map((l) => {
      const m = l.text.match(PRINTING_SUFFIX)
      if (!m) return l
      trailingPrinting.push(m[1])
      return { ...l, text: l.text.slice(0, m.index).trim(), right: 0 }
    })
    .filter((l) => l.text)
  // the last word of the credits can wrap below the header band
  while (/^\((?:Foreword|Introduction|Preface|Contributor|Translators?)\)\.?$/i.test(leftLines[0]?.text ?? '')) creditText += ` ${leftLines.shift().text}`
  // captions under event photographs are set in another size from the description
  const sizes = {}
  for (const l of leftLines) sizes[l.size.toFixed(1)] = (sizes[l.size.toFixed(1)] ?? 0) + l.text.length
  const bodySize = Number(Object.entries(sizes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0)

  const detailLines = toLines(others.filter((r) => r.x >= width * COLUMN && r.size >= DETAILS_MIN_SIZE && r.y < 330)).map((l) => l.text)
  const details = parseDetails(detailLines)
  // "Naṟṟiṇai:" / "Tamil Text, Kannada …" are printed as a title and its subtitle
  const lines = titleLines.map((l) => l.text)
  const hasSubtitle = lines.length > 1 && /[:;]$/.test(lines[0])
  return {
    id: book.id,
    subject: subject?.text ?? null,
    rawTitle: hasSubtitle ? lines[0].replace(/[:;]$/, '') : lines.join(' '),
    subtitle: hasSubtitle ? lines.slice(1).join(' ') : null,
    edition,
    language: book.language,
    description: [...quoted, ...toParagraphs(leftLines.filter((l) => Math.abs(l.size - bodySize) <= 1.2))],
    ...parseCredits(creditText),
    ...details,
    printing: [...trailingPrinting, ...details.printing],
    set: book.set,
    coverImage: book.cover,
  }
}

function applyOverride(entry, override = {}) {
  const { script, title, ...fields } = override
  let raw = title ?? entry.rawTitle
  if (script !== undefined) raw = [script, ...raw.split(/\s+=\s+/).slice(1)].filter(Boolean).join(' = ')
  const { rawTitle: _, ...rest } = { ...entry, ...fields }
  return { ...rest, ...splitTitle(raw) }
}

/* ---------- build ---------- */

const data = new Uint8Array(fs.readFileSync(path.join(PUBLIC, SOURCE)))
const doc = await getDocument({ data, verbosity: 0, isOffscreenCanvasSupported: false, fontExtraProperties: true }).promise

const books = {}
const problems = []
for (const book of PUBLICATIONS.catalogue) {
  const page = await doc.getPage(book.page)
  const { width } = page.getViewport({ scale: 1 })
  const entry = applyOverride(parseEntry(await readRuns(page), width, book), OVERRIDES[book.id])
  page.cleanup()
  books[book.id] = entry

  // the two independent readings of the page must agree
  const fail = (what) => problems.push(`${book.id}: ${what}`)
  if (book.isbn && entry.isbn !== book.isbn) fail(`ISBN ${entry.isbn} ≠ ${book.isbn}`)
  if (book.price && !entry.priceText?.replace(/,/g, '').includes(String(book.price))) fail(`price ${entry.priceText} ≠ ${book.price}`)
  if (book.pages && !entry.pages?.startsWith(book.pages)) fail(`pages "${entry.pages}" ≠ "${book.pages}"`)
  if (book.series && Number.parseInt(entry.publicationNumber, 10) !== book.series) fail(`publication no. ${entry.publicationNumber} ≠ ${book.series}`)
  if (book.year && entry.publicationYear !== String(book.year)) fail(`year ${entry.publicationYear} ≠ ${book.year}`)
  if (!entry.title && !entry.tamilTitle) fail('no title')
  if (!entry.description.length && book.description) fail('description lost')
  if (JSON.stringify(entry).includes(UNREADABLE)) fail(`unreadable text: ${(JSON.stringify(entry).split(UNREADABLE).length - 1)} glyphs`)
  if (JSON.stringify(entry).includes(REPH)) fail('reph left unplaced')
}

fs.writeFileSync(OUT, `${JSON.stringify({ source: SOURCE, books })}\n`)
console.log(`${Object.keys(books).length} books, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`)
if (problems.length) {
  console.error(`${problems.length} problem(s):\n${problems.join('\n')}`)
  process.exitCode = 1
}
