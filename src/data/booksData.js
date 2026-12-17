// Hand-written English and Tamil fields for the catalogue entries, keyed by the
// book's id in publications.json. They are laid over the generated record in
// book-details.json (which `npm run extract:details` rewrites, so translations
// must live here, not there). Any field left out falls back to what the
// catalogue PDF gives; paragraphs are separated by a blank line.
//
// Fields: titleEn, titleTa, subtitleEn, subtitleTa, subjectsEn, subjectsTa,
// descriptionEn, descriptionTa, and audioEn / audioTa: narrations in
// public/Audio files/books/, given as paths from the site root.
//
// The English translations of the Tamil-only descriptions are in
// bookTranslations.js; entries here take precedence over them.

import { BOOK_TRANSLATIONS } from './bookTranslations'
import { BOOK_TRANSLATIONS_TA } from './bookTranslationsTa'

export const BOOK_TEXTS = {
  'cat-34': {
    titleEn: 'Early Tamil Epigraphy: From the earliest times to the sixth century C.E',
    titleTa: 'பழந்தமிழ் கல்வெட்டியல்: தொடக்க காலம் முதல் கி.பி. ஆறாம் நூற்றாண்டு வரை',
    subtitleEn: 'Volume 1. Tamil-Brāhmī inscriptions.',
    subtitleTa: 'தொகுதி 1. தமிழ்-பிராமி கல்வெட்டுகள்.',
    audioEn: '/Audio files/books/Early Tamil Epigraphy From the earliest times to the sixth century eng.mp3',
    audioTa: '/Audio files/books/Early Tamil Epigraphy From the earliest times to the sixth century tamil.mp3',
    subjectsEn: 'Inscriptions, Tamil. Tamil Nadu (India) -- Antiquities. India -- Tamil Nadu.',
    subjectsTa: 'கல்வெட்டுகள், தமிழ். தமிழ்நாடு (இந்தியா) -- தொல்பொருள்கள்.',
    descriptionEn: `Early Tamil Epigraphy is the culmination of Iravatham Mahadevan’s lifelong research on early Tamil-Brāhmī and Vatteluttu cave inscriptions dating up to the sixth century CE. Recognized as the foremost authority in the field, Mahadevan presents a comprehensive and definitive edition of this important corpus, offering reliable readings and convincing interpretations for nearly every inscription.

Through extensive fieldwork and authoritative analysis of orthographic systems, the work overcomes long-standing challenges related to textual reliability and script interpretation. The volume represents over five decades of dedicated scholarship (1958–2012) and stands as a foundational contribution to Tamil epigraphy, marking a significant milestone in the study of early Tamil civilization.`,
    descriptionTa: `பழந்தமிழ் கல்வெட்டியல் என்பது கி.பி. ஆறாம் நூற்றாண்டு வரையிலான தொடக்ககாலத் தமிழ்-பிராமி மற்றும் வட்டெழுத்து குகைக் கல்வெட்டுகள் குறித்து ஐராவதம் மகாதேவன் மேற்கொண்ட வாழ்நாள் ஆய்வின் முத்தாய்ப்பான படைப்பாகும். இத்துறையின் முன்னோடி அறிஞராக அங்கீகரிக்கப்பட்ட மகாதேவன், இக்கல்வெட்டுத் தொகுப்பின் துல்லியமான வாசிப்புகளையும் ஏற்றுக்கொள்ளத்தக்க விளக்கங்களையும் இந்நூல் வழியே வழங்கியுள்ளார்.

விரிவான களஆய்வு மற்றும் எழுத்துமுறைகளின் அதிகாரப்பூர்வ பகுப்பாய்வு மூலம், இந்நூல் உரை நம்பகத்தன்மை மற்றும் வரிவடிவ விளக்கங்கள் சார்ந்த நீண்டகால சவால்களுக்குத் தீர்வு காண்கிறது. ஐந்து தசாப்தங்களுக்கும் மேலான (1958-2012) அர்ப்பணிப்புமிக்க ஆய்வை வெளிப்படுத்தும் இத்தொகுதி, தமிழ் கல்வெட்டியலுக்கு ஒரு அடிப்படைப் பங்களிப்பாகவும், பழந்தமிழர் நாகரிக ஆய்வில் ஒரு முக்கிய மைல்கல்லாகவும் திகழ்கிறது.`,
  },
}

const textsFor = (id) => ({ ...BOOK_TRANSLATIONS[id], ...BOOK_TRANSLATIONS_TA[id], ...BOOK_TEXTS[id] })

/** The book's hand-recorded narrations, English first: [{ lang: 'en' | 'ta', src }]. */
export function narrations(id) {
  const t = textsFor(id)
  return [
    ['en', t.audioEn],
    ['ta', t.audioTa],
  ]
    .filter(([, src]) => src)
    .map(([lang, src]) => ({ lang, src: encodeURI(src) }))
}

const TAMIL = /[஀-௿]/
const paragraphs = (text) => (text ? text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : null)

// The PDF's text layer sometimes runs an English paragraph on at the end of a
// Tamil one: [Tamil part, English tail], or [paragraph, null].
const ENGLISH_TAIL = /\s+([A-Z][^஀-௿]{60,})$/
function splitTail(p) {
  const m = p.match(ENGLISH_TAIL)
  return m && TAMIL.test(p.slice(0, m.index)) ? [p.slice(0, m.index).trim(), m[1].trim()] : [p, null]
}
// a catalogue note about the book's release, kept beside a translation
const RELEASE_NOTE = /Kashi Tamil Sangamam/
// Indian scripts other than Tamil: Devanagari to Oriya, and Telugu to Malayalam
const OTHER_SCRIPT = {
  test: (s) =>
    [...s].some((c) => {
      const n = c.codePointAt(0)
      return (n >= 0x0900 && n < 0x0b80) || (n >= 0x0c00 && n < 0x0d80)
    }),
}

/**
 * A catalogue record with its text in both languages: { en, ta }, each holding
 * title, subtitle, subjects and description (a list of paragraphs). A side's
 * fields are null where that language is not available yet. What the PDF gives
 * is sorted by script: Tamil text goes to `ta`, the rest to `en`.
 */
export function bilingual(book) {
  const t = textsFor(book.id)
  const split = (text) => (text && TAMIL.test(text) ? [null, text] : [text ?? null, null])
  const [subtitleEn, subtitleTa] = split(book.subtitle)
  const [subjectsEn, subjectsTa] = split(book.subject)
  const descEn = []
  const descTa = []
  for (const p of book.description) {
    if (!TAMIL.test(p)) {
      descEn.push(p)
      continue
    }
    const [ta, tail] = splitTail(p)
    descTa.push(ta)
    if (tail) descEn.push(tail)
  }
  const translated = paragraphs(t.descriptionEn)
  // a description the catalogue gives in another script (Hindi, Telugu…), kept as the original
  const original = descEn.filter((p) => OTHER_SCRIPT.test(p))
  const titleIsTamil = book.title && TAMIL.test(book.title)
  return {
    en: {
      title: t.titleEn ?? (titleIsTamil ? null : book.title),
      // what a Tamil-only title means, in English
      gloss: t.glossEn ?? book.glossEn ?? null,
      subtitle: t.subtitleEn ?? subtitleEn,
      subjects: t.subjectsEn ?? subjectsEn,
      // a translation replaces what the PDF gives in English, except its release note
      description: translated ? [...translated, ...descEn.filter((p) => RELEASE_NOTE.test(p))] : descEn,
    },
    original: translated && original.length ? original : null,
    ta: {
      title: t.titleTa ?? book.tamilTitle ?? (titleIsTamil ? book.title : null),
      subtitle: t.subtitleTa ?? subtitleTa,
      subjects: t.subjectsTa ?? subjectsTa,
      description: paragraphs(t.descriptionTa) ?? descTa,
    },
  }
}
