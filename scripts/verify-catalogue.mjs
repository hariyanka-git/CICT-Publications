// Checks src/data/publicationsCatalogue.js against the catalogue PDF
// (CICT_217_Publications_Bilingual_Catalogue.pdf): the 217 records and their
// numbers, years, languages, list and current prices, the counts per category,
// and, for titles in Latin script, every letter of title and author.
//
// The PDF's text layer keeps letters and numbers but scrambles Tamil and moves
// punctuation about, which is why the dataset was transcribed from the
// rendered pages and is checked here rather than generated from the text.
// Run: node scripts/verify-catalogue.mjs "<path to the PDF>"
import { readFileSync } from 'node:fs'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { CATEGORIES, CATEGORY_COUNTS, PUBLICATIONS } from '../src/data/publicationsCatalogue.js'

const file = process.argv[2]
if (!file) throw new Error('Pass the path to CICT_217_Publications_Bilingual_Catalogue.pdf')

const pdf = await getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 }).promise
let text = ''
for (let p = 1; p <= pdf.numPages; p++) {
  const page = await pdf.getPage(p)
  text += ' ' + (await page.getTextContent()).items.map((i) => i.str).join(' ')
}
text = text.replace(/CICT Publications Catalogue\s*•\s*\d+/g, ' ').replace(/\s+/g, ' ')

// the text layer reads "/ Year ஆண்டு : 2021 / Language மொழி : / English ஆங்கிலம் / …"
const DETAILS = /Year[^:]*:\s*\/?\s*(\d{4}|Not provided)[\s\S]*?Language([\s\S]*?)Publisher[\s\S]*?List price[^:]*:\s*₹([\d,]+)[\s\S]*?Current price[^:]*:\s*₹([\d,]+)/gu
// letters in order; digits as a set (the text layer moves numbers about with the punctuation)
const letters = (s) => s.normalize('NFC').replace(/[^\p{Script=Latin}]/gu, '').toLowerCase()
const digits = (s) => [...s.replace(/\D/g, '')].sort().join('')
const isLatin = (s) => /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{M}&;]+$/u.test(s)

const found = []
let last = 0
for (const m of text.matchAll(DETAILS)) {
  const before = text.slice(last, m.index)
  last = m.index + m[0].length
  // the record's number stands alone just before its title (titles can hold
  // numbers too, so look for the one expected next)
  const lead = new RegExp(`(?:^|\\s)(${found.length + 1})\\s(.*)$`).exec(before)
  found.push({ no: lead ? Number(lead[1]) : NaN, head: lead ? lead[2] : before, year: m[1] === 'Not provided' ? null : m[1], language: m[2].trim(), list: Number(m[3].replace(/,/g, '')), current: Number(m[4].replace(/,/g, '')) })
}

const problems = []
if (found.length !== 217) problems.push(`the PDF yields ${found.length} records, not 217`)
if (PUBLICATIONS.length !== 217) problems.push(`the dataset has ${PUBLICATIONS.length} records, not 217`)
let latinChecked = 0
PUBLICATIONS.forEach((p, i) => {
  const f = found[i]
  if (!f) return
  const where = `#${p.no}`
  if (f.no !== p.no) problems.push(`${where}: the PDF's record ${i + 1} is numbered ${f.no}`)
  if (f.year !== p.year) problems.push(`${where}: year ${p.year} ≠ PDF ${f.year}`)
  if (!letters(f.language).includes(letters(p.languageEn))) problems.push(`${where}: language ${p.languageEn} ≠ PDF ${f.language}`)
  if (f.list !== p.listPrice) problems.push(`${where}: list price ${p.listPrice} ≠ PDF ${f.list}`)
  if (f.current !== p.currentPrice) problems.push(`${where}: current price ${p.currentPrice} ≠ PDF ${f.current}`)
  if (isLatin(p.officialTitle) && isLatin(p.author)) {
    latinChecked++
    if (letters(f.head) !== letters(p.officialTitle + p.author) || digits(f.head) !== digits(p.officialTitle + p.author)) problems.push(`${where}: title/author letters differ\n    data: ${p.officialTitle} | ${p.author}\n    pdf:  ${f.head}`)
  }
})

const expected = { research: 71, critical: 6, translations: 78, tolkappiyam: 13, manimekalai: 7, tirukkural: 40, learn: 2 }
for (const c of CATEGORIES) if (CATEGORY_COUNTS[c.id] !== expected[c.id]) problems.push(`${c.en}: ${CATEGORY_COUNTS[c.id]} titles, expected ${expected[c.id]}`)
// the section headings in the PDF carry the same counts
for (const [label, n] of [['Research Books', 71], ['Critical Editions', 6], ['Translations', 78], ['Translations', 13], ['Translations', 7], ['Translations', 40], ["Let's Learn Tamil", 2]]) {
  if (!new RegExp(`${label.replace(/'/g, ".")}[^()]*\\(${n}\\)`).test(text)) problems.push(`no "${label} … (${n})" heading in the PDF`)
}

console.log(`records: PDF ${found.length}, dataset ${PUBLICATIONS.length}`)
console.log(`categories: ${CATEGORIES.map((c) => `${c.en} ${CATEGORY_COUNTS[c.id]}`).join(' · ')} = ${Object.values(CATEGORY_COUNTS).reduce((a, b) => a + b, 0)}`)
console.log(`checked per record: number, year, language, list and current price; Latin title + author letters for ${latinChecked} records`)
if (problems.length) {
  console.log(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log('\nAll checks passed.')
