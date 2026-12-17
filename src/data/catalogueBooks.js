// The Books room shelf: every title of the 217-title CICT catalogue
// (publicationsCatalogue.js) exactly once, in catalogue order, plus the two
// books of the room's own catalogue that the 217-title listing does not carry.
//
// The room began with the 109 books extracted from the illustrated catalogue
// PDF (book-details.json, ids cat-…; those ids are not catalogue numbers).
// CATALOGUE_NO matches each of them to its catalogue number. The match was
// made by title and checked by hand against author, translator and language,
// so no title is shelved twice. These books keep their ids, cover scans,
// descriptions, translations and narrations.
//
// The other 110 catalogue titles join as pub-{no}. The catalogue gives only
// their title, author, category, language, year and price, so their record
// (catalogueRecord) says exactly that, in English and Tamil, with one line of
// established context for a classical work (which anthology it belongs to,
// and the like). No cover scan exists for them: they wear the heritage cover
// the Publications room draws for every title (HeritageCover).
//
// Pure data, no React: scripts/generate-audio.mjs and the audits import it too.

import { CATEGORIES, PUBLICATIONS, PUBLISHER } from './publicationsCatalogue'

/* ---------- the room's books and their catalogue numbers ---------- */

export const CATALOGUE_NO = {
  'cat-4': 176, 'cat-5': 177, 'cat-6': 178, 'cat-7': 213, 'cat-9': 126, 'cat-10': 107, 'cat-11': 79, 'cat-12': 136,
  'cat-16': 144, 'cat-17': 140, 'cat-19': 120, 'cat-20': 127, 'cat-22': 83, 'cat-23': 116, 'cat-24': 205, 'cat-25': 153,
  'cat-26': 99, 'cat-27': 112, 'cat-28': 191, 'cat-29': 9, 'cat-30': 72, 'cat-31': 200, 'cat-32': 209, 'cat-33': 188,
  'cat-34': 6, 'cat-35': 76, 'cat-36': 74, 'cat-37': 85, 'cat-38': 151, 'cat-39': 149, 'cat-40': 90, 'cat-41': 111,
  'cat-42': 156, 'cat-43': 1, 'cat-45': 4, 'cat-46': 5, 'cat-47': 54, 'cat-48': 66, 'cat-49': 73, 'cat-50': 75,
  'cat-51': 13, 'cat-52': 14, 'cat-53': 70, 'cat-54': 56, 'cat-55': 163, 'cat-56': 124, 'cat-57': 110, 'cat-58': 82,
  'cat-59': 139, 'cat-60': 131, 'cat-61': 105, 'cat-62': 147, 'cat-63': 89, 'cat-64': 143, 'cat-65': 199, 'cat-66': 189,
  'cat-67': 203, 'cat-68': 202, 'cat-69': 211, 'cat-70': 179, 'cat-71': 204, 'cat-72': 212, 'cat-73': 182, 'cat-74': 208,
  'cat-75': 207, 'cat-76': 201, 'cat-78': 27, 'cat-79': 48, 'cat-81': 36, 'cat-82': 118, 'cat-83': 33, 'cat-84': 34,
  'cat-85': 35, 'cat-86': 42, 'cat-90': 193, 'cat-94': 15, 'cat-99': 58, 'cat-100': 61, 'cat-101': 68, 'cat-102': 24,
  'cat-104': 28, 'cat-105': 29, 'cat-106': 17, 'cat-107': 71, 'cat-108': 22, 'cat-109': 39, 'cat-110': 63, 'cat-111': 57,
  'cat-112': 55, 'cat-113': 20, 'cat-120': 197, 'cat-121': 180, 'cat-122': 187, 'cat-123': 183, 'cat-124': 210, 'cat-125': 195,
  'cat-126': 194, 'cat-127': 184, 'cat-128': 181, 'cat-129': 192, 'cat-130': 196, 'cat-131': 185, 'cat-132': 186, 'cat-133': 190,
  'cat-134': 198, 'cat-135': 64, 'cat-136': 31,
}

// in the room's catalogue but not in the 217-title listing: kept, after the numbered titles
export const ROOM_ONLY = ['cat-77', 'cat-80']

const ROOM_ID_OF = Object.fromEntries(Object.entries(CATALOGUE_NO).map(([id, no]) => [no, id]))

/** The shelf id of catalogue number `no`: the room's own book, else pub-{no}. */
export const bookIdForNo = (no) => ROOM_ID_OF[no] ?? `pub-${no}`

/** The catalogue number of a shelf id, or null (room-only books). */
export function catalogueNoOf(id) {
  if (id?.startsWith('pub-')) return Number(id.slice(4))
  return CATALOGUE_NO[id] ?? null
}

export const publicationOf = (id) => {
  const no = catalogueNoOf(id)
  return no ? PUBLICATIONS[no - 1] : null
}

/* ---------- Tamil script in Latin letters (ISO 15919, as the catalogue writes it) ---------- */

const VOWELS = { அ: 'a', ஆ: 'ā', இ: 'i', ஈ: 'ī', உ: 'u', ஊ: 'ū', எ: 'e', ஏ: 'ē', ஐ: 'ai', ஒ: 'o', ஓ: 'ō', ஔ: 'au' }
const CONSONANTS = { க: 'k', ங: 'ṅ', ச: 'c', ஞ: 'ñ', ட: 'ṭ', ண: 'ṇ', த: 't', ந: 'n', ப: 'p', ம: 'm', ய: 'y', ர: 'r', ல: 'l', வ: 'v', ழ: 'ḻ', ள: 'ḷ', ற: 'ṟ', ன: 'ṉ', ஜ: 'j', ஷ: 'ṣ', ஸ: 's', ஹ: 'h', ஶ: 'ś' }
const SIGNS = { 'ா': 'ā', 'ி': 'i', 'ீ': 'ī', 'ு': 'u', 'ூ': 'ū', 'ெ': 'e', 'ே': 'ē', 'ை': 'ai', 'ொ': 'o', 'ோ': 'ō', 'ௌ': 'au' }
const VIRAMA = '்'

export function transliterate(text) {
  const s = (text ?? '').normalize('NFC')
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (CONSONANTS[ch]) {
      const next = s[i + 1]
      if (next === VIRAMA) {
        out += CONSONANTS[ch]
        i++
      } else if (SIGNS[next]) {
        out += CONSONANTS[ch] + SIGNS[next]
        i++
      } else out += `${CONSONANTS[ch]}a`
    } else if (VOWELS[ch]) out += VOWELS[ch]
    else if (ch === 'ஃ') out += 'ḵ'
    else out += ch
  }
  // each word capitalised, as in the catalogue's transliterated titles and names
  return out.replace(/(^|[\s(–.-])(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase())
}

const TAMIL = /[஀-௿]/
const DEVANAGARI = /[ऀ-ॿ]/

/* ---------- the classical works the translations present ---------- */

// [Tamil name, group]; keyed by the Latin name folded (no diacritics, th → t)
const WORKS = {
  acarakkovai: ['ஆசாரக்கோவை', 'minor'],
  ainkurunuru: ['ஐங்குறுநூறு', 'eight'],
  'aintinai aimpatu': ['ஐந்திணை ஐம்பது', 'minor'],
  'aintinai elupatu': ['ஐந்திணை எழுபது', 'minor'],
  akananuru: ['அகநானூறு', 'eight'],
  cilappatikaram: ['சிலப்பதிகாரம்', 'epic'],
  cirupancamulam: ['சிறுபஞ்சமூலம்', 'minor'],
  elati: ['ஏலாதி', 'minor'],
  'iniyavai narpatu': ['இனியவை நாற்பது', 'minor'],
  'inna narpatu': ['இன்னா நாற்பது', 'minor'],
  'kar narpatu': ['கார் நாற்பது', 'minor'],
  'kalavali narpatu': ['களவழி நாற்பது', 'minor'],
  'iraiyanar kalaviyal': ['இறையனார் களவியல்', 'treatise'],
  kainnilai: ['கைந்நிலை', 'minor'],
  kalittokai: ['கலித்தொகை', 'eight'],
  kuruntokai: ['குறுந்தொகை', 'eight'],
  muttollayiram: ['முத்தொள்ளாயிரம்', 'muttollayiram'],
  mutumolikkanci: ['முதுமொழிக்காஞ்சி', 'minor'],
  nalatiyar: ['நாலடியார்', 'minor'],
  nanmanikkatikai: ['நான்மணிக்கடிகை', 'minor'],
  narrinai: ['நற்றிணை', 'eight'],
  'palamoli nanuru': ['பழமொழி நானூறு', 'minor'],
  paripatal: ['பரிபாடல்', 'eight'],
  patirruppattu: ['பதிற்றுப்பத்து', 'eight'],
  pattuppattu: ['பத்துப்பாட்டு', 'ten'],
  purananuru: ['புறநானூறு', 'eight'],
  'tamil ilakkiya varalaru': ['தமிழ் இலக்கிய வரலாறு', 'history'],
  'tinaimalai nurraimpatu': ['திணைமாலை நூற்றைம்பது', 'minor'],
  'tinaimoli aimpatu': ['திணைமொழி ஐம்பது', 'minor'],
  tirikatukam: ['திரிகடுகம்', 'minor'],
  tolkappiyam: ['தொல்காப்பியம்', 'grammar'],
  manimekalai: ['மணிமேகலை', 'epic'],
  tirukkural: ['திருக்குறள்', 'kural'],
  'patinenkilkkanakku nulkal': ['பதினெண்கீழ்க்கணக்கு நூல்கள்', 'minorset'],
}

const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/th/g, 't')
    .replace(/[^a-z ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// one line of established context per group: [English, Tamil], given the work's names
const CONTEXT = {
  eight: (en, ta) => [`${en} is one of the Eight Anthologies (Eṭṭuttokai) of Sangam literature.`, `${ta} சங்க இலக்கியத்தின் எட்டுத்தொகை நூல்களுள் ஒன்று.`],
  ten: () => ['The Pattuppāṭṭu is the collection of the Ten Idylls of Sangam literature.', 'பத்துப்பாட்டு சங்க இலக்கியத்தின் பத்து நெடும்பாடல்களின் தொகுப்பு.'],
  minor: (en, ta) => [`${en} is one of the Eighteen Minor Works (Patiṉeṇkīḻkkaṇakku) of classical Tamil.`, `${ta} பதினெண்கீழ்க்கணக்கு நூல்களுள் ஒன்று.`],
  minorset: () => ['The Eighteen Minor Works (Patiṉeṇkīḻkkaṇakku) are a group of eighteen classical Tamil works.', 'பதினெண்கீழ்க்கணக்கு நூல்கள் பதினெட்டுத் தமிழ்ச் செவ்வியல் நூல்களின் தொகுதி.'],
  epic: (en, ta) => [`${en} is one of the Five Great Epics (Aimperuṅkāppiyam) of Tamil.`, `${ta} ஐம்பெருங்காப்பியங்களுள் ஒன்று.`],
  grammar: () => [
    'The Tolkāppiyam is the oldest extant grammar of Tamil, in three books: Eḻuttatikāram, Collatikāram and Poruḷatikāram.',
    'தொல்காப்பியம் இன்று கிடைக்கும் தமிழ் இலக்கண நூல்களுள் மிகத் தொன்மையானது; எழுத்ததிகாரம், சொல்லதிகாரம், பொருளதிகாரம் என்னும் மூன்று அதிகாரங்களைக் கொண்டது.',
  ],
  kural: () => [
    'The Tirukkuṟaḷ of Tiruvaḷḷuvar comprises 1,330 couplets in three books, on virtue, wealth and love (aṟam, poruḷ, iṉpam).',
    'திருவள்ளுவர் இயற்றிய திருக்குறள் அறம், பொருள், இன்பம் என்னும் மூன்று பால்களில் 1,330 குறட்பாக்களைக் கொண்டது.',
  ],
  treatise: () => [
    'Iṟaiyaṉār Kaḷaviyal, also known as Iṟaiyaṉār Akapporuḷ, is an early treatise on the poetics of akam, the poetry of love.',
    'இறையனார் அகப்பொருள் எனவும் வழங்கும் இறையனார் களவியல், அகப்பொருள் இலக்கணம் பற்றிய தொடக்ககால நூல்.',
  ],
  muttollayiram: () => [
    'The Muttoḷḷāyiram is an anthology of verses in praise of the three Tamil kings, the Cēra, the Cōḻa and the Pāṇṭiya.',
    'முத்தொள்ளாயிரம் சேர, சோழ, பாண்டிய மூவேந்தர்களைப் போற்றும் பாடல்களின் தொகைநூல்.',
  ],
  history: () => ['The Tamiḻ Ilakkiya Varalāṟu is a history of Tamil literature.', 'தமிழ் இலக்கிய வரலாறு தமிழ் இலக்கியத்தின் வரலாற்றைக் கூறும் நூல்.'],
}

/* ---------- titles the catalogue gives in one script only ---------- */

// Tamil titles: what they mean in English (their Latin form is transliterated)
const GLOSS = {
  11: 'A dictionary of the Akanāṉūṟu: nouns',
  12: 'A dictionary of the Akanāṉūṟu: verbs',
  16: 'The Aiṅkuṟunūṟu, with a commentary in verse',
  18: 'A semantic-field index of inscriptional words (300 BCE to 1300 CE)',
  19: 'A glossary of animal-husbandry terms',
  21: 'A dictionary of Sangam literature',
  23: 'The vocabulary of Sangam literature',
  25: 'Kuṟiñci poems in Sangam literature: an analytical approach',
  26: 'Early elements of Śaivism in Sangam literature',
  30: 'An encyclopaedia of the Cilappatikāram',
  32: 'The Cīvakacintāmaṇi: a word index',
  37: 'Mythic elements in the Classical Tamil texts and their forms in art',
  38: 'Dialects in Classical Tamil: a historical survey (Tolkāppiyam and Sangam literature)',
  40: "A dictionary of the occupation and culture of Tamil Nadu's fishers",
  41: 'Systems of measurement of the Tamils',
  43: 'Tamil literature and the works of art of Tamil Nadu',
  44: 'Tamil vernacular words: a general questionnaire for fieldwork',
  45: 'Tamil verb roots: a historical-linguistic study',
  46: 'Animal words in Tamil classical literature: a special dictionary',
  47: 'Temples of Rāma in Tamil Nadu',
  49: 'Wood sculptures of Tamil Nadu',
  50: 'Jain paintings of Tamil Nadu',
  51: 'The Tirukkuṟaḷ: text with a critical commentary',
  52: 'The paintings of Tiruppuṭaimarutūr',
  53: 'Elements of Sangam literature in the culture of the Tulu, Kodava and Konkani peoples',
  59: 'The Tolkāppiyam: studies and editions',
  60: 'A dictionary of words from the Naṟṟiṇai in current usage',
  62: 'A dictionary of words from the Eighteen Minor Works in current usage',
  65: 'A dialect dictionary of the Irular tribal people of Pallipattu',
  67: 'The Peruṅkatai: a word index',
  69: 'An encyclopaedia of the Maṇimēkalai',
  77: 'A work of the Eighteen Minor Works, in a critical edition',
}

// titles in English or Hindi: their Tamil (and, for Hindi, their English) form
const TITLE_TA = {
  2: 'தொல்காப்பியத்தின் பயன்பாட்டு மொழியியல் வாசிப்புகள்',
  3: 'திராவிட ஒப்பிலக்கணம் – I',
  7: 'தமிழ்நாட்டுப் பழங்குடிச் சமூகங்களின் உள்நாட்டுப் பேச்சு வகைகள்: ஓர் ஆய்வு',
  8: 'செவ்வியல் தமிழில் இசைக் கோட்பாடு: தொல்காப்பியம் முதல் சிலப்பதிகாரம் வரை',
  10: 'தமிழ்நாட்டில் இராமர் கோயில்கள் – இந்தி மொழிபெயர்ப்பு',
  98: 'இன்னா நாற்பது, இனியவை நாற்பது, கார் நாற்பது, களவழி நாற்பது – ஆங்கில மொழிபெயர்ப்பு',
  119: 'நானாற்பது (இன்னா நாற்பது, இனியவை நாற்பது, கார் நாற்பது, களவழி நாற்பது) – மலையாள மொழிபெயர்ப்பு',
  125: 'நற்றிணை (பகுதி I) – ஆங்கில மொழிபெயர்ப்பு',
  132: 'பதினெண்கீழ்க்கணக்கு நூல்கள்: சிறுபஞ்சமூலம், ஏலாதி, முதுமொழிக்காஞ்சி, கைந்நிலை, ஆசாரக்கோவை – ஆங்கில மொழிபெயர்ப்பு',
  133: 'பதினெண்கீழ்க்கணக்கு நூல்கள் (தொகுதி I) – இந்தி மொழிபெயர்ப்பு',
  134: 'பதினெண்கீழ்க்கணக்கு நூல்கள் (தொகுதி II) – இந்தி மொழிபெயர்ப்பு',
  135: 'பதினெண்கீழ்க்கணக்கு நூல்கள் (தொகுதி III) – இந்தி மொழிபெயர்ப்பு',
  155: 'தொல்காப்பியம் எழுத்ததிகாரம்: இளம்பூரணர் உரை – ஆங்கில மொழிபெயர்ப்பு',
  216: 'தமிழ் கற்போம் – 5 தொகுதிகள்',
  217: 'தமிழ்ப் பயிற்சிக் கையேடு – 2 தொகுதிகள்',
}
const TITLE_EN = {
  10: 'Temples of Rāma in Tamil Nadu (in Hindi)',
  216: "Let's Learn Tamil – 5 volumes (in Hindi)",
  217: 'Tamil Practice Manual – 2 volumes (in Hindi)',
}

const SET = 'patinenkilkkanakku nulkal'
const squash = (s) => s.replace(/ /g, '')

// The works a title presents, in the order it names them, each with its name as
// the title spells it: "Aiṅkuṟunūṟu - Hindi Translation" → [['ainkurunuru', 'Aiṅkuṟunūṟu']].
// A title naming the Eighteen Minor Works and some of them presents those.
function worksNamed(title) {
  if (TAMIL.test(title)) return Object.keys(WORKS).filter((k) => title.includes(WORKS[k][0])).map((k) => [k, WORKS[k][0]])
  const base = title.replace(/\s*[-–]\s*[\p{L} ()]+Translation$/u, '')
  const words = base.split(/[\s,:;()]+/).filter(Boolean)
  const found = []
  for (let i = 0; i < words.length; i++) {
    for (let n = 3; n >= 1; n--) {
      const span = words.slice(i, i + n)
      if (span.length < n) continue
      const key = Object.keys(WORKS).find((k) => squash(k) === squash(fold(span.join(' '))))
      if (key && !found.some(([k]) => k === key)) {
        found.push([key, span.join(' ')])
        i += n - 1
        break
      }
    }
  }
  return found.length > 1 ? found.filter(([k]) => k !== SET) : found
}
const worksIn = (title) => worksNamed(title).map(([k]) => k)

// a Tamil language name as an adjective: மலையாளம் → மலையாள
const adjective = (languageTa) => languageTa.replace(/ம்$/, '')

function tamilTitleOf(pub) {
  if (TAMIL.test(pub.officialTitle)) return pub.officialTitle
  if (TITLE_TA[pub.no]) return TITLE_TA[pub.no]
  const works = worksIn(pub.officialTitle)
  if (!works.length) return null
  const work = works.map((k) => WORKS[k][0]).join(', ')
  return `${work} – ${adjective(pub.languageTa)} மொழிபெயர்ப்பு`
}

function latinTitleOf(pub) {
  if (TITLE_EN[pub.no]) return TITLE_EN[pub.no]
  return TAMIL.test(pub.officialTitle) ? transliterate(pub.officialTitle) : pub.officialTitle
}

/* ---------- people ---------- */

const people = (author) =>
  author === 'CICT'
    ? []
    : author
        .split(/\s*[,;&]\s*|\s+and\s+/)
        .map((n) => n.trim().replace(/\.$/, ''))
        .filter(Boolean)
const listEn = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)
const nameEn = (n) => (TAMIL.test(n) ? transliterate(n) : n)

const TRANSLATING = new Set(['translations', 'tolkappiyam', 'manimekalai', 'tirukkural'])
const rupees = (n) => n.toLocaleString('en-IN')

/* ---------- the record of a title known only from the catalogue ---------- */

function describe(pub, titleEn, titleTa, gloss) {
  const names = people(pub.author)
  const credit = names.map(nameEn)
  const named = worksNamed(pub.officialTitle)
  const works = named.map(([k]) => k)
  const firstWork = works[0] && WORKS[works[0]]
  const translating = TRANSLATING.has(pub.categoryId)
  // a Tamil-script title's works are named in Latin letters in the English text
  const workEn = named.map(([, name]) => (TAMIL.test(name) ? transliterate(name) : name))
  const en = []
  const ta = []

  en.push(`${titleEn}${gloss ? ` ("${gloss}")` : ''} is number ${pub.no} in the catalogue of publications of the ${PUBLISHER.en}, listed under ${pub.categoryEn}.`)
  ta.push(`${titleTa ?? titleEn}, ${PUBLISHER.ta.replace(/ம்$/, '')} வெளியீடுகளின் பட்டியலில் ${pub.no}ஆம் எண்ணில், ${pub.categoryTa} என்னும் பிரிவில் இடம்பெறுகிறது.`)

  if (pub.no === 10) {
    en.push(`Its title is in Hindi. Its credits name Tiruppukaḻ Amutaṉ and Valaiyappēṭṭai Rā. Kiruṣṇaṉ, with the Hindi translation by K. Rāmanāth.`)
    ta.push('இதன் தலைப்பு இந்தியில் உள்ளது. திருப்புகழ் அமுதன், வலையப்பேட்டை இரா. கிருஷ்ணன் ஆகியோரும், இந்தி மொழிபெயர்ப்பாளராகக் கே. இராமநாத் அவர்களும் இதன் ஆக்கத்தில் குறிப்பிடப்படுகின்றனர்.')
  } else if (pub.categoryId === 'learn') {
    const volumes = pub.officialTitle.match(/(\d+)\s*खंड/)?.[1]
    en.push(`It is a course for learning Tamil, written in Hindi${volumes ? `, in ${volumes} volumes` : ''}, prepared by the Institute.`)
    ta.push(`இது இந்தி மொழியில் அமைந்த${volumes ? `, ${volumes} தொகுதிகளைக் கொண்ட` : ''} தமிழ் கற்கும் பாடநூல்; நிறுவனமே இதனை உருவாக்கியுள்ளது.`)
  } else if (pub.categoryId === 'critical') {
    en.push(`It is a critical edition of ${workEn[0] ?? titleEn}, prepared by ${listEn(credit)}.`)
    ta.push(`இது ${firstWork?.[0] ?? titleTa} நூலின் செம்பதிப்பு; பதிப்பாசிரியர்: ${names.join(', ')}.`)
  } else if (pub.no === 155) {
    en.push(`It presents the Eḻuttatikāram of the Tolkāppiyam with the commentary of Iḷampūraṇar in English translation, by ${listEn(credit)}.`)
    ta.push(`இந்நூல் தொல்காப்பிய எழுத்ததிகாரத்தை இளம்பூரணர் உரையுடன் ஆங்கில மொழிபெயர்ப்பில் வழங்குகிறது; மொழிபெயர்த்தவர்: ${names.join(', ')}.`)
  } else if (translating && works.length) {
    const lang = pub.languageEn === 'English' ? 'English translation' : `${pub.languageEn} translation`
    en.push(`It presents ${listEn(workEn)} in ${lang}${credit.length ? `, by ${listEn(credit)}` : ''}.`)
    ta.push(`இந்நூல் ${works.map((k) => WORKS[k][0]).join(', ')} ${works.length > 1 ? 'ஆகிய நூல்களை' : 'நூலை'} ${adjective(pub.languageTa)} மொழிபெயர்ப்பில் வழங்குகிறது${names.length ? `; மொழிபெயர்த்தவர்: ${names.join(', ')}` : ''}.`)
  } else {
    en.push(`It is a work of research written in ${pub.languageEn}${credit.length ? `, by ${listEn(credit)}` : ''}.`)
    ta.push(`இது ${pub.languageTa} மொழியில் எழுதப்பட்ட ஆய்வு நூல்${names.length ? `; ஆசிரியர்: ${names.join(', ')}` : ''}.`)
  }

  // the established context of the classical work presented (once per group)
  if (works.length && (translating || pub.categoryId === 'critical' || pub.no === 155)) {
    const seen = new Set()
    for (const k of works) {
      const [workTa, group] = WORKS[k]
      if (seen.has(group) && group === 'minor') continue
      seen.add(group)
      const many = group === 'minor' && works.filter((w) => WORKS[w][1] === 'minor').length > 1
      const [cEn, cTa] = many
        ? ['These are among the Eighteen Minor Works (Patiṉeṇkīḻkkaṇakku) of classical Tamil.', 'இவை பதினெண்கீழ்க்கணக்கு நூல்களுள் அடங்குவன.']
        : CONTEXT[group](workEn[works.indexOf(k)], workTa)
      en.push(cEn)
      ta.push(cTa)
    }
  }

  en.push(
    `${pub.year ? `It was published in ${pub.year}.` : 'The catalogue does not give its year of publication.'} It is listed at ${rupees(pub.listPrice)} rupees and offered at ${rupees(pub.currentPrice)} rupees, with the ${pub.discount} percent discount shown in the catalogue.`,
  )
  ta.push(
    `${pub.year ? `இந்நூல் ${pub.year}ஆம் ஆண்டில் வெளியிடப்பட்டது.` : 'பட்டியல் இதன் வெளியீட்டு ஆண்டைக் குறிப்பிடவில்லை.'} இதன் விலை ${pub.listPrice} ரூபாய்; பட்டியலில் காட்டப்படும் ${pub.discount} சதவீதத் தள்ளுபடியில் ${pub.currentPrice} ரூபாய்க்குக் கிடைக்கிறது.`,
  )
  return { en, ta }
}

const records = new Map()

/**
 * A pub-{no} title as a record shaped like those in book-details.json, so the
 * details panel, bilingual() and the narration script read it alike. Its
 * description holds the English paragraphs, then the Tamil.
 */
export function catalogueRecord(no) {
  if (records.has(no)) return records.get(no)
  const pub = PUBLICATIONS[no - 1]
  if (!pub) return null
  const titleEn = latinTitleOf(pub)
  const titleTa = tamilTitleOf(pub)
  const gloss = GLOSS[no] ?? null
  const { en, ta } = describe(pub, titleEn, titleTa, gloss)
  const names = people(pub.author)
  // a Tamil name is given in both scripts, as the room's records give them
  const both = names.flatMap((n) => (TAMIL.test(n) ? [n, transliterate(n)] : DEVANAGARI.test(n) ? [] : [n]))
  const translating = TRANSLATING.has(pub.categoryId)
  const record = {
    id: `pub-${no}`,
    title: titleEn,
    tamilTitle: titleTa,
    glossEn: gloss,
    otherTitle: titleEn !== pub.officialTitle && !TAMIL.test(pub.officialTitle) ? pub.officialTitle : null,
    subtitle: null,
    subject: null,
    edition: null,
    language: pub.languageEn,
    description: [...en, ...ta],
    authors: translating || pub.categoryId === 'critical' ? [] : both,
    editors: pub.categoryId === 'critical' ? both : [],
    translators: translating ? both : [],
    contributors: [],
    foreword: [],
    introduction: [],
    preface: [],
    coordinators: [],
    credits: pub.no === 10 ? [pub.author] : [],
    pages: null,
    publicationNumber: null,
    series: null,
    priceText: `₹${rupees(pub.listPrice)} (₹${rupees(pub.currentPrice)} at ${pub.discount}% off)`,
    isbn: null,
    binding: null,
    place: null,
    publisher: PUBLISHER.en,
    publicationYear: pub.year,
    printing: [],
    notes: [],
    set: null,
    coverImage: null,
    ...catalogueFacts(`pub-${no}`),
  }
  records.set(no, record)
  return record
}

/** The catalogue's facts about a shelf id: number and category (empty for room-only books). */
export function catalogueFacts(id) {
  const pub = publicationOf(id)
  if (!pub) return {}
  return { catalogueNo: pub.no, categoryId: pub.categoryId, categoryEn: pub.categoryEn, categoryTa: pub.categoryTa }
}

/**
 * A room book's record with the catalogue's facts laid over what it lacks:
 * number and category always; language, year and people where its own
 * record is silent. (Display only: the narrations read the record as it is.)
 */
export function withCatalogueFacts(id, book) {
  const pub = publicationOf(id)
  if (!pub || !book) return book
  const names = people(pub.author)
  const both = names.flatMap((n) => (TAMIL.test(n) ? [n, transliterate(n)] : DEVANAGARI.test(n) ? [] : [n]))
  const noPeople = ![book.authors, book.editors, book.translators].some((l) => l?.length)
  const translating = TRANSLATING.has(pub.categoryId)
  return {
    ...book,
    ...catalogueFacts(id),
    language: book.language ?? pub.languageEn,
    publicationYear: book.publicationYear ?? pub.year,
    authors: noPeople && !translating ? both : book.authors,
    translators: noPeople && translating ? both : book.translators,
  }
}

/* ---------- the shelf ---------- */

/**
 * The Books room shelf from the room's own catalogue (publications.json
 * `catalogue`): every catalogue number once, in order, then the room-only
 * books. Entries keep the room catalogue's shape ({ id, title, contributors,
 * language, year, cover, … }) with { no, titleTa, categoryId, categoryEn,
 * categoryTa }; a title without a cover scan has `cover: null`.
 */
export function buildShelf(roomCatalogue = []) {
  const room = new Map(roomCatalogue.map((b) => [b.id, b]))
  const shelf = PUBLICATIONS.map((pub) => {
    const id = bookIdForNo(pub.no)
    const own = room.get(id)
    const facts = { no: pub.no, categoryId: pub.categoryId, categoryEn: pub.categoryEn, categoryTa: pub.categoryTa }
    if (own) return { ...own, ...facts, titleTa: tamilTitleOf(pub), contributors: own.contributors ?? pub.author, year: own.year ?? pub.year, language: own.language ?? pub.languageEn }
    const r = catalogueRecord(pub.no)
    return { id, title: r.title, titleTa: r.tamilTitle, contributors: pub.author === 'CICT' ? PUBLISHER.en : pub.author, language: pub.languageEn, year: pub.year, price: null, priceText: r.priceText, cover: null, subject: null, ...facts }
  })
  for (const id of ROOM_ONLY) {
    const own = room.get(id)
    if (own) shelf.push({ ...own, no: null, categoryId: null, categoryEn: null, categoryTa: null, titleTa: null })
  }
  return shelf
}

export const CATALOGUE_CATEGORIES = CATEGORIES
