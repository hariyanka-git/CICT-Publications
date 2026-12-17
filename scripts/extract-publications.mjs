#!/usr/bin/env node
// Builds public/data/publications.json (and cover thumbnails) from the
// publication PDFs in public/. Re-run with `npm run extract:books` whenever
// the catalogue, price list or Braille list is updated.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas } from '@napi-rs/canvas'
import { decodeLegacyTamil, fixVisualOrder, hasForeignGlyphs, looksVisual } from './tamil-legacy.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const OUT_DIR = path.join(PUBLIC, 'data')
const COVER_DIR = path.join(OUT_DIR, 'covers')
// `--skip-covers` reuses thumbnails already on disk (much faster)
const SKIP_COVERS = process.argv.includes('--skip-covers')

const SOURCES = {
  catalogue: ['cict publications- catalogue.pdf', 'cict publications- pdf'],
  priceList: ['cict publications- pricelist.pdf'],
  braille: ['cict publications- Braille Books.pdf'],
}

function resolveSource(names) {
  const name = names.find((n) => fs.existsSync(path.join(PUBLIC, n)))
  if (!name) throw new Error(`Missing PDF in public/: ${names.join(' or ')}`)
  return name
}

async function openPdf(name) {
  const data = new Uint8Array(fs.readFileSync(path.join(PUBLIC, name)))
  return getDocument({ data, verbosity: 0, isOffscreenCanvasSupported: false }).promise
}

const tidy = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,.;:)])/g, '$1').replace(/\(\s+/g, '(').trim()

/* ---------- text layout ---------- */

// Returns de-duplicated glyph runs. Fake-bold text is painted twice with a tiny
// offset, which otherwise doubles every character.
async function getRuns(page) {
  const { items } = await page.getTextContent()
  const byStr = new Map()
  const runs = []
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue
    const str = undouble(it.str)
    const x = it.transform[4]
    const y = it.transform[5]
    const twins = byStr.get(str) ?? []
    if (twins.some((t) => Math.abs(t.x - x) <= 1.6 && Math.abs(t.y - y) <= 2.6)) continue
    twins.push({ x, y })
    byStr.set(str, twins)
    runs.push({ str, x, y, w: it.width, size: Math.hypot(it.transform[2], it.transform[3]) })
  }
  return runs
}

// When the two fake-bold copies overlap, pdf.js can merge them into one
// string with every character doubled ("1100.." for "10."). Undo that — but
// only when the whole run is doubled and isn't just digits, so a genuine
// price like "1100" is left alone.
function undouble(str) {
  const tokens = str.split(' ').filter(Boolean)
  const doubled = (tok) => {
    const chars = [...tok]
    if (chars.length < 2 || chars.length % 2) return false
    for (let i = 0; i < chars.length; i += 2) if (chars[i] !== chars[i + 1]) return false
    return true
  }
  if (!tokens.length || !tokens.every(doubled) || tokens.every((t) => /^\d+$/.test(t))) return str
  return str
    .split(' ')
    .map((tok) => [...tok].filter((_, i) => i % 2 === 0).join(''))
    .join(' ')
}

function joinRuns(runs) {
  const sorted = [...runs].sort((a, b) => a.x - b.x)
  let text = ''
  let end = -Infinity
  const TAMIL = /[஀-௿]/
  for (const r of sorted) {
    const gap = r.x - end
    // Tamil glyph runs are often separated by small kerning gaps inside a word
    const threshold = TAMIL.test(text.slice(-1)) && TAMIL.test(r.str[0]) ? 0.32 : 0.18
    if (text && gap > r.size * threshold && !text.endsWith(' ') && !r.str.startsWith(' ')) text += ' '
    text += r.str
    end = Math.max(end, r.x + r.w)
  }
  return text
}

function toLines(runs) {
  const sorted = [...runs].sort((a, b) => b.y - a.y)
  const lines = []
  for (const r of sorted) {
    const line = lines.find((l) => Math.abs(l.y - r.y) <= Math.max(1.6, r.size * 0.3))
    if (line) line.runs.push(r)
    else lines.push({ y: r.y, runs: [r] })
  }
  return lines
    .map((l) => ({
      y: l.y,
      x: Math.min(...l.runs.map((r) => r.x)),
      size: Math.max(...l.runs.map((r) => r.size)),
      text: tidy(joinRuns(l.runs)),
    }))
    .sort((a, b) => b.y - a.y)
}

function cleanUnicode(text) {
  return looksVisual(text) ? fixVisualOrder(text) : text
}

// Some Tamil glyphs in the catalogue font carry no character mapping and come
// out as NUL. Rather than show a broken word, drop just those segments (titles
// usually repeat the name in transliteration after "/" or "=").
function dropUnmapped(text) {
  if (!text || !text.includes('\u0000')) return { text, dropped: false }
  const kept = text
    .split(/\s*(?:\s\/\s|=|;)\s*/)
    .filter((s) => s && !s.includes('\u0000'))
    .join(' / ')
  return { text: kept || null, dropped: true }
}

/* ---------- catalogue ---------- */

// Locates every painted image and its bounding box in page space.
async function imageBoxes(page) {
  const ops = await page.getOperatorList()
  const stack = []
  let m = [1, 0, 0, 1, 0, 0]
  const mul = (a, b) => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ]
  const boxes = []
  ops.fnArray.forEach((fn, i) => {
    if (fn === OPS.save) stack.push(m)
    else if (fn === OPS.restore) m = stack.pop() ?? m
    else if (fn === OPS.transform) m = mul(m, ops.argsArray[i])
    // images nested inside form XObjects carry the form's own matrix
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(m)
      if (ops.argsArray[i]?.[0]) m = mul(m, ops.argsArray[i][0])
    } else if (fn === OPS.paintFormXObjectEnd) m = stack.pop() ?? m
    else if (fn === OPS.paintImageXObject || fn === OPS.paintImageMaskXObject) {
      const pts = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([u, v]) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]])
      const xs = pts.map((p) => p[0])
      const ys = pts.map((p) => p[1])
      boxes.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) })
    }
  })
  return boxes
}

// The book cover sits in the right-hand column, between the description and
// the bibliographic notes. Covers are often 3D mock-ups made of several images
// or wide images with transparent margins, so we take the area the images
// cover inside that column (or the whole cover zone) and trim it later.
function coverRegion(boxes, width, headerBottom) {
  const zone = { x0: width * 0.53, x1: width * 0.99, y0: 195, y1: Math.min(600, headerBottom - 4) }
  const hits = boxes
    .map((b) => ({ x0: Math.max(b.x0, zone.x0), x1: Math.min(b.x1, zone.x1), y0: Math.max(b.y0, zone.y0), y1: Math.min(b.y1, zone.y1) }))
    .filter((b) => b.x1 - b.x0 > 40 && b.y1 - b.y0 > 40)
  if (!hits.length) return zone
  return {
    x0: Math.min(...hits.map((b) => b.x0)),
    x1: Math.max(...hits.map((b) => b.x1)),
    y0: Math.min(...hits.map((b) => b.y0)),
    y1: Math.max(...hits.map((b) => b.y1)),
  }
}

// Shrinks a crop to the cover itself: rows of content separated by plain
// background form bands (cover, event photo, logos…); the tallest band is the
// cover, which is then trimmed horizontally.
function trimToContent(ctx, w, h) {
  const { data } = ctx.getImageData(0, 0, w, h)
  const bg = [data[0], data[1], data[2]]
  const isContent = (x, y) => {
    const i = (y * w + x) * 4
    return Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 48
  }
  const rowHas = []
  for (let y = 0; y < h; y++) {
    let n = 0
    for (let x = 0; x < w; x += 2) if (isContent(x, y)) n++
    rowHas.push(n > 3)
  }
  const bands = []
  let start = -1
  let gap = 0
  for (let y = 0; y <= h; y++) {
    if (y < h && rowHas[y]) {
      if (start < 0) start = y
      gap = 0
    } else if (start >= 0 && (++gap > 10 || y === h)) {
      bands.push([start, y - gap])
      start = -1
      gap = 0
    }
  }
  const band = bands.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0]
  if (!band) return null
  let x0 = w
  let x1 = -1
  for (let y = band[0]; y <= band[1]; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (isContent(x, y)) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
      }
    }
  }
  if (x1 < 0) return null
  const pad = 6
  const left = Math.max(0, x0 - pad)
  const top = Math.max(0, band[0] - pad)
  return { x: left, y: top, w: Math.min(w, x1 + pad) - left, h: Math.min(h, band[1] + pad) - top }
}

async function renderCover(page, region, file) {
  const scale = 2.2
  const viewport = page.getViewport({ scale })
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
  const sw = Math.round((region.x1 - region.x0) * scale)
  const sh = Math.round((region.y1 - region.y0) * scale)
  const crop = createCanvas(sw, sh)
  const cctx = crop.getContext('2d')
  cctx.drawImage(canvas, region.x0 * scale, viewport.height - region.y1 * scale, sw, sh, 0, 0, sw, sh)
  const t = trimToContent(cctx, sw, sh)
  if (!t || t.w < 90 || t.h < 120) return false
  const tw = 300
  const th = Math.round((tw * t.h) / t.w)
  const thumb = createCanvas(tw, th)
  thumb.getContext('2d').drawImage(crop, t.x, t.y, t.w, t.h, 0, 0, tw, th)
  fs.writeFileSync(file, await thumb.encode('jpeg', 82))
  return true
}

function parseCataloguePage(lines, width) {
  const body = lines.filter((l) => l.y > 56)
  const meta = body.filter((l) => l.x >= width * 0.52 && l.y < 200 && l.y > 90).map((l) => l.text)
  if (!meta.some((t) => /ISBN|Rs\.?\s*\d/i.test(t))) return null

  const header = body.filter((l) => l.y >= 528 && l.size >= 7.5)
  const description = body
    .filter((l) => l.y < 528 && l.y > 60 && l.x < width * 0.52 && l.size >= 8.5 && l.size <= 9.8)
    .map((l) => l.text)
  if (!header.length) return null

  const [first, ...rest] = header
  const editionIdx = rest.findIndex((l) => /edition/i.test(l.text))
  let titleLines
  let contributorLines
  let editionLine = ''
  if (editionIdx >= 0) {
    titleLines = rest.slice(0, editionIdx)
    editionLine = rest[editionIdx].text
    contributorLines = rest.slice(editionIdx + 1)
  } else {
    const top = Math.max(...rest.map((l) => l.size))
    titleLines = rest.filter((l) => l.size >= top - 0.5)
    contributorLines = rest.filter((l) => l.size < top - 0.5)
  }

  const find = (re) => meta.map((t) => t.match(re)).find(Boolean)
  const price = find(/Rs\.?\s*([\d,]+(?:\.\d+)?)/i)
  const isbn = find(/ISBN[:\s]*([\dXx][\dXx\s-]*[\dXx])\s*(\((?:HB|PB)\))?/i)
  const series = find(/CICT\s*Publication,?\s*no\.?\s*(\d+)/i)
  const year = find(/Chennai:.*?(\d{4})/i)
  const language =
    editionLine.match(/([A-Z][a-z]+)\s*edition/i)?.[1] ?? first.text.match(/Translations? into ([A-Z][a-z]+)/i)?.[1] ?? null

  const title = dropUnmapped(cleanUnicode(tidy(titleLines.map((l) => l.text).join(' '))))
  const contributors = dropUnmapped(cleanUnicode(tidy(contributorLines.map((l) => l.text).join(' '))))
  const desc = dropUnmapped(cleanUnicode(tidy(description.join(' '))))
  return {
    subject: dropUnmapped(cleanUnicode(first.text)).text,
    title: title.text,
    contributors: contributors.text || null,
    edition: editionLine || null,
    language: language ? language[0].toUpperCase() + language.slice(1).toLowerCase() : null,
    description: desc.dropped ? null : desc.text || null,
    // part of the Tamil text could not be read — point readers at the PDF page
    partial: title.dropped || contributors.dropped || !title.text,
    pages: meta.find((t) => /pages?/i.test(t)) ?? null,
    series: series ? Number(series[1]) : null,
    price: price ? Number(price[1].replace(/,/g, '')) : null,
    isbn: isbn ? isbn[1].replace(/\s+/g, '') : null,
    binding: isbn?.[2]?.slice(1, -1) ?? null,
    year: year ? Number(year[1]) : null,
    set: meta.find((t) => /volume set/i.test(t)) ?? null,
  }
}

async function extractCatalogue(name) {
  const doc = await openPdf(name)
  fs.mkdirSync(COVER_DIR, { recursive: true })
  const books = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const { width } = page.getViewport({ scale: 1 })
    const lines = toLines(await getRuns(page))
    const entry = parseCataloguePage(lines, width)
    if (entry) {
      // the cover never overlaps the title/contributor block at the top
      const headerBottom = Math.min(...lines.filter((l) => l.y >= 528 && l.size >= 7.5).map((l) => l.y), 640)
      let cover = `covers/p${String(p).padStart(3, '0')}.jpg`
      const file = path.join(OUT_DIR, cover)
      if (!SKIP_COVERS || !fs.existsSync(file)) {
        const ok = await renderCover(page, coverRegion(await imageBoxes(page), width, headerBottom), file)
        if (!ok) {
          fs.rmSync(file, { force: true })
          cover = null
        }
      }
      books.push({ id: `cat-${p}`, page: p, cover, ...entry })
    }
    page.cleanup()
    process.stdout.write(`\r  catalogue: page ${p}/${doc.numPages}, ${books.length} books`)
  }
  process.stdout.write('\n')
  return { pages: doc.numPages, books }
}

/* ---------- price list & Braille list (tables) ---------- */

function readCell(runs) {
  const raw = tidy(joinRuns(runs))
  if (!raw) return { text: null, uncertain: false }
  const decoded = decodeLegacyTamil(raw)
  const text = decoded.text
  const uncertain = decoded.uncertain || hasForeignGlyphs(text)
  return { text: uncertain ? null : cleanUnicode(text), uncertain }
}

const isSerialRun = (r, width) => r.x < width * 0.2 && /^(\d{1,3}\.?|\.|-)$/.test(r.str.trim())
// "12." or, for a book that spans two numbers, "23-24."
const SERIAL = /^(\d{1,3})(?:-(\d{1,3}))?\.$/

// Works out where each column starts on a table page. Tables differ between
// sections (research books, translations, Braille list), so this is measured
// per page: the title column starts right after the serial numbers, the last
// column (price / volumes) is the right-most numeric block, and the
// author/translator column is the most common text start in between.
// Serial numbers ("12.") down the left edge anchor each table row.
function findAnchors(runs, width) {
  const candidates = runs.filter((r) => isSerialRun(r, width))
  if (!candidates.length) return []
  const left = Math.min(...candidates.map((r) => r.x))
  const groups = []
  for (const r of candidates.filter((c) => c.x < left + 42).sort((a, b) => b.y - a.y)) {
    const g = groups.find((q) => Math.abs(q.y - r.y) < 3)
    if (g) g.runs.push(r)
    else groups.push({ y: r.y, runs: [r] })
  }
  return groups
    .map((g) => ({ ...g, text: joinRuns(g.runs).replace(/\s/g, '') }))
    .filter((g) => SERIAL.test(g.text))
}

function detectColumns(runs, width) {
  const anchors = findAnchors(runs, width)
  if (!anchors.length) return null
  const serialEnd = Math.max(...anchors.flatMap((a) => a.runs.map((r) => r.x + r.w)))
  const byLine = []
  for (const r of [...runs].sort((a, b) => b.y - a.y)) {
    const line = byLine.find((l) => Math.abs(l.y - r.y) <= 2.5)
    if (line) line.runs.push(r)
    else byLine.push({ y: r.y, runs: [r] })
  }
  const starts = []
  for (const line of byLine) {
    const sorted = line.runs.sort((a, b) => a.x - b.x)
    sorted.forEach((r, i) => {
      if (i === 0 || r.x - (sorted[i - 1].x + sorted[i - 1].w) > 12) starts.push(r.x)
    })
  }
  const title = Math.min(...starts.filter((x) => x > serialEnd + 2)) - 3
  const lastRuns = runs.filter((r) => r.x > width * 0.78 && /^(Rs|R|ᾟ|ரூ|\d)/.test(r.str))
  const last = lastRuns.length ? Math.min(...lastRuns.map((r) => r.x)) - 3 : width
  const buckets = new Map()
  for (const x of starts) {
    if (x > title + 120 && x < last - 15) buckets.set(Math.round(x / 6), (buckets.get(Math.round(x / 6)) ?? 0) + 1)
  }
  const top = [...buckets].sort((a, b) => b[1] - a[1])[0]
  const author = top && top[1] >= 3 ? top[0] * 6 - 4 : last
  return { title, author, last }
}

// Groups the runs of a table page into rows anchored on their serial numbers,
// then splits each row into columns by x position.
function tableRows(runs, columns, pageNo, width) {
  const rows = findAnchors(runs, width)
    .map((a) => {
      const [, from, to] = a.text.match(SERIAL)
      return { y: a.y, no: Number(from), ...(to && { noTo: Number(to) }), cells: {} }
    })
    .filter((a) => a.no > 0)
  if (!rows.length) return []
  // anything well above the first row is the column header
  const top = rows[0].y + 14
  for (const r of runs) {
    if (r.x < columns.title || r.y > top) continue
    let best = null
    for (const row of rows) if (!best || Math.abs(row.y - r.y) < Math.abs(best.y - r.y)) best = row
    if (!best || Math.abs(best.y - r.y) > 22) continue
    const col = r.x >= columns.last ? 'last' : r.x >= columns.author ? 'author' : 'title'
    ;(best.cells[col] ??= []).push(r)
  }
  return rows.map((row) => ({ ...row, page: pageNo }))
}

// A cell's text is spread over several lines; read it top-to-bottom.
function linesToCell(runs = []) {
  if (!runs.length) return { text: null, uncertain: false }
  const byLine = []
  for (const r of [...runs].sort((a, b) => b.y - a.y)) {
    const line = byLine.find((l) => Math.abs(l.y - r.y) <= 2.5)
    if (line) line.runs.push(r)
    else byLine.push({ y: r.y, runs: [r] })
  }
  const parts = byLine.map((l) => readCell(l.runs))
  if (parts.some((p) => p.uncertain)) return { text: null, uncertain: true }
  return { text: tidy(parts.map((p) => p.text).filter(Boolean).join(' ')), uncertain: false }
}

const CATEGORY = /^(Research Books|Critical Editions|Translations|Dictionaries|Reference Books|Children'?s Books|Journals?|Other Publications|[A-Z][A-Za-z' ]+ Books)$/

async function extractPriceList(name) {
  const doc = await openPdf(name)
  const entries = []
  let updated = null
  let category = null
  let language = null
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const { width } = page.getViewport({ scale: 1 })
    let runs = await getRuns(page)
    const lines = toLines(runs)
    for (const l of lines) {
      const upd = l.text.match(/Last updated:?\s*([\d.]+)/i)
      if (upd) updated = upd[1].replace(/\.$/, '')
    }
    // headings that apply from a given height downwards
    const headings = lines
      .map((l) => {
        const lang = l.text.match(/\/\s*([A-Z][a-z]+)\s*$/)?.[1]
        if (lang && l.x < width * 0.2) return { y: l.y, language: lang }
        if (CATEGORY.test(l.text)) return { y: l.y, category: l.text }
        return null
      })
      .filter(Boolean)
    // keep heading text out of the table cells
    runs = runs.filter((r) => !headings.some((h) => Math.abs(h.y - r.y) <= 2.5))
    const columns = detectColumns(runs, width)
    if (!columns) {
      page.cleanup()
      continue
    }
    const rows = tableRows(runs, columns, p, width)
    for (const row of rows) {
      for (const h of headings) {
        if (h.y > row.y && !h.used) {
          if (h.language) language = h.language
          if (h.category) category = h.category
          h.used = true
        }
      }
      const title = linesToCell(row.cells.title)
      const author = linesToCell(row.cells.author)
      const priceText = joinRuns(row.cells.last ?? []) + ' ' + joinRuns(row.cells.author ?? [])
      const price = priceText.replace(/\s/g, '').match(/(?:Rs\.?|ᾟ\.?|ரூ\.?)([\d,]+)/)
      entries.push({
        no: row.no,
        title: title.text,
        author: author.text && !/^(Rs|ரூ)/.test(author.text) ? author.text.replace(/\s*(Rs\.?|ரூ\.?)\s*[\d,]+.*$/, '') : null,
        price: price ? Number(price[1].replace(/,/g, '')) : null,
        category,
        // the title itself is the most reliable signal ("… - Spanish Translation")
        language:
          title.text?.match(/[-–]\s*([A-Z][a-z]+)\s+Translation/)?.[1] ??
          (title.text && /[஀-௿]/.test(title.text) ? 'Tamil' : language),
        page: p,
        needsPdf: title.uncertain || author.uncertain || !title.text,
      })
    }
    page.cleanup()
  }
  // the numbered terms of sale on the cover page look like rows but carry no price
  return { updated, entries: dedupeBySerial(entries.filter((e) => e.price || e.author)) }
}

// Serial numbers run through the whole list; keep the most complete reading.
function dedupeBySerial(entries) {
  const map = new Map()
  const score = (e) => (e.price ? 2 : 0) + (e.title ? 1 : 0)
  for (const e of entries) if (!map.has(e.no) || score(e) > score(map.get(e.no))) map.set(e.no, e)
  return [...map.values()].sort((a, b) => a.no - b.no)
}

async function extractBraille(name) {
  const doc = await openPdf(name)
  const entries = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const { width } = page.getViewport({ scale: 1 })
    const runs = await getRuns(page)
    const columns = detectColumns(runs, width)
    if (!columns) {
      page.cleanup()
      continue
    }
    // three columns: serial, book, number of volumes on the far right
    const rows = tableRows(runs, { ...columns, author: columns.last }, p, width)
    for (const row of rows) {
      const title = linesToCell(row.cells.title)
      const volumes = joinRuns(row.cells.last ?? []).replace(/[^\d]/g, '')
      entries.push({
        no: row.no,
        ...(row.noTo && { noTo: row.noTo }),
        title: title.text,
        volumes: volumes ? Number(volumes) : null,
        page: p,
        needsPdf: title.uncertain || !title.text,
      })
    }
    page.cleanup()
  }
  return { entries: dedupeBySerial(entries) }
}

/* ---------- main ---------- */

const files = Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k, resolveSource(v)]))
console.log('Extracting publication data…')
const catalogue = await extractCatalogue(files.catalogue)
const priceList = await extractPriceList(files.priceList)
console.log(`  price list: ${priceList.entries.length} entries`)
const braille = await extractBraille(files.braille)
console.log(`  braille: ${braille.entries.length} entries`)

const data = {
  generatedAt: new Date().toISOString(),
  sources: {
    catalogue: { file: files.catalogue, pages: catalogue.pages },
    priceList: { file: files.priceList, updated: priceList.updated },
    braille: { file: files.braille },
  },
  catalogue: catalogue.books,
  priceList: priceList.entries,
  braille: braille.entries,
}
fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'publications.json'), JSON.stringify(data, null, 1))
console.log(`Wrote public/data/publications.json (${catalogue.books.length} catalogue books)`)
