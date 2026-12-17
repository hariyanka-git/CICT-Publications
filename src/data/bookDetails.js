import { useEffect, useState } from 'react'
import { catalogueNoOf, catalogueRecord, withCatalogueFacts } from './catalogueBooks'

// book-details.json is generated from the catalogue PDF by `npm run extract:details`
// (scripts/extract-book-details.mjs). Records are keyed by the book's id in
// publications.json, so a book can only ever show its own.
//
// It is imported rather than fetched from public/: Vite's dev server answers a
// public file it has not scanned with index.html, and public/data is not watched
// (see vite.config.js). As a module it is bundled as its own chunk, loaded on the
// first click, and is always present in both dev and the build.

let request

function loadBookDetails() {
  request ??= import('./book-details.json').then((module) => module.default)
  return request
}

// `status`: 'loading', 'ready', 'unavailable' (no record for this book), or
// 'failed' (the data could not be loaded; opening a book again retries).
export function useBookDetails(id) {
  const [state, setState] = useState({ id: null, book: null, failed: false })
  useEffect(() => {
    let alive = true
    loadBookDetails().then(
      // a catalogue-only title (pub-…) is built from the catalogue; a room book
      // gains the catalogue's number, category and any facts it lacks
      (data) => alive && setState({ id, book: id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(id)) : withCatalogueFacts(id, data.books[id] ?? null), failed: false }),
      (error) => {
        console.error('Could not load the book details', error)
        request = null
        if (alive) setState({ id, book: null, failed: true })
      },
    )
    return () => {
      alive = false
    }
  }, [id])
  if (state.id !== id) return { status: 'loading', book: null }
  if (state.failed) return { status: 'failed', book: null }
  return state.book ? { status: 'ready', book: state.book } : { status: 'unavailable', book: null }
}
