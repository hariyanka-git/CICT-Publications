import { ABOUT_CONTENT, ABOUT_TAGLINE, ABOUT_TITLE } from './about'
import { ABOUT as ROOM_ENTRIES } from './content'

// The chapters of the About Us book, each with its English and Tamil pages.
// Institute-supplied text comes from about.js and content.js. The Tamil marked
// `translated` below had no supplied version and was translated from the English
// for this book. It should be reviewed by the institute.
//
// A chapter's pages are lists of blocks:
//   crest, title, tagline, rule, ribbon, heading, text, event, figure, rooms
//   break:      starts a new page when one language fills both facing pages
//   spreadOnly: shown only when one language fills both facing pages
// Figures take up whatever room their page has left, and are left out if there
// is none. Layout and animation live in components/book/.

const en = ABOUT_CONTENT.en
const ta = ABOUT_CONTENT.ta
const section = (lang, index) => ABOUT_CONTENT[lang].sections[index]
const entry = (id) => ROOM_ENTRIES.find((e) => e.id === id)

const translated = {
  tagline: 'கடந்தகாலத்தைப் பாதுகாத்தல். அறிவை வளர்த்தல். எதிர்காலத்தை ஊக்குவித்தல்.',
  overviewScope: 'இந்நிறுவனம் தமிழின் பண்டைய இலக்கிய, பண்பாட்டு மரபை முறையாகக் கற்றல், ஆய்வு செய்தல், ஆவணப்படுத்துதல், பரப்புதல் ஆகிய பணிகளில் ஈடுபட்டு வருகிறது.',
  registration: ['2009 ஜனவரி 21', '1975-ஆம் ஆண்டு தமிழ்நாடு சங்கங்கள் பதிவுச் சட்டத்தின் கீழ் பதிவு செய்யப்பட்டது (பதிவு எண்: 1/2009).'],
  vision: 'ஆய்வு, அறிவார்ந்த வெளியீடுகள், கல்விசார் ஒத்துழைப்பு, உலகளாவிய அறிவுப் பரவல் ஆகியவற்றின் வழியாகத் தமிழின் செவ்வியல் மரபைப் பாதுகாத்தல், மேம்படுத்துதல், முன்னெடுத்தல்.',
  mission: 'செவ்வியல் தமிழ் இலக்கணம் மற்றும் இலக்கியம் குறித்த உயராய்வு, பண்டைய சுவடிகளை ஆவணப்படுத்துதல், அறிவார்ந்த வெளியீடுகள், நவீனத் தொழில்நுட்பம் வழியான அணுகல்.',
  research: 'செவ்வியல் தமிழ் நூல்களின் செம்பதிப்புகள், ஆய்வு நூல்கள், அகராதிகள், மொழிபெயர்ப்புகள் ஆகியவற்றை நிறுவனம் வெளியிடுகிறது; நாற்பத்தொரு பண்டைய செவ்வியல் நூல்களை இந்திய மொழிகளிலும் உலக மொழிகளிலும் மொழிபெயர்க்கும் திட்டமும் இதில் அடங்கும்.',
  heritage: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், செவ்வியல் தமிழையும் அதன் இலக்கியம், பண்பாடு, நாகரிக மரபையும் ஆய்வு செய்து, பாதுகாத்து, பரப்பும் முதன்மை நிறுவனமாகும்.',
  promotion: 'தொல்காப்பியம், சங்க இலக்கியங்கள் ஆகியவற்றின் பிரெய்லி பதிப்புகள் பார்வைத்திறன் குறைபாடுடைய வாசகர்களுக்கு இலவசமாக வழங்கப்படுகின்றன; செவ்வியல் நூல்களின் ஓதல்களை ஒலிப் புத்தகங்கள் அறையில் கேட்கலாம்.',
  work: 'நிறுவனத்தின் வெளியீடுகள் தமிழ்ப் பண்பாடு, மொழி, இலக்கியம் ஆகியவற்றின் ஆழத்தை வெளிப்படுத்துகின்றன; கல்வியாளர்கள், மொழியியலாளர்கள், ஆர்வலர்கள் ஆகிய அனைவருக்கும் பயனுள்ள வளங்களாக அமைகின்றன.',
  publications: 'காலவரிசை, நூல்கள், ஒலிப் புத்தகங்கள், பிரெய்லி நூல்கள், சாதனைகள், செய்திகள் & நிகழ்வுகள் ஆகியவற்றை மின்னணு வழியில் அணுகலாம்.',
}

// The supplied Tamil history gives the registration only as a number, under 2008.
const taHistory = [...ta.history.items.slice(0, 3), translated.registration, ...ta.history.items.slice(3)]

const BREAK = { type: 'break' }
const events = (items) => items.map(([date, text]) => ({ type: 'event', date, text }))
const figure = (src, spreadOnly) => ({ type: 'figure', src, spreadOnly })

const ART = {
  building: '/ui/book/building.webp',
  gopuram: '/ui/book/gopuram.svg',
  lotus: '/ui/book/lotus.svg',
  leaves: '/ui/book/palm-leaves.svg',
  yazh: '/ui/book/yazh.webp',
  veena: '/ui/book/veena.webp',
  books: '/ui/book/books.svg',
}

export const BOOK_CHAPTERS = [
  {
    id: 'introduction',
    title: { en: 'Introduction', ta: 'அறிமுகம்' },
    en: [
      { type: 'crest' },
      { type: 'title', text: ABOUT_TITLE.en },
      { type: 'rule' },
      { type: 'tagline', text: ABOUT_TAGLINE },
      figure(ART.gopuram, true),
      BREAK,
      { type: 'ribbon', text: en.heading },
      { type: 'heading', text: en.overview.title },
      { type: 'text', text: en.overview.text },
      figure(ART.building),
    ],
    ta: [
      { type: 'crest' },
      { type: 'title', text: ABOUT_TITLE.ta },
      { type: 'rule' },
      { type: 'tagline', text: translated.tagline },
      figure(ART.building, true),
      BREAK,
      { type: 'ribbon', text: ta.heading },
      { type: 'heading', text: 'நிறுவன அறிமுகம்' },
      { type: 'text', text: ta.overview.text },
      { type: 'text', text: translated.overviewScope },
      figure(ART.gopuram),
    ],
  },
  {
    id: 'history',
    title: { en: en.history.title, ta: ta.history.title },
    en: [
      { type: 'ribbon', text: en.history.title },
      ...events(en.history.items.slice(0, 3)),
      BREAK,
      ...events(en.history.items.slice(3)),
    ],
    ta: [
      { type: 'ribbon', text: ta.history.title },
      ...events(taHistory.slice(0, 3)),
      BREAK,
      ...events(taHistory.slice(3)),
    ],
  },
  {
    id: 'vision',
    title: { en: 'Vision and Mission', ta: 'தொலைநோக்கும் பணி இலக்கும்' },
    en: [
      { type: 'ribbon', text: section('en', 0).title },
      { type: 'text', text: section('en', 0).text },
      figure(ART.gopuram, true),
      BREAK,
      { type: 'ribbon', text: section('en', 1).title },
      { type: 'text', text: section('en', 1).text },
      figure(ART.lotus),
    ],
    ta: [
      { type: 'ribbon', text: 'தொலைநோக்கு' },
      { type: 'text', text: translated.vision },
      figure(ART.gopuram, true),
      BREAK,
      { type: 'ribbon', text: 'பணி இலக்கு' },
      { type: 'text', text: translated.mission },
      figure(ART.lotus),
    ],
  },
  {
    id: 'research',
    title: { en: 'Research and Scholarship', ta: 'ஆய்வும் அறிவார்ந்த பணிகளும்' },
    en: [
      { type: 'ribbon', text: section('en', 2).title },
      { type: 'text', text: section('en', 2).text },
      figure(ART.books, true),
      BREAK,
      { type: 'heading', text: entry('research').title },
      { type: 'text', text: entry('research').text },
      figure(ART.leaves),
    ],
    ta: [
      { type: 'ribbon', text: section('ta', 0).title },
      { type: 'text', text: section('ta', 0).text },
      figure(ART.books, true),
      BREAK,
      { type: 'heading', text: 'ஆய்வும் வெளியீடுகளும்' },
      { type: 'text', text: translated.research },
      figure(ART.leaves),
    ],
  },
  {
    id: 'heritage',
    title: { en: 'Literary Heritage', ta: 'இலக்கிய மரபு' },
    en: [
      { type: 'ribbon', text: 'Literary Heritage' },
      { type: 'text', text: 'The Central Institute of Classical Tamil (CICT) is a premier institution dedicated to the research, preservation and promotion of Classical Tamil, its literature, culture and civilizational heritage.' },
      figure(ART.veena, true),
      BREAK,
      { type: 'heading', text: entry('promotion').title },
      { type: 'text', text: entry('promotion').text },
      figure(ART.yazh),
    ],
    ta: [
      { type: 'ribbon', text: 'இலக்கிய மரபு' },
      { type: 'text', text: translated.heritage },
      figure(ART.yazh, true),
      BREAK,
      { type: 'heading', text: 'செவ்வியல் தமிழைப் பரப்புதல்' },
      { type: 'text', text: translated.promotion },
      figure(ART.veena),
    ],
  },
  {
    id: 'publications',
    title: { en: 'Publications', ta: 'வெளியீடுகள்' },
    en: [
      { type: 'ribbon', text: en.publications.title },
      { type: 'text', text: entry('mission').text },
      figure(ART.leaves, true),
      BREAK,
      { type: 'text', text: en.publications.text },
      { type: 'rooms' },
      figure(ART.books),
    ],
    ta: [
      { type: 'ribbon', text: 'CICT வெளியீடுகள்' },
      { type: 'text', text: translated.work },
      figure(ART.leaves, true),
      BREAK,
      { type: 'text', text: translated.publications },
      { type: 'rooms' },
      figure(ART.books),
    ],
  },
]
