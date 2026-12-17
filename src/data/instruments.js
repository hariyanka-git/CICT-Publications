import { narrationPair } from './audioManifest'

// The instruments in the atrium's glass cases, shown when a case is selected.
// Keys are the ids the glass cases pass ('yaazh' | 'veena'). Descriptions are
// paragraphs separated by a blank line. audioEn / audioTa are the ElevenLabs
// narrations (scripts/generate-audio.mjs --only=instruments, listed in
// audioManifest.js); the card shows its player once they exist.
const narration = (id, lang) => narrationPair('instruments', id)?.[lang] ?? null

export const INSTRUMENTS = {
  yaazh: {
    id: 'yaazh',
    image: '/ui/decor 2.png',
    alt: 'A carved peacock-headed Yāzh on a marble plinth',
    titleEn: 'Yāzh (யாழ்) — Ancient Tamil String Harp',
    titleTa: 'யாழ் — தொன்மைத் தமிழ் நரம்புக் கருவி',
    subtitleEn: 'Ancient Tamil Stringed Instrument',
    subtitleTa: 'தொன்மைத் தமிழ் நரம்புக் கருவி',
    descriptionEn: `The Yāzh is an ancient Tamil stringed musical instrument, widely celebrated in Sangam literature, including Tolkappiyam, Pattinappalai, and Sirupanatrupadai.

It is one of the earliest known harp-like instruments of ancient Tamilakam.

Traditionally played by Panars, the wandering Tamil bards, the Yāzh accompanied poetry recitations, royal performances, and musical compositions based on traditional Tamil melodic modes known as Panns.`,
    descriptionTa: `யாழ் என்பது தமிழர்களின் தொன்மையான நரம்பிசைக் கருவியாகும். தொல்காப்பியம், பட்டினப்பாலை, சிறுபாணாற்றுப்படை உள்ளிட்ட சங்ககால இலக்கியங்களில் யாழ் பற்றிய குறிப்புகள் காணப்படுகின்றன.

பண்டைய தமிழர்களின் இசை மரபில் யாழ் சிறப்பான இடத்தைப் பெற்றிருந்தது.

பாணர்கள் எனப்படும் இசைக்கலைஞர்கள் யாழை மீட்டி, அரசவைகளிலும் பல்வேறு நிகழ்வுகளிலும் பாடல்களையும் தமிழ்ப் பண்களையும் இசைத்து மக்களை மகிழ்வித்தனர்.`,
    audioEn: narration('yaazh', 'en'),
    audioTa: narration('yaazh', 'ta'),
  },
  veena: {
    id: 'veena',
    image: '/ui/decor 3.png',
    alt: 'A carved Veenai resting on a marble plinth',
    titleEn: 'Veenai (வீணை) — Classical Stringed Instrument',
    titleTa: 'வீணை — செவ்வியல் தமிழ் நரம்புக் கருவி',
    subtitleEn: 'Classical South Indian Stringed Instrument',
    subtitleTa: 'தென்னிந்திய பாரம்பரிய நரம்புக் கருவி',
    descriptionEn: `The Veenai is a classical Indian stringed musical instrument with a rich history in South Indian musical traditions.

Stringed instruments belonging to the veena family are mentioned in ancient Indian literature, while Tamil epics such as Silappatikaram and Civaka Cintamani reflect the importance of music and stringed instruments in Tamil culture.

The Veenai is used to perform intricate melodic ragas, classical compositions, and devotional music. Its deep, resonant sound makes it one of the most distinguished instruments of Carnatic music.`,
    descriptionTa: `வீணை என்பது தென்னிந்திய இசை மரபில் சிறப்பிடம் பெற்றுள்ள ஒரு பாரம்பரிய நரம்பிசைக் கருவியாகும்.

சிலப்பதிகாரம், சீவகசிந்தாமணி போன்ற தமிழ் இலக்கியங்கள், தமிழர்களின் இசை மரபையும் நரம்பிசைக் கருவிகளின் முக்கியத்துவத்தையும் எடுத்துரைக்கின்றன.

வீணை கர்நாடக இசையில் இராகங்கள், கீர்த்தனைகள் மற்றும் பக்திப் பாடல்களை இசைப்பதற்குப் பயன்படுத்தப்படுகிறது. அதன் இனிமையான, ஆழமான நாதம் கேட்போரின் மனதைக் கவர்கிறது.`,
    audioEn: narration('veena', 'en'),
    audioTa: narration('veena', 'ta'),
  },
}

const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim())

/** The instrument's text by language: { en, ta }, each { title, subtitle, description: [paragraphs] }. */
export function instrumentTexts(c) {
  return {
    en: { title: c.titleEn, subtitle: c.subtitleEn, description: paragraphs(c.descriptionEn) },
    ta: { title: c.titleTa, subtitle: c.subtitleTa, description: paragraphs(c.descriptionTa) },
  }
}

/** Its narrations, English first: [{ lang, src }]. */
export function instrumentNarrations(c) {
  return [
    ['en', c.audioEn],
    ['ta', c.audioTa],
  ]
    .filter(([, src]) => src)
    .map(([lang, src]) => ({ lang, src: encodeURI(src) }))
}
