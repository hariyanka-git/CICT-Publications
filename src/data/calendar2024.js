import { LAUNCHES } from './calendar2024/launches'
import { FESTIVALS } from './calendar2024/festivals'
import { VISITORS } from './calendar2024/visitors'
import { SEMINARS } from './calendar2024/seminars'
import { WORKSHOPS_A } from './calendar2024/workshops-a'
import { WORKSHOPS_B } from './calendar2024/workshops-b'
import { MEETINGS } from './calendar2024/meetings'

// The Events Calendar's record: every CICT event of 2024 (and the book fair that ran
// into January 2025), from Chemmozhi Newsletter 18, in English and Tamil. Shown by
// CalendarModal.jsx and painted on the News & Events room's lectern. The events
// themselves are in ./calendar2024/, one file per category; their photographs,
// taken from the newsletter, are in public/images/events/.
//
// An event: { id, category, when, sessions, title, venue, people, overview, photos }.
// `when` is one day ('2024-07-29'), a run of days (['2024-10-14', '2024-10-18'])
// or separate days ({ days: ['2024-04-25', '2024-05-03'] }).

export const CAL_SOURCE = { en: 'Chemmozhi Newsletter 18 (January–December 2024)', ta: 'செம்மொழிச் செய்திமடல் 18 (2024 சனவரி – திசம்பர்)' }

export const CAL_CATEGORIES = [
  { id: 'launches', en: 'Launches & Milestones', ta: 'தொடக்க விழாக்கள் & மைல்கற்கள்' },
  { id: 'seminars', en: 'Seminars & Workshops', ta: 'கருத்தரங்குகள் & பயிலரங்குகள்' },
  { id: 'festivals', en: 'Festivals & Book Fairs', ta: 'விழாக்கள் & புத்தகக் காட்சிகள்' },
  { id: 'visitors', en: 'Distinguished Visitors', ta: 'சிறப்பு விருந்தினர்கள்' },
  { id: 'meetings', en: 'Academic Meetings', ta: 'கூட்டங்கள்' },
]
export const calCategory = (id) => CAL_CATEGORIES.find((c) => c.id === id)

// the months the calendar can show
export const CAL_RANGE = { first: { year: 2024, month: 0 }, last: { year: 2025, month: 0 } }

export const CALENDAR_EVENTS = [...LAUNCHES, ...FESTIVALS, ...VISITORS, ...SEMINARS, ...WORKSHOPS_A, ...WORKSHOPS_B, ...MEETINGS]

/* ---------- dates ---------- */

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்']
export const CAL_MONTHS = { en: MONTHS_EN, ta: MONTHS_TA }
export const CAL_WEEKDAYS = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ta: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'] }

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m: m - 1, d }
}

// every day the event ran, as ISO dates
export function eventDays(event) {
  const w = event.when
  if (typeof w === 'string') return [w]
  if (w.days) return w.days
  const out = []
  const day = new Date(`${w[0]}T00:00:00`)
  const end = new Date(`${w[1]}T00:00:00`)
  while (day <= end) {
    out.push(`${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`)
    day.setDate(day.getDate() + 1)
  }
  return out
}
export const eventStart = (event) => parse(eventDays(event)[0])
// the days of `month` the event ran on
export const eventDaysIn = (event, year, month) =>
  eventDays(event)
    .map(parse)
    .filter((p) => p.y === year && p.m === month)
    .map((p) => p.d)

const list = (parts, and) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${and} ${parts.at(-1)}` : parts[0])

/**
 * The event's dates, written out: "29 July 2024", "14–23 February 2024",
 * "28 February – 5 March 2024", "25 April & 3 May 2024". `short`: three-letter
 * capitals for the date badge (English only; Tamil keeps its month names).
 */
export function formatWhen(event, lang = 'en', { short = false } = {}) {
  const names = lang === 'ta' ? MONTHS_TA : short ? MONTHS_EN.map((n) => n.slice(0, 3).toUpperCase()) : MONTHS_EN
  const w = event.when
  const and = lang === 'ta' ? 'மற்றும்' : '&'
  if (typeof w !== 'string' && w.days) {
    const days = w.days.map(parse)
    const sameMonth = days.every((p) => p.m === days[0].m && p.y === days[0].y)
    if (sameMonth) return `${list(days.map((p) => p.d), and)} ${names[days[0].m]} ${days[0].y}`
    return `${list(days.map((p) => `${p.d} ${names[p.m]}`), and)} ${days.at(-1).y}`
  }
  const [a, b] = typeof w === 'string' ? [parse(w), parse(w)] : [parse(w[0]), parse(w[1])]
  if (a.y === b.y && a.m === b.m && a.d === b.d) return `${a.d} ${names[a.m]} ${a.y}`
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${names[a.m]} ${a.y}`
  if (a.y === b.y) return `${a.d} ${names[a.m]} – ${b.d} ${names[b.m]} ${a.y}`
  return `${a.d} ${names[a.m]} ${a.y} – ${b.d} ${names[b.m]} ${b.y}`
}

/** "9 days · 34 sessions" / "9 நாள்கள் · 34 அமர்வுகள்" (sessions only where recorded). */
export function formatLength(event, lang = 'en') {
  const n = eventDays(event).length
  const days = lang === 'ta' ? (n === 1 ? 'ஒரு நாள்' : `${n} நாள்கள்`) : n === 1 ? '1 day' : `${n} days`
  if (!event.sessions) return days
  return `${days} · ${event.sessions} ${lang === 'ta' ? 'அமர்வுகள்' : event.sessions === 1 ? 'session' : 'sessions'}`
}

// in date order
export const EVENTS_BY_DATE = [...CALENDAR_EVENTS].sort((x, y) => eventDays(x)[0].localeCompare(eventDays(y)[0]) || x.id.localeCompare(y.id))
export const calendarEventById = (id) => CALENDAR_EVENTS.find((e) => e.id === id) ?? null
