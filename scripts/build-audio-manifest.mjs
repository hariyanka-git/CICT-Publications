#!/usr/bin/env node
// Writes public/data/audiobooks.json from the files in "public/Audio files".
// Re-run with `npm run extract:audio` after adding or renaming recordings.
// File names look like "Purananuru-  புறநானூறு.mp3"; the English key before
// the dash is matched against the table below for display details.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'Audio files')
const OUT = path.join(ROOT, 'public', 'data', 'audiobooks.json')

const ETTU = 'Eṭṭuttokai · Eight Anthologies'
const PATTU = 'Pattuppāṭṭu · Ten Idylls'
const TOL = 'Tolkāppiyam'

// key → [transliterated title, collection, order within the collection]
const KNOWN = {
  nattrinai: ['Naṟṟiṇai', ETTU, 1],
  kurunthokai: ['Kuṟuntokai', ETTU, 2],
  ainkurunuru: ['Aiṅkuṟunūṟu', ETTU, 3],
  patirruppattu: ['Patiṟṟuppattu', ETTU, 4],
  paripatal: ['Paripāṭal', ETTU, 5],
  kalithokai: ['Kalittokai', ETTU, 6],
  akananuru: ['Akanāṉūṟu', ETTU, 7],
  purananuru: ['Puṟanāṉūṟu', ETTU, 8],
  tirumurukarruppadai: ['Tirumurukāṟṟuppaṭai', PATTU, 1],
  porunararruppadai: ['Porunarāṟṟuppaṭai', PATTU, 2],
  sirupanarruppadai: ['Ciṟupāṇāṟṟuppaṭai', PATTU, 3],
  perumpanarruppadai: ['Perumpāṇāṟṟuppaṭai', PATTU, 4],
  'tolkappiyam ezhuthu': ['Tolkāppiyam – Eḻuttatikāram', TOL, 1],
  'tolkappiyam sol': ['Tolkāppiyam – Collatikāram', TOL, 2],
  'tolkappiyam porul': ['Tolkāppiyam – Poruḷatikāram', TOL, 3],
}
const COLLECTION_ORDER = [TOL, ETTU, PATTU, 'Other recordings']

const tracks = fs
  .readdirSync(DIR)
  .filter((f) => /\.(mp3|m4a|ogg|wav)$/i.test(f))
  .map((file) => {
    const base = file.replace(/\.[^.]+$/, '')
    const [en = base, ...rest] = base.split('-')
    const key = en.trim().toLowerCase()
    const tamil = rest.join('-').trim() || null
    const [title, collection, order] = KNOWN[key] ?? [en.trim(), 'Other recordings', 99]
    const bytes = fs.statSync(path.join(DIR, file)).size
    return { file: `Audio files/${file}`, title, tamil, collection, order, sizeMB: Math.round(bytes / 1048576) }
  })
  .sort((a, b) => COLLECTION_ORDER.indexOf(a.collection) - COLLECTION_ORDER.indexOf(b.collection) || a.order - b.order)
  .map(({ order: _order, ...t }, i) => ({ id: i + 1, ...t }))

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), tracks }, null, 1))
console.log(`Wrote public/data/audiobooks.json (${tracks.length} recordings)`)
