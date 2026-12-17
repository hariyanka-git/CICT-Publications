// Verifies the Books room shelf end to end:
//   · every catalogue number 1–217 exactly once, and no title twice (normalised)
//   · every book has a cover: its scan on disk, or the heritage cover (catalogue titles)
//   · every book has its description in English and in Tamil, and both titles
//   · which books have both narrations registered in src/data/audioManifest.js
//
//   node scripts/verify-books.mjs           report
//   node scripts/verify-books.mjs --strict  exit 1 on any failure (audio included)

import { existsSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context)
    } catch (error) {
      if (specifier.startsWith('.') && !/\.[cm]?js$/.test(specifier)) return next(`${specifier}.js`, context)
      throw error
    }
  },
})

const root = new URL('../', import.meta.url)
const file = (p) => new URL(p, root)
const details = JSON.parse(readFileSync(file('src/data/book-details.json'), 'utf8')).books
const roomCatalogue = JSON.parse(readFileSync(file('public/data/publications.json'), 'utf8')).catalogue
const { buildShelf, catalogueNoOf, catalogueRecord, ROOM_ONLY } = await import(file('src/data/catalogueBooks.js'))
const { PUBLICATIONS } = await import(file('src/data/publicationsCatalogue.js'))
const { bilingual } = await import(file('src/data/booksData.js'))
const { BOOK_AUDIO } = await import(file('src/data/audioManifest.js'))

const strict = process.argv.includes('--strict')
const TAMIL = /[஀-௿]/
const norm = (s) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[̀-̱ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

const shelf = buildShelf(roomCatalogue)
const failures = []
const fail = (msg) => failures.push(msg)

// one book per catalogue number, and the numbers 1–217 all present
const nos = shelf.map((b) => b.no).filter(Boolean)
const ids = shelf.map((b) => b.id)
if (new Set(ids).size !== ids.length) fail('duplicate shelf ids')
if (new Set(nos).size !== nos.length) fail('a catalogue number appears twice')
const missingNos = PUBLICATIONS.map((p) => p.no).filter((n) => !nos.includes(n))
if (missingNos.length) fail(`catalogue numbers missing: ${missingNos.join(', ')}`)

// no title twice: the catalogue's official title for numbered books, the room's own for the rest
const titleKey = (b) => norm(b.no ? `${PUBLICATIONS[b.no - 1].officialTitle} ${PUBLICATIONS[b.no - 1].author}` : (details[b.id]?.title ?? details[b.id]?.tamilTitle ?? b.id))
const seen = new Map()
for (const b of shelf) {
  const k = titleKey(b)
  if (seen.has(k)) fail(`same title twice: ${seen.get(k)} and ${b.id}`)
  seen.set(k, b.id)
}

let scans = 0
let painted = 0
let audioBoth = 0
const noAudio = []
for (const b of shelf) {
  const book = b.id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(b.id)) : details[b.id]
  if (!book) {
    fail(`${b.id}: no record`)
    continue
  }
  if (book.coverImage) {
    if (existsSync(file(`public/data/${book.coverImage}`))) scans++
    else fail(`${b.id}: cover scan missing on disk (${book.coverImage})`)
  } else if (b.no) painted++
  else fail(`${b.id}: no cover`)

  const { en, ta } = bilingual(book)
  if (!en.description.some((p) => /[A-Za-z]{3}/.test(p) && !TAMIL.test(p))) fail(`${b.id}: no English description`)
  if (!ta.description.some((p) => TAMIL.test(p))) fail(`${b.id}: no Tamil description`)
  if (!en.title) fail(`${b.id}: no English title`)
  if (!ta.title || !TAMIL.test(ta.title)) fail(`${b.id}: no Tamil title`)

  const audio = BOOK_AUDIO[b.id] ?? {}
  const both = ['en', 'ta'].every((l) => audio[l] && existsSync(file(`public${audio[l]}`)))
  if (both) audioBoth++
  else noAudio.push(b.id)
}

console.log(`Shelf: ${shelf.length} books (${nos.length} catalogue numbers, all unique; ${ROOM_ONLY.length} room-only: ${ROOM_ONLY.join(', ')})`)
console.log(`Covers: ${scans} scans on disk, ${painted} heritage covers | Descriptions and titles: checked in both languages`)
console.log(`Narrations: ${audioBoth} of ${shelf.length} books have both English and Tamil registered${noAudio.length ? ` (${noAudio.length} to generate)` : ''}`)
if (failures.length) {
  console.log(`\n${failures.length} problem(s):`)
  for (const f of failures) console.log(`  ✖ ${f}`)
} else console.log('Data: no problems found.')
if (strict && (failures.length || noAudio.length)) process.exit(1)
