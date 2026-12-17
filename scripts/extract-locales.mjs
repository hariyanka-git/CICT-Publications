// Gathers the site's room content into the master locale files:
//   src/locales/en.json   { ui: {...}, content: { <key>: English } }
//   src/locales/ta.json   { ui: {...}, content: { <key>: Tamil } }
//
// `ui` (labels, buttons, hints) is written by hand in those two files and kept as
// it is. `content` is rebuilt here from the data modules in src/data (loaded through
// Vite, so JSON imports and helpers resolve as in the app) and the Books catalogue
// in public/data/publications.json. Each string is keyed by textKey() of its source
// text: the English where the site has it, else the Tamil. A Tamil-only string goes
// into ta.json alone, and the translation script translates it from Tamil.
//
// usage: node scripts/extract-locales.mjs [--stats]

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stats = process.argv.includes('--stats')

// fields that hold identifiers, file names, links or settings, never prose
const SKIP_KEYS = new Set(
  'id ids key slug src href url urls link links file files image images img photo photos thumb thumbnail poster cover audio audioSrc video videoId youtube pdf doc docId page pages color colour tint icon path room rooms mode kind type lang dir hash isbn code no number num year sort order glyph font sourceFile sourceUrl narrationKey titleHi'.split(' '),
)
const LETTERS = /\p{L}/u
const looksLikeId = (s) =>
  /^(https?:|mailto:|tel:|data:|\/|\.\.?\/|#)/.test(s) || // links and paths
  /^[\w.-]+\.(png|jpe?g|webp|svg|gif|mp3|mp4|webm|ogg|pdf|json|glb|gltf|ktx2|hdr|txt|docx?)$/i.test(s) || // file names
  /^[a-z0-9]+([_-][a-z0-9]+)*$/.test(s) || // ids and slugs
  /^[A-Z0-9_]+$/.test(s) // constants and acronyms on their own (CICT, ISBN)

const hasTamil = (s) => /[஀-௿]/.test(s)

// The Books room's records are gathered as its details panel builds them (see
// addBooks), so these raw sources are not walked.
const SKIP_MODULES = new Set(['src/data/book-details.json', 'src/data/bookTranslations.js', 'src/data/bookTranslationsTa.js', 'src/data/booksData.js', 'src/data/languages.js', 'src/data/contentRegistry.js', 'src/data/siteSettings.js', 'src/data/audioTranslations.js', 'src/data/siteOverrides.js'])
// In the catalogues, titles of works and names of people stay as published.
const NAME_KEYS = new Set('title officialTitle titleEn titleTa tamilTitle otherTitle subtitle subtitleEn subtitleTa author authors editor editors translator translators contributors compiler credits'.split(' '))
const CATALOGUE_MODULES = new Set(['src/data/publications.js', 'src/data/publicationsCatalogue.js', 'src/data/catalogueBooks.js', 'src/data/brailleTitles.js'])

async function main() {
  const { textKey } = await import(pathToUrl('src/i18n/textKey.js'))
  const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } })

  const en = new Map() // key -> English
  const ta = new Map() // key -> Tamil
  const from = new Map() // key -> module it was first found in
  const perModule = new Map()
  const seen = new WeakSet()

  const count = (mod, s) => {
    const m = perModule.get(mod) ?? { strings: 0, chars: 0 }
    m.strings++
    m.chars += s.length
    perModule.set(mod, m)
  }
  const add = (mod, enText, taText) => {
    enText = typeof enText === 'string' && LETTERS.test(enText) && !looksLikeId(enText.trim()) ? enText : null
    taText = typeof taText === 'string' && hasTamil(taText) ? taText : null
    if (enText && hasTamil(enText) && !taText) [enText, taText] = [null, enText] // Tamil in an English slot
    // one- and two-letter strings (the calendar's weekday abbreviations) are never translated
    if (enText && enText.trim().length < 3) enText = null
    if (!enText && taText && taText.trim().length < 3) taText = null
    if (!enText && !taText) return
    const k = textKey(enText ?? taText)
    if (enText) {
      if (en.has(k) && en.get(k) !== enText) throw new Error(`key collision ${k}: "${en.get(k)}" / "${enText}"`)
      if (!en.has(k)) count(mod, enText)
      en.set(k, enText)
    } else if (!ta.has(k)) count(mod, taText)
    // the first Tamil found for an English string wins (the site's own pairing)
    if (taText && !ta.has(k)) ta.set(k, taText)
    if (!from.has(k)) from.set(k, mod)
  }

  const walk = (mod, v, keyName) => {
    if (typeof v === 'string') {
      if (!SKIP_KEYS.has(keyName)) add(mod, v, null)
      return
    }
    if (!v || typeof v !== 'object' || seen.has(v)) return
    if (typeof v === 'function') return
    seen.add(v)
    if (Array.isArray(v)) {
      for (const x of v) walk(mod, x, keyName)
      return
    }
    if (v.$$typeof) return // React elements
    const keys = Object.keys(v)
    const paired = new Set()
    // { en, ta }
    if (typeof v.en === 'string' || typeof v.ta === 'string') {
      add(mod, v.en, v.ta)
      paired.add('en').add('ta')
    }
    // blurb / blurbTa: an English field and its Tamil beside it
    for (const k of keys) {
      if (typeof v[k] === 'string' && typeof v[`${k}Ta`] === 'string' && !/En$/.test(k)) {
        add(mod, v[k], v[`${k}Ta`])
        paired.add(k).add(`${k}Ta`)
      }
    }
    // titleEn / titleTa, descriptionEn / descriptionTa ...
    for (const k of keys) {
      const m = /^(.*)En$/.exec(k)
      if (!m) continue
      const tk = `${m[1]}Ta`
      const a = v[k]
      const b = v[tk]
      if (typeof a === 'string' || typeof b === 'string') {
        add(mod, a, b)
        paired.add(k).add(tk)
      } else if (Array.isArray(a) && Array.isArray(b)) {
        a.forEach((x, i) => add(mod, x, b[i]))
        paired.add(k).add(tk)
      }
    }
    for (const k of keys) {
      if (paired.has(k) || SKIP_KEYS.has(k)) continue
      if (CATALOGUE_MODULES.has(mod) && NAME_KEYS.has(k)) continue
      walk(mod, v[k], k)
    }
  }

  const load = (rel) => server.ssrLoadModule('/' + rel)
  const files = listFiles(path.join(root, 'src/data')).filter((f) => /\.(js|json)$/.test(f))
  for (const file of files) {
    const rel = path.relative(root, file).replaceAll('\\', '/')
    if (SKIP_MODULES.has(rel)) continue
    const mod = await load(rel)
    for (const [name, value] of Object.entries(mod)) {
      if (name === 'default' && typeof value === 'object' && Object.keys(mod).length > 1) continue // a re-export of the named ones
      walk(rel, value, name)
    }
  }

  // The Books room: each shelf book as BookDetailsPanel shows it (bilingual()).
  // Its title and subtitle stay as published; what a Tamil-only title means, the
  // subjects, the description and the descriptive facts are translated.
  // data kept beside the code that uses it: the guided tour's stops
  for (const rel of ['src/hooks/useTour.js']) {
    const mod = await load(rel)
    for (const [name, value] of Object.entries(mod)) if (typeof value !== 'function') walk(rel, value, name)
  }

  const pubs = JSON.parse(fs.readFileSync(path.join(root, 'public/data/publications.json'), 'utf8'))
  {
    const mod = 'books (bilingual records)'
    const { buildShelf, catalogueNoOf, catalogueRecord, withCatalogueFacts } = await load('src/data/catalogueBooks.js')
    const { bilingual } = await load('src/data/booksData.js')
    const details = (await load('src/data/book-details.json')).default
    for (const shelf of buildShelf(pubs.catalogue)) {
      const book = shelf.id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(shelf.id)) : withCatalogueFacts(shelf.id, details.books[shelf.id] ?? null)
      if (!book) continue
      const { en: e, ta: t } = bilingual(book)
      add(mod, e.gloss, null)
      add(mod, e.subjects, e.subjects ? t.subjects : null)
      if (!e.subjects && t.subjects) add(mod, null, t.subjects)
      if (e.description.length) e.description.forEach((p) => add(mod, p, null))
      else t.description.forEach((p) => add(mod, null, p))
      add(mod, book.categoryEn, book.categoryTa)
      for (const k of ['edition', 'language', 'binding']) add(mod, book[k], null)
      for (const n of book.notes ?? []) add(mod, n, null)
      add(mod, shelf.language, null)
    }
  }
  // the catalogue lists' descriptive fields (titles and people stay as published)
  {
    const mod = 'public/data/publications.json'
    for (const b of pubs.catalogue) for (const k of ['subject', 'language', 'edition']) add(mod, b[k], null)
    for (const e of pubs.priceList) for (const k of ['language', 'category']) add(mod, e[k], null)
  }
  await server.close()

  if (stats) {
    const rows = [...perModule].sort((a, b) => b[1].chars - a[1].chars)
    for (const [mod, m] of rows) console.log(String(m.chars).padStart(9), String(m.strings).padStart(6), mod)
    const enChars = [...en.values()].reduce((s, x) => s + x.length, 0)
    const taOnly = [...ta.keys()].filter((k) => !en.has(k))
    console.log(`\n${en.size} English strings (${enChars} chars), ${ta.size} Tamil (${taOnly.length} Tamil-only, ${taOnly.reduce((s, k) => s + ta.get(k).length, 0)} chars)`)
    const dump = process.argv[process.argv.indexOf('--stats') + 1]
    if (dump) for (const [k, m] of from) if (m.includes(dump)) console.log(m.padEnd(28).slice(0, 28), JSON.stringify((en.get(k) ?? `[ta] ${ta.get(k)}`).slice(0, 110)))
    return
  }

  for (const [lang, map] of [['en', en], ['ta', ta]]) {
    const file = path.join(root, `src/locales/${lang}.json`)
    const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
    const content = Object.fromEntries([...map].sort((a, b) => a[0].localeCompare(b[0])))
    fs.writeFileSync(file, JSON.stringify({ ui: old.ui ?? {}, content }, null, 1) + '\n')
    console.log(`src/locales/${lang}.json: ${Object.keys(old.ui ?? {}).length} ui strings, ${map.size} content strings`)
  }
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? listFiles(path.join(dir, d.name)) : [path.join(dir, d.name)]))
}

function pathToUrl(rel) {
  return new URL('file:///' + path.join(root, rel).replaceAll('\\', '/')).href
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
