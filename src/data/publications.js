import { useEffect, useState } from 'react'

// public/data/publications.json is generated from the PDFs in public/ by
// `npm run extract:books` (scripts/extract-publications.mjs).
//
// The verified 217-title catalogue (categories, prices, filters) lives in
// publicationsCatalogue.js and is re-exported here.
export { CATALOGUE_NOTE, CATALOGUE_SOURCE, CATEGORIES, CATEGORY_COUNTS, LANGUAGES, PUBLICATIONS, PUBLISHER, filterPublications, publicationByNo } from './publicationsCatalogue'

export const SOURCE_FILES = {
  catalogue: 'cict publications- pdf',
  priceList: 'cict publications- pricelist.pdf',
  braille: 'cict publications- Braille Books.pdf',
}

let request

export function loadPublications() {
  request ??= fetch('/data/publications.json').then((res) => {
    if (!res.ok) throw new Error(`Could not load the publication list (${res.status})`)
    return res.json()
  })
  return request
}

export function usePublications() {
  const [state, setState] = useState({ data: null, error: null })
  useEffect(() => {
    let alive = true
    loadPublications().then(
      (data) => alive && setState({ data, error: null }),
      (error) => {
        request = null
        if (alive) setState({ data: null, error })
      },
    )
    return () => {
      alive = false
    }
  }, [])
  return state
}

// Links into the source PDFs (file names contain spaces).
export function pdfUrl(file, page) {
  return encodeURI(`/${file}`) + (page ? `#page=${page}` : '')
}

const fold = (s) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

// Matches every word of the query against any of the given fields; accents
// are ignored so "kuruntokai" finds "Kuṟuntokai".
export function matches(query, ...fields) {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = fold(fields.join(' '))
  return words.every((w) => hay.includes(w))
}

export const formatPrice = (n) => (n ? `₹${n.toLocaleString('en-IN')}` : '—')
