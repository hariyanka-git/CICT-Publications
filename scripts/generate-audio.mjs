// Generates the museum's spoken narrations with ElevenLabs text-to-speech and
// writes src/data/audioManifest.js, which tells the site which ones exist.
//
// Every item below is read once in English and once in Tamil, {id}-en.mp3 and {id}-ta.mp3:
//   public/audio/rooms/{place-id}-…                       (Room Guides: the atrium, the hall, each room)
//   public/audio/videos/{film-id}-…                       (Video Archive: every film, the YouTube ones too)
//   public/audio/timeline/{milestone-id}-…                (CICT's Timeline: each milestone)
//   public/audio/achievements/{id}-…                      (the Achievements room's six niches)
//   public/audio/records/{section-id}-…                   (each section of a room's record: the
//                                                          Achievements tabs, About, Audio, Books, Braille, Video)
//   public/audio/newsletters/vol-01-… … vol-18-…          (issue overviews)
//   public/audio/about/{id}-…                             (About Us: the wall, the atrium book's chapters)
//   public/audio/instruments/{id}-…                       (the atrium's glass cases: Yāzh, Veenai)
//   public/audio/books/{book-id}-…                        (Books room: each book's entry)
// The rooms in NO_NARRATION (src/data/roomAudio.js: News & Events) get nothing, not
// even a Room Guide, and are not counted as missing.
// and, once each, public/audio/audiobooks/verse-00.mp3 … (spoken introductions played
// before each recording, in Tamil then English).
//
// Every text is built from the site's own data (the modules in src/data); nothing is
// added that the data does not say. Where the data has no Tamil (or no English) for a
// line, the site's own machine translation in public/locales/ is read, as a visitor in
// that language would see it; --audit counts those narrations.
//
// Usage:
//   npm run generate:audio                       everything still missing, most-visited rooms first
//   node scripts/generate-audio.mjs --audit      what exists and what is missing, per kind (calls nothing)
//   node scripts/generate-audio.mjs --only=rooms (rooms | videos | timeline | achievements | records |
//                                                 newsletters | about | instruments | audiobooks | books; comma-separate several)
//   node scripts/generate-audio.mjs --limit=10   at most 10 new files (quick test)
//   node scripts/generate-audio.mjs --refresh    also remake narrations whose text has changed since
//   node scripts/generate-audio.mjs --force      regenerate files that already exist
//   node scripts/generate-audio.mjs --dry-run    print the texts as JSON, call nothing
//   node scripts/generate-audio.mjs --model=ID   use this model instead of eleven_v4
//   node scripts/generate-audio.mjs --concurrency=2
//   node scripts/generate-audio.mjs --manifest   only rewrite the manifest from the files on disk
//
// Needs ELEVENLABS_API_KEY in .env (or the environment). Existing files over 2 KB
// are skipped, so an interrupted run picks up where it stopped and spends nothing on
// what is already made.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'public', 'audio')
const MANIFEST = path.join(ROOT, 'src', 'data', 'audioManifest.js')

/* ---------- voice settings (fixed by the brief) ---------- */

const API = 'https://api.elevenlabs.io/v1'
const VOICE_ID = 'aTz8YI6ufQ8Yn0LP3EVa' // RAJAN - EXPRESSIVE SUSPENSE NARRATOR
const OUTPUT_FORMAT = 'mp3_44100_128'
const VOICE_SETTINGS = { stability: 1.0, similarity_boost: 0.69, style: 0.0 }
const DEFAULT_MODEL = 'eleven_v4'
const MIN_BYTES = 2048
const PACE_MS = 350 // between one worker's requests
// longer texts are read in parts (split between paragraphs) and the MP3s joined
const MAX_CHARS = 4500
// in the order they are made: if the characters run out, the most-visited are done
// (News & Events is not narrated: see NO_NARRATION)
const KINDS = ['rooms', 'welcomes', 'videos', 'timeline', 'achievements', 'records', 'newsletters', 'about', 'instruments', 'audiobooks', 'books']
// Hindi is read only for these (the atrium's floating book and the room welcomes):
// everything else is English and Tamil
const HINDI_SCOPE = { about: true, welcomes: true }
// the kinds read in English and in Tamil ({id}-en.mp3, {id}-ta.mp3)
const PAIR_KINDS = KINDS.filter((k) => k !== 'audiobooks')

/* ---------- arguments and environment ---------- */

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=')
    return [k, v ?? true]
  }),
)
const FORCE = !!args.force
const DRY = !!args['dry-run']
const LIMIT = args.limit ? Number(args.limit) : Infinity
const CONCURRENCY = Math.max(1, Number(args.concurrency ?? 2))
const ONLY = args.only ? String(args.only).split(',') : KINDS
for (const k of ONLY) if (!KINDS.includes(k)) fail(`Unknown --only value "${k}". Use one of: ${KINDS.join(', ')}`)

function loadEnv() {
  const file = path.join(ROOT, '.env')
  if (!existsSync(file)) return
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}

function fail(message) {
  console.error(`\n✖ ${message}`)
  process.exit(1)
}

/* ---------- the site's data ---------- */

// src/data imports its siblings without the ".js" Vite adds; let Node do the same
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
const data = (file) => import(new URL(`../src/data/${file}`, import.meta.url))
const { PUBLISHER } = await data('publicationsCatalogue.js')
const { TIMELINE, TIMELINE_LEGACY } = await data('timeline.js')
const { AUDIO_BOOKS, AUDIO_SERIES } = await data('audiobooks.js')
const { NEWSLETTERS } = await data('newsletters.js')
const { ROOMS, PLACES } = await data('rooms.js')
const { bilingual } = await data('booksData.js')
const { buildShelf, catalogueNoOf, catalogueRecord } = await data('catalogueBooks.js')
const BOOK_DETAILS = JSON.parse(readFileSync(path.join(ROOT, 'src', 'data', 'book-details.json'), 'utf8')).books
const CATALOGUE = JSON.parse(readFileSync(path.join(ROOT, 'public', 'data', 'publications.json'), 'utf8')).catalogue
const { VIDEOS, YOUTUBE_VIDEOS } = await data('videosData.js')
const { ACHIEVEMENT_ITEMS } = await data('achievementsData.js')
const { ABOUT_RECORD, AUDIO_RECORD, BOOKS_RECORD, BRAILLE_RECORD, VIDEO_RECORD } = await data('chemmozhi2024.js')
const { ABOUT_WALL } = await data('aboutRoom.js')
const { BOOK_CHAPTERS } = await data('aboutBook.js')
const { CAL_MONTHS } = await data('calendar2024.js')
const { NO_NARRATION, ROOM_ENTER_AUDIO, isNarrated } = await data('roomAudio.js')
const { LANGUAGES } = await data('languages.js')
const LANG_CODES = new Set(LANGUAGES.map((l) => l.code))
// narrations an administrator has set as ready in the dashboard (public/data/admin/audio.json):
// those languages are theirs, and nothing is generated for them
const ADMIN_READY = (() => {
  try {
    const t = JSON.parse(readFileSync(path.join(ROOT, 'public', 'data', 'admin', 'audio.json'), 'utf8')).translations ?? {}
    return new Set(Object.entries(t).flatMap(([key, langs]) => Object.entries(langs ?? {}).filter(([, e]) => e?.status === 'ready' && e.src).map(([lang]) => `${key}:${lang}`)))
  } catch {
    return new Set()
  }
})()
const { INSTRUMENTS, instrumentTexts } = await data('instruments.js')
const { textKey } = await import(new URL('../src/i18n/textKey.js', import.meta.url))

// The site's machine translations (npm run i18n:translate), by textKey of the source
// text: what a visitor reading in that language sees where the data has no text of its own.
const LOCALE = Object.fromEntries(
  ['en', 'ta', 'hi'].map((lang) => {
    const file = path.join(ROOT, 'public', 'locales', `${lang}.json`)
    return [lang, existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).content ?? {}) : {}]
  }),
)

/* ---------- making text speakable ---------- */

const TAMIL = /[஀-௿]/
const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5 }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Scholarly transliteration (Aiṅkuṟunūṟu, Tolkāppiyam) as a narrator would say it,
// roman volume numbers as digits, dates in words, and punctuation that reads well.
function speakable(text) {
  return String(text)
    .replace(/ḻ/g, 'zh')
    .replace(/Ḻ/g, 'Zh')
    .replace(/ṟṟ/g, 'tr')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .normalize('NFC')
    .replace(/\b(\d{2})\.(\d{2})\.(\d{4})\b/g, (_, d, m, y) => `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`)
    .replace(/\b(\d{1,2} [A-Z][a-z]+)\s+[-–]\s+(\d)/g, '$1 to $2')
    .replace(/Tamil\s*-\s*Brahmi/g, 'Tamil-Brahmi')
    .replace(/।(?=\s*[-–,])/g, '')
    .replace(/\b(Vol(?:ume)?|Part)\.?\s*[-–]?\s*(IV|V|I{1,3})\b/g, (_, w, n) => `${w.startsWith('Vol') ? 'Volume' : 'Part'} ${ROMAN[n]}`)
    .replace(/\s[-–]\s(IV|V|I{1,3})\b/g, (_, n) => ` ${ROMAN[n]}`)
    .replace(/([A-Za-z])–([A-Za-z])/g, '$1 to $2')
    .replace(/\s+[-–—]\s+/g, ', ')
    .replace(/\s*\(\s*/g, ', ')
    .replace(/\s*\)\s*/g, ', ')
    .replace(/&/g, 'and')
    .replace(/[[\]]/g, '')
    .replace(/[“”]/g, '"')
    .replace(/’/g, "'")
    .replace(/\s*,\s*([.;:,])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .replace(/[,\s]+$/, '')
    .trim()
}
const sentence = (s) => (!s ? s : /[.!?।]$/.test(s) ? s : `${s}.`)
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`)

// Tamil as it reads aloud: dates with the month's Tamil name (as the site writes
// them, "19 மே 2008"), ranges and dashes as pauses, brackets and quotes dropped.
const TA_MONTHS = CAL_MONTHS.ta
const EN_MONTH = new RegExp(`\\b(${MONTHS.join('|')})\\b`, 'g')
function speakableTa(text) {
  return String(text)
    .replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g, (_, d, m, y) => `${Number(d)} ${TA_MONTHS[Number(m) - 1]} ${y}`)
    .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => `${Number(d)} ${TA_MONTHS[Number(m) - 1]} ${y}`)
    .replace(EN_MONTH, (m) => TA_MONTHS[MONTHS.indexOf(m)])
    .replace(/\s+[-–—]\s+/g, ', ')
    .replace(/\s*\(\s*/g, ', ')
    .replace(/\s*\)\s*/g, ', ')
    .replace(/\s&\s/g, ' மற்றும் ')
    .replace(/[[\]“”"‘’]/g, '')
    .replace(/(^|\s)'|'(?=[\s,.;:]|$)/g, '$1')
    .replace(/\s*,\s*([.;:,])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .replace(/[,\s]+$/, '')
    .trim()
}
// The machine translation's slips in the Hindi narrations, put right as they are read
// (public/locales/hi.json is left as the translation script writes it)
const HINDI_FIXES = [
  [/सरकार द्वारा तमिल को शास्त्रीय भाषा घोषित करना।\s*भारत का\.?/g, 'भारत सरकार द्वारा तमिल को शास्त्रीय भाषा घोषित किया गया।'],
  [/केंद्रीय योजना योजना का परिचय/g, 'केंद्रीय योजना का आरंभ'],
  [/Tolkāppiyam और कैक्कम/g, 'तोल्काप्पियम और संगम'],
  [/\bCICT\b/g, 'सीआईसीटी'],
]
// Hindi as it reads aloud: dashes and brackets as pauses, the ampersand in words
const speakableHi = (text) =>
  HINDI_FIXES.reduce((s, [from, to]) => s.replace(from, to), String(text))
    .replace(/\s+[-–—]\s+/g, ', ')
    .replace(/\s*\(\s*/g, ', ')
    .replace(/\s*\)\s*/g, ', ')
    .replace(/\s&\s/g, ' और ')
    .replace(/[[\]“”"‘’]/g, '')
    .replace(/\s*,\s*([.;:,।])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .replace(/[,\s]+$/, '')
    .trim()
const speak = (lang, text) => (lang === 'ta' ? speakableTa(text) : lang === 'hi' ? speakableHi(text) : speakable(String(text).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`)))
const paras = (...parts) => parts.flat().filter(Boolean).join('\n\n')
// a milestone's year as it is read: a span of years ("2005–06") from its period
const spokenYear = (m, lang) => (m.yearLabel ? m.period[lang].replace(' – ', lang === 'ta' ? ' முதல் ' : ' to ') : String(m.year))

// A field in `lang`: { en, ta } or a plain string, from the site's machine
// translation where the data has none in that language (counted on the job).
function pick(v, lang, job) {
  if (v == null || v === '') return null
  if (typeof v === 'number') return String(v)
  if (typeof v === 'string') {
    const wrongScript = lang === 'en' ? TAMIL.test(v) : !(lang === 'ta' ? TAMIL : /[ऀ-ॿ]/).test(v) && /\p{L}{3}/u.test(v)
    return (wrongScript && machine(v, lang, job)) || v
  }
  if (v[lang]) return v[lang]
  const source = v.en ?? v.ta
  return source ? machine(source, lang, job) || source : null
}
function machine(source, lang, job) {
  const text = LOCALE[lang][textKey(source)]
  if (!text || text === source) return null
  job.machine = (job.machine ?? 0) + 1
  return text
}

// The jobs for one item, read in English and in Tamil. `build(lang, say)` returns
// the text; `say(v)` is field `v` in that language, ready to be read (or null).
function bilingualJobs(kind, id, build, langs = ['en', 'ta']) {
  return langs.map((lang) => {
    const job = { kind, id, lang, file: `${kind}/${id}-${lang}.mp3` }
    const say = (v) => {
      const text = pick(v, lang, job)
      return text ? speak(lang, text) : null
    }
    job.text = build(lang, say)
    return job
  })
}

/* ---------- the narrations ---------- */

const COLLECTION = {
  intro: { en: 'Introduction', ta: 'அறிமுகம்' },
  tolkappiyam: { en: 'Tolkappiyam', ta: 'தொல்காப்பியம்' },
  pattuppattu: { en: 'Pattuppattu', ta: 'பத்துப்பாட்டு' },
  ettuttokai: { en: 'Ettuttokai', ta: 'எட்டுத்தொகை' },
}

// A short spoken introduction, in Tamil then English, played before the
// recording itself (the recordings are the institute's own renderings and are
// kept as they are).
function audiobookText(t) {
  const series = `${AUDIO_SERIES.titleTa.replace(/\s*—\s*/, ': ')}.`
  const workEn = speakable(t.titleEn.replace(/^\d+\.\s*/, '').replace(/^Tolkappiyam\s*-\s*/, ''))
  const workTa = t.titleTa.replace(/^தொல்காப்பியம்\s*-\s*/, '').replace(/\s+-\s+/g, ', ')
  const c = COLLECTION[t.category]
  if (t.category === 'intro') {
    return `${series} ${c.ta}. ${AUDIO_SERIES.titleEn}, from the ${PUBLISHER.en}. ${c.en}. கேட்டு மகிழுங்கள்.`
  }
  return `${series} ${c.ta}: ${workTa}. ${AUDIO_SERIES.titleEn}. ${c.en}: ${workEn}. Track ${Number(t.number)}. கேட்டு மகிழுங்கள்.`
}

function newsletterText(v) {
  const head = `Chemmozhi Seithimadal, volume ${v.number}. ${speakable(v.title.en)}, the newsletter of the ${PUBLISHER.en}.`
  if (v.pending) {
    return `${head} Its gallery cover shows ${v.coverArt.en.toLowerCase()}. ${v.summary.en}`
  }
  return [
    head,
    sentence(`This issue covers ${speakable(v.period.en)}`),
    v.published && sentence(v.published.en),
    speakable(v.summary.en),
    v.highlights.length && `Highlights. ${v.highlights.map((h) => sentence(speakable(h.en))).join(' ')}`,
  ]
    .filter(Boolean)
    .join(' ')
}

// …and in Tamil, from the volume's Tamil fields
function newsletterTamil(v) {
  const head = `செம்மொழிச் செய்திமடல், இதழ் ${v.number}. ${v.title.ta}. ${PUBLISHER.ta.replace(/ம்$/, 'ச்')} செய்திமடல்.`
  if (v.pending) return `${head} இதன் அட்டையில்: ${v.coverArt.ta}. ${v.summary.ta}`
  return [head, v.period && sentence(v.period.ta), v.published && sentence(v.published.ta), v.summary.ta, v.highlights.length && `சிறப்புச் செய்திகள். ${v.highlights.map((h) => sentence(h.ta)).join(' ')}`]
    .filter(Boolean)
    .join(' ')
}

const blurb = (id) => ROOMS.find((r) => r.id === id).blurb
const ROOM_TEXT = {
  atrium: `Welcome to the virtual museum of the ${PUBLISHER.en}. This is the ${PLACES.atrium.en}. Drag to look around. Open the floating book to learn about the institute, or click the archway to enter the ${PLACES.hallway.en}, where every room of the museum begins.`,
  hallway: `You are in the ${PLACES.hallway.en}. Nine rooms open off this corridor: the Timeline, Books, Audio Books, Braille Books, Achievements, and News and Events, three on each side; the Video Archive and the Newsletter, facing each other; and About Us at the far end. Click a door to enter. You can also walk with the W, A, S, D or arrow keys, and drag to look around.`,
  timeline: `Welcome to the Timeline room. Follow the golden path across the wall through the history of the ${PUBLISHER.en}, from the declaration of Tamil as a classical language in 2004 to today: ${list(TIMELINE.map((m) => `${spokenYear(m, 'en')}, ${speakable(m.label.en)}`))}. Click any milestone to see its photographs and read its story, and use the arrow keys to move from one milestone to the next.`,
  books: `Welcome to the Books room. ${blurb('books')} Click a book to open its details.`,
  audio: `Welcome to the Audio Books room. Listen to ${AUDIO_SERIES.titleEn}: ${AUDIO_BOOKS.length} recordings of Tolkappiyam, Pattuppattu and Ettuttokai, read, articulated and sung in the traditional manner. Choose a collection, then click a card, or press the medallion on the pedestal to play.`,
  braille: `Welcome to the Braille Books room. Here you will find Braille editions of classical Tamil works, made for visually challenged readers.`,
  achievements: `Welcome to the Achievements room. Explore milestones in the institute's history, drawn from its publications. Select an achievement on the walls to read more, or open the room's record for the institute's twelve academic wings, its primary projects, the Presidential Awards, the Kalaignar M. Karunanidhi Classical Tamil Endowment Award, and its research fellowships.`,
  newsletter: `Welcome to the Newsletter room. All ${NEWSLETTERS.length} volumes of Chemmozhi Seithimadal, the institute's newsletter, stand on an illuminated bookcase. Open any volume for its summary and highlights, and listen to its spoken overview.`,
  videos: `Welcome to the Video Archive. Watch films about the institute and classical Tamil on the auditorium's big screen, beginning with the official introduction to the ${PUBLISHER.en}, followed by Kallanai and Sangam. Below them are ${YOUTUBE_VIDEOS.length} more of the institute's films on its YouTube channel: the Presidential Awards ceremony, Mutthollayiram, traditional Tamil technology, and scenes from Akananuru and the classical Tamil visual episodes. Each of those opens on YouTube. Choose a film to begin.`,
  about: `Welcome to About Us. Learn about the ${PUBLISHER.en}, its work, and how to reach it.`,
}

// The same guides in Tamil.
const PUBLISHER_OF = PUBLISHER.ta.replace(/ம்$/, 'த்தின்') // செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின்
const ROOM_TEXT_TA = {
  atrium: `${PUBLISHER_OF} மெய்நிகர் அருங்காட்சியகத்திற்கு உங்களை வரவேற்கிறோம். இது ${PLACES.atrium.ta}. சுற்றிலும் பார்க்கத் திரையை இழுத்து நகர்த்துங்கள். நிறுவனத்தைப் பற்றி அறிய மிதக்கும் நூலைத் திறங்கள்; அல்லது அருங்காட்சியகத்தின் எல்லா அரங்குகளும் தொடங்கும் அறிவுக் கூடத்திற்குள் செல்ல வளைவாயிலைச் சொடுக்குங்கள்.`,
  hallway: `நீங்கள் இப்போது ${PLACES.hallway.ta} பகுதியில் இருக்கிறீர்கள். இந்த நடைக்கூடத்திலிருந்து ஒன்பது அரங்குகள் திறக்கின்றன. காலவரிசை, நூல்கள், ஒலிப் புத்தகங்கள், பிரெய்லி நூல்கள், சாதனைகள், செய்திகள் மற்றும் நிகழ்வுகள் ஆகிய அரங்குகள் இருபுறமும் மும்மூன்றாக உள்ளன. வீடியோக்கள் அரங்கும் செய்திமடல் அரங்கும் ஒன்றையொன்று நோக்கி அமைந்துள்ளன. கடைசியில் எங்களைப் பற்றி அரங்கு உள்ளது. ஓர் அரங்கிற்குள் நுழைய அதன் கதவைச் சொடுக்குங்கள். W, A, S, D அல்லது அம்புக்குறி விசைகளால் நடக்கலாம்; சுற்றிலும் பார்க்கத் திரையை இழுக்கலாம்.`,
  timeline: `காலவரிசை அரங்கிற்கு வரவேற்கிறோம். சுவரின் குறுக்கே செல்லும் பொன்னிறப் பாதையைப் பின்தொடர்ந்து, 2004இல் தமிழ் செம்மொழியாக அறிவிக்கப்பட்டது முதல் இன்றுவரையிலான ${PUBLISHER_OF} வரலாற்றை அறியுங்கள்: ${TIMELINE.map((m) => `${spokenYear(m, 'ta')}, ${speakableTa(m.label.ta)}`).join('; ')}. ஒவ்வொரு மைல்கல்லின் படங்களையும் வரலாற்றையும் காண அதைச் சொடுக்குங்கள்; அம்புக்குறி விசைகளால் ஒரு மைல்கல்லிலிருந்து அடுத்ததற்குச் செல்லலாம்.`,
  books: `நூல்கள் அரங்கிற்கு வரவேற்கிறோம். கண்ணாடி அடுக்குகளில் உள்ள நிறுவனத்தின் படவிளக்க நூற்பட்டியலைப் பார்வையிட்டு, ஒவ்வொரு நூலின் விவரங்களையும் படியுங்கள். ஒரு நூலின் விவரங்களைத் திறக்க அதைச் சொடுக்குங்கள்.`,
  audio: `ஒலிப் புத்தகங்கள் அரங்கிற்கு வரவேற்கிறோம். இங்கு ${speakableTa(AUDIO_SERIES.titleTa)} தொகுப்பைக் கேட்கலாம்: தொல்காப்பியம், பத்துப்பாட்டு, எட்டுத்தொகை ஆகியவற்றின் ${AUDIO_BOOKS.length} பதிவுகள், மரபு முறையில் படிக்கப்பட்டும் ஒலிக்கப்பட்டும் இசைக்கப்பட்டும் உள்ளன. ஒரு தொகுப்பைத் தேர்ந்தெடுத்து ஓர் அட்டையைச் சொடுக்குங்கள்; அல்லது பீடத்தின் மீதுள்ள பதக்கத்தை அழுத்திக் கேளுங்கள்.`,
  braille: `பிரெய்லி நூல்கள் அரங்கிற்கு வரவேற்கிறோம். பார்வை மாற்றுத்திறனாளி வாசகர்களுக்காக உருவாக்கப்பட்ட செவ்வியல் தமிழ் நூல்களின் பிரெய்லி பதிப்புகளை இங்குக் காணலாம்.`,
  achievements: `சாதனைகள் அரங்கிற்கு வரவேற்கிறோம். நிறுவனத்தின் வெளியீடுகளிலிருந்து தொகுக்கப்பட்ட அதன் வரலாற்றுச் சாதனைகளை இங்கு அறியலாம். மேலும் அறியச் சுவர்களில் உள்ள ஒரு சாதனையைத் தேர்ந்தெடுங்கள்; அல்லது நிறுவனத்தின் 12 புலங்கள், முதன்மைத் திட்டப் பணிகள், குடியரசுத் தலைவர் விருதுகள், கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் அறக்கட்டளை விருது, ஆய்வு உதவித்தொகைகள் ஆகியவற்றை அறிய இந்த அரங்கின் பதிவேட்டைத் திறங்கள்.`,
  newsletter: `செய்திமடல் அரங்கிற்கு வரவேற்கிறோம். நிறுவனத்தின் செய்திமடலான செம்மொழிச் செய்திமடலின் ${NEWSLETTERS.length} இதழ்களும் ஒளியூட்டப்பட்ட நூலடுக்கில் உள்ளன. எந்த இதழையும் திறந்து அதன் சுருக்கத்தையும் சிறப்புச் செய்திகளையும் படிக்கலாம்; அதன் ஒலி அறிமுகத்தையும் கேட்கலாம்.`,
  videos: `வீடியோக்கள் அரங்கிற்கு வரவேற்கிறோம். ${PUBLISHER_OF} அதிகாரப்பூர்வ அறிமுகக் காணொளி தொடங்கி, கல்லணை, சங்கம் ஆகிய காணொளிகளை அரங்கின் பெரிய திரையில் காணலாம். அவற்றின் கீழே நிறுவனத்தின் யூடியூப் அலைவரிசையில் உள்ள மேலும் ${YOUTUBE_VIDEOS.length} காணொளிகள் உள்ளன: குடியரசுத்தலைவர் விருதுகள் வழங்கும் விழா, முத்தொள்ளாயிரம், மரபுவழித் தொழில்நுட்பம், அகநானூற்றுக் காட்சிகள், செம்மொழித் தமிழ் இலக்கியக் காட்சித் தொடர் ஆகியவை. அவை ஒவ்வொன்றும் யூடியூபில் திறக்கும். தொடங்க ஒரு காணொளியைத் தேர்ந்தெடுங்கள்.`,
  about: `எங்களைப் பற்றி அரங்கிற்கு வரவேற்கிறோம். ${PUBLISHER_OF} பணிகளையும், நிறுவனத்தைத் தொடர்புகொள்ளும் வழிகளையும் இங்கு அறியலாம்.`,
}

/* ---------- the rooms' content, English and Tamil ---------- */

const HEADINGS = {
  en: { history: 'History', events: 'Key events', highlights: 'Highlights' },
  ta: { history: 'வரலாறு', events: 'முக்கிய நிகழ்வுகள்', highlights: 'சிறப்பம்சங்கள்' },
}

// Video Archive: a film's title, category and description
const filmJobs = (v) =>
  bilingualJobs('videos', v.id, (lang, say) => paras(sentence(say(lang === 'ta' ? v.titleTa : v.titleEn)), sentence(say(v.category)), say({ en: v.blurb, ta: v.blurbTa })))

// CICT's Timeline: a milestone's year, title, date, summary, and its story and key
// events where it has them (a span of years, "2005–06", is read from its period);
// the last milestone closes with "Continuing the Legacy"
const milestoneJobs = (m, i, all) =>
  bilingualJobs('timeline', m.id, (lang, say) =>
    paras(
      `${spokenYear(m, lang)}. ${sentence(say(m.title))}`,
      sentence(say(m.date)),
      say(m.summary),
      m.story?.length ? [`${HEADINGS[lang].history}.`, ...m.story.map((p) => sentence(say(p)))] : [],
      m.highlights?.length ? [`${HEADINGS[lang].events}.`, ...m.highlights.map((h) => sentence(`${say(h.date)}, ${say(h)}`))] : [],
      i === all.length - 1 ? [sentence(say(TIMELINE_LEGACY.title)), say(TIMELINE_LEGACY.text)] : [],
    ),
  )

// Achievements: one of the room's achievements, as its popup shows it (its figures and
// key facts are left to the page: they are mostly lists of names and numbers)
const nicheJobs = (a) =>
  bilingualJobs('achievements', a.id, (lang, say) =>
    paras(
      sentence(say(a.title)?.replace(/^\d+\.\s*/, '')),
      sentence(say(a.achievement)),
      say(a.description),
    ),
  )

// A section of a room's record (RecordSections.jsx): its title, lead, figures,
// list and items (names of people are left to the page)
function recordItem(it, say) {
  return [
    it.tag && sentence(say(it.tag)),
    sentence([it.count, say(it.title)].filter(Boolean).join(' ')),
    it.meta && sentence(say(it.meta)),
    ...(it.facts ?? []).map(({ label, value }) => sentence(`${say(label)}: ${say(value)}`)),
    it.text && sentence(say(it.text)),
    it.chips?.length && sentence(it.chips.map(say).join(', ')),
  ]
    .filter(Boolean)
    .join(' ')
}
// (the About Us record has no narration: roomAudio.js, NO_NARRATION_ITEMS)
const RECORD_SECTIONS = [...ABOUT_RECORD, ...AUDIO_RECORD, ...BOOKS_RECORD, ...BRAILLE_RECORD, ...VIDEO_RECORD].filter((s) => isNarrated('records', s.id))
const recordJobs = (s) =>
  bilingualJobs('records', s.id, (lang, say) => {
    const stat = (x) => {
      const label = say(x)
      return label.includes(x.count) ? label : `${x.count} ${label}`
    }
    return paras(
      sentence(say(s.title)),
      s.lead && sentence(say(s.lead)),
      s.stats?.length && sentence(s.stats.map(stat).join(', ')),
      s.chips?.length && sentence(s.chips.map(say).join(', ')),
      s.items?.length && s.listTitle && sentence(say(s.listTitle)),
      (s.items ?? []).map((it) => recordItem(it, say)),
    )
  })

// About Us: the wall in the About room, and each chapter of the atrium's floating
// book: those also in Hindi (HINDI_SCOPE), read from the English pages through the
// site's Hindi translation
const aboutJobs = () => [
  ...bilingualJobs('about', 'wall', (lang, say) => paras(sentence(say(ABOUT_WALL.name)), sentence(say(ABOUT_WALL.status)), sentence(say(ABOUT_WALL[lang].title)), ABOUT_WALL[lang].paragraphs.map((p) => sentence(say(p))))),
  ...BOOK_CHAPTERS.flatMap((ch) =>
    bilingualJobs(
      'about',
      `chapter-${ch.id}`,
      (lang, say) =>
        paras(
          (ch[lang] ?? ch.en).map((b) => {
            if (b.type === 'event') return sentence(`${say(b.date)}, ${say(b.text)}`)
            if (b.type === 'rooms') return sentence(ROOMS.map((r) => say(lang === 'ta' ? r.ta : r.en)).join(', '))
            return b.text ? sentence(say(b.text)) : null
          }),
        ),
      HINDI_SCOPE.about ? ['en', 'ta', 'hi'] : undefined,
    ),
  ),
]

// The rooms' spoken welcomes on arriving (roomAudio.js: ROOM_ENTER_AUDIO), in English,
// Tamil and Hindi, played in the visitor's language (AudioManager.playRoomEnterAudio);
// News & Events (NO_NARRATION) keeps its recorded welcome only.
const welcomeJobs = () =>
  Object.entries(ROOM_ENTER_AUDIO)
    .filter(([room]) => !NO_NARRATION.has(room))
    .flatMap(([room, w]) => bilingualJobs('welcomes', room, (lang, say) => sentence(say({ en: w.titleEn, ta: w.titleTa, hi: w.titleHi })), HINDI_SCOPE.welcomes ? ['en', 'ta', 'hi'] : undefined))


// The Books room: a book's title, subtitle, people and full description, once
// in English (the catalogue's text or its translation) and once in Tamil.
const latinNames = (list) => (list ?? []).filter((n) => !TAMIL.test(n)).map((n) => speakable(n).replace(/\.$/, ''))
const tamilNames = (list) =>
  (list ?? [])
    .filter((n) => TAMIL.test(n))
    .map((n) => n.slice(n.search(TAMIL)).replace(/\.$/, ''))

function bookEnglish(b) {
  const { en } = bilingual(b)
  const credits = [
    ['By', latinNames(b.authors)],
    ['Edited by', latinNames(b.editors)],
    ['Translated by', latinNames(b.translators)],
  ]
    .filter(([, names]) => names.length)
    .map(([role, names]) => `${role} ${list(names)}.`)
  return [en.title && sentence(speakable(en.title)), en.gloss && sentence(speakable(en.gloss)), en.subtitle && sentence(speakable(en.subtitle)), ...credits, ...en.description.map((p) => sentence(speakable(p)))].filter(Boolean).join('\n\n')
}

function bookTamil(b) {
  const { en, ta } = bilingual(b)
  // names in Tamil where the catalogue gives them, else as it gives them
  const names = (list) => (tamilNames(list).length ? tamilNames(list) : latinNames(list))
  const credits = [
    ['ஆசிரியர்', names(b.authors)],
    ['பதிப்பாசிரியர்', names(b.editors)],
    ['மொழிபெயர்ப்பாளர்', names(b.translators)],
  ]
    .filter(([, n]) => n.length)
    .map(([role, n]) => `${role}: ${n.join(', ')}.`)
  const title = ta.title ?? (en.title && speakable(en.title))
  // a book the catalogue describes only in English is announced, not described
  const imprint = ta.description.length ? null : `${PUBLISHER.ta} வெளியிட்ட நூல்.`
  return [title && sentence(title), ta.subtitle && sentence(ta.subtitle), ...credits, imprint, ...ta.description.map(sentence)].filter(Boolean).join('\n\n')
}

/* ---------- the jobs ---------- */

const JOBS = {
  // each Room Guide in English and in Tamil
  rooms: () =>
    Object.keys(ROOM_TEXT)
      .filter((id) => !NO_NARRATION.has(id))
      .flatMap((id) => bilingualJobs('rooms', id, (lang) => (lang === 'ta' ? ROOM_TEXT_TA : ROOM_TEXT)[id])),
  welcomes: welcomeJobs,
  videos: () => [...VIDEOS, ...YOUTUBE_VIDEOS].flatMap(filmJobs),
  timeline: () => TIMELINE.flatMap(milestoneJobs),
  achievements: () => ACHIEVEMENT_ITEMS.flatMap(nicheJobs),
  records: () => RECORD_SECTIONS.flatMap(recordJobs),
  about: aboutJobs,
  // the atrium's glass cases: the instrument's name, kind and description
  instruments: () =>
    Object.values(INSTRUMENTS).flatMap((c) =>
      bilingualJobs('instruments', c.id, (lang, say) => {
        const text = instrumentTexts(c)[lang]
        return paras(sentence(say(text.title)), sentence(say(text.subtitle)), text.description.map((p) => sentence(say(p))))
      }),
    ),
  audiobooks: () => AUDIO_BOOKS.map((t) => ({ kind: 'audiobooks', id: t.id, file: `audiobooks/${t.id}.mp3`, text: audiobookText(t) })),
  // each volume read in English and in Tamil
  newsletters: () =>
    NEWSLETTERS.flatMap((v) => [
      { kind: 'newsletters', id: v.id, lang: 'en', file: `newsletters/${v.id}-en.mp3`, text: newsletterText(v) },
      { kind: 'newsletters', id: v.id, lang: 'ta', file: `newsletters/${v.id}-ta.mp3`, text: newsletterTamil(v) },
    ]),
  // the room's whole shelf (every catalogue title once, in catalogue order, and the
  // room's own books), English then Tamil for each. A room book is read from its
  // own record as before; a catalogue-only title (pub-…) from its catalogue record.
  books: () =>
    buildShelf(CATALOGUE).flatMap(({ id }) => {
      const book = id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(id)) : BOOK_DETAILS[id]
      if (!book) return []
      return [
        { kind: 'books', id, lang: 'en', file: `books/${id}-en.mp3`, text: bookEnglish(book) },
        { kind: 'books', id, lang: 'ta', file: `books/${id}-ta.mp3`, text: bookTamil(book) },
      ]
    }),
}

// Every job of the kinds asked for, each file once (two ids for one file would be a
// mistake in the data, so it stops here rather than overwrite one with the other).
function allJobs(kinds) {
  const jobs = kinds.flatMap((k) => JOBS[k]())
  const seen = new Set()
  for (const j of jobs) {
    if (seen.has(j.file)) fail(`Two narrations would be written to ${j.file}: give the items different ids.`)
    seen.add(j.file)
    if (!j.text?.trim()) fail(`${j.file} has no text to read.`)
  }
  return jobs
}

// The Room Guides were single English files, rooms/{id}.mp3: one made from today's
// English text becomes rooms/{id}-en.mp3 (nothing is spent on making it again).
async function adoptSingleRoomFiles(jobs) {
  let n = 0
  for (const job of jobs.filter((j) => j.kind === 'rooms' && j.lang === 'en')) {
    const old = `rooms/${job.id}.mp3`
    if (exists(job.file) || !exists(old) || state[old] !== textHash(job.text)) continue
    await renameWhenFree(path.join(OUT, old), path.join(OUT, job.file))
    state[job.file] = state[old]
    delete state[old]
    n++
  }
  if (n) await saveState()
  return n
}

const exists = (file) => {
  try {
    return statSync(path.join(OUT, file)).size > MIN_BYTES
  } catch {
    return false
  }
}

// What text each MP3 was made from (a hash per file). A file on disk is kept as it
// is, so no characters are spent making it again; with --refresh, a narration whose
// text has changed since (a new translation, for instance) is made again. A file
// with no record is taken to be current (see --seed-state).
const STATE = path.join(ROOT, 'scripts', 'audio-state.json')
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {}
const textHash = (text) => createHash('sha1').update(text).digest('hex').slice(0, 16)
const REFRESH = !!args.refresh
const changed = (job) => exists(job.file) && (state[job.file] ?? textHash(job.text)) !== textHash(job.text)
// (a language the administrator has given its own ready recording counts as done)
const current = (job) => ADMIN_READY.has(`${job.kind}:${job.id}:${job.lang}`) || (exists(job.file) && !(REFRESH && changed(job)))
const saveState = () => writeFile(STATE, `${JSON.stringify(state, null, 1)}\n`)

/* ---------- ElevenLabs ---------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function api(pathname, init = {}) {
  return fetch(`${API}${pathname}`, { ...init, headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, ...init.headers } })
}

async function errorText(res) {
  const body = await res.text().catch(() => '')
  try {
    const j = JSON.parse(body)
    const d = j.detail ?? j
    return typeof d === 'string' ? d : (d.message ?? JSON.stringify(d))
  } catch {
    return body.slice(0, 300)
  }
}

// Characters left this billing period, or null where the key may not read it.
async function quota() {
  const res = await api('/user/subscription')
  if (!res.ok) return null
  const s = await res.json()
  return { used: s.character_count, limit: s.character_limit, tier: s.tier }
}

// eleven_v4 if the account has it; otherwise the model named "Eleven v4".
async function resolveModel(wanted) {
  const res = await api('/models')
  const problem = res.ok ? '' : await errorText(res)
  // a key restricted to text-to-speech may not list models: use the one asked for
  if (/missing the permission/i.test(problem)) {
    console.log(`  (this key may not list models; using "${wanted}" as given)`)
    return wanted
  }
  // 400 here is ElevenLabs' answer to a key ID pasted in place of the key itself
  if (res.status === 401 || res.status === 400) fail(`ElevenLabs rejected the API key (${res.status}): ${problem}`)
  if (!res.ok) {
    console.warn(`  (could not list models: ${res.status}; trying "${wanted}" as given)`)
    return wanted
  }
  const models = await res.json()
  const tts = models.filter((m) => m.can_do_text_to_speech !== false)
  if (tts.some((m) => m.model_id === wanted)) return wanted
  if (wanted === DEFAULT_MODEL) {
    const v4 = tts.find((m) => /eleven\s*v4/i.test(m.name ?? '') || /(^|_)v4($|_)/.test(m.model_id))
    if (v4) {
      console.log(`  "${wanted}" is listed as "${v4.name}" → ${v4.model_id}`)
      return v4.model_id
    }
  }
  fail(`Model "${wanted}" is not available to this account. Text-to-speech models it has:\n${tts.map((m) => `    ${m.model_id.padEnd(28)} ${m.name}`).join('\n')}\n  Re-run with --model=<id> to choose one.`)
}

// Splits a long text between paragraphs (or, for a very long paragraph, between
// sentences) into parts of at most MAX_CHARS.
function chunks(text) {
  if (text.length <= MAX_CHARS) return [text]
  const pieces = text.split(/\n\s*\n/).flatMap((p) => (p.length <= MAX_CHARS ? [p] : p.match(/[^.!?।]+[.!?।]+["'”]?\s*|[^.!?।]+$/g)))
  const out = []
  let current = ''
  for (const piece of pieces) {
    if (current && current.length + piece.length + 2 > MAX_CHARS) {
      out.push(current.trim())
      current = ''
    }
    current += `${piece}\n\n`
  }
  if (current.trim()) out.push(current.trim())
  return out
}

// Reads a text of any length: one request per part, the MP3s joined end to end.
async function synthesize(text, model) {
  const parts = []
  for (const [i, part] of chunks(text).entries()) {
    if (i) await sleep(PACE_MS)
    parts.push(await synthesizeOne(part, model))
  }
  return Buffer.concat(parts)
}

async function synthesizeOne(text, model) {
  const body = JSON.stringify({ text, model_id: model, voice_settings: VOICE_SETTINGS })
  for (let attempt = 1; ; attempt++) {
    let res
    try {
      res = await api(`/text-to-speech/${VOICE_ID}?output_format=${OUTPUT_FORMAT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body,
      })
    } catch (error) {
      // a dropped connection is worth another try, like a 5xx
      if (attempt >= 6) throw error
      const wait = Math.min(60_000, 1000 * 2 ** attempt)
      console.warn(`    network error (${error.cause?.code ?? error.message}), retrying in ${(wait / 1000).toFixed(0)} s (attempt ${attempt}/5)`)
      await sleep(wait)
      continue
    }
    if (res.ok) return Buffer.from(await res.arrayBuffer())
    // 409: the voice is still being added to the account (its first requests) — it passes
    const retriable = res.status === 429 || res.status === 409 || res.status >= 500
    const message = await errorText(res)
    // out of characters is final, however often it is asked
    if (!retriable || attempt >= 6 || /quota/i.test(message)) {
      const error = new Error(`${res.status} ${message}`)
      error.status = res.status
      throw error
    }
    const after = Number(res.headers.get('retry-after'))
    const wait = after > 0 ? after * 1000 : Math.min(60_000, 1000 * 2 ** attempt) + Math.random() * 500
    console.warn(`    ${res.status}, retrying in ${(wait / 1000).toFixed(1)} s (attempt ${attempt}/5)`)
    await sleep(wait)
  }
}

// Windows won't rename over a file that is open: the dev server keeps a read handle
// on an MP3 whose streaming the browser left unfinished. Deleting the old file first
// frees its name at once (the reader keeps its handle to the old data), so the new
// one can take its place; failing that, wait for the file to be let go.
async function renameWhenFree(from, to) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(from, to)
    } catch (error) {
      if (['EPERM', 'EACCES'].includes(error.code) && attempt === 1) {
        try {
          await rm(to, { force: true })
          return await rename(from, to)
        } catch {
          // still held: fall through to waiting
        }
      }
      if (!['EPERM', 'EBUSY', 'EACCES'].includes(error.code) || attempt >= 12) {
        if (error.code === 'EPERM') error.message += ` (is ${path.basename(to)} open, e.g. playing in a browser?)`
        throw error
      }
      await sleep(5000)
    }
  }
}

// The first MPEG frame's sample rate and bit rate (after any ID3 tag).
function mp3Format(buf) {
  let i = 0
  if (buf.subarray(0, 3).toString() === 'ID3') i = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9])
  for (; i < buf.length - 4; i++) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xe0) !== 0xe0) continue
    const version = (buf[i + 1] >> 3) & 3 // 3: MPEG-1
    const layer = (buf[i + 1] >> 1) & 3 // 1: Layer III
    const bitrateIdx = buf[i + 2] >> 4
    const rateIdx = (buf[i + 2] >> 2) & 3
    if (version !== 3 || layer !== 1 || bitrateIdx === 15 || rateIdx === 3) continue
    const kbps = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][bitrateIdx]
    const hz = [44100, 48000, 32000][rateIdx]
    return { hz, kbps }
  }
  return null
}

/* ---------- the manifest ---------- */

// Lists every narration on disk (whatever this run touched), so the site only
// offers what exists.
async function writeManifest() {
  const scan = (dir, toKey) => {
    const full = path.join(OUT, dir)
    if (!existsSync(full)) return {}
    const entries = readdirSync(full)
      .filter((f) => f.endsWith('.mp3') && statSync(path.join(full, f)).size > MIN_BYTES)
      .sort()
      .map((f) => [toKey(f.replace(/\.mp3$/, '')), `/audio/${dir}/${f}`])
    return Object.fromEntries(entries)
  }
  const manifest = { audiobooks: scan('audiobooks', (name) => name) }
  // two narrations per item, English and Tamil: { [id]: { en, ta } }
  const pairs = (dir) => {
    const out = {}
    for (const [name, url] of Object.entries(scan(dir, (n) => n))) {
      const m = name.match(/^(.+)-([a-z]{2,3}(?:-[a-z]+)?)$/)
      if (m && LANG_CODES.has(m[2])) (out[m[1]] ??= {})[m[2]] = url
    }
    return out
  }
  const narrations = Object.fromEntries(PAIR_KINDS.map((k) => [k, pairs(k)]))
  const json = (o) => JSON.stringify(o, null, 2).replace(/"(\d+)":/g, '$1:')
  const files = (o) => Object.values(o).reduce((n, b) => n + Object.keys(b).length, 0)
  const counts = [`audiobooks ${Object.keys(manifest.audiobooks).length}`, ...PAIR_KINDS.map((k) => `${k} ${files(narrations[k])}`)].join(', ')
  const source = `// Generated by scripts/generate-audio.mjs: do not edit by hand.
// The ElevenLabs narrations in public/audio/ (voice: Rajan). The audio books'
// spoken introductions by track id (verse-00 …); everything else read in English
// and in Tamil, by kind and content id: rooms (Room Guides, by place id), videos,
// timeline, achievements, records (record sections), newsletters, about, instruments
// and books (News & Events has none). Only files that exist are listed.
// ${counts}.

export const AUDIO_MANIFEST = ${json(manifest)}

export const narrationFor = (kind, id) => AUDIO_MANIFEST[kind]?.[id] ?? null

export const NARRATIONS = ${json(narrations)}

/** An item's narrations, { en, ta } (either may be missing), or null. */
export const narrationPair = (kind, id) => NARRATIONS[kind]?.[id] ?? null

export const BOOK_AUDIO = NARRATIONS.books

/** A Books-room book's narration in \`lang\` ('en' | 'ta'), or null. */
export const getBookAudioUrl = (bookId, lang) => BOOK_AUDIO[bookId]?.[lang] ?? null

export const NEWSLETTER_AUDIO = NARRATIONS.newsletters

/** A newsletter volume's narration (\`volumeId\`: 'vol-01' …) in \`lang\` ('en' | 'ta'), or null. */
export const getNewsletterAudioUrl = (volumeId, lang) => NEWSLETTER_AUDIO[volumeId]?.[lang] ?? null
`
  const previous = existsSync(MANIFEST) ? await readFile(MANIFEST, 'utf8') : ''
  if (previous !== source) await writeFile(MANIFEST, source)
  return counts
}

/* ---------- run ---------- */

async function main() {
  if (args.manifest) {
    console.log(`manifest: ${await writeManifest()}`)
    return
  }
  const all = allJobs(ONLY)
  const adopted = DRY ? 0 : await adoptSingleRoomFiles(all)
  if (adopted) console.log(`  ${adopted} English Room Guide(s) renamed to rooms/{id}-en.mp3`)
  // what is made and what is missing, per kind and language
  if (args.audit) {
    console.log(`${'kind'.padEnd(14)}${'items'.padStart(6)}${'en ✓'.padStart(7)}${'ta ✓'.padStart(7)}${'hi ✓'.padStart(7)}${'missing'.padStart(9)}${'chars to make'.padStart(15)}${'  machine-translated lines'}`)
    let totalChars = 0
    let totalMissing = 0
    for (const kind of ONLY) {
      const jobs = all.filter((j) => j.kind === kind)
      const todo = jobs.filter((j) => !current(j))
      const made = (lang) => jobs.filter((j) => j.lang === lang && current(j)).length
      const chars = todo.reduce((n, j) => n + j.text.length, 0)
      const mt = jobs.filter((j) => j.machine)
      totalChars += chars
      totalMissing += todo.length
      const items = new Set(jobs.map((j) => j.id)).size
      console.log(`${kind.padEnd(14)}${String(items).padStart(6)}${String(kind === 'audiobooks' ? made(undefined) : made('en')).padStart(7)}${String(kind === 'audiobooks' ? '–' : made('ta')).padStart(7)}${String(jobs.some((j) => j.lang === 'hi') ? made('hi') : '–').padStart(7)}${String(todo.length).padStart(9)}${chars.toLocaleString().padStart(15)}  ${mt.length ? `${mt.length} narration(s)` : ''}`)
    }
    console.log(`\n${totalMissing} narrations to make, ${totalChars.toLocaleString()} characters`)
    if (args.audit === 'machine') for (const j of all.filter((x) => x.machine)) console.log(`  ${j.file}: ${j.machine} line(s) from the site's machine translation`)
    return
  }
  // records the text of every MP3 already on disk as the one it was made from
  if (args['seed-state']) {
    let n = 0
    for (const job of all) if (exists(job.file) && !state[job.file]) (state[job.file] = textHash(job.text)), n++
    await saveState()
    console.log(`recorded the text of ${n} existing narration(s) in scripts/audio-state.json`)
    return
  }
  if (DRY) {
    console.log(JSON.stringify(all.map(({ file, text }) => ({ file, chars: text.length, text })), null, 2))
    console.error(`${all.length} narrations, ${all.reduce((n, j) => n + j.text.length, 0)} characters`)
    return
  }

  loadEnv()
  if (!process.env.ELEVENLABS_API_KEY) fail('ELEVENLABS_API_KEY is not set. Add it to .env in the project root.')

  // missing, or made from a text that has changed since
  const stale = all.filter((j) => FORCE || !current(j))
  const todo = stale.slice(0, LIMIT)
  const chars = todo.reduce((n, j) => n + j.text.length, 0)
  const remade = stale.filter((j) => exists(j.file)).length
  const outdated = all.filter(changed).length
  console.log(`ElevenLabs narration · voice ${VOICE_ID} · ${OUTPUT_FORMAT}`)
  console.log(`  ${all.length} narrations in ${ONLY.join(', ')}; ${all.length - stale.length} up to date; ${stale.length} to make${remade ? ` (${remade} of them because their text changed)` : ''}; this run: ${todo.length} (${chars.toLocaleString()} characters)`)
  if (outdated && !REFRESH && !FORCE) console.log(`  (${outdated} existing narration(s) were made from an older text and are kept; --refresh would make them again)`)

  if (!todo.length) {
    console.log(`  manifest: ${await writeManifest()}`)
    return
  }

  const q = await quota()
  if (q) {
    const left = q.limit - q.used
    console.log(`  account: ${q.tier}, ${left.toLocaleString()} of ${q.limit.toLocaleString()} characters left this period`)
    if (left < chars && !args['ignore-quota']) fail(`This run needs about ${chars.toLocaleString()} characters but only ${left.toLocaleString()} are left. Use --only / --limit to do part of it, or --ignore-quota to try anyway.`)
  }

  const model = await resolveModel(String(args.model ?? DEFAULT_MODEL))
  console.log(`  model: ${model} · stability ${VOICE_SETTINGS.stability} · similarity ${VOICE_SETTINGS.similarity_boost} · style ${VOICE_SETTINGS.style}\n`)

  let done = 0
  let used = 0
  const failures = []
  const queue = [...todo]
  let fatal = null

  async function worker() {
    while (queue.length && !fatal) {
      const job = queue.shift()
      const target = path.join(OUT, job.file)
      try {
        const audio = await synthesize(job.text, model)
        if (audio.length <= MIN_BYTES) throw new Error(`only ${audio.length} bytes came back`)
        const fmt = mp3Format(audio)
        if (!fmt || fmt.hz !== 44100 || fmt.kbps !== 128) throw new Error(`unexpected audio format ${fmt ? `${fmt.hz} Hz, ${fmt.kbps} kbps` : '(not MP3)'}`)
        await mkdir(path.dirname(target), { recursive: true })
        // written whole or not at all, so an interrupted run never leaves a broken file
        await writeFile(`${target}.tmp`, audio)
        await renameWhenFree(`${target}.tmp`, target)
        state[job.file] = textHash(job.text)
        await saveState()
        done++
        used += job.text.length
        console.log(`  ✓ [${String(done + failures.length).padStart(3)}/${todo.length}] ${job.file}  ${(audio.length / 1024).toFixed(0)} KB`)
      } catch (error) {
        await rm(`${target}.tmp`, { force: true })
        failures.push({ file: job.file, error: error.message })
        console.error(`  ✖ [${String(done + failures.length).padStart(3)}/${todo.length}] ${job.file}  ${error.message}`)
        // a bad key, model or empty quota fails every request alike: stop
        if (error.status === 401 || error.status === 400 || error.status === 402 || error.status === 422 || /quota/i.test(error.message)) fatal = error
      }
      // polite pacing between requests
      if (queue.length) await sleep(PACE_MS)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker))

  const counts = await writeManifest()
  console.log(`\n  generated ${done}, failed ${failures.length}, ~${used.toLocaleString()} characters`)
  console.log(`  manifest: ${counts} → src/data/audioManifest.js`)
  if (fatal) fail(`Stopped: ${fatal.message}`)
  if (failures.length) fail(`${failures.length} narration(s) failed; run again to retry them.`)
}

main().catch((error) => fail(error.stack ?? error.message))
