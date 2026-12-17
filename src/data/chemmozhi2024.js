// The institute's record for 2024, as given in Chemmozhi Newsletter 18 (Thiruvalluvar
// Year 2055, Thai–Margazhi: January–December 2024) and the institute's Tamil text
// document. Shown in every room by RecordSections.jsx.
//
// Each bilingual field is { en, ta }. Tamil appears wherever the source gives it (and
// for plain proper names, such as book titles and the tinai deities); a field without
// `ta` is shown in English only rather than translated here, as in about.js.
//
// A section: { id, title, lead?, stats?, chips?, layout?, items }
//   layout 'cards' (the default), 'list' (numbered rows) or 'people'
// An item: { id, title, tag?, count?, meta?, text?, chips?, people?, links?, pdf? }

export const RECORD_SOURCE = 'Chemmozhi Newsletter 18 (January–December 2024), CICT'

const play = (id) => `https://play.google.com/store/apps/details?id=${id}`

/* ---------- About Us ---------- */

const ABOUT_SECTIONS = [
  {
    id: 'profile',
    title: { en: 'Institutional Profile', ta: 'நிறுவன அறிமுகம்' },
    items: [
      {
        id: 'status',
        title: { en: 'Central Institute of Classical Tamil', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' },
        text: {
          en: 'An autonomous institution under the Ministry of Education, Government of India, dedicated to researching and promoting the antiquity and uniqueness of Classical Tamil, from the period before the 6th century CE. It works towards the systematic study, research, documentation and dissemination of Tamil’s ancient literary and cultural heritage.',
          ta: 'இந்திய அரசின் கல்வி அமைச்சகத்தின் கீழ் இயங்கும் தன்னாட்சி நிறுவனம். கி.பி. 6ஆம் நூற்றாண்டுக்கு முந்தைய செவ்வியல் தமிழின் தொன்மையையும் தனித்தன்மையையும் ஆய்வு செய்து பரப்புவதை நோக்கமாகக் கொண்டது. தமிழின் பண்டைய இலக்கிய, பண்பாட்டு மரபை முறையாகக் கற்றல், ஆய்வு செய்தல், ஆவணப்படுத்துதல், பரப்புதல் ஆகிய பணிகளில் ஈடுபட்டு வருகிறது.',
        },
      },
      {
        id: 'campus',
        title: { en: 'Campus', ta: 'வளாகம்' },
        text: {
          en: 'The institute’s own campus at Perumbakkam, Chennai, was inaugurated on 12 January 2022 by the Hon’ble Prime Minister of India in the presence of the Hon’ble Chief Minister of Tamil Nadu.',
          ta: 'சென்னைப் பெரும்பாக்கத்தில் உள்ள நிறுவனத்தின் சொந்த வளாகம் 2022 ஜனவரி 12அன்று மாண்புமிகு தமிழ்நாடு முதலமைச்சர் அவர்கள் முன்னிலையில் பாரதப் பிரதமர் அவர்களால் திறந்து வைக்கப்பட்டது.',
        },
      },
      {
        id: 'contact',
        title: { en: 'Address & contact', ta: 'முகவரி' },
        text: {
          en: 'Chemmozhi Salai, Perumbakkam, Chennai – 600 100',
          ta: 'செம்மொழிச் சாலை, பெரும்பாக்கம், சென்னை - 600 100',
        },
        links: [
          { label: '044-22540125', href: 'tel:+914422540125' },
          { label: 'chemmozhi@cict.in', href: 'mailto:chemmozhi@cict.in' },
          { label: 'www.cict.in', href: 'https://www.cict.in' },
        ],
      },
    ],
  },
  {
    id: 'mission',
    title: { en: 'Mandate & Mission', ta: 'நோக்கமும் பணி இலக்கும்' },
    items: [
      {
        id: 'vision',
        title: { en: 'Vision', ta: 'தொலைநோக்கு' },
        text: {
          en: 'To preserve, promote and advance the classical heritage of Tamil through research, scholarly publications, academic collaboration and global knowledge dissemination.',
          ta: 'ஆய்வு, அறிவார்ந்த வெளியீடுகள், கல்விசார் ஒத்துழைப்பு, உலகளாவிய அறிவுப் பரவல் ஆகியவற்றின் வழியாகத் தமிழின் செவ்வியல் மரபைப் பாதுகாத்தல், மேம்படுத்துதல், முன்னெடுத்தல்.',
        },
      },
      {
        id: 'mission',
        title: { en: 'Mission', ta: 'பணி இலக்கு' },
        text: {
          en: 'Advanced research into classical Tamil grammar and literature, documentation of ancient manuscripts, scholarly publications, and access to them through modern technology.',
          ta: 'செவ்வியல் தமிழ் இலக்கணம், இலக்கியம் குறித்த உயராய்வு, பண்டைய சுவடிகளை ஆவணப்படுத்துதல், அறிவார்ந்த வெளியீடுகள், நவீனத் தொழில்நுட்பம் வழியான அணுகல்.',
        },
      },
      {
        id: 'scope',
        title: { en: 'The classical period', ta: 'செவ்வியல் காலம்' },
        text: {
          en: 'The institute’s work centres on the classical period, before 600 CE: its society, texts, linguistic development and historical records.',
          ta: 'கி.பி. 600க்கு முந்தைய காலத்தைச் செவ்வியல் காலமாகக் கொண்டு, அக்காலச் சமூகம், இலக்கியங்கள், மொழி வளர்ச்சி, வரலாற்று ஆவணங்கள் ஆகியவற்றை நிறுவனம் ஆய்வு செய்கிறது.',
        },
      },
    ],
  },
  {
    id: 'history',
    title: { en: 'Our History', ta: 'வரலாறு' },
    layout: 'list',
    items: [
      { id: 'h2004', meta: '12.10.2004', title: { en: 'Tamil declared a classical language by the Government of India', ta: 'தமிழ் மொழியைச் செம்மொழியாக நடுவணரசு அறிவித்தது' } },
      { id: 'h2005', meta: 'July 2005', title: { en: 'Central Plan Scheme for Classical Tamil begins at CIIL, Mysuru', ta: 'செம்மொழித் தமிழ் மேம்பாட்டுக்கான மையத் திட்டம் மைசூர் CIIL நிறுவனத்தில் அமைக்கப்பெற்றது' } },
      { id: 'h2008', meta: '19.05.2008', title: { en: 'Independent functioning begins at Palaru Illam, Chepauk, Chennai', ta: 'சென்னைச் சேப்பாக்கம் பாலாறு இல்லத்தில் தனி நிறுவனமாகச் செயல்படத் தொடங்கியது' } },
      { id: 'h2009', meta: '21.01.2009', title: { en: 'Registered under the Tamil Nadu Societies Registration Act, 1975 (Reg. No. 1/2009)', ta: '1975ஆம் ஆண்டு தமிழ்நாடு சங்கங்கள் பதிவுச் சட்டத்தின் கீழ் பதிவு (பதிவு எண்: 1/2009)' } },
      { id: 'h2012', meta: 'May 2012', title: { en: 'Moved to the IRT campus, Taramani, Chennai', ta: 'தரமணி சாலைப் போக்குவரத்து நிறுவன வளாகத்திற்கு மாற்றம்' } },
      { id: 'h2022', meta: '12.01.2022', title: { en: 'New campus at Perumbakkam, Chennai, inaugurated', ta: 'சென்னைப் பெரும்பாக்கத்தில் புதிய வளாகம் திறப்பு' } },
    ],
  },
  {
    id: 'research',
    title: { en: 'Classical Tamil Research', ta: 'செம்மொழித் தமிழ் ஆய்வு' },
    items: [
      {
        id: 'editions',
        title: { en: 'Critical editions and translations', ta: 'செம்பதிப்புகளும் மொழிபெயர்ப்புகளும்' },
        text: {
          en: 'Critical editions of the 41 ancient Tamil texts, and their translation into English, European and other Indian languages.',
          ta: '41 பழந்தமிழ் நூல்களின் செம்பதிப்புகள்; அவற்றை ஆங்கிலம், ஐரோப்பிய மொழிகள், பிற இந்திய மொழிகளில் மொழிபெயர்த்தல்.',
        },
      },
      {
        id: 'language',
        title: { en: 'Grammar, lexicon and corpus', ta: 'இலக்கணம், சொல்வளம், தரவகம்' },
        text: {
          en: 'A historical grammar of Tamil, a compilation of historical and contemporary usage, and a digital corpus of the classical texts.',
          ta: 'வரலாற்றுமுறைத் தமிழ் இலக்கணம், வரலாற்று நோக்கிலும் இக்கால நோக்கிலும் தமிழ் வழக்காற்றுச் சொற்களின் தொகுப்பு, செம்மொழித் தமிழ் நூல்களுக்கான தரவகம்.',
        },
      },
      {
        id: 'fellowships',
        title: { en: 'Fellowships', ta: 'ஆய்வு உதவித்தொகைகள்' },
        text: {
          en: 'Since 2008, research fellowships for 218 doctoral scholars and 41 post-doctoral fellows working on Classical Tamil.',
          ta: '2008ஆம் ஆண்டு முதல் செம்மொழித் தமிழில் ஆய்வு மேற்கொள்ளும் 218 முனைவர் பட்ட ஆய்வாளர்களுக்கும் 41 முனைவர் பட்ட மேலாய்வாளர்களுக்கும் உதவித்தொகைகள்.',
        },
      },
    ],
  },
  {
    id: 'publications',
    title: { en: 'Publications', ta: 'வெளியீடுகள்' },
    items: [
      {
        id: 'catalogue',
        title: { en: 'Books', ta: 'நூல்கள்' },
        text: {
          en: 'Critical editions, research monographs, dictionaries and translations: the institute’s catalogue lists 217 titles, each to be seen in the Books room.',
          ta: 'செம்பதிப்புகள், ஆய்வு நூல்கள், அகராதிகள், மொழிபெயர்ப்புகள்: நிறுவனத்தின் நூற்பட்டியலில் உள்ள 217 நூல்களையும் நூல்கள் அரங்கில் காணலாம்.',
        },
      },
      {
        id: 'braille',
        title: { en: 'Braille editions', ta: 'பிரெய்லி பதிப்புகள்' },
        text: {
          en: '46 classical Tamil literary and grammatical works in Braille, given free of cost to visually impaired readers.',
          ta: 'செவ்வியல் தமிழ் இலக்கியம், இலக்கணம் சார்ந்த 46 நூல்கள் பிரெய்லி வடிவில், பார்வைத்திறன் குறைபாடுடையவர்களுக்கு இலவசமாக.',
        },
      },
      {
        id: 'newsletter',
        title: { en: 'Chemmozhi Newsletter', ta: 'செம்மொழிச் செய்திமடல்' },
        text: {
          en: 'Eighteen volumes of the institute’s newsletter, recording its work from 2006 to 2024.',
          ta: '2006 முதல் 2024 வரையிலான நிறுவனப் பணிகளைப் பதிவு செய்யும் பதினெட்டு இதழ்கள்.',
        },
      },
    ],
  },
  {
    id: 'digital',
    title: { en: 'Digital Initiatives', ta: 'மின்னணு முயற்சிகள்' },
    items: [
      {
        id: 'tv',
        title: { en: 'PM e-Vidya CICT Tamil TV (Channel 34)', ta: 'பிஎம் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சி (அலைவரிசை 34)' },
        meta: '29.07.2024',
        text: {
          en: 'India’s first television channel dedicated to language education, with a 24×7 YouTube live stream.',
          ta: 'மொழிக் கல்விக்கென்றே அமைந்த இந்தியாவின் முதல் தொலைக்காட்சி அலைவரிசை; 24 மணி நேர யூடியூப் நேரலையுடன்.',
        },
      },
      {
        id: 'library',
        title: { en: 'Digital library and online teaching', ta: 'மின் நூலகமும் இணையவழிக் கற்பித்தலும்' },
        text: {
          en: 'A digital library for ancient Tamil research, and Classical Tamil taught online.',
          ta: 'பழந்தமிழ் ஆய்வுக்கான மின் நூலகம்; இணையவழியில் செம்மொழித் தமிழ் கற்பித்தல்.',
        },
        links: [{ label: 'library.cict.in', href: 'https://library.cict.in/' }],
      },
      {
        id: 'apps',
        title: { en: 'Apps and audio books', ta: 'செயலிகளும் ஒலிப் புத்தகங்களும்' },
        text: {
          en: 'Recitation and translation apps, and 30 recordings of Tolkāppiyam, Pattuppāṭṭu and Eṭṭuttokai read, articulated and sung in the traditional manner.',
          ta: 'ஓதல், மொழிபெயர்ப்புச் செயலிகள்; தொல்காப்பியம், பத்துப்பாட்டு, எட்டுத்தொகை ஆகியவற்றை மரபு முறையில் படித்தும் ஒலித்தும் இசைத்தும் அமைந்த 30 பதிவுகள்.',
        },
      },
    ],
  },
  {
    id: 'heritage',
    title: { en: 'Heritage Mission', ta: 'மரபுப் பணி' },
    items: [
      {
        id: 'manuscripts',
        title: { en: 'Manuscripts', ta: 'ஓலைச்சுவடிகள்' },
        text: {
          en: 'Ancient manuscripts documented and preserved: in 2024 the institute received seven rare palm-leaf manuscripts from Chengalpattu.',
          ta: 'பண்டைய சுவடிகளை ஆவணப்படுத்திப் பாதுகாத்தல்: 2024இல் செங்கல்பட்டிலிருந்து ஏழு அரிய ஓலைச்சுவடிகளை நிறுவனம் பெற்றது.',
        },
      },
      {
        id: 'awards',
        title: { en: 'Honouring scholars', ta: 'அறிஞர்களைச் சிறப்பித்தல்' },
        text: {
          en: 'Through the institute, the Presidential Awards (Tolkāppiyar, Kural Peedam and Young Scholar) and the Kalaignar M. Karunanidhi Classical Tamil Award are conferred on eminent scholars.',
          ta: 'இந்நிறுவனத்தின் மூலம் குடியரசுத் தலைவர் விருதுகளும் (தொல்காப்பியர், குறள் பீடம், இளம் ஆய்வறிஞர்) கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருதும் சிறந்த அறிஞர்களுக்கு வழங்கப்படுகின்றன.',
        },
      },
      {
        id: 'museum',
        title: { en: 'This virtual museum', ta: 'இந்த மெய்நிகர் அருங்காட்சியகம்' },
        text: {
          en: 'The institute’s timeline, books, audio books, Braille books, achievements, newsletters and films, open to all in 141 languages.',
          ta: 'நிறுவனத்தின் காலவரிசை, நூல்கள், ஒலிப் புத்தகங்கள், பிரெய்லி நூல்கள், சாதனைகள், செய்திமடல்கள், காணொளிகள் ஆகியவை 141 மொழிகளில் அனைவருக்கும்.',
        },
      },
    ],
  },
  {
    id: 'leadership',
    title: { en: 'Institutional Leadership (2024)', ta: 'நிறுவனத் தலைமை (2024)' },
    layout: 'people',
    items: [
      { id: 'vc', tag: { en: 'Vice-Chairperson', ta: 'துணைத்தலைவர்' }, title: { en: 'Prof. Dr. Sudha Seshayyan' }, meta: 'Assumed office 20.09.2024' },
      { id: 'director', tag: { en: 'Director', ta: 'இயக்குநர்' }, title: { en: 'Prof. R. Chandrasekaran' } },
      { id: 'registrar', tag: { en: 'Registrar', ta: 'பதிவாளர்' }, title: { en: 'Dr. R. Bhuvaneswari' } },
      { id: 'finance', tag: { en: 'Finance Officer', ta: 'நிதி அலுவலர்' }, title: { en: 'Thiru. A. Kumaresan' } },
    ],
  },
  {
    id: 'wings',
    title: { en: '12 Academic Wings', ta: '12 புலங்கள்' },
    layout: 'list',
    items: [
      { id: 'literature', title: { en: 'Literature Wing', ta: 'இலக்கியப் புலம்' } },
      { id: 'linguistics', title: { en: 'Linguistics Wing', ta: 'மொழியியல் புலம்' } },
      { id: 'translation', title: { en: 'Translation Wing', ta: 'மொழிபெயர்ப்புப் புலம்' } },
      { id: 'lexicography', title: { en: 'Lexicography / Excavation Studies Wing', ta: 'அகராதியியல் புலம் / அகழாய்வியல் புலம்' } },
      { id: 'languages', title: { en: 'School of Languages & Language Education Wing', ta: 'மொழிகள் பள்ளி, மொழிக்கல்விப் புலம்' } },
      { id: 'history', title: { en: 'History, Sociology & Anthropology Wing', ta: 'வரலாறு, சமூகவியல், மாந்தவியல் / மானிடவியல் புலம்' } },
      { id: 'archaeology', title: { en: 'Archaeology Wing', ta: 'தொல்லியல் புலம்' } },
      { id: 'manuscriptology', title: { en: 'Manuscriptology / Education Wing', ta: 'சுவடியியல் புலம் / கல்வியியல் புலம்' } },
      { id: 'epigraphy', title: { en: 'Epigraphy & Numismatics Wing', ta: 'கல்வெட்டியல், நாணயவியல் புலம்' } },
      { id: 'art', title: { en: 'Art & Architecture Wing', ta: 'கலை, கட்டடவியல் புலம்' } },
      { id: 'diaspora', title: { en: 'Diaspora Tamil Wing', ta: 'அயலகத் தமிழ்ப் புலம்' } },
      { id: 'technology', title: { en: 'Language Technology Wing', ta: 'மொழித் தொழில்நுட்பப் புலம்' } },
    ],
  },
  {
    id: 'mandates',
    title: { en: '9 Core Project Mandates', ta: 'முதன்மைத் திட்டப் பணிகள்' },
    layout: 'list',
    items: [
      { id: 'editions', title: { en: 'Publishing critical editions of 41 ancient Tamil texts', ta: '41 பழந்தமிழ் நூல்களைச் செம்பதிப்பாக வெளியிடல்' } },
      { id: 'translations', title: { en: 'Translating ancient Tamil texts into English, European and other Indian languages' } },
      { id: 'teaching', title: { en: 'Online teaching of Classical Tamil', ta: 'இணையவழியில் செம்மொழித் தமிழ் கற்பித்தல்' } },
      { id: 'grammar', title: { en: 'Creating a Historical Tamil Grammar', ta: 'வரலாற்றுமுறைத் தமிழ் இலக்கணம் உருவாக்கல்' } },
      { id: 'usage', title: { en: 'Compiling historical and contemporary Tamil usage and dialect words', ta: 'தமிழ் வழக்காற்றுச் சொற்களைத் தொகுத்தல்' } },
      { id: 'corpus', title: { en: 'Building a digital corpus of Classical Tamil texts', ta: 'தரவகம்' } },
      { id: 'library', title: { en: 'Establishing a Digital Library for ancient Tamil research', ta: 'மின் நூலகம்' } },
      { id: 'linguistic-area', title: { en: 'Studying India as a linguistic area', ta: 'இந்தியாவை ஒரு மொழிப் புலமாக ஆய்வுசெய்தல்' } },
      { id: 'interdisciplinary', title: { en: 'Promoting interdisciplinary research in Classical Tamil', ta: 'செம்மொழித் தமிழின் பல்துறை ஆய்வுகளை மேம்படுத்துதல்' } },
    ],
  },
]

// in the order the About Us record shows them: who the institute is and what it
// is for, then its work, then its people
const ABOUT_ORDER = ['profile', 'mission', 'history', 'wings', 'mandates', 'research', 'publications', 'digital', 'heritage', 'leadership']
export const ABOUT_RECORD = ABOUT_ORDER.map((id) => ABOUT_SECTIONS.find((s) => s.id === id))
/* ---------- Publications ---------- */

// If the newsletter's PDF is added to public/ under this name, its card offers it.
export const NEWSLETTER_PDF = '/Chemmozhi_18-3.pdf'

export const PUBLICATIONS_RECORD = [
  {
    id: 'newsletter',
    title: { en: 'Newsletter', ta: 'செய்திமடல்' },
    items: [
      {
        id: 'newsletter-18',
        tag: { en: 'Issue 18' },
        title: { en: 'Chemmozhi Newsletter – Issue 18', ta: 'செம்மொழிச் செய்திமடல் 18' },
        meta: 'Thiruvalluvar Year 2055, Thai–Margazhi (January–December 2024) · Published June 2026',
        text: {
          en: "The institute's official newsletter, chronicling CICT's academic work in 2024: the launch of PM e-Vidya CICT Tamil TV, MoUs, seminars, 25 workshops, awards, mobile apps and publications.",
        },
        chips: [{ en: 'Chief Editor: Prof. R. Chandrasekaran' }, { en: 'Editor: Dr. N. Periyasamy' }, { en: 'Design: Thiru. K. Sankar' }],
        pdf: NEWSLETTER_PDF,
      },
    ],
  },
]

/* ---------- Books ---------- */

const RELEASED = 'Released in 2024'

export const BOOKS_RECORD = [
  {
    id: 'releases-2024',
    title: { en: 'Books Released in 2024', ta: '2024இல் வெளியான நூல்கள்' },
    layout: 'list',
    items: [
      { id: 'samana-oviyangal', title: { en: 'Tamilnattu Samana Oviyangal', ta: 'தமிழ்நாட்டுச் சமண ஓவியங்கள்' }, meta: 'Dr. S. Balusamy · released 24.09.2024' },
      { id: 'silappathikaram-ml', title: { en: 'Silappathikaram (Malayalam translation)', ta: 'சிலப்பதிகாரம் (மலையாள மொழிபெயர்ப்பு)' }, meta: 'Prof. Naduvattam Gopalakrishnan · released November 2024' },
      { id: 'ainkurunuru-ml', title: { en: 'Ainkurunuru (Malayalam translation)', ta: 'ஐங்குறுநூறு (மலையாள மொழிபெயர்ப்பு)' }, meta: 'Prof. Naduvattam Gopalakrishnan · released November 2024' },
      { id: 'tolkappiyam-kn', title: { en: 'Tolkappiyam (Kannada translation)', ta: 'தொல்காப்பியம் (கன்னட மொழிபெயர்ப்பு)' }, meta: 'Prof. Jayalalitha · released November 2024' },
      { id: 'aadal-arangetra', title: { en: 'Silappathikarathil Aadal Arangetra Nutpangal', ta: 'சிலப்பதிகாரத்தில் ஆடல் அரங்கேற்ற நுட்பங்கள்' }, meta: RELEASED },
      { id: 'silappathikara-kalanjiyam', title: { en: 'Silappathikara Kalanjiyam', ta: 'சிலப்பதிகாரக் களஞ்சியம்' }, meta: RELEASED },
      { id: 'tamilin-thonmai', title: { en: 'Tamilin Thonmai: Ulaga Mozhiyiyalar Parvaiyil', ta: 'தமிழின் தொன்மை: உலக மொழியியலார் பார்வையில்' }, meta: RELEASED },
      { id: 'tolkappiya-seithi', title: { en: 'Tolkappiya Seithi', ta: 'தொல்காப்பியச் செய்தி' }, meta: RELEASED },
      { id: 'perunkathai', title: { en: 'Perunkathai Solladaivu (concordance)', ta: 'பெருங்கதை சொல்லடைவு' }, meta: RELEASED },
      { id: 'seevaka', title: { en: 'Seevaka Chinthamani Solladaivu (concordance)', ta: 'சீவகசிந்தாமணி சொல்லடைவு' }, meta: RELEASED },
      { id: 'vinaniral', title: { en: 'Tamil Vazhakkatru Sorkal Kalappani Pothu Vinaniral', ta: 'தமிழ் வழக்காற்றுச் சொற்கள் களப்பணிப் பொது வினாநிரல்' }, meta: RELEASED },
      { id: 'vilangina-sorkal', title: { en: 'Tamizh Sevvillakkiyangalil Vilangina Sorkal: Sirappagarathi', ta: 'தமிழ்ச் செவ்விலக்கியங்களில் விலங்கினச் சொற்கள்: சிறப்பகராதி' }, meta: RELEASED },
      { id: 'irular', title: { en: 'Pallipattu Irular Pazhangudiyina Makkalin Vattara Vazhakku Sollagarathi', ta: 'பள்ளிப்பட்டு இருளர் பழங்குடியின மக்களின் வட்டார வழக்குச் சொல்லகராதி' }, meta: RELEASED },
      { id: 'kurinji', title: { en: 'Sangam Ilakkiyathil Kurinji Thinai Padalkal', ta: 'சங்க இலக்கியத்தில் குறிஞ்சித் திணைப் பாடல்கள்' }, meta: RELEASED },
      { id: 'kainnilai', title: { en: 'Kainnilai', ta: 'கைந்நிலை' }, meta: RELEASED },
    ],
  },
  {
    id: 'text-apps',
    title: { en: 'Digital Text & Translation Apps', ta: 'மொழிபெயர்ப்புச் செயலிகள்' },
    items: [
      {
        id: 'manimekalai-app',
        tag: { en: 'Android app' },
        title: { en: 'Manimekalai English Translation App', ta: 'மணிமேகலை ஆங்கில மொழிபெயர்ப்புச் செயலி' },
        text: { en: 'The original Tamil text, a transliteration, two English verse translations and one English prose translation.' },
        meta: 'Developer: A. Murugaswaminathan',
        links: [{ label: 'Get it on Google Play', href: play('com.cict.manimekalai') }],
      },
      {
        id: 'nanarpathu-app',
        tag: { en: 'Android app' },
        title: { en: 'Nanarpathu English Translation App', ta: 'நானாற்பது ஆங்கில மொழிபெயர்ப்புச் செயலி' },
        text: { en: 'Inna Narpathu, Iniyavai Narpathu, Kar Narpathu and Kalavali Narpathu — 40 venba stanzas each — with the Tamil text, a transliteration and three English translations.' },
        meta: 'Developer: A. Murugaswaminathan',
        links: [{ label: 'Get it on Google Play', href: play('com.cict.nanarpathu') }],
      },
    ],
  },
]

/* ---------- Audio Books ---------- */

export const AUDIO_RECORD = [
  {
    id: 'audio-apps',
    title: { en: 'CICT Official Audio & Recitation Apps', ta: 'செம்மொழி ஒலிச் செயலிகள்' },
    lead: { en: 'Developed under Director Prof. R. Chandrasekaran by Junior Research Fellow Thiru. K. Kannan.' },
    items: [
      {
        id: 'chemmozhi-audiobooks',
        tag: { en: '41 classics · 200+ hours' },
        title: { en: 'Chemmozhi Tamil Audio Books', ta: 'செம்மொழித் தமிழ் ஒலி நூல்கள் செயலி' },
        text: { en: 'AI-generated audio books of all 41 Classical Tamil works, more than 200 hours of listening, for students, researchers and visually impaired readers.' },
        links: [{ label: 'Get it on Google Play', href: play('com.cict.chemmozhiaudiobooks') }],
      },
      {
        id: 'tirukkural-recitation',
        tag: { en: '1,330 couplets' },
        title: { en: 'Recitation of the Entire Tirukkural', ta: 'திருக்குறள் முற்றோதல் செயலி' },
        text: { en: "Verse-by-verse recitation of all 1,330 couplets — Arathuppal, Porutpal and Kamathuppal — with Dr. M. Varadarasan's Tamil commentary." },
      },
      {
        id: 'paripatal-recitation',
        tag: { en: '70 songs' },
        title: { en: 'Recitation of the Entire Paripatal', ta: 'பரிபாடல் முற்றோதல் செயலி' },
        text: { en: 'All 70 Paripatal songs, sung in the traditional Tamil musical pan meter, with line-by-line audio guides.' },
        chips: [{ en: 'Traditional pan meter', ta: 'தமிழிசைப் பண்முறை' }],
      },
      {
        id: 'pattuppattu-recitation',
        tag: { en: 'Ten Idylls' },
        title: { en: 'Recitation of the Entire Pattuppattu', ta: 'பத்துப்பாட்டு முற்றோதல் செயலி' },
        text: { en: 'The complete Ten Idylls, recited in the traditional Tamil pan meter with clear pronunciation.' },
        chips: [{ en: 'Ten Idylls', ta: 'பத்துப்பாட்டு' }],
      },
    ],
  },
]

/* ---------- Braille Books ---------- */

export const BRAILLE_RECORD = [
  {
    id: 'braille-collection',
    title: { en: 'Complete 46-Volume CICT Braille Collection' },
    stats: [
      { count: '46', en: 'Braille volumes' },
      { count: '41', en: 'Classical Tamil literary texts', ta: '41 தமிழ்ச் செவ்விலக்கிய நூல்கள்' },
      { count: '5', en: 'Tamil grammar texts', ta: '5 இலக்கண நூல்கள்' },
    ],
    items: [
      {
        id: 'free-distribution',
        tag: { en: 'Free Braille Distribution Initiative' },
        title: { en: 'The complete collection, gifted free of cost' },
        meta: '12.02.2024 · CICT, Chennai',
        text: {
          en: 'Inaugurated by Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari, who presented the complete 46-volume Braille collection to Thiru. Ashokkumar, a visually impaired 2nd-year B.A. Tamil student at Muthurangam Government Arts & Science College, Vellore.',
        },
      },
    ],
  },
]

/* ---------- Video Archive ---------- */

export const VIDEO_RECORD = [
  {
    id: 'broadcast',
    title: { en: 'PM e-Vidya CICT Tamil TV & Broadcast Archive' },
    items: [
      {
        id: 'channel-34',
        tag: { en: 'Launched 29.07.2024' },
        title: { en: 'PM e-Vidya CICT Tamil TV (Channel 34) & 24×7 YouTube Live' },
        text: { en: 'Educational video series broadcast round the clock, across these themes:' },
        chips: ['Language Learning', 'Tirukkural Stories', 'Sangam Literature', 'Music', 'Dance', 'Temples', 'Siddha Medicine', 'Varmam', 'Yoga', 'Traditional Foods', 'Historical Monuments', 'Tamil Icons', 'Epigraphy', 'Ancient Water Management'].map((en) => ({ en })),
      },
      {
        id: 'video-mous',
        tag: { en: 'MoUs & curated series' },
        title: { en: 'Video Production MoUs' },
        text: { en: 'Partnerships for producing Tamil teaching and folk-culture films.' },
        chips: [
          { en: 'CIET–NCERT · 29.07.2024' },
          { en: 'Gandhigram Rural Institute, folklore videos · 12.09.2024' },
          { en: 'SRMIST Kattankulathur, Tamil teaching videos · 08.10.2024' },
        ],
      },
      {
        id: 'folk-topics',
        count: '51',
        title: { en: 'Catalogued Tamil Folk Cultural Video Topics' },
        meta: 'Curated 13.08.2024',
        text: { en: 'Topics chosen for a series of films on Tamil folk culture.' },
      },
    ],
  },
]

/* ---------- News & Events ---------- */

export const NEWS_CATEGORIES = [
  { id: 'launches', en: 'Launches & MoUs' },
  { id: 'festivals', en: 'Festivals & Competitions' },
  { id: 'visitors', en: 'Distinguished Visitors' },
  { id: 'seminars', en: 'Seminars & Workshops' },
  { id: 'meetings', en: 'Meetings & Book Fairs' },
]

// the entries that were already in content.js, filed under the same categories
export function newsCategory(entry) {
  if (entry.category) return entry.category
  if (entry.type === 'Seminar' || entry.type === 'Workshop') return 'seminars'
  if (entry.type === 'Hackathon / Events') return 'festivals'
  return 'launches'
}

const T = {
  mou: ['MoU', 'புரிந்துணர்வு ஒப்பந்தம்'],
  launch: ['Launch & MoU', 'தொடக்க விழா'],
  festival: ['Festival', 'விழா'],
  competition: ['Competition', 'போட்டி'],
  camp: ['Health camp', 'மருத்துவ முகாம்'],
  visit: ['Visit', 'சிறப்பு விருந்தினர்கள் வருகை'],
  seminar: ['National seminar', 'கருத்தரங்கு'],
  workshop: ['Workshop', 'பயிலரங்கு'],
  oneDay: ['One-day workshop', 'பயிலரங்கு'],
  meeting: ['Meeting', 'கூட்டம்'],
  fair: ['Book fair', 'புத்தகக் காட்சி'],
}
const N = (category, kind, id, date, title, text, extra = {}) => ({ id, date, category, type: T[kind][0], typeTa: T[kind][1], title, text, source: RECORD_SOURCE, ...extra })

const tinai = (id, date, deity, deityTa) => N('seminars', 'workshop', id, date, `Tinai deities: ${deity}`, 'One of the year’s four workshops on the deities of the tinai landscapes: Mayon, Seyon, Vendhan and Varunan.', { titleTa: `திணைத் தெய்வங்கள்: ${deityTa}` })

export const NEWS_2024 = [
  // launches & MoUs
  N('launches', 'launch', 'n24-tv-launch', '2024-07-29', 'PM e-Vidya CICT Tamil TV launched; MoU with CIET–NCERT', "Inaugurated by the Union Education Minister, Thiru. Dharmendra Pradhan, at the Akhil Bharatiya Shiksha Samagam — India's first television channel dedicated to language education.", { venue: 'Manekshaw Centre, New Delhi' }),
  N('launches', 'mou', 'n24-gandhigram', '2024-09-12', 'MoU with the Gandhigram Rural Institute', 'For producing documentaries on Tamil folk arts.', { venue: 'CICT, Chennai' }),
  N('launches', 'mou', 'n24-srmist', '2024-10-08', 'MoU with SRMIST, Kattankulathur', 'For producing Tamil language teaching videos.', { venue: 'SRMIST, Kattankulathur' }),

  // festivals & competitions
  N('festivals', 'competition', 'n24-bhasha-utsav', '2024-12-11', 'Bharatiya Bhasha Utsav: prize distribution at Raj Bhavan', "Nationwide essay and poetry competitions on the theme “Many languages; one feeling”, in six student categories (1st prize ₹30,000; 2nd ₹20,000; 3rd ₹10,000), ending with prizes presented by the Hon'ble Governor of Tamil Nadu, Thiru. R.N. Ravi.", { titleTa: 'பாரத மொழிகளின் திருவிழா', textTa: 'மொழிகள் பல; உணர்வு ஒன்றே', venue: 'Raj Bhavan, Chennai' }),
  N('festivals', 'festival', 'n24-pongal', '2024-01-11', 'CICT Pongal Festival', 'Pongal celebrated on the campus.', { titleTa: 'பொங்கல் விழா', venue: 'CICT, Chennai' }),
  N('festivals', 'camp', 'n24-medical-camp', '2024-05-02', 'Eye & Neurology Medical Camp', 'Held with Gleneagles Hospital, Chennai.', { titleTa: 'மருத்துவ முகாம்', venue: 'CICT, Chennai' }),

  // distinguished visitors
  N('visitors', 'visit', 'n24-visit-minister', '2024-03-07', 'Visit of Thiru. M.P. Saminathan', "Hon'ble Minister for Tamil Development and Information, Government of Tamil Nadu."),
  N('visitors', 'visit', 'n24-visit-morehouse', '2024-10-17', 'Visit of Morehouse School of Medicine, Atlanta', 'Postgraduate medical students from the USA, studying Siddha medicine.'),
  N('visitors', 'visit', 'n24-visit-barnwal', '2024-11-28', 'Visit of Thiru. Sunil Kumar Barnwal, IAS', 'Additional Secretary, Ministry of Education, Government of India.'),
  N('visitors', 'visit', 'n24-visit-panda', '2024-12-12', 'Visit of Prof. Basanta Kumar Panda', 'Project Director, Centre of Excellence for Studies in Classical Odia, Bhubaneswar.'),

  // seminars
  N('seminars', 'seminar', 'n24-sem-twin-epics', '7–8 Feb 2024', 'Twin Epics: commentaries, critical essays and translations', '46 scholars took part.'),
  N('seminars', 'seminar', 'n24-sem-thirumoolar', '2024-11-14', 'Thirumoolar Day seminar', '43 Siddha medical students took part.'),
  N('seminars', 'seminar', 'n24-sem-agathiyar', '2024-12-19', 'Agathiyar Day / National Siddha Medicine Day seminar', '55 Siddha medical students took part.'),

  // workshops: 22 of 7–14 days, in date order
  N('seminars', 'workshop', 'n24-ws-visva-bharati', '18–26 Jan 2024', 'Classical Tamil for Visva-Bharati University students', '33 students.'),
  N('seminars', 'workshop', 'n24-ws-folk-fieldwork', '14–23 Feb 2024', 'Folk traditions: fieldwork at Mamallapuram and the Irular village of Kotthimangalam', '40 scholars.'),
  N('seminars', 'workshop', 'n24-ws-tolkappiyam', '20–29 Feb 2024', 'Commentaries on Tolkappiyam', '37 scholars.'),
  N('seminars', 'workshop', 'n24-ws-first-editions', '28 Feb – 5 Mar 2024', 'First editions and reprints of the 41 classical texts', '25 scholars.'),
  tinai('n24-ws-mayon', '1–7 Mar 2024', 'Mayon', 'மாயோன்'),
  N('seminars', 'workshop', 'n24-ws-palaeography', '6–15 Mar 2024', 'Classical Tamil palaeography, from the Indus script to Vatteluttu', '25 scholars.'),
  N('seminars', 'workshop', 'n24-ws-malaysia', '6–10 Apr 2024', 'Translation workshop for Malaysian Tamil professors', '28 professors.'),
  N('seminars', 'workshop', 'n24-ws-painting', '24–30 Apr 2024', 'Tamil painting traditions', '30 scholars.'),
  N('seminars', 'workshop', 'n24-ws-census', '1–14 May 2024', 'Basic Tamil for Census officials', '16 officials.'),
  N('seminars', 'workshop', 'n24-ws-women', '7–13 May 2024', 'Women in Classical Tamil', '25 scholars, with a Silappathikaram Tholpavai Koothu performance.'),
  N('seminars', 'workshop', 'n24-ws-medicine', '13–22 May 2024', 'Tamil medical traditions', '29 Siddha postgraduate students, with a Tirukkural Yoga Dance.'),
  tinai('n24-ws-seyon', '15–21 May 2024', 'Seyon', 'சேயோன்'),
  N('seminars', 'workshop', 'n24-ws-tribal', '19–28 Jun 2024', 'Old Tamil words in South Indian tribal languages', '27 scholars.'),
  N('seminars', 'workshop', 'n24-ws-environment', '25 Jun – 4 Jul 2024', 'Environmental thought in Classical Tamil', '40 scholars.'),
  tinai('n24-ws-vendhan', '7–13 Aug 2024', 'Vendhan', 'வேந்தன்'),
  N('seminars', 'workshop', 'n24-ws-indian-art', '24–30 Sep 2024', 'Indian art traditions', '30 scholars.'),
  N('seminars', 'workshop', 'n24-ws-kural-translations', '3–9 Oct 2024', 'Tirukkural translations in Indian languages', '25 scholars.'),
  N('seminars', 'workshop', 'n24-ws-grammar', '5–11 Nov 2024', 'Comparative grammar of the South Indian languages', '35 scholars.'),
  tinai('n24-ws-varunan', '6–12 Nov 2024', 'Varunan', 'வருணன்'),
  N('seminars', 'workshop', 'n24-ws-manuscripts', '19–28 Nov 2024', 'Manuscript training for Siddha doctors', '30 postgraduate students.'),
  N('seminars', 'workshop', 'n24-ws-performing-arts', '20–29 Nov 2024', 'Performing arts of Tamil Nadu', '40 scholars, with 14 live folk performances.'),
  N('seminars', 'workshop', 'n24-ws-methodology', '10–19 Dec 2024', 'Classical Tamil research methodology for CICT Ph.D. fellows', '25 fellows.'),
  // and 3 of one day
  N('seminars', 'oneDay', 'n24-ow-kural-values', '2024-06-22', 'Spreading Tirukkural values in educational institutions', 'With the Bharatiya Bhasha Samiti. 38 scholars.'),
  N('seminars', 'oneDay', 'n24-ow-ai-tools', '2024-09-25', 'Digital tools and AI platforms', 'For Dr. MGR Janaki College for Women. 60 students.'),
  N('seminars', 'oneDay', 'n24-ow-nlp', '2024-11-19', 'NLP, corpora and e-manuscripts', 'For the Department of Linguistics, University of Kerala. 30 scholars.'),

  // book fairs
  N('meetings', 'fair', 'n24-fair-chennai-47', '3–21 Jan 2024', '47th Chennai Book Fair', 'CICT publications at stalls 440–441.'),
  N('meetings', 'fair', 'n24-fair-erode', '2–13 Aug 2024', 'Erode Book Festival', 'CICT publications at stalls 144–145.'),
  N('meetings', 'fair', 'n24-fair-chennai-48', '27 Dec 2024 – 12 Jan 2025', '48th Chennai Book Fair', 'CICT publications at stalls 161–162.'),

  // academic & curriculum meetings
  N('meetings', 'meeting', 'n24-mt-folklore', '4–9 Jan 2024', 'Literary Folklore project meeting', 'Planning the literary folklore project.'),
  N('meetings', 'meeting', 'n24-mt-phd-2022', '2024-01-11', 'Ph.D. fellowship evaluation committee (2022–24 batch)', 'Review of the fellows’ progress.'),
  N('meetings', 'meeting', 'n24-mt-irular', '23–24 Mar 2024', 'Irular & Fishermen folklore publication planning', 'Planning the publication of the folklore collected.'),
  N('meetings', 'meeting', 'n24-mt-hindi', '3–5 Apr 2024', 'Syllabus committee: Learning Tamil through Hindi', 'Online certificate course.'),
  N('meetings', 'meeting', 'n24-mt-numismatics', '25 Apr & 3 May 2024', 'Syllabus committee: Numismatics', 'Online certificate course.'),
  N('meetings', 'meeting', 'n24-mt-manuscriptology', '19–20 Jul 2024', 'Syllabus committee: Manuscriptology', 'Online certificate course.'),
  N('meetings', 'meeting', 'n24-mt-encyclopedia', '11–12 Aug 2024', 'Encyclopedia of Tamil Folk Performing Arts', 'Planning the encyclopedia.'),
  N('meetings', 'meeting', 'n24-mt-video-topics', '2024-08-13', '51 Folk Cultural Video Topics curated', 'Topics chosen for a series of films on Tamil folk culture.'),
  N('meetings', 'meeting', 'n24-mt-archaeology', '3, 5 & 9 Dec 2024', 'Syllabus committee: Archaeology & Epigraphy', 'Online certificate course.'),
  N('meetings', 'meeting', 'n24-mt-phd-2023', '2024-12-20', 'Ph.D. fellowship evaluation committee (2023–25 batch)', 'Review of the fellows’ progress.'),
  N('meetings', 'meeting', 'n24-mt-malayalam', '2024-12-23', 'Malayalam translation evaluation', 'Review of the Malayalam translations of the classics.'),
]
