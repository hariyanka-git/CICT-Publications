import { NEWS } from './content'

// What the News & Events room's exhibits show. The newspaper is laid out from the
// real NEWS entries in content.js, and the calendar from EVENTS. Add a dated event
// here and it appears on the calendar.

const PHOTOS = {
  'aurex-hackathon': '/ui/aurex-album/photo-10.webp',
  'aurex-inaugurated': '/ui/aurex-album/photo-04.webp',
  'aurex-build': '/ui/aurex-album/photo-06.webp',
  'aurex-evaluation': '/ui/aurex-album/photo-14.webp',
  'aurex-valedictory': '/ui/aurex-album/photo-23.webp',
}

const article = (id) => {
  const entry = NEWS.find((n) => n.id === id)
  return { ...entry, photo: PHOTOS[id] ?? null }
}
const FORTHCOMING = NEWS.filter((n) => n.placeholder)

// One newspaper page is a list of stories. The first story on a page leads it.
export const NEWS_PAGES = [
  { label: 'Front page', stories: [article('aurex-hackathon'), article('aurex-inaugurated')], masthead: true },
  { label: 'Hackathon', stories: [article('aurex-build')] },
  { label: 'Hackathon', stories: [article('aurex-evaluation')] },
  { label: 'Hackathon', stories: [article('aurex-valedictory')] },
  { label: 'Announcements', stories: [article('pricelist'), article('catalogue')] },
  { label: 'Forthcoming', stories: FORTHCOMING },
]

export const formatNewsDate = (date) => {
  if (!date) return 'Date to be announced'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const EVENTS = [
  {
    id: 'aurex',
    title: 'AUREX’26',
    badge: 'AUREX’26 24-Hour Tech Hackathon',
    // day of the month, and the book page it opens at
    year: 2026,
    month: 8,
    days: [
      { day: 23, page: 0 },
      { day: 24, page: 6 },
    ],
  },
]

export const CALENDAR_START = { year: 2026, month: 8 }
export const CALENDAR_RANGE = { first: { year: 2026, month: 0 }, last: { year: 2026, month: 11 } }
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// A month's grid: blanks up to its first weekday, then the days.
export function monthCells(year, month) {
  const lead = new Date(year, month, 1).getDay()
  const count = new Date(year, month + 1, 0).getDate()
  return [...Array.from({ length: lead }, () => null), ...Array.from({ length: count }, (_, i) => i + 1)]
}

const photos = (...numbers) => numbers.map((n) => `/ui/aurex-album/photo-${String(n).padStart(2, '0')}.webp`)

// The spiral book. The text follows the institute's brief; each page's photographs
// come from the matching pages of the AUREX’26 presentation.
export const AUREX_BOOK = [
  {
    id: 'cover',
    cover: true,
    title: 'AUREX’26 — 24-Hour Tech Hackathon',
    when: '23 & 24 September 2026 at CICT, Perumbakkam, Chennai',
    text: ['A glimpse into 24 hours of innovation, teamwork, and technology.'],
    photos: photos(1),
  },
  {
    id: 'arrival',
    kicker: 'Arrival',
    title: 'The day began with energy.',
    text: ['60 selected teams, 180 participants across India.', 'Registration, verification, check-in, hall allocation, and orientation.'],
    chips: ['60 selected teams', '180 participants'],
    motto: 'Arrive. Orient. Begin.',
    photos: [],
  },
  {
    id: 'inauguration',
    kicker: 'Inauguration',
    title: 'AUREX’26 officially begins.',
    text: ['Lamp lighting ceremony with Director Prof. R. Chandrasekaran, organizing committee, distinguished guests, and judges.'],
    photos: photos(4, 3),
  },
  {
    id: 'timer',
    kicker: '23 Sep · 11:00 AM',
    title: 'The timer starts.',
    tracks: [
      ['LMS / Workshop Portal', 'A functional platform for discovering workshops, registration, attendance, online access, announcements and certificate management.'],
      ['OCR Digitization', 'Digitising Tamil books, scanned documents, manuscripts and other resources by converting them into usable digital Tamil text.'],
      ['WordNet & Lexicography', 'Exploring Tamil words through their meanings, literary occurrences, contexts, related words and source references.'],
      ['Learning Portal', 'Creating a structured learning journey that takes learners from the basics of Tamil to reading, writing and understanding texts.'],
      ['Chatbot & Conversational AI', 'Developing a multilingual, source-grounded knowledge assistant capable of understanding Tamil, English, Tanglish and mixed-language queries.'],
      ['Open Innovation', 'An open-ended track encouraging participants to develop original and useful technology solutions for Classical Tamil.'],
    ],
    photos: [],
  },
  {
    id: 'build',
    kicker: 'The Build',
    title: 'Ideas turned into prototypes.',
    text: ['Director’s interaction with participating teams.', 'Mentoring sessions on problem statements and prototype refinement.'],
    photos: photos(6, 5, 8, 7),
  },
  {
    id: 'after-dark',
    kicker: 'After Dark',
    title: 'Day turned into night.',
    text: ['24 hours of non-stop building, coffee, and volunteer support.', 'Two rounds of rigorous jury evaluation.'],
    photos: photos(10, 11, 9, 12, 13, 14, 15, 16, 18, 17),
  },
  {
    id: 'final-hours',
    kicker: 'Final Hours',
    dayTag: 'Day 2 · 24 September',
    title: 'A distinguished presence.',
    text: ['SRM University Director visited as Chief Guest, interacting with young innovators.'],
    photos: photos(19, 20),
  },
  {
    id: 'valedictory',
    kicker: '24 Sep · 12:00 PM',
    title: 'Celebrating the journey at Silambu Hall, CICT.',
    text: ['Winner announcements, prize distribution, certificates, and special recognitions.'],
    photos: photos(22, 23, 21, 24, 25),
  },
]
