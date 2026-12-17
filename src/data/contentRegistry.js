// The website's editable content, as the admin dashboard (/admin) sees it, and how
// its saved changes are laid over the site's own data at start-up (siteOverrides.js).
//
// Each collection names the live data it edits (the arrays and objects the rooms
// import), how its items are identified, what may be done to it, and its fields.
// `mode`:
//   'full'    entries can be added, edited and deleted
//   'edit'    entries can be edited only: each has its fixed place in the 3D museum
//             (a niche, a door, a case, a book on the shelf)
//   'overlay' (Books) a book's texts laid over its catalogue record
//
// Changes are stored in public/data/admin/content.json, per collection:
//   { items: { [id]: the whole edited or new entry }, deleted: [ids] }
// so the site's own data stays as written and an entry can always be reverted.

import { VIDEOS, YOUTUBE_VIDEOS, youtubeId } from './videosData'
import { TIMELINE } from './timeline'
import { CAL_CATEGORIES, CALENDAR_EVENTS, EVENTS_BY_DATE, eventDays } from './calendar2024'
import { NEWS_PAGES } from './newsEvents'
import { ACHIEVEMENT_GROUPS, ACHIEVEMENT_ITEMS } from './achievementsData'
import { ABOUT_RECORD, AUDIO_RECORD, BOOKS_RECORD, BRAILLE_RECORD, VIDEO_RECORD } from './chemmozhi2024'
import { NEWSLETTERS, reindexNewsletters } from './newsletters'
import { INSTRUMENTS } from './instruments'
import { ROOMS } from './rooms'
import { BOOK_TEXTS } from './booksData'

/* ---------- fields ---------- */
// A field: { key, label, type, required?, help?, ... }. Types:
//   text, textarea, number, bool, select (options: [{ value, label }]),
//   path (a file in public/ or a URL; `media`: 'audio' | 'image' | 'video'),
//   bi (English + Tamil, one line), bitext (English + Tamil, paragraphs),
//   strings (a list of lines), bilist (a list of English + Tamil pairs),
//   biparas ({ en: [paragraphs], ta: [paragraphs] }),
//   list (a list of entries, `of`: their fields), json (anything else, as JSON)

const F = {
  text: (key, label, o) => ({ key, label, type: 'text', ...o }),
  textarea: (key, label, o) => ({ key, label, type: 'textarea', ...o }),
  number: (key, label, o) => ({ key, label, type: 'number', ...o }),
  bool: (key, label, o) => ({ key, label, type: 'bool', ...o }),
  select: (key, label, options, o) => ({ key, label, type: 'select', options, ...o }),
  path: (key, label, media, o) => ({ key, label, type: 'path', media, ...o }),
  bi: (key, label, o) => ({ key, label, type: 'bi', ...o }),
  bitext: (key, label, o) => ({ key, label, type: 'bitext', ...o }),
  strings: (key, label, o) => ({ key, label, type: 'strings', ...o }),
  bilist: (key, label, o) => ({ key, label, type: 'bilist', ...o }),
  biparas: (key, label, o) => ({ key, label, type: 'biparas', ...o }),
  list: (key, label, of, o) => ({ key, label, type: 'list', of, ...o }),
  json: (key, label, o) => ({ key, label, type: 'json', ...o }),
}

const ID = F.text('id', 'ID', { required: true, help: 'Short, unique, lower-case letters, digits and hyphens (used in links and audio file names).', idField: true })
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ISO = /^\d{4}-\d{2}-\d{2}$/
const enOf = (v) => (typeof v === 'string' ? v : (v?.en ?? v?.ta ?? ''))

/* ---------- the record sections, from every room that shows them ---------- */

const RECORD_SOURCES = [
  ['About Us record', ABOUT_RECORD],
  ['Audio Books record', AUDIO_RECORD],
  ['Books record', BOOKS_RECORD],
  ['Braille Books record', BRAILLE_RECORD],
  ['Video Archive record', VIDEO_RECORD],
]
const recordSections = () => RECORD_SOURCES.flatMap(([, sections]) => sections)
const recordGroupOf = (id) => RECORD_SOURCES.find(([, sections]) => sections.some((s) => s.id === id))?.[0] ?? ''

// the films' running numbers: the auditorium's first, then the YouTube films
function renumberFilms() {
  VIDEOS.forEach((v, i) => (v.number = String(i + 1).padStart(2, '0')))
  YOUTUBE_VIDEOS.forEach((v, i) => (v.number = String(VIDEOS.length + i + 1).padStart(2, '0')))
}

/* ---------- the collections ---------- */

export const COLLECTIONS = [
  {
    id: 'films',
    group: 'Video Archive',
    label: 'Auditorium films',
    description: 'Films played on the auditorium screen, from files in public/. The first is the featured film.',
    mode: 'full',
    items: () => VIDEOS,
    title: (v) => v.titleEn,
    subtitle: (v) => v.titleTa,
    fields: [ID, F.text('titleEn', 'Title (English)', { required: true }), F.text('titleTa', 'Title (Tamil)'), F.bi('category', 'Category badge'), F.textarea('blurb', 'Description (English)'), F.textarea('blurbTa', 'Description (Tamil)'), F.path('src', 'Video file', 'video', { required: true, help: 'A path in public/, e.g. /video archive/film.mp4' }), F.bool('featured', 'Featured')],
    after: renumberFilms,
  },
  {
    id: 'youtube',
    group: 'Video Archive',
    label: 'YouTube films',
    description: 'Films on the institute’s YouTube channel; each card links to YouTube.',
    mode: 'full',
    items: () => YOUTUBE_VIDEOS,
    title: (v) => v.titleTa,
    subtitle: (v) => v.titleEn,
    fields: [ID, F.text('titleTa', 'Title (Tamil, shown as the link)', { required: true }), F.text('titleEn', 'Title (English)'), F.text('url', 'YouTube link', { required: true, help: 'https://youtu.be/… or https://www.youtube.com/watch?v=…' }), F.text('duration', 'Duration', { help: 'e.g. 14:10' }), F.bi('category', 'Category badge'), F.textarea('blurbTa', 'Description (Tamil)'), F.textarea('blurb', 'Description (English)')],
    validate: (v) => (!youtubeId(v.url) ? 'That is not a YouTube link.' : v.duration && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(v.duration) ? 'Duration should look like 14:10.' : null),
    after: renumberFilms,
  },
  {
    id: 'timeline',
    group: 'CICT’s Timeline',
    label: 'Milestones',
    description: 'The milestones on the Timeline room’s wall, left to right.',
    mode: 'full',
    items: () => TIMELINE,
    title: (m) => `${m.yearLabel || m.year} · ${enOf(m.label)}`,
    subtitle: (m) => m.label?.ta,
    fields: [
      ID,
      F.number('year', 'Year', { required: true }),
      F.text('yearLabel', 'Year shown on the card', { help: 'Optional, for a span of years (e.g. 2005–06); otherwise the year.' }),
      F.bi('label', 'Short label (on the wall)', { required: true }),
      F.bi('title', 'Title', { required: true }),
      F.bi('date', 'Date'),
      F.bi('period', 'Period'),
      F.bitext('summary', 'Summary', { required: true }),
      F.bilist('story', 'History (paragraphs)', { multiline: true }),
      F.list('highlights', 'Key events', [F.text('date', 'Date'), F.textarea('en', 'English'), F.textarea('ta', 'Tamil')]),
      F.list('photos', 'Photographs', [F.path('src', 'Image', 'image', { required: true }), F.bi('caption', 'Caption'), F.bi('source', 'Source')], { required: true, help: 'At least one: the first (or the one numbered below) is the card on the wall.' }),
      F.number('thumb', 'Card photograph (0 = first)'),
    ],
    blank: () => ({ story: [], highlights: [], photos: [], thumb: 0 }),
    validate: (m) => (!m.photos?.length ? 'A milestone needs at least one photograph for its card on the wall.' : null),
  },
  {
    id: 'calendar',
    group: 'News & Events',
    label: 'Events calendar (2024)',
    description: 'Events in the News & Events room’s calendar.',
    mode: 'full',
    items: () => CALENDAR_EVENTS,
    title: (e) => enOf(e.title),
    subtitle: (e) => (typeof e.when === 'string' ? e.when : JSON.stringify(e.when)),
    fields: [
      ID,
      F.select(
        'category',
        'Category',
        CAL_CATEGORIES.map((c) => ({ value: c.id, label: c.en })),
        { required: true },
      ),
      F.json('when', 'Date(s)', { required: true, help: 'One day: "2024-02-12". A range: ["2024-10-14", "2024-10-18"]. Separate days: {"days": ["2024-03-05", "2024-03-07"]}.' }),
      F.bi('title', 'Title', { required: true }),
      F.bi('venue', 'Venue'),
      F.biparas('overview', 'Overview'),
      F.list('people', 'People', [F.bi('role', 'Role'), F.bilist('names', 'Names')]),
      F.list('photos', 'Photographs', [F.path('src', 'Image', 'image', { required: true }), F.path('thumb', 'Thumbnail', 'image'), F.text('captionEn', 'Caption (English)'), F.text('captionTa', 'Caption (Tamil)')]),
      F.number('sessions', 'Sessions'),
    ],
    blank: () => ({ overview: { en: [], ta: [] }, people: [], photos: [], sessions: null }),
    validate: (e) => {
      const w = e.when
      const days = typeof w === 'string' ? [w] : Array.isArray(w) ? w : w?.days
      if (!Array.isArray(days) || !days.length || !days.every((d) => ISO.test(d))) return 'Dates must be in the form 2024-02-12 (see the help under Date(s)).'
      return null
    },
    after: () => {
      const sorted = [...CALENDAR_EVENTS].sort((x, y) => eventDays(x)[0].localeCompare(eventDays(y)[0]) || x.id.localeCompare(y.id))
      EVENTS_BY_DATE.splice(0, EVENTS_BY_DATE.length, ...sorted)
    },
  },
  {
    id: 'newsPages',
    group: 'News & Events',
    label: 'News paper pages',
    description: 'The pages of the news paper on the room’s stand, each with its stories.',
    mode: 'full',
    items: () => NEWS_PAGES,
    // the pages have no ids of their own: page-1, page-2 … by their place in the data
    idOf: (p, i) => p.id ?? `page-${i + 1}`,
    title: (p) => p.label,
    subtitle: (p) => `${p.stories?.length ?? 0} stor${p.stories?.length === 1 ? 'y' : 'ies'}`,
    fields: [
      F.text('label', 'Page name', { required: true }),
      F.bool('masthead', 'Front page (with the masthead)'),
      F.list('stories', 'Stories', [F.text('id', 'Story ID', { required: true }), F.text('date', 'Date', { help: 'e.g. 2026-09-23' }), F.text('type', 'Kind', { help: 'e.g. Announcement' }), F.text('title', 'Headline', { required: true }), F.textarea('text', 'Story'), F.text('source', 'Source'), F.path('photo', 'Photograph', 'image')]),
    ],
    blank: () => ({ stories: [] }),
  },
  {
    id: 'achievements',
    group: 'Achievements',
    label: 'Achievements',
    description: 'The institute’s 30 achievements, one for each of its exhibition panels, listed by area on the room’s tiles and kiosk.',
    mode: 'edit',
    items: () => ACHIEVEMENT_ITEMS,
    title: (a) => enOf(a.title),
    subtitle: (a) => a.title?.ta,
    fields: [
      F.bi('title', 'Title', { required: true }),
      F.bi('short', 'Title on the wall', { help: 'Short, so it reads on the back wall’s grid.' }),
      F.select(
        'group',
        'Area',
        ACHIEVEMENT_GROUPS.map((g) => ({ value: g.id, label: g.label.en })),
        { required: true },
      ),
      F.bi('achievement', 'Headline'),
      F.bitext('description', 'Description'),
      F.list('figures', 'Figures', [F.text('count', 'Number'), F.text('en', 'Label (English)'), F.text('ta', 'Label (Tamil)')]),
      F.bilist('details', 'Key facts'),
      F.json('link', 'Link', { help: '{"href": "https://…", "label": "…"} or empty' }),
      F.path('slide', 'Exhibition panel', 'image'),
    ],
  },
  {
    id: 'records',
    group: 'Achievements',
    label: 'Record sections',
    description: 'The sections of each room’s record: the About, Audio, Books, Braille and Video records.',
    mode: 'edit',
    items: recordSections,
    title: (s) => enOf(s.title),
    subtitle: (s) => recordGroupOf(s.id),
    fields: [
      F.bi('title', 'Title', { required: true }),
      F.bitext('lead', 'Introduction'),
      F.list('stats', 'Figures', [F.text('count', 'Number'), F.text('en', 'Label (English)'), F.text('ta', 'Label (Tamil)')]),
      F.bilist('chips', 'Tags'),
      F.bi('listTitle', 'List heading'),
      F.list('items', 'Entries', [F.text('id', 'Entry ID', { required: true }), F.bi('tag', 'Tag'), F.text('count', 'Number'), F.bi('title', 'Title', { required: true }), F.bi('meta', 'Date / note'), F.json('facts', 'Facts', { help: '[{"label": {"en": "Date", "ta": "நாள்"}, "value": "06.05.2011"}]' }), F.bitext('text', 'Text'), F.bilist('chips', 'Tags'), F.strings('people', 'People (one per line)')]),
    ],
  },
  {
    id: 'newsletters',
    group: 'Newsletter',
    label: 'Volumes',
    description: 'The eighteen volumes on the Newsletter room’s bookcase.',
    mode: 'edit',
    items: () => NEWSLETTERS,
    title: (v) => `${v.label} · ${enOf(v.title)}`,
    subtitle: (v) => v.title?.ta,
    fields: [F.bi('title', 'Title', { required: true }), F.bi('period', 'Period'), F.bi('published', 'Published'), F.bi('coverArt', 'Cover picture'), F.bitext('summary', 'Summary'), F.bilist('highlights', 'Highlights', { multiline: true }), F.json('editors', 'Editors', { help: '[{"role": {"en": "Editor", "ta": "ஆசிரியர்"}, "name": {"en": "…", "ta": "…"}}]' })],
    after: () => reindexNewsletters(),
  },
  {
    id: 'instruments',
    group: 'Main Atrium',
    label: 'Instruments in the glass cases',
    description: 'The Yāzh and the Veenai shown in the atrium.',
    mode: 'edit',
    items: () => Object.values(INSTRUMENTS),
    title: (c) => c.titleEn,
    subtitle: (c) => c.titleTa,
    fields: [F.text('titleEn', 'Title (English)', { required: true }), F.text('titleTa', 'Title (Tamil)'), F.text('subtitleEn', 'Subtitle (English)'), F.text('subtitleTa', 'Subtitle (Tamil)'), F.textarea('descriptionEn', 'Description (English)', { help: 'Paragraphs separated by a blank line.' }), F.textarea('descriptionTa', 'Description (Tamil)'), F.path('image', 'Picture', 'image'), F.text('alt', 'Picture description (for screen readers)')],
  },
  {
    id: 'rooms',
    group: 'Hall of Knowledge',
    label: 'Rooms',
    description: 'The rooms’ names and descriptions (the menu, the doors and the room panels).',
    mode: 'edit',
    items: () => ROOMS,
    title: (r) => r.en,
    subtitle: (r) => r.ta,
    fields: [F.text('en', 'Name (English)', { required: true }), F.text('ta', 'Name (Tamil)', { required: true }), F.textarea('blurb', 'Description (English)'), F.textarea('blurbTa', 'Description (Tamil)')],
  },
  {
    id: 'books',
    group: 'Books',
    label: 'Book texts',
    description: 'A book’s title, subtitle, subjects, description and narrations, laid over its catalogue record (the details panel). Empty fields keep the catalogue’s text.',
    mode: 'overlay',
    // the shelf comes from publications.json: the dashboard loads it (bookShelf)
    items: () => [],
    title: (b) => b.title,
    subtitle: (b) => b.titleTa,
    fields: [F.text('titleEn', 'Title (English)'), F.text('titleTa', 'Title (Tamil)'), F.text('subtitleEn', 'Subtitle (English)'), F.text('subtitleTa', 'Subtitle (Tamil)'), F.text('subjectsEn', 'Subjects (English)'), F.text('subjectsTa', 'Subjects (Tamil)'), F.textarea('descriptionEn', 'Description (English)', { help: 'Paragraphs separated by a blank line.' }), F.textarea('descriptionTa', 'Description (Tamil)'), F.path('audioEn', 'Recorded narration (English)', 'audio'), F.path('audioTa', 'Recorded narration (Tamil)', 'audio')],
  },
]

export const collectionById = (id) => COLLECTIONS.find((c) => c.id === id) ?? null
export const idOf = (collection, item, index) => (collection.idOf ? collection.idOf(item, index) : item[collection.idKey ?? 'id'])

/* ---------- checking an entry ---------- */

const empty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(empty))

/** The first problem with `item` (or null): required fields, the id, the collection's own rules. */
export function validateItem(collection, item, { existingIds = [], isNew = false } = {}) {
  for (const f of collection.fields) {
    if (f.required && (f.type === 'bi' || f.type === 'bitext' ? empty(item[f.key]?.en) && empty(item[f.key]?.ta) : empty(item[f.key]))) return `“${f.label}” is required.`
    if (f.type === 'list' && Array.isArray(item[f.key])) {
      for (const [i, row] of item[f.key].entries()) for (const sub of f.of) if (sub.required && empty(row?.[sub.key])) return `${f.label}, entry ${i + 1}: “${sub.label}” is required.`
    }
  }
  if (collection.fields.some((f) => f.idField)) {
    if (!SLUG.test(item.id ?? '')) return 'The ID may only use lower-case letters, digits and single hyphens (e.g. new-film-2026).'
    if (isNew && existingIds.includes(item.id)) return `An entry with the ID “${item.id}” already exists.`
  }
  return collection.validate?.(item) ?? null
}

/* ---------- laying changes over the data ---------- */

// replaces an object's contents in place, so everything holding it sees the change
function replaceContents(target, next) {
  for (const k of Object.keys(target)) if (!(k in next)) delete target[k]
  Object.assign(target, next)
}
const clone = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)))

/**
 * The collection's entries with its saved changes (`entry`: { items, deleted }),
 * each tagged for the dashboard: [{ id, item, status: 'original' | 'edited' | 'new',
 * deleted }]. Pure: works on copies.
 */
export function mergedEntries(collection, entry = {}, base = collection.items()) {
  const items = entry.items ?? {}
  const deleted = new Set(entry.deleted ?? [])
  const out = base.map((item, i) => {
    const id = idOf(collection, item, i)
    return { id, item: items[id] ? clone(items[id]) : item, status: items[id] ? 'edited' : 'original', deleted: deleted.has(id) }
  })
  const known = new Set(out.map((e) => e.id))
  for (const [id, item] of Object.entries(items)) if (!known.has(id) && collection.mode === 'full') out.push({ id, item: clone(item), status: 'new', deleted: deleted.has(id) })
  return out
}

/** Lays the saved content (content.json → collections) over the site's live data, in place. */
export function applyContent(stored = {}) {
  const collections = stored.collections ?? {}
  for (const collection of COLLECTIONS) {
    const entry = collections[collection.id]
    if (!entry) continue
    try {
      if (collection.mode === 'overlay') {
        for (const [id, overlay] of Object.entries(entry.items ?? {})) {
          const clean = Object.fromEntries(Object.entries(overlay).filter(([, v]) => v !== '' && v != null))
          BOOK_TEXTS[id] = { ...BOOK_TEXTS[id], ...clean }
        }
        continue
      }
      const live = collection.items()
      const deleted = new Set(collection.mode === 'full' ? (entry.deleted ?? []) : [])
      const items = entry.items ?? {}
      const kept = []
      live.forEach((item, i) => {
        const id = idOf(collection, item, i)
        if (deleted.has(id)) return
        if (items[id]) replaceContents(item, clone(items[id]))
        kept.push(item)
      })
      if (collection.mode === 'full') {
        const known = new Set(live.map((item, i) => idOf(collection, item, i)))
        for (const [id, item] of Object.entries(items)) if (!known.has(id) && !deleted.has(id)) kept.push({ ...(collection.blank?.() ?? {}), ...clone(item) })
        // (collection.items() returns the live array for every 'full' collection)
        live.splice(0, live.length, ...kept)
      }
      collection.after?.()
    } catch (error) {
      // one bad entry must never keep the museum from opening
      console.error(`Could not apply the saved changes to ${collection.id}`, error)
    }
  }
}
