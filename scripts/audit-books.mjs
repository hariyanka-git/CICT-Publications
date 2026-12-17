// Audits the Books room: does every book have its title and description in
// both English and Tamil (and a subtitle in both, where it has one at all)?
// Reads exactly what the site shows: book-details.json through bilingual()
// in src/data/booksData.js, with the translations laid over it.
//
//   node scripts/audit-books.mjs           summary and the books with gaps
//   node scripts/audit-books.mjs --strict  also exit 1 if any gap remains

import { readFileSync } from 'node:fs'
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
const books = JSON.parse(readFileSync(new URL('src/data/book-details.json', root), 'utf8')).books
const shelf = JSON.parse(readFileSync(new URL('public/data/publications.json', root), 'utf8')).catalogue
const { bilingual } = await import(new URL('src/data/booksData.js', root))
const { buildShelf, catalogueNoOf, catalogueRecord } = await import(new URL('src/data/catalogueBooks.js', root))
// the room's whole shelf: its own books and the catalogue-only titles
const record = (id) => (id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(id)) : books[id])

const TAMIL = /[஀-௿]/
const LATIN = /[A-Za-z]{3}/
// a side counts only if it is in its own script, and not the other side copied
const hasEn = (paras) => paras.some((p) => LATIN.test(p) && !TAMIL.test(p))
const hasTa = (paras) => paras.some((p) => TAMIL.test(p))

const gaps = { descEn: [], descTa: [], titleEn: [], titleTa: [], subtitleEn: [], subtitleTa: [] }
const ids = buildShelf(shelf).map((b) => b.id).filter((id) => record(id))
for (const id of ids) {
  const { en, ta } = bilingual(record(id))
  if (!hasEn(en.description)) gaps.descEn.push(id)
  if (!hasTa(ta.description) || ta.description.join() === en.description.join()) gaps.descTa.push(id)
  if (!en.title) gaps.titleEn.push(id)
  if (!ta.title || !TAMIL.test(ta.title)) gaps.titleTa.push(id)
  // a subtitle is owed in a language only when the book has one in the other
  if (ta.subtitle && !en.subtitle) gaps.subtitleEn.push(id)
  if (en.subtitle && !ta.subtitle) gaps.subtitleTa.push(id)
}

console.log(`Total books: ${ids.length} | Missing Tamil: ${gaps.descTa.length} | Missing English: ${gaps.descEn.length}`)
console.log(`Titles missing: English ${gaps.titleEn.length}, Tamil ${gaps.titleTa.length} | Subtitles missing: English ${gaps.subtitleEn.length}, Tamil ${gaps.subtitleTa.length}`)
for (const [kind, list] of Object.entries(gaps)) if (list.length) console.log(`  ${kind}: ${list.join(', ')}`)

const total = Object.values(gaps).reduce((n, l) => n + l.length, 0)
if (args().strict && total) process.exit(1)

function args() {
  return Object.fromEntries(process.argv.slice(2).map((a) => [a.replace(/^--/, ''), true]))
}
