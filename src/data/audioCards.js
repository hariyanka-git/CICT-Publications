// The Audio Books room's collection cards: which recordings they show and in what
// order, what each card says, and its artwork. Shared by the 3D room
// (components/scene/rooms/AudioRoom.jsx) and its flat page (components/AudioBooksRoom.jsx,
// for browsers without 3D).
import { AUDIO_BOOKS, inCategory } from './audiobooks'

// The All view opens on four different collections, one card each (the series
// holds four: the Introduction, Tolkappiyam, Pattuppattu, Ettuttokai); the rest
// follow in series order, so every Pattuppattu work is a page or a pill away.
export const FEATURED = ['verse-01', 'verse-08', 'verse-16', 'verse-00']
export const CARDS_PER_PAGE = 4
const COLLECTION = {
  intro: { en: 'Introduction', ta: 'அறிமுகம்' },
  tolkappiyam: { en: 'Tolkappiyam', ta: 'தொல்காப்பியம்' },
  pattuppattu: { en: 'Pattuppattu', ta: 'பத்துப்பாட்டு' },
  ettuttokai: { en: 'Ettuttokai', ta: 'எட்டுத்தொகை' },
}
const TOWN = /Madurai|Pattina|Nedunal/

// a card's artwork (public/ui/audio-room/art-<name>.jpg)
export const artFor = (t) => (t.category === 'ettuttokai' ? 'blossoms' : t.category === 'pattuppattu' ? (TOWN.test(t.titleEn) ? 'madurai' : 'forest') : t.category === 'intro' ? 'madurai' : 'manuscript')

// a recording's card lines: its collection, then the work within it. In one
// language there are two lines, translated (the work's name from its full title).
export function cardLines(track, { t, tr, bilingual }) {
  const c = COLLECTION[track.category]
  if (!bilingual) {
    const work = tr({ en: track.titleEn, ta: track.titleTa })
      .replace(/^\d+\.\s*/, '')
      .replace(/^(Tolkappiyam|தொல்காப்பியம்)\s*-\s*/, '')
    return { en1: tr(c), en2: track.category === 'intro' ? t('audio.introVerses') : `— ${work}`, ta1: null, ta2: null }
  }
  const en = track.titleEn.replace(/^\d+\.\s*/, '').replace(/^Tolkappiyam\s*-\s*/, '')
  const ta = track.titleTa.replace(/^தொல்காப்பியம்\s*-\s*/, '')
  if (track.category === 'intro') return { en1: c.en, en2: 'Classical Tamil Verses', ta1: c.ta, ta2: 'பழந்தமிழ்ப் பாக்கள்' }
  return { en1: c.en, en2: `— ${en}`, ta1: c.ta, ta2: `— ${ta}` }
}

// the recordings under a pill, in card order
export function orderedTracks(category) {
  if (category !== 'all') return inCategory(category)
  const lead = FEATURED.map((id) => AUDIO_BOOKS.find((t) => t.id === id))
  return [...lead, ...AUDIO_BOOKS.filter((t) => !FEATURED.includes(t.id))]
}
