// The CICT's Timeline room (காலவரிசை): "CICT — A Journey Through Time", the
// institute's history in eleven milestones, shown as cards on the gallery wall
// (scene/rooms/TimelineRoom.jsx) and opened in the Milestone Showcase
// (components/TimelineShowcase.jsx).
//
// The text — headings, dates and paragraphs, in English and in Tamil — is the
// institute's own "CICT — A Journey Through Time / செம்மொழித் தமிழாய்வு மத்திய
// நிறுவனம் — காலப்பயணம்" (supplied 19 November 2026), used as written.
//
// Photos are in public/timeline/<year>/: from cict.in (scripts/timeline/
// images.json, fetch_images.py) or, before 2022, printed in the Chemmozhi
// newsletters (scripts/timeline/newsletter_photos.py). Each photo names its source.
//
// `year` orders the milestones and is spoken by the narration; `yearLabel`, where
// given, is what the card shows instead (a span of years). `label` is the card's
// short caption, `title` the milestone's heading, `summary` its text. `story`
// and `highlights` are optional (the Showcase leaves out the sections they fill
// when empty). `thumb` is the photo shown on the card; `fit: 'contain'` shows a
// picture whole instead of filling its frame, and `ground: 'parchment'` stands it
// (an emblem) on parchment in the Showcase.

const SITE = 'cict.in'
const nl = (n) => ({ en: `Chemmozhi Newsletter ${n}`, ta: `செம்மொழிச் செய்திமடல் ${n}` })
const site = { en: SITE, ta: SITE }
const cict = { en: 'Central Institute of Classical Tamil', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' }

// The wall's heading and the line under it
export const TIMELINE_INTRO = {
  title: { en: 'CICT — A Journey Through Time', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் — காலப்பயணம்' },
  tagline: { en: 'Preserving the Legacy of Classical Tamil', ta: 'செம்மொழித் தமிழின் தொன்மையையும் பெருமையையும் பாதுகாக்கும் வரலாற்றுப் பயணம்.' },
}

// After the last milestone
export const TIMELINE_LEGACY = {
  title: { en: 'Continuing the Legacy', ta: 'தொடரும் செம்மொழிப் பயணம்' },
  text: {
    en: 'CICT continues to advance Classical Tamil through scholarly research, publications, translations, digital preservation and initiatives that make its literary heritage accessible to future generations.',
    ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் ஆய்வுகள், பதிப்புகள், மொழிபெயர்ப்புகள், மின்னிலக்கப் பாதுகாப்பு மற்றும் அறிவுப் பரவல் முயற்சிகள் மூலம் தமிழின் செவ்வியல் மரபை எதிர்காலத் தலைமுறைகளுக்குக் கொண்டு செல்லும் பணியைத் தொடர்ந்து மேற்கொண்டு வருகிறது.',
  },
}

export const TIMELINE = [
  {
    id: 'recognition',
    year: 2004,
    period: { en: '2004', ta: '2004' },
    date: { en: '12 October 2004', ta: '12 அக்டோபர் 2004' },
    label: { en: 'Classical status for Tamil', ta: 'தமிழுக்குச் செம்மொழித் தகுதி' },
    title: { en: 'Recognition of Classical Tamil', ta: 'தமிழுக்குச் செம்மொழித் தகுதி' },
    summary: {
      en: 'The Government of India officially recognised Tamil as a Classical Language, marking a historic milestone in its linguistic and literary heritage.',
      ta: 'இந்திய அரசு 2004 அக்டோபர் 12 அன்று தமிழைச் செம்மொழியாக அறிவித்தது. தமிழ்மொழியின் தொன்மைக்கும் இலக்கியச் சிறப்பிற்கும் கிடைத்த வரலாற்றுச் சிறப்புமிக்க அங்கீகாரமாக இது அமைந்தது.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2004/state-emblem.png',
        caption: { en: 'The State Emblem of India: the Government of India declared Tamil a classical language on 12 October 2004', ta: 'இந்திய அரசின் தேசிய இலச்சினை: 2004 அக்டோபர் 12 அன்று இந்திய அரசு தமிழைச் செம்மொழியாக அறிவித்தது' },
        source: { en: 'Government of India', ta: 'இந்திய அரசு' },
        fit: 'contain',
        ground: 'parchment',
      },
    ],
  },
  {
    id: 'foundation',
    year: 2005,
    yearLabel: '2005–06',
    period: { en: '2005 – 2006', ta: '2005 – 2006' },
    date: { en: 'July 2005 – March 2006', ta: 'சூலை 2005 – மார்ச்சு 2006' },
    label: { en: 'Foundation for research', ta: 'செம்மொழித் தமிழாய்வுக்கான அடித்தளம்' },
    title: { en: 'Foundation for Classical Tamil Research', ta: 'செம்மொழித் தமிழாய்வுக்கான அடித்தளம்' },
    summary: {
      en: 'A central scheme for the development of Classical Tamil was established in 2005. The Centre of Excellence for Classical Tamil subsequently began functioning at the Central Institute of Indian Languages, Mysore, in March 2006.',
      ta: '2005ஆம் ஆண்டு செம்மொழித் தமிழ் மேம்பாட்டிற்கான மையத் திட்டம் உருவாக்கப்பட்டது. 2006 மார்ச்சு மாதம் மைசூரிலுள்ள இந்திய மொழிகளின் நடுவண் நிறுவனத்தில் செம்மொழித் தமிழ் உயராய்வு மையம் செயல்படத் தொடங்கியது.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2008/inauguration-2007.jpg',
        caption: { en: 'The Centre of Excellence for Classical Tamil’s inauguration at Kalaivanar Arangam, Chennai, 18 August 2007', ta: 'செம்மொழித் தமிழ் உயராய்வு மையத்தின் தொடக்க விழா, சென்னைக் கலைவாணர் அரங்கம், 18 ஆகஸ்ட் 2007' },
        source: nl(1),
      },
    ],
  },
  {
    id: 'establishment',
    year: 2008,
    period: { en: '2008', ta: '2008' },
    date: { en: '19 May 2008', ta: '19 மே 2008' },
    label: { en: 'CICT established', ta: 'நிறுவனம் தொடக்கம்' },
    title: { en: 'Establishment of CICT', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் தொடக்கம்' },
    summary: {
      en: 'The Central Institute of Classical Tamil began functioning in Chennai as an autonomous institution dedicated to the research, preservation and promotion of Classical Tamil.',
      ta: '2008 மே 19 அன்று சென்னையில் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் தன்னாட்சி நிறுவனமாகச் செயல்படத் தொடங்கியது. செம்மொழித் தமிழின் ஆய்வு, பாதுகாப்பு மற்றும் வளர்ச்சிக்கான தனித்துவமான நிறுவனமாக இது உருவானது.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2008/palar-house.jpg',
        caption: { en: 'The institute’s first home: Palar House, Kamarajar Salai, Chepauk', ta: 'நிறுவனத்தின் முதல் இல்லம்: காமராசர் சாலை, சேப்பாக்கம், பாலாறு இல்லம்' },
        source: nl(2),
      },
    ],
  },
  {
    id: 'registration',
    year: 2009,
    period: { en: '2009', ta: '2009' },
    date: { en: '21 January 2009', ta: '21 சனவரி 2009' },
    label: { en: 'Official registration', ta: 'சட்டப்பூர்வப் பதிவு' },
    title: { en: 'Official Registration', ta: 'நிறுவனத்தின் சட்டப்பூர்வப் பதிவு' },
    summary: {
      en: 'CICT was formally registered under the Tamil Nadu Societies Registration Act, 1975, strengthening its institutional foundation.',
      ta: '2009 சனவரி 21 அன்று தமிழ்நாடு சங்கங்களின் பதிவுச் சட்டம், 1975-இன் கீழ் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் பதிவு செய்யப்பட்டது.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/cict-logo.png',
        caption: { en: 'The emblem of the Central Institute of Classical Tamil', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் இலச்சினை' },
        source: cict,
        fit: 'contain',
        ground: 'parchment',
      },
    ],
  },
  {
    id: 'taramani',
    year: 2012,
    period: { en: '2012', ta: '2012' },
    date: { en: 'May 2012', ta: 'மே 2012' },
    label: { en: 'Expansion at Taramani', ta: 'தரமணிக்கு இடமாற்றம்' },
    title: { en: 'Expansion at Taramani', ta: 'தரமணிக்கு இடமாற்றம்' },
    summary: {
      en: 'CICT relocated from Palar House, Chepauk, to the Institute of Road Transport campus at Taramani, Chennai, continuing its academic and research activities.',
      ta: '2012 மே மாதம் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் சென்னைச் சேப்பாக்கத்திலிருந்து தரமணியில் உள்ள சாலைப் போக்குவரத்து நிறுவன வளாகத்திற்கு இடமாற்றம் செய்யப்பட்டு, தனது ஆய்வுப் பணிகளைத் தொடர்ந்தது.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2012/antiquity-consultation.jpg',
        caption: { en: 'The institute’s work in 2012: the national consultation “Antiquity of Tamil — anthropological studies”, 19–20 March 2012', ta: '2012இல் நிறுவனப் பணிகள்: ‘தமிழின் தொன்மை — மாந்தவியல் ஆய்வுகள்’ தேசியக் கலந்தாய்வரங்கம், 2012 மார்ச்சு 19–20' },
        source: nl(8),
      },
      {
        src: '/timeline/2012/recitation-albums.jpg',
        caption: { en: 'The institute’s work in 2012: recitation albums of the Pattuppāṭṭu and the Tolkāppiyam, five volumes each', ta: '2012இல் நிறுவனப் பணிகள்: பத்துப்பாட்டு, தொல்காப்பியம் முற்றோதல் இசைக் குறுவட்டுகள் (தலா ஐந்து தொகுதிகள்)' },
        source: nl(9),
      },
    ],
  },
  {
    id: 'campus',
    year: 2022,
    period: { en: '2022', ta: '2022' },
    date: { en: '12 January 2022', ta: '12 சனவரி 2022' },
    label: { en: 'New campus inaugurated', ta: 'புதிய வளாகம் திறப்பு' },
    title: { en: 'Inauguration of the New Campus', ta: 'புதிய வளாகம் திறப்பு' },
    summary: {
      en: 'The Prime Minister of India inaugurated CICT’s permanent campus at Perumbakkam, Chennai, marking a significant milestone in the institute’s development.',
      ta: '2022 சனவரி 12 அன்று சென்னைப் பெரும்பாக்கத்தில் அமைந்துள்ள செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் புதிய நிரந்தர வளாகத்தை இந்தியப் பிரதமர் திறந்து வைத்தார்.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2022/perumbakkam-campus.jpg',
        caption: { en: 'The institute’s permanent campus at Perumbakkam, Chennai', ta: 'சென்னைப் பெரும்பாக்கத்தில் நிறுவனத்தின் நிரந்தர வளாகம்' },
        source: cict,
      },
    ],
  },
  {
    id: 'tirukkural',
    year: 2022,
    period: { en: '2022', ta: '2022' },
    date: { en: '19 November 2022', ta: '19 நவம்பர் 2022' },
    label: { en: 'Tirukkural in 13 languages', ta: 'பன்மொழிகளில் திருக்குறள்' },
    title: { en: 'Tirukkural Reaches New Languages', ta: 'பன்மொழிகளில் திருக்குறள் வெளியீடு' },
    summary: {
      en: 'Thirteen translations of the Tirukkural published by CICT were released at the inaugural Kashi Tamil Sangamam in Varanasi, extending the reach of Tamil literature.',
      ta: '2022 நவம்பர் 19 அன்று வாரணாசியில் நடைபெற்ற காசித் தமிழ்ச் சங்கமம் தொடக்க விழாவில், செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் வெளியிட்ட 13 மொழிகளிலான திருக்குறள் மொழிபெயர்ப்பு நூல்கள் வெளியிடப்பட்டன.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2022/kts1-pavilion.jpg',
        caption: { en: 'The exhibition pavilion at Kashi Tamil Sangamam 1.0, Varanasi', ta: 'காசித் தமிழ்ச் சங்கமம் 1.0 கண்காட்சி அரங்கம், வாரணாசி' },
        source: site,
      },
      {
        src: '/timeline/2022/kts1-sand-art.jpg',
        caption: { en: 'Sand art on the ghats of Varanasi for the first Kashi Tamil Sangamam, 2022', ta: 'முதல் காசித் தமிழ்ச் சங்கமத்துக்கான வாரணாசிப் படித்துறை மணல் ஓவியம், 2022' },
        source: site,
      },
    ],
  },
  {
    id: 'braille-editions',
    year: 2023,
    period: { en: '2023', ta: '2023' },
    date: { en: '17 December 2023', ta: '17 டிசம்பர் 2023' },
    label: { en: 'Classical Tamil in Braille', ta: 'பிரெய்லி நூல்கள் வெளியீடு' },
    title: { en: 'Classical Tamil in Braille', ta: 'பிரெய்லி நூல்கள் வெளியீடு' },
    summary: {
      en: 'Forty-six Braille editions of Tamil works, including Tolkappiyam and Sangam literature, along with 15 Tirukkural translations, were released at Kashi Tamil Sangamam.',
      ta: '2023 டிசம்பர் 17 அன்று காசித் தமிழ்ச் சங்கமத்தில் தொல்காப்பியம், சங்க இலக்கியம் உள்ளிட்ட 46 தமிழ் நூல்களின் பிரெய்லி பதிப்புகளும், 15 திருக்குறள் மொழிபெயர்ப்பு நூல்களும் வெளியிடப்பட்டன.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2023/kashi2-pm-braille.jpg',
        caption: { en: 'The release of CICT’s Braille editions at Kashi Tamil Sangamam 2.0, Varanasi, 17 December 2023', ta: 'காசித் தமிழ்ச் சங்கமம் 2.0இல் நிறுவனத்தின் பிரெய்லி பதிப்புகள் வெளியீடு, வாரணாசி, 17 டிசம்பர் 2023' },
        source: site,
      },
      {
        src: '/timeline/2023/kashi2-release.jpg',
        caption: { en: 'The release of the Braille editions and Tirukkuṟaḷ translations, 17 December 2023', ta: 'பிரெய்லி பதிப்புகள், திருக்குறள் மொழிபெயர்ப்புகள் வெளியீடு, 17 டிசம்பர் 2023' },
        source: site,
      },
      {
        src: '/timeline/2022/braille-project.jpg',
        caption: { en: 'The Braille publishing project: classical Tamil works in Braille script', ta: 'பிரெய்லி நூல் பதிப்புத் திட்டம்: பிரெய்லி எழுத்தில் செவ்வியல் தமிழ் நூல்கள்' },
        source: site,
      },
    ],
  },
  {
    id: 'hindi',
    year: 2025,
    period: { en: '2025', ta: '2025' },
    date: { en: '15 February 2025', ta: '15 பிப்ரவரி 2025' },
    label: { en: 'Classical Tamil in Hindi', ta: 'இந்தியில் செவ்வியல் நூல்கள்' },
    title: { en: 'Classical Tamil Literature in Hindi', ta: 'இந்தியில் தமிழ்ச் செவ்வியல் நூல்கள்' },
    summary: {
      en: 'Hindi translations covering 41 Classical Tamil works were released at Kashi Tamil Sangamam 3.0, making Tamil’s classical literary heritage accessible to wider audiences.',
      ta: '2025 பிப்ரவரி 15 அன்று காசித் தமிழ்ச் சங்கமம் 3.0 நிகழ்வில் தொல்காப்பியம், சங்க இலக்கியம் உள்ளிட்ட 41 செவ்வியல் நூல்களின் இந்தி மொழிபெயர்ப்புகள் வெளியிடப்பட்டன.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2025/kts3-mother-language-day.jpg',
        caption: { en: 'CICT at Kashi Tamil Sangamam 3.0: International Mother Language Day at Namo Ghat, Varanasi, 21 February 2025', ta: 'காசித் தமிழ்ச் சங்கமம் 3.0இல் நிறுவனம்: நமோ படித்துறையில் உலகத் தாய்மொழி நாள், வாரணாசி, 21 பிப்ரவரி 2025' },
        source: site,
      },
    ],
  },
  {
    id: 'tolkappiyam',
    year: 2025,
    period: { en: '2025', ta: '2025' },
    date: { en: '2 December 2025', ta: '2 டிசம்பர் 2025' },
    label: { en: 'Tolkappiyam in ten languages', ta: 'பத்து மொழிகளில் தொல்காப்பியம்' },
    title: { en: 'Tolkappiyam Across Languages', ta: 'பத்து மொழிகளில் தொல்காப்பியம்' },
    summary: {
      en: 'Translations of Tolkappiyam into ten languages and five volumes of the Hindi-language Tamil-learning series “Tamil Karkalam” were released at Kashi Tamil Sangamam 4.0.',
      ta: '2025 டிசம்பர் 2 அன்று காசித் தமிழ்ச் சங்கமம் 4.0 நிகழ்வில் பத்து மொழிகளில் மொழிபெயர்க்கப்பட்ட தொல்காப்பிய நூல்களும், ‘தமிழ் கற்கலாம்’ என்னும் ஐந்து தொகுதிகளும் வெளியிடப்பட்டன.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2025/kts4-release.jpg',
        caption: { en: 'The Tolkāppiyam in ten languages and “Tamil Karkalam” released at Kashi Tamil Sangamam 4.0, 2 December 2025', ta: 'காசித் தமிழ்ச் சங்கமம் 4.0இல் பத்து மொழிகளில் தொல்காப்பியம், ‘தமிழ் கற்கலாம்’ வெளியீடு, 2 டிசம்பர் 2025' },
        source: site,
      },
      {
        src: '/timeline/2025/kts4-pavilion.jpg',
        caption: { en: 'Visitors at the CICT pavilion, Kashi Tamil Sangamam 4.0, December 2025', ta: 'காசித் தமிழ்ச் சங்கமம் 4.0 நிறுவன அரங்கில் பார்வையாளர்கள், டிசம்பர் 2025' },
        source: site,
      },
    ],
  },
  {
    id: 'publications',
    year: 2026,
    period: { en: '2026', ta: '2026' },
    date: { en: '6 January 2026', ta: '6 சனவரி 2026' },
    label: { en: 'New publications', ta: 'புதிய வெளியீடுகள்' },
    title: { en: 'New Publications and Accessible Learning', ta: 'புதிய வெளியீடுகளும் அணுகல்திறன் முயற்சிகளும்' },
    summary: {
      en: 'Thirteen new CICT publications and Tirukkural videos in sign language were released, further extending access to Classical Tamil literature and knowledge.',
      ta: '2026 சனவரி 6 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் 13 புதிய நூல்களும், சைகை மொழியிலான திருக்குறள் காணொலிகளும் வெளியிடப்பட்டன.',
    },
    story: [],
    highlights: [],
    thumb: 0,
    photos: [
      {
        src: '/timeline/2026/thirteen-books.jpg',
        caption: { en: 'Thirteen new CICT books and Tirukkuṟaḷ sign-language videos released in New Delhi, 6 January 2026', ta: 'புதுதில்லியில் 13 புதிய நிறுவன நூல்கள், சைகை மொழித் திருக்குறள் காணொலிகள் வெளியீடு, 6 சனவரி 2026' },
        source: site,
      },
      {
        src: '/timeline/2026/thirteen-books-lamp.jpg',
        caption: { en: 'Lighting the lamp at the release, Kaushal Bhawan, New Delhi, 6 January 2026', ta: 'வெளியீட்டு விழாவில் குத்துவிளக்கேற்றல், கௌஷல் பவன், புதுதில்லி, 6 சனவரி 2026' },
        source: site,
      },
    ],
  },
]

export const milestoneById = (id) => TIMELINE.find((m) => m.id === id) ?? null
export const milestoneIndex = (id) => TIMELINE.findIndex((m) => m.id === id)
// what a milestone's card and lists show for its year
export const yearOf = (m) => m.yearLabel ?? String(m.year)
