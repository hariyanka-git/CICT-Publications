// Institutional content shown in the Achievements, News & Events and About Us
// rooms. Everything marked `source` is taken from CICT's own documents in
// public/; items marked `placeholder: true` are clearly labelled stand-ins
// to be replaced with verified content.

const CATALOGUE = 'CICT Catalogue of Publications (2026), p. 2'

export const ACHIEVEMENTS = [
  {
    id: 'founded',
    date: '2004',
    title: 'Central Institute of Classical Tamil founded',
    text: 'Founded in 2004, CICT has upheld scholarly excellence in classical Tamil studies.',
    source: CATALOGUE,
  },
  {
    id: 'publishing',
    date: '2008',
    title: 'Publications programme begins',
    text: 'Since 2008, CICT’s publications have illuminated the depth of Tamil culture, language and literature.',
    source: CATALOGUE,
  },
  {
    id: 'translations',
    date: 'Ongoing',
    title: 'Forty-one classics in translation',
    text: 'The institute has undertaken to have forty-one ancient Tamil classics translated into English and other western and Indian languages.',
    source: 'CICT Catalogue of Publications, Kannada translations (p. 60)',
  },
  {
    id: 'kannada',
    date: '22 Dec 2021',
    title: 'Kannada translations released',
    text: 'The Minister of State for Education, Dr. Subhas Sarkar, released the Kannada translations of classical Tamil literature.',
    source: 'CICT Catalogue of Publications, p. 60',
  },
  {
    id: 'campus',
    date: '12 Jan 2022',
    title: 'New campus inaugurated',
    text: 'Prime Minister Narendra Modi inaugurated the new campus of CICT in Tamil Nadu through video conferencing, along with eleven new medical colleges.',
    source: CATALOGUE,
  },
  {
    id: 'braille',
    date: 'Current',
    title: 'Classical works in Braille',
    text: 'CICT has published 46 Tamil works — including Tolkāppiyam and the Caṅkam literature — in Braille, and provides them free of charge to visually-challenged readers.',
    source: 'CICT List of Braille Books',
  },
]

const AUREX_DECK = 'AUREX’26 event presentation, CICT'
const HACKATHON = 'Hackathon / Events'

// AUREX’26, as shown across the back wall of the News & Events room. Each card's
// `entry` is the NEWS entry it opens in the room panel.
export const AUREX = {
  entry: 'aurex-hackathon',
  title: 'AUREX’26 — 24-Hour Tech Hackathon',
  when: '23 & 24 September 2026 · Central Institute of Classical Tamil (CICT), Perumbakkam, Chennai',
  summary: 'A 24-hour national innovation hackathon bringing together 60 selected teams and 180 participants to build cutting-edge solutions for classical Tamil technology.',
  tracks: [
    { short: 'LMS', name: 'LMS (Learning Management System)' },
    { short: 'OCR', name: 'OCR (Optical Character Recognition)' },
    { short: 'WordNet & Lexicography', name: 'WordNet & Lexicography' },
    { short: 'Learning Portal', name: 'Learning Portal' },
    { short: 'Chatbot & Conversational AI', name: 'Chatbot & Conversational AI' },
    { short: 'Open Innovation', name: 'Open Innovation' },
  ],
  cards: [
    {
      id: 'inauguration',
      entry: 'aurex-inaugurated',
      title: 'Arrival & Inauguration',
      when: '23 Sep · 10:00 AM',
      text: 'Participant registration, verification, ID card distribution, lamp lighting, and Director’s inaugural address.',
      photo: '/ui/aurex-inauguration.jpg',
    },
    {
      id: 'building',
      entry: 'aurex-build',
      title: 'The 24-Hour Build & Overnight Sprint',
      when: '23 Sep · 11:00 AM to Night',
      text: 'Timer starts at 11:00 AM. 60 teams coding, whiteboarding, debugging, with volunteer and refreshment support through the night.',
      photo: '/ui/aurex-building.jpg',
    },
    {
      id: 'evaluation',
      entry: 'aurex-evaluation',
      title: 'Jury Evaluation & Demonstrations',
      when: '24 Sep · 09:00 AM',
      text: 'Prototype testing against track criteria (Idea, Implementation, Demonstration) before the official judging panel.',
      photo: '/ui/aurex-evaluation.jpg',
    },
    {
      id: 'valedictory',
      entry: 'aurex-valedictory',
      title: 'Valedictory & Awards Ceremony',
      when: '24 Sep · 12:00 PM',
      text: 'Held at Cilambu Meeting Hall, CICT. Prize distribution, certificates, and special recognitions.',
      photo: '/ui/aurex-valedictory.jpg',
    },
  ],
}

export const NEWS = [
  {
    id: 'aurex-hackathon',
    date: '23 & 24 Sep 2026',
    type: HACKATHON,
    title: AUREX.title,
    text: `${AUREX.summary} Held at the Central Institute of Classical Tamil (CICT), Perumbakkam, Chennai. Six innovation tracks: ${AUREX.tracks.map((t) => t.name).join('; ')}.`,
    source: AUREX_DECK,
  },
  {
    id: 'aurex-inaugurated',
    date: '2026-09-23',
    type: HACKATHON,
    title: 'AUREX’26 — 24-Hour Tech Hackathon Inaugurated at CICT',
    text: 'The inaugural ceremony commenced with the traditional Lighting of the Lamp, symbolising the beginning of a journey of knowledge, innovation and collaboration. CICT leadership, distinguished guests, organisers, judges, volunteers and participants came together to begin the 24-hour hackathon, after participants from colleges across India had arrived for registration, verification, check-in, hall allocation and orientation.',
    source: AUREX_DECK,
  },
  {
    id: 'aurex-build',
    date: '2026-09-23',
    type: HACKATHON,
    title: 'The 24-Hour Build & Overnight Sprint',
    text: 'The official hackathon timer started at 11:00 AM. Teams moved into their assigned spaces to turn ideas into working solutions, with mentoring on problem statements and technical challenges. Prof. R. Chandrasekaran, Director, CICT, visited the teams and reviewed their progress. As day turned into night the work continued, with food, refreshments and volunteer support.',
    source: AUREX_DECK,
  },
  {
    id: 'aurex-evaluation',
    date: '2026-09-24',
    type: HACKATHON,
    title: 'Jury Evaluation & Demonstrations',
    text: 'Projects were evaluated through two rounds of judging. Teams demonstrated their ideas, technical implementation, functionality and track-specific solutions, and judges reviewed each prototype against the requirements of its track. The Director of SRM University, the Chief Guest, also met the teams and explored their prototypes.',
    source: AUREX_DECK,
  },
  {
    id: 'aurex-valedictory',
    date: '2026-09-24',
    type: HACKATHON,
    title: 'Valedictory & Prize Distribution at Cilambu Hall',
    text: 'The valedictory ceremony was held at 12:00 PM at Cilambu Hall, CICT, with winner announcements, prize distribution, certificates and special recognitions. The Chief Guest, the Director of SRM University, addressed the participants on innovation, technology and creativity in shaping the future of Classical Tamil, joined by organisers, judges, volunteers and winners.',
    source: AUREX_DECK,
  },
  {
    id: 'pricelist',
    date: '2026-10-28',
    type: 'Announcement',
    title: 'Price list of publications updated',
    text: 'The price list of CICT publications was last updated on 28 October 2026. Teachers, researchers, students and the general public receive a 50% discount.',
    source: 'CICT Price List of Publications',
  },
  {
    id: 'catalogue',
    date: '2026',
    type: 'Announcement',
    title: 'CICT Master Catalogue 2026 Released',
    text: 'The CICT Master Catalogue 2026 has been released. Visit cict.in for recent catalogues and a comprehensive list of titles.',
    source: 'CICT Catalogue of Publications, pp. 1–2',
  },
  {
    id: 'release',
    date: null,
    type: 'Publication release',
    title: 'Upcoming publication releases',
    text: 'Details of forthcoming book releases will be published here once confirmed by the institute.',
    placeholder: true,
  },
  {
    id: 'seminar',
    date: null,
    type: 'Seminar',
    title: 'Seminars and conferences',
    text: 'Dates, venues and programmes of seminars and conferences will appear here once announced.',
    placeholder: true,
  },
  {
    id: 'workshop',
    date: null,
    type: 'Workshop',
    title: 'Workshops and training',
    text: 'Workshops for researchers and teachers will be listed here once scheduled.',
    placeholder: true,
  },
]

export const ABOUT = [
  {
    id: 'institute',
    title: 'The Central Institute of Classical Tamil',
    text: 'An autonomous institution under the Ministry of Education, Government of India, located at Chemmozhi Salai, Perumbakkam, Chennai. Founded in 2004, CICT has upheld scholarly excellence in classical Tamil studies.',
    source: CATALOGUE,
  },
  {
    id: 'mission',
    title: 'Our work',
    text: 'CICT’s publications illuminate the depth of Tamil culture, language and literature, offering valuable resources for academics, linguists and enthusiasts alike.',
    source: CATALOGUE,
  },
  {
    id: 'research',
    title: 'Research and publications',
    text: 'Critical editions, research monographs, dictionaries and translations of the classical Tamil corpus, including a programme to translate forty-one ancient classics into Indian and world languages.',
    source: 'CICT Catalogue and Price List of Publications',
  },
  {
    id: 'promotion',
    title: 'Promoting Classical Tamil',
    text: 'Braille editions of Tolkāppiyam and the Caṅkam classics are provided free to visually-challenged readers, and recitations of the classics are available to listen to in the Audio Books room.',
    source: 'CICT List of Braille Books',
  },
]

export const CONTACT = {
  director: 'Prof. R. Chandrasekaran, Director',
  address: 'Central Institute of Classical Tamil, Chemmozhi Salai, Perumbakkam, Chennai – 600 100',
  phone: '044-2254 0125',
  whatsapp: '+91 78458 74314',
  books: 'books@cict.in',
  director_email: 'director@cict.in',
  website: 'https://www.cict.in',
  source: 'CICT Catalogue and Price List of Publications',
}
