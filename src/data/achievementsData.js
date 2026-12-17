// The Achievements room's content, in English and Tamil: one achievement for each of the
// institute's 30 exhibition panels (the user's slides, public/Book Fair/1.jpg … 30.jpg,
// shown in each popup from public/ui/achievements/slides/; scripts/build-achievement-slides.mjs).
// The Tamil follows the panels' own wording; the English summarises the same facts.
// Figures are as each panel gives them, so two panels may count a thing differently
// (the publications catalogue and the panel on the project itself, for example).
//
// An entry: `title`, `short` (its title on the room's back wall), `achievement` (its
// one-line headline), `description`, `details` (key facts), `figures` (counts shown as a
// banner), `link`, `slide` (its panel), and `group`, the area of achievement it is
// listed under in the overview (ACHIEVEMENT_GROUPS).

export const ACHIEVEMENTS_HEADER = {
  title: { en: 'CICT ACHIEVEMENTS', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் சாதனைகள்' },
  tagline: {
    en: 'Preserving the Past. Empowering the Present. Inspiring the Future.',
    ta: 'கடந்த கால மரபைப் பாதுகாப்போம்! நிகழ்காலத்தை வளப்படுத்துவோம்! எதிர்காலத்திற்கு வழிகாட்டுவோம்!',
  },
  introduction: {
    en: 'The Central Institute of Classical Tamil (CICT), an autonomous institution of the Ministry of Education, Government of India, brings Classical Tamil to the world through translation, publishing, research and technology. Its 30 achievements below are those it presents on its exhibition panels: translations of the classics into dozens of languages; Braille, audio and sign-language editions for all; digital libraries, apps, online courses and a television channel; research into tribal languages, arts and Indian knowledge systems; and an institute whose performance rating from the Ministry has risen from 35 to 92 marks.',
    ta: 'இந்திய அரசின் கல்வி அமைச்சகத்தின் தன்னாட்சி நிறுவனமான செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், மொழிபெயர்ப்பு, பதிப்பு, ஆய்வு, தொழில்நுட்பம் ஆகியவற்றின் வழியாகச் செம்மொழித் தமிழை உலகறியச் செய்து வருகிறது. நிறுவனம் தன் காட்சிப் பலகைகளில் முன்வைக்கும் 30 சாதனைகள் கீழே உள்ளன: பல்வேறு மொழிகளில் செவ்வியல் நூல்களின் மொழிபெயர்ப்புகள்; அனைவருக்குமான பிரெய்லி, ஒலிநூல், சைகைமொழிப் பதிப்புகள்; மின் நூலகங்கள், செயலிகள், இணையவழிப் படிப்புகள், தொலைக்காட்சி; பழங்குடி மொழிகள், கலைகள், இந்திய அறிவு மரபுகள் குறித்த ஆய்வுகள்; கல்வி அமைச்சகத்தின் செயல்திறன் மதிப்பீட்டில் 35இலிருந்து 92 மதிப்பெண்களாக உயர்ந்துள்ள நிறுவனம்.',
  },
}

// The areas of achievement, as the overview lists them (`icon`: a drawing for the area,
// achievementsDesignArt.js drawIcon).
export const ACHIEVEMENT_GROUPS = [
  {
    id: 'translations',
    icon: 'translate',
    label: { en: 'Translations', ta: 'மொழிபெயர்ப்புகள்' },
    lead: {
      en: 'The Tamil classics — Tirukkural, Tolkappiyam, Silappatikaram, Manimekalai and the Sangam anthologies — in the languages of India and the world.',
      ta: 'திருக்குறள், தொல்காப்பியம், சிலப்பதிகாரம், மணிமேகலை, சங்க இலக்கியங்கள் ஆகிய தமிழ்ச் செவ்வியல் நூல்கள் இந்திய மொழிகளிலும் அயலக மொழிகளிலும்.',
    },
  },
  {
    id: 'access',
    icon: 'access',
    label: { en: 'Access for All', ta: 'அனைவருக்குமான அணுகல்' },
    lead: {
      en: 'The classics for every reader and listener: Braille volumes, audio books, recitation apps, sign language and artificial intelligence.',
      ta: 'அனைத்து வாசகர்களுக்கும் கேட்போருக்கும் செவ்வியல் நூல்கள்: பிரெய்லி நூல்கள், ஒலிநூல்கள், முற்றோதல் செயலிகள், சைகைமொழி, செயற்கை நுண்ணறிவு.',
    },
  },
  {
    id: 'digital',
    icon: 'monitor',
    label: { en: 'Digital & Online Learning', ta: 'எண்ணிமமும் இணையவழிக் கல்வியும்' },
    lead: {
      en: 'A digital library, a thesaurus, language technology, online lessons and certificate courses, and the studio that records them.',
      ta: 'மின் நூலகம், இணைச் சொற்களஞ்சியம், மொழித் தொழில்நுட்பம், இணையவழிப் பாடங்கள், சான்றிதழ்ப் படிப்புகள், அவற்றைப் பதிவுசெய்யும் ஒளிப்பதிவுக்கூடம்.',
    },
  },
  {
    id: 'heritage',
    icon: 'scroll',
    label: { en: 'Research & Heritage', ta: 'ஆய்வும் மரபும்' },
    lead: {
      en: 'Dictionaries of tribal languages, the arts of Tamil Nadu, Indian knowledge systems, and the libraries that keep the rare books and manuscripts.',
      ta: 'பழங்குடி மொழிகளின் அகராதிகள், தமிழகக் கலைகள், இந்திய அறிவு மரபுகள், அரிய நூல்களையும் சுவடிகளையும் காக்கும் நூலகங்கள்.',
    },
  },
  {
    id: 'institute',
    icon: 'institute',
    label: { en: 'Institute & Outreach', ta: 'நிறுவனமும் பரப்புரையும்' },
    lead: {
      en: 'The campus, its publications, workshops and events, its television, YouTube and social-media outreach, and its rating by the Ministry of Education.',
      ta: 'நிறுவன வளாகம், வெளியீடுகள், பயிலரங்குகள், நிகழ்வுகள், தொலைக்காட்சி, வலையொளி, சமூக ஊடகப் பரப்புரை, கல்வி அமைச்சகத்தின் மதிப்பீடு.',
    },
  },
]

const slide = (n) => `/ui/achievements/slides/${String(n).padStart(2, '0')}.webp`

// In the order of the panels.
export const ACHIEVEMENT_ITEMS = [
  {
    id: 'multimedia-centre',
    group: 'institute',
    slide: slide(1),
    title: { en: 'Chemmozhi Multimedia Centre', ta: 'செம்மொழிப் பல்லூடக மையம்' },
    short: { en: 'Multimedia Centre', ta: 'செம்மொழிப் பல்லூடக மையம்' },
    achievement: {
      en: '270 lectures on the Chemmozhi YouTube channel, watched by more than 25,000 people',
      ta: 'செம்மொழி வலையொளியில் 270 உரைகள் — 25,000க்கும் மேற்பட்டோர் கண்டு பயன்',
    },
    description: {
      en: 'The Chemmozhi Multimedia Centre records lectures by distinguished Tamil scholars and publishes them on the institute’s YouTube channel, Chemmozhi Valaiyoli, so that the excellence of Classical Tamil literature reaches the whole world. So far 270 lectures have been uploaded, and more than 25,000 viewers have benefited from them.',
      ta: 'செவ்விலக்கியச் சிறப்புகளை உலகறியச் செய்யும் வகையில் தகைசால் தமிழறிஞர்களின் உரையை ஒளிப்பதிவு செய்து வலையொளியில் வெளியிடுதல் செம்மொழிப் பல்லூடக மையத்தின் நோக்கமாகும். இதுவரை 270 உரைகள் செம்மொழி வலையொளியில் (YouTube) பதிவேற்றம் செய்யப்பட்டுள்ளன. இவ்வுரைகளை 25,000க்கும் மேற்பட்டோர் கண்டு பயனடைந்துள்ளனர்.',
    },
    figures: [
      { count: '270', en: 'Lectures uploaded', ta: 'பதிவேற்றப்பட்ட உரைகள்' },
      { count: '25,000+', en: 'Viewers', ta: 'பார்வையாளர்கள்' },
    ],
    details: [
      { en: 'Records lectures by eminent Tamil scholars in the institute’s own studio', ta: 'நிறுவனத்தின் ஒளிப்பதிவுக்கூடத்தில் தகைசால் தமிழறிஞர்களின் உரைகள் பதிவு' },
      { en: 'Published on the Chemmozhi Valaiyoli channel, @cicttamil', ta: 'செம்மொழி வலையொளி (@cicttamil) பக்கத்தில் வெளியீடு' },
    ],
    link: { href: 'https://www.youtube.com/@cicttamil', label: 'youtube.com/@cicttamil' },
  },
  {
    id: 'digital-library',
    group: 'digital',
    slide: slide(2),
    title: { en: 'Classical Tamil Digital Library', ta: 'செம்மொழித் தமிழ் மின் நூலகம்' },
    short: { en: 'Digital Library', ta: 'செம்மொழித் தமிழ் மின் நூலகம்' },
    achievement: {
      en: 'The Tamil classics digitized, preserved and open for anyone to read online',
      ta: 'தமிழ்ச் செவ்வியல் நூல்கள் எண்ணிமமாக்கப்பட்டு, பாதுகாக்கப்பட்டு, அனைவரும் இணையத்தில் படிக்கும் வகையில்',
    },
    description: {
      en: 'The Classical Tamil Digital Library digitizes the Tamil classics, preserves them, and lets anyone read them easily online. The original editions, commentaries, translations and critical studies of Classical Tamil literature have been uploaded, and the library is fully computerized with internet access, so that Tamil researchers can find the e-books they need on their own.',
      ta: 'தமிழ்ச் செவ்வியல் நூல்களை எண்ணிமம் (Digitize) செய்தல், பாதுகாத்தல், எளிய வகையில் அனைவரும் இணைய வாயிலாகப் படித்தறிதல் இம்மின் நூலகத்தின் நோக்கம். தமிழ்ச் செவ்விலக்கிய மூலப்பதிப்புகள், உரைகள், மொழிபெயர்ப்புகள், திறனாய்வு நூல்கள் பதிவேற்றப்பட்டுள்ளன. தமிழ் ஆய்வாளர்கள் மின் நூல்களைத் தாமாகக் கண்டறியும் வகையில் இணைய வாய்ப்புடன் கணினிமயமாக்கப்பட்டுள்ளது.',
    },
    details: [
      { en: 'Holds original editions, commentaries, translations and critical studies', ta: 'மூலப்பதிப்புகள், உரைகள், மொழிபெயர்ப்புகள், திறனாய்வு நூல்கள்' },
      { en: 'Each classic has its own page — Tolkappiyam’s, for one, lists its editions from 1847 onwards', ta: 'ஒவ்வொரு நூலுக்கும் தனிப் பக்கம் — எடுத்துக்காட்டாகத் தொல்காப்பியப் பக்கத்தில் 1847 முதலான பதிப்புகள்' },
      { en: 'A computerized reading hall with internet access for researchers', ta: 'ஆய்வாளர்களுக்கு இணைய வசதியுடன் கணினிமயமான படிப்பகம்' },
    ],
    link: { href: 'https://library.cict.in', label: 'library.cict.in' },
  },
  {
    id: 'audio-books',
    group: 'access',
    slide: slide(3),
    title: { en: 'Classical Tamil Audio Books', ta: 'செம்மொழித் தமிழ் ஒலிநூல்கள்' },
    short: { en: 'Audio Books', ta: 'செம்மொழித் தமிழ் ஒலிநூல்கள்' },
    achievement: {
      en: '41 Classical Tamil texts as audio books — over 200 hours, free on Google Play',
      ta: '41 செவ்வியல் தமிழ் நூல்கள் ஒலிநூல்களாக — 200 மணி நேரத்திற்கும் மேல், கூகுள் பிளே ஸ்டோரில் இலவசம்',
    },
    description: {
      en: 'With the help of artificial intelligence, 41 Classical Tamil texts have been made into audio books for Tamil research students and enthusiasts, and above all for people with visual impairments. Together they hold more than 200 hours of listening. The Chemmozhi Tamil Audio Books app is on the Google Play Store, and the books can be downloaded free of cost.',
      ta: 'தமிழியல் ஆய்வு மாணவர்கள், ஆர்வலர்கள், குறிப்பாகப் பார்வை மாற்றுத் திறனாளிகள் பயன்பெறும் வகையில் செயற்கை நுண்ணறிவுத் தொழில்நுட்ப உதவியுடன் 41 செவ்வியல் தமிழ் நூல்கள் ஒலிநூல்களாக (Audio Books) உருவாக்கப்பட்டுள்ளன. இவை 200 மணி நேரத்திற்கும் மேலான உள்ளடக்கத்தைக் கொண்டுள்ளன. கூகுள் பிளே ஸ்டோரில் பதிவேற்றப்பட்டுள்ள இவற்றை இலவசமாகப் பதிவிறக்கம் செய்துகொள்ளலாம்.',
    },
    figures: [
      { count: '41', en: 'Audio books', ta: 'ஒலிநூல்கள்' },
      { count: '200+', en: 'Hours of listening', ta: 'மணி நேர உள்ளடக்கம்' },
      { count: 'Free', en: 'On the Google Play Store', ta: 'கூகுள் பிளே ஸ்டோரில் இலவசம்' },
    ],
    details: [
      { en: 'Made with artificial-intelligence technology', ta: 'செயற்கை நுண்ணறிவுத் தொழில்நுட்ப உதவியுடன் உருவாக்கம்' },
      { en: 'For research students, enthusiasts and the visually impaired', ta: 'ஆய்வு மாணவர்கள், ஆர்வலர்கள், பார்வை மாற்றுத் திறனாளிகளுக்காக' },
    ],
  },
  {
    id: 'thesaurus',
    group: 'digital',
    slide: slide(4),
    title: { en: 'Classical Tamil Thesaurus', ta: 'செம்மொழித் தமிழ் இணைச் சொற்களஞ்சியம்' },
    short: { en: 'Classical Tamil Thesaurus', ta: 'இணைச் சொற்களஞ்சியம்' },
    achievement: {
      en: 'A thesaurus being built for all 41 Classical Tamil texts',
      ta: 'செம்மொழித் தமிழ் நூல்கள் 41க்கும் இணைச் சொற்களஞ்சியம்',
    },
    description: {
      en: 'A thesaurus gathers the words related, or similar, in meaning and idea to a given word. It is an important tool for the growth and use of a language and for better writing. The institute is building a thesaurus for all 41 Classical Tamil texts, searchable online word by word.',
      ta: 'இணைச் சொற்களஞ்சியம் என்பது ஒரு சொல்லின் பொருள், கருத்துக்குத் தொடர்புடைய அல்லது ஒத்த பல சொற்களின் தொகுப்பாகும். இது மொழியின் வளர்ச்சி, பயன்பாடு, எழுத்துத் திறன் ஆகியவற்றை மேம்படுத்துவதற்கு ஒரு முக்கியக் கருவியாகப் பயன்படுகிறது. செம்மொழித் தமிழ் நூல்கள் 41க்கும் இணைச் சொற்களஞ்சியத்தை உருவாக்கும் பணியை இந்நிறுவனம் செயல்படுத்தி வருகிறது.',
    },
    details: [
      { en: 'Online word search, with a Tamil on-screen keyboard', ta: 'தமிழ்த் திரை விசைப்பலகையுடன் இணையவழிச் சொல் தேடல்' },
      { en: 'Results grouped as classical literary words and words in common use', ta: 'செவ்விலக்கியச் சொற்கள், வழக்குச்சொற்கள் எனப் பகுத்த முடிவுகள்' },
    ],
  },
  {
    id: 'silappatikaram-translation',
    group: 'translations',
    slide: slide(5),
    title: { en: 'Silappatikaram Translation Project', ta: 'சிலப்பதிகாரம் மொழிபெயர்ப்புத் திட்டம்' },
    short: { en: 'Silappatikaram Translation', ta: 'சிலப்பதிகாரம் மொழிபெயர்ப்பு' },
    achievement: {
      en: 'Published in English, Malayalam and Hindi; the project spans 21 Indian and 12 foreign languages',
      ta: 'ஆங்கிலம், மலையாளம், இந்தி மொழிபெயர்ப்புகள் வெளியீடு; 21 இந்திய மொழிகள், 12 அயலக மொழிகள்',
    },
    description: {
      en: 'Silappatikaram, one of the five great epics of ancient Tamil literature, is being translated into the languages of India and the world. The English, Malayalam and Hindi translations — each with the Tamil text, a transliteration and the translation — have already been published by the institute.',
      ta: 'பழந்தமிழ் இலக்கியத்தின் ஐம்பெருங்காப்பியங்களுள் ஒன்றான சிலப்பதிகாரம் இந்திய மொழிகளிலும் அயலக மொழிகளிலும் மொழிபெயர்க்கப்பட்டு வருகிறது. ஆங்கிலம், மலையாளம், இந்தி மொழிபெயர்ப்பு நூல்கள் வெளியிடப்பட்டுள்ளன.',
    },
    figures: [
      { count: '3', en: 'Translations published', ta: 'வெளியான மொழிபெயர்ப்புகள்' },
      { count: '21', en: 'Indian languages', ta: 'இந்திய மொழிகள்' },
      { count: '12', en: 'Foreign languages', ta: 'அயலக மொழிகள்' },
    ],
    details: [
      { en: 'Published: English, Malayalam, Hindi', ta: 'வெளியானவை: ஆங்கிலம், மலையாளம், இந்தி' },
      {
        en: 'Indian languages: Assamese, Hindi, Urdu, Odia, Kannada, Kashmiri, Gujarati, Konkani, Kodava, Santali, Sanskrit, Sindhi, Dogri, Telugu, Nepali, Punjabi, Bengali, Bhojpuri, Marathi, Malayalam, Maithili',
        ta: 'இந்திய மொழிகள்: அசாமி, இந்தி, உருது, ஒடியா, கன்னடம், காஷ்மீரி, குஜராத்தி, கொங்கணி, கொடவா, சந்தாலி, சமஸ்கிருதம், சிந்தி, டோக்ரி, தெலுங்கு, நேபாளி, பஞ்சாபி, பெங்காலி, போஜ்புரி, மராத்தி, மலையாளம், மைதிலி',
      },
      {
        en: 'Foreign languages: Arabic, English, Korean, Sinhala, Thai, Burmese, French, Persian, Malay, Mauritian Creole, Japanese, German',
        ta: 'அயலக மொழிகள்: அரபி, ஆங்கிலம், கொரியன், சிங்களம், தாய், பர்மியம், பிரெஞ்சு, பெர்சியன், மலாய், மொரீசியன் கிரியோல், ஜப்பானியம், ஜெர்மன்',
      },
    ],
  },
  {
    id: 'certificate-courses',
    group: 'digital',
    slide: slide(6),
    title: { en: 'Online Certificate Courses', ta: 'சான்றிதழ்ப் படிப்புகள் (இணையவழி)' },
    short: { en: 'Online Certificate Courses', ta: 'சான்றிதழ்ப் படிப்புகள்' },
    achievement: {
      en: 'Five four-month online certificate courses, open 24 × 7 — starting soon',
      ta: 'நான்கு மாத இணையவழிச் சான்றிதழ்ப் படிப்புகள் ஐந்து — 24 × 7 — விரைவில் தொடக்கம்',
    },
    description: {
      en: 'The institute has prepared five online certificate courses of four months each, which learners can follow at any hour (24 × 7). The video lessons have been recorded with subject experts, and the courses are starting soon.',
      ta: 'நான்கு மாத கால அளவிலான, எந்நேரமும் (24 × 7) கற்கக்கூடிய ஐந்து இணையவழிச் சான்றிதழ்ப் படிப்புகளை நிறுவனம் உருவாக்கியுள்ளது. துறை வல்லுநர்களைக் கொண்டு பாடங்கள் ஒளிப்பதிவு செய்யப்பட்டுள்ளன. சான்றிதழ்ப் படிப்புகள் விரைவில் தொடங்கப்படவுள்ளன.',
    },
    figures: [
      { count: '5', en: 'Courses', ta: 'படிப்புகள்' },
      { count: '4', en: 'Months each', ta: 'மாதங்கள்' },
      { count: '24 × 7', en: 'Learn any time', ta: 'எந்நேரமும் கற்கலாம்' },
    ],
    details: [
      { en: '1. Learning Tamil through Hindi', ta: '1. இந்தி வழித் தமிழ் கற்றல்' },
      { en: '2. Archaeology and Epigraphy', ta: '2. தொல்லியலும் கல்வெட்டியலும்' },
      { en: '3. Manuscriptology', ta: '3. சுவடியியல்' },
      { en: '4. Numismatics', ta: '4. நாணயவியல்' },
      { en: '5. Sculpture, Painting and Architecture', ta: '5. சிற்பக்கலை, ஓவியக்கலை, கட்டடக்கலை' },
    ],
  },
  {
    id: 'language-technology',
    group: 'digital',
    slide: slide(7),
    title: { en: 'Language Technology Project', ta: 'மொழித் தொழில்நுட்பத் திட்டம்' },
    short: { en: 'Language Technology', ta: 'மொழித் தொழில்நுட்பம்' },
    achievement: {
      en: 'The U.Ve.Sa. Classical Tamil Corpus for 41 texts, and tools for natural language processing',
      ta: '41 நூல்களுக்கு உ.வே.சா. செம்மொழித் தரவகம்; இயற்கை மொழி ஆய்வுக் கருவிகள்',
    },
    description: {
      en: 'The main aim of this project is to carry the resources of Classical Tamil literature online to the world of research. The U.Ve.Sa. Classical Tamil Corpus has been created for the 41 Classical Tamil texts, and language-analysis tools for natural language processing have been developed. In the coming years an annotated corpus, a parallel corpus, an online thesaurus, an inscriptions corpus and data mining will follow.',
      ta: 'தமிழ்ச் செவ்விலக்கிய வளங்களை இணையவழி ஆய்வுலகிற்குக் கொண்டுசெல்லல் இத்திட்டத்தின் முதன்மை நோக்கம். 41 தமிழ்ச் செவ்வியல் நூல்களுக்காக உ.வே.சா. செம்மொழித் தரவகம் உருவாக்கப்பெற்றுள்ளது. இயற்கை மொழி ஆய்விற்கான மொழி ஆய்வுக் கருவிகள் உருவாக்கப்பட்டுள்ளன. எதிர்வரும் ஆண்டுகளில் குறியீட்டுத் தரவகம், இணைத் தரவகம், இணையவழிச் சொற்களஞ்சியம், கல்வெட்டுத் தரவகம், தரவுச் சுரங்கம் உருவாக்கப்படும்.',
    },
    details: [
      { en: 'Done: the U.Ve.Sa. Classical Tamil Corpus (41 texts) and language-analysis tools', ta: 'நிறைவானவை: உ.வே.சா. செம்மொழித் தரவகம் (41 நூல்கள்), மொழி ஆய்வுக் கருவிகள்' },
      { en: 'Coming: annotated corpus, parallel corpus, online thesaurus, inscriptions corpus, data mining', ta: 'வரவிருப்பவை: குறியீட்டுத் தரவகம், இணைத் தரவகம், இணையவழிச் சொற்களஞ்சியம், கல்வெட்டுத் தரவகம், தரவுச் சுரங்கம்' },
      { en: 'Housed in the institute’s Language Technology Centre', ta: 'நிறுவனத்தின் மொழித் தொழில்நுட்ப மையத்தில் செயல்படுகிறது' },
    ],
    link: { href: 'https://www.ctlt.cict.in', label: 'www.ctlt.cict.in' },
  },
  {
    id: 'tribal-dictionaries',
    group: 'heritage',
    slide: slide(8),
    title: { en: 'Dictionaries of South India’s Tribal and Hill Peoples’ Languages', ta: 'தென்னகப் பழங்குடிகள் மற்றும் மலைவாழ் மக்கள் மொழிகளின் அகராதி' },
    short: { en: 'Tribal Dictionaries', ta: 'பழங்குடி மொழி அகராதி' },
    achievement: {
      en: 'Dictionaries of 24 tribal languages, about 400 pages each',
      ta: '24 பழங்குடி மொழிகளுக்கு அகராதிகள் — ஒவ்வொன்றும் 400 பக்க அளவில்',
    },
    description: {
      en: 'To protect and develop the languages of tribal peoples, the institute has undertaken to compile dictionaries of their languages. In the first phase, dictionaries of 24 tribal languages are being made. When complete they will be published as books, each volume about 400 pages long.',
      ta: 'பழங்குடி மக்களின் மொழிகளைப் பாதுகாப்பதையும் அவற்றை மேம்படுத்துவதையும் நோக்கமாகக் கொண்டு அவர்களுடைய மொழிகளுக்கான அகராதிகள் உருவாக்கும் திட்டம் இந்நிறுவனத்தால் மேற்கொள்ளப்பட்டுள்ளது. இத்திட்டத்தின் முதற்கட்டமாக 24 பழங்குடி மொழிகளில் அகராதிகள் உருவாக்கப்பட்டு வருகின்றன. அவை நிறைவு செய்யப்பெற்று நூலாக வெளியிடப்படும். ஒவ்வொரு தொகுதியும் 400 பக்க அளவில் அமையும்.',
    },
    figures: [
      { count: '24', en: 'Tribal languages', ta: 'பழங்குடி மொழிகள்' },
      { count: '400', en: 'Pages a volume', ta: 'பக்கங்கள் (ஒரு தொகுதி)' },
    ],
    details: [
      {
        en: 'The first phase: Badagar, Kothar, Todar, Irular, Paniyar, Kurumbar, Kattunayakkar, Lambadi, Sholagar, Urali, Muthuvar, Mooppar, Malamalasar, Kadar, Eravallar, Pulaiyar, Kanikkarar, Mavundadan Chetti, Narikkuravar, Kondareddi, Kurichan, Malayali, Paliyar, Mannan',
        ta: 'முதற்கட்டம்: படுகர், கோத்தர், தோடர், இருளர், பனியர், குறும்பர், காட்டுநாயக்கர், லம்பாடி, சோளகர், ஊராளி, முதுவர், மூப்பர், மலமலாசர், காடர், எரவல்லர், புலையர், காணிக்காரர், மவுண்டாண்டன் செட்டி, நரிக்குறவர், கொண்டாரெட்டி, குறிச்சான், மலையாளி, பளியர், மண்ணான்',
      },
    ],
  },
  {
    id: 'mobile-apps',
    group: 'access',
    slide: slide(9),
    title: { en: 'Mobile App Project', ta: 'அலைபேசிச் செயலித் திட்டம்' },
    short: { en: 'Mobile Apps', ta: 'அலைபேசிச் செயலிகள்' },
    achievement: {
      en: 'Nine recitation apps holding more than 250 hours of audio',
      ta: '250 மணி நேரத்திற்கும் மேலான கேட்பொலியுடன் 9 அலைபேசிச் செயலிகள்',
    },
    description: {
      en: 'Using today’s technology, the institute is releasing Classical Tamil texts as mobile apps, each reciting its text in full. Nine apps have been made so far, for Tolkappiyam, Tirukkural, Pattuppattu, Paripatal, Muttollayiram, Silappatikaram, and Inna Narpathu, Iniyavai Narpathu, Kar Narpathu and Kalavazhi Narpathu. Together they hold more than 250 hours of audio.',
      ta: 'வளர்ந்துவரும் தொழில்நுட்ப வசதிகளின் மூலமாகச் செம்மொழித் தமிழ் நூல்களை அலைபேசிச் செயலியாக வெளியிடும் திட்டத்தை நிறுவனம் மேற்கொண்டு வருகின்றது. தொல்காப்பியம், திருக்குறள், பத்துப்பாட்டு, பரிபாடல், முத்தொள்ளாயிரம், சிலப்பதிகாரம், இன்னா நாற்பது, இனியவை நாற்பது, கார் நாற்பது, களவழி நாற்பது ஆகிய 9 அலைபேசிச் செயலிகள் இதுவரை உருவாக்கப்பட்டுள்ளன. இச்செயலிகள் 250 மணி நேரத்திற்கும் மேலான அளவில் கேட்பொலியாக உள்ளன.',
    },
    figures: [
      { count: '9', en: 'Mobile apps', ta: 'அலைபேசிச் செயலிகள்' },
      { count: '250+', en: 'Hours of audio', ta: 'மணி நேரக் கேட்பொலி' },
    ],
    details: [
      { en: 'Recitation (muṟṟōtal) apps: Tolkappiyam, Tirukkural, Pattuppattu, Paripatal and the four Narpathu works, among others', ta: 'முற்றோதல் செயலிகள்: தொல்காப்பியம், திருக்குறள், பத்துப்பாட்டு, பரிபாடல், நானாற்பது முதலியன' },
      { en: 'Each can be installed by scanning its QR code on the panel', ta: 'பலகையில் உள்ள QR குறியீட்டை வருடிப் பதிவிறக்கலாம்' },
    ],
  },
  {
    id: 'tolkappiyam-translation',
    group: 'translations',
    slide: slide(10),
    title: { en: 'Tolkappiyam Translation Project', ta: 'தொல்காப்பியம் மொழிபெயர்ப்புத் திட்டம்' },
    short: { en: 'Tolkappiyam Translation', ta: 'தொல்காப்பியம் மொழிபெயர்ப்பு' },
    achievement: {
      en: 'Published in English, Hindi and Kannada; the project spans 10 Indian and 10 foreign languages',
      ta: 'ஆங்கிலம், இந்தி, கன்னட மொழிபெயர்ப்புகள் வெளியீடு; 10 இந்திய மொழிகள், 10 அயலக மொழிகள்',
    },
    description: {
      en: 'Tolkappiyam, the ancient grammar of the Tamil language and its literature, is being translated into the languages of India and the world. The English, Hindi and Kannada translations have been published by the institute.',
      ta: 'தமிழ் மொழிக்கும் இலக்கியத்திற்கும் இலக்கணம் வகுத்த தொன்மையான நூலான தொல்காப்பியம் இந்திய மொழிகளிலும் அயலக மொழிகளிலும் மொழிபெயர்க்கப்பட்டு வருகிறது. ஆங்கிலம், இந்தி, கன்னட மொழிபெயர்ப்பு நூல்கள் வெளியிடப்பட்டுள்ளன.',
    },
    figures: [
      { count: '3', en: 'Translations published', ta: 'வெளியான மொழிபெயர்ப்புகள்' },
      { count: '10', en: 'Indian languages', ta: 'இந்திய மொழிகள்' },
      { count: '10', en: 'Foreign languages', ta: 'அயலக மொழிகள்' },
    ],
    details: [
      { en: 'Published: English, Hindi, Kannada', ta: 'வெளியானவை: ஆங்கிலம், இந்தி, கன்னடம்' },
      { en: 'Indian languages: Assamese, Hindi, Urdu, Odia, Kannada, Sanskrit, Tulu, Telugu, Bengali, Malayalam', ta: 'இந்திய மொழிகள்: அசாமி, இந்தி, உருது, ஒடியா, கன்னடம், சமஸ்கிருதம், துளு, தெலுங்கு, பெங்காலி, மலையாளம்' },
      { en: 'Foreign languages: Arabic, English, Korean, Burmese, French, Malay, Russian, German, Spanish, Hungarian', ta: 'அயலக மொழிகள்: அரபு, ஆங்கிலம், கொரியன், பர்மியம், பிரெஞ்சு, மலாய், ரஷ்யன், ஜெர்மன், ஸ்பானிஷ், ஹங்கேரியன்' },
    ],
  },
  {
    id: 'manimekalai-translation',
    group: 'translations',
    slide: slide(11),
    title: { en: 'Manimekalai Translation Project', ta: 'மணிமேகலை மொழிபெயர்ப்புத் திட்டம்' },
    short: { en: 'Manimekalai Translation', ta: 'மணிமேகலை மொழிபெயர்ப்பு' },
    achievement: {
      en: 'Published in 8 languages: English, Sanskrit, Hindi, Malay, Thai, Japanese, Chinese and Mongolian',
      ta: 'ஆங்கிலம், சமஸ்கிருதம், இந்தி, மலாய், தாய், ஜப்பானியம், சீனம், மங்கோலியன் ஆகிய 8 மொழிகளில் வெளியீடு',
    },
    description: {
      en: 'The epic Manimekalai is being translated into the languages of India and the world. It has already been published in eight languages — English, Sanskrit, Hindi, Malay, Thai, Japanese, Chinese and Mongolian — and the project reaches 15 Indian and 17 foreign languages in all.',
      ta: 'மணிமேகலைக் காப்பியம் இந்திய மொழிகளிலும் அயலக மொழிகளிலும் மொழிபெயர்க்கப்பட்டு வருகிறது. ஆங்கிலம், சமஸ்கிருதம், இந்தி, மலாய், தாய், ஜப்பானியம், சீனம், மங்கோலியன் ஆகிய 8 மொழிகளில் மணிமேகலை வெளியிடப்பட்டுள்ளது.',
    },
    figures: [
      { count: '8', en: 'Languages published', ta: 'வெளியான மொழிகள்' },
      { count: '15', en: 'Indian languages', ta: 'இந்திய மொழிகள்' },
      { count: '17', en: 'Foreign languages', ta: 'அயலக மொழிகள்' },
    ],
    details: [
      { en: 'Indian languages: Assamese, Awadhi, Hindi, Kannada, Kashmiri, Konkani, Santali, Sanskrit, Saurashtra, Dogri, Tulu, Telugu, Bengali, Marathi, Malayalam', ta: 'இந்திய மொழிகள்: அசாமி, அவதி, இந்தி, கன்னடம், காஷ்மீரி, கொங்கணி, சந்தாலி, சமஸ்கிருதம், சௌராஷ்டிரம், டோக்ரி, துளு, தெலுங்கு, பெங்காலி, மராத்தி, மலையாளம்' },
      {
        en: 'Foreign languages: English, Khmer, Korean, Sinhala, Chinese, Thai, Tibetan, Nepali, Burmese, French, French Creole, Mongolian, Malay, Mauritian Creole, Vietnamese, Japanese, Swedish',
        ta: 'அயலக மொழிகள்: ஆங்கிலம், கெமர், கொரியன், சிங்களம், சீனம், தாய், திபெத்தியன், நேபாளி, பர்மியம், பிரெஞ்சு, பிரெஞ்சு கிரியோல், மங்கோலியன், மலாய், மொரீசியஸ் கிரியோல், வியட்நாம், ஜப்பானியம், ஸ்வீடன்',
      },
    ],
  },
  {
    id: 'tirukkural-translation',
    group: 'translations',
    slide: slide(12),
    title: { en: 'Tirukkural Translation Project', ta: 'திருக்குறள் மொழிபெயர்ப்புத் திட்டம்' },
    short: { en: 'Tirukkural Translation', ta: 'திருக்குறள் மொழிபெயர்ப்பு' },
    achievement: {
      en: 'Tirukkural published in 34 languages, and being translated into 71',
      ta: '34 மொழிகளில் திருக்குறள் வெளியீடு; 71 மொழிகளில் மொழிபெயர்க்கப்பட்டு வருகின்றது',
    },
    description: {
      en: 'The institute’s Tirukkural translation project carries Tiruvalluvar’s work to readers across India and the world. The Tirukkural has so far been published in 34 languages, and translations into 71 languages are under way.',
      ta: 'திருவள்ளுவரின் திருக்குறளை இந்தியாவிலும் உலகெங்கிலும் உள்ள வாசகர்களிடம் கொண்டு சேர்க்கும் திட்டம் இது. 34 மொழிகளில் திருக்குறள் வெளியிடப்பட்டுள்ளது. 71 மொழிகளில் திருக்குறள் மொழிபெயர்க்கப்பட்டு வருகின்றது.',
    },
    figures: [
      { count: '34', en: 'Languages published', ta: 'வெளியான மொழிகள்' },
      { count: '71', en: 'Languages in progress', ta: 'மொழிபெயர்ப்பில் உள்ள மொழிகள்' },
    ],
    details: [
      {
        en: 'Indian languages: Assamese, Awadhi, Hindi, Urdu, Odia, Kannada, Kashmiri, Gujarati, Kodava, Koraga, Sanskrit, Saurashtra, Dogri, Tulu, Telugu, Nepali, Punjabi, Badaga, Bhojpuri, Manipuri, Marathi, Malayalam, Maithili, Vagriboli',
        ta: 'இந்திய மொழிகள்: அசாமி, அவதி, இந்தி, உருது, ஒடியா, கன்னடம், காஷ்மீரி, குஜராத்தி, கொடவா, கொரகா, சமஸ்கிருதம், சௌராஷ்டிரம், டோக்ரி, துளு, தெலுங்கு, நேபாளி, பஞ்சாபி, படுகு, போஜ்புரி, மணிப்புரி, மராத்தி, மலையாளம், மைதிலி, வாக்ரிபோலி',
      },
      { en: 'Foreign languages: Arabic, English, Khmer, Danish, Burmese, Persian, Malay, Mauritian Creole, Japanese', ta: 'அயலக மொழிகள்: அரபி, ஆங்கிலம், கெமர், டேனிஷ், பர்மியம், பெர்சியன், மலாய், மொரீசியஸ் கிரியோல், ஜப்பானியம்' },
    ],
  },
  {
    id: 'braille-publishing',
    group: 'access',
    slide: slide(13),
    title: { en: 'Braille Publishing Project', ta: 'பிரெய்லி நூல் பதிப்புத் திட்டம்' },
    short: { en: 'Braille Publishing', ta: 'பிரெய்லி நூல் பதிப்பு' },
    achievement: {
      en: '46 books in 118 Braille volumes, given free to the visually impaired',
      ta: '118 தொகுதிகளில் 46 பிரெய்லி நூல்கள் — பார்வை மாற்றுத் திறனாளிகளுக்கு இலவசம்',
    },
    description: {
      en: 'The institute has produced 46 books, the Tamil classics among them, in Braille, with the sandhi split and a simple commentary. The Hon’ble Prime Minister Shri Narendra Modi released them at the inauguration of Kashi Tamil Sangamam II in Varanasi on 17 December 2023. All the books, 118 volumes in all, are given free to visually impaired people, and hundreds have benefited.',
      ta: 'தமிழ்ச் செவ்வியல் நூல்கள் உட்பட 46 நூல்கள் சந்தி பிரிக்கப்பட்டு எளிய உரையுடன் பிரெய்லி நூல்களாக இந்நிறுவனத்தால் உருவாக்கப்பட்டுள்ளன. வாரணாசியில் 17.12.2023 அன்று நடைபெற்ற காசித் தமிழ்ச் சங்கமம் II தொடக்க விழாவில் மாண்புமிகு பாரதப் பிரதமர் திரு. நரேந்திர மோதி அவர்கள் இந்நூல்களை வெளியிட்டுச் சிறப்பித்தார். 118 தொகுதிகள் அடங்கிய இந்நூல்கள் அனைத்தும் பார்வை மாற்றுத் திறனாளிகளுக்கு இலவசமாக வழங்கப்படுகின்றன. இதன்மூலம் பலநூறு பார்வை மாற்றுத் திறனாளிகள் பயன்பெற்றுள்ளனர்.',
    },
    figures: [
      { count: '46', en: 'Books', ta: 'நூல்கள்' },
      { count: '118', en: 'Volumes', ta: 'தொகுதிகள்' },
      { count: '13,006', en: 'Braille pages', ta: 'பிரெய்லி பக்கங்கள்' },
      { count: '10,79,454', en: 'Words', ta: 'சொற்கள்' },
    ],
    details: [
      { en: 'Released by the Prime Minister at Kashi Tamil Sangamam II, Varanasi, 17 December 2023', ta: 'வாரணாசி, காசித் தமிழ்ச் சங்கமம் II தொடக்க விழாவில் (17.12.2023) பாரதப் பிரதமர் வெளியீடு' },
      { en: 'Sandhi split, with a simple commentary', ta: 'சந்தி பிரித்து, எளிய உரையுடன்' },
      { en: 'Total weight of the set: 130.8 kg', ta: 'மொத்த எடை: 130.800 கிலோகிராம்' },
    ],
  },
  {
    id: 'classics-translation',
    group: 'translations',
    slide: slide(14),
    title: { en: 'Classical Tamil Texts Translation Project', ta: 'தமிழ்ச் செவ்வியல் நூல்கள் மொழிபெயர்ப்புத் திட்டம்' },
    short: { en: 'Classical Texts Translation', ta: 'செவ்வியல் நூல்கள் மொழிபெயர்ப்பு' },
    achievement: {
      en: 'The classics translated into Burmese, Malay, Kannada, Sanskrit, Telugu and Malayalam — to be published soon',
      ta: 'பர்மியம், மலாய், கன்னடம், சமஸ்கிருதம், தெலுங்கு, மலையாளம் மொழிகளில் செவ்வியல் நூல்கள் — விரைவில் வெளியீடு',
    },
    description: {
      en: 'Whole bodies of Classical Tamil literature — Ettuttokai, Pattuppattu, Patinenkilkanakku, Silappatikaram, Muttollayiram and Iraiyanar Kalaviyal — are being translated into six languages, between 19 and 38 books in each. All these translations will be published soon.',
      ta: 'எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, சிலப்பதிகாரம், முத்தொள்ளாயிரம், இறையனார் களவியல் ஆகிய தமிழ்ச் செவ்வியல் நூல்கள் ஆறு மொழிகளில் மொழிபெயர்க்கப்பட்டு வருகின்றன. இம்மொழிபெயர்ப்புகள் அனைத்தும் விரைவில் வெளியிடப்படும்.',
    },
    details: [
      { en: 'Burmese — Ettuttokai, Pattuppattu, Patinenkilkanakku, Silappatikaram, Muttollayiram, Iraiyanar Kalaviyal (38 books)', ta: 'பர்மியம் — எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, சிலப்பதிகாரம், முத்தொள்ளாயிரம், இறையனார் களவியல் (38 நூல்கள்)' },
      { en: 'Malay — Ettuttokai, Pattuppattu, Patinenkilkanakku, Silappatikaram, Muttollayiram, Iraiyanar Kalaviyal (38 books)', ta: 'மலாய் — எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, சிலப்பதிகாரம், முத்தொள்ளாயிரம், இறையனார் களவியல் (38 நூல்கள்)' },
      { en: 'Kannada — Patinenkilkanakku, Muttollayiram, Iraiyanar Kalaviyal (19 books)', ta: 'கன்னடம் — பதினெண்கீழ்க்கணக்கு நூல்கள், முத்தொள்ளாயிரம், இறையனார் களவியல் (19 நூல்கள்)' },
      { en: 'Sanskrit — Ettuttokai, Pattuppattu, Patinenkilkanakku, Muttollayiram, Iraiyanar Kalaviyal (37 books)', ta: 'சமஸ்கிருதம் — எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, முத்தொள்ளாயிரம், இறையனார் களவியல் (37 நூல்கள்)' },
      { en: 'Telugu — Ettuttokai, Pattuppattu, Patinenkilkanakku, Muttollayiram, Iraiyanar Kalaviyal (37 books)', ta: 'தெலுங்கு — எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, முத்தொள்ளாயிரம், இறையனார் களவியல் (37 நூல்கள்)' },
      { en: 'Malayalam — Ettuttokai, Pattuppattu, Patinenkilkanakku, Muttollayiram, Iraiyanar Kalaviyal (37 books)', ta: 'மலையாளம் — எட்டுத்தொகை, பத்துப்பாட்டு, பதினெண்கீழ்க்கணக்கு, முத்தொள்ளாயிரம், இறையனார் களவியல் (37 நூல்கள்)' },
    ],
  },
  {
    id: 'sign-language',
    group: 'access',
    slide: slide(15),
    title: { en: 'Tirukkural in Sign Language', ta: 'திருக்குறள் சைகைமொழித் திட்டம்' },
    short: { en: 'Tirukkural in Sign Language', ta: 'திருக்குறள் சைகைமொழி' },
    achievement: {
      en: 'The Tirukkural and its meaning in sign language, for people with hearing and speech impairments',
      ta: 'செவித்திறன் குன்றிய, வாய்பேச இயலாத மாற்றுத் திறனாளிகளுக்காகச் சைகைமொழியில் திருக்குறள்',
    },
    description: {
      en: 'The institute is carrying out a project to publish the Tirukkural in sign language, for people with hearing and speech impairments. Each kural and its meaning are presented through hand signs on video. The project will be available for use soon.',
      ta: 'திருக்குறளைச் சைகை மொழியில் வெளியிடும் திட்டத்தைச் செம்மொழி நிறுவனம் செயல்படுத்தி வருகின்றது. இத்திட்டம் செவித்திறன் குன்றிய வாய்பேச இயலாத மாற்றுத் திறனாளிகளின் பயன்பாட்டிற்கானது. திருக்குறள், திருக்குறளுக்குரிய பொருள் ஆகியவை கையசைவு முறையில் காட்சிப்படுத்தப்பட்டுள்ளன. விரைவில் இத்திட்டம் பயன்பாட்டிற்கு வரவுள்ளது.',
    },
    details: [
      { en: 'Each kural and its meaning shown in hand signs', ta: 'ஒவ்வொரு குறளும் அதன் பொருளும் கையசைவு முறையில்' },
      { en: 'Coming into use soon', ta: 'விரைவில் பயன்பாட்டிற்கு' },
    ],
  },
  {
    id: 'iks-project',
    group: 'heritage',
    slide: slide(16),
    title: { en: 'Indian Knowledge Systems Project', ta: 'இந்திய அறிவு மரபுகள் திட்டம்' },
    short: { en: 'Indian Knowledge Systems', ta: 'இந்திய அறிவு மரபுகள்' },
    achievement: {
      en: 'Bringing out the Tamil knowledge tradition’s contribution to Indian knowledge systems — a book coming soon',
      ta: 'இந்திய அறிவு மரபிற்குத் தமிழ் அறிவு மரபு ஆற்றியுள்ள பங்களிப்புகள் — விரைவில் நூலாக',
    },
    description: {
      en: 'The Indian Knowledge Systems project sets out to understand traditional Indian knowledge in depth, to document it, to preserve it and to hand it on to future generations. This research project brings out the contributions the Tamil knowledge tradition has made to Indian knowledge, and it will soon be published as a book.',
      ta: 'இந்திய அறிவு மரபுகள் திட்டம் என்பது மரபார்ந்த இந்திய அறிவினை ஆழமாகப் புரிந்துகொள்ளுதல், ஆவணப்படுத்துதல், பாதுகாத்தல், எதிர்காலத் தலைமுறைக்குக் கையளித்தல் என்பதை நோக்கமாகக் கொண்டதாகும். இந்திய அறிவு மரபிற்குத் தமிழ் அறிவு மரபு ஆற்றியுள்ள பங்களிப்புகளை வெளிப்படுத்தும் வகையில் இந்த ஆய்வுத் திட்டம் மேற்கொள்ளப்பட்டு வருகின்றது. இந்த ஆய்வுத் திட்டம் விரைவில் நூலாக்கம் பெற்று வெளியிடப்படும்.',
    },
    details: [
      { en: 'Aims: understand, document, preserve and hand on traditional Indian knowledge', ta: 'நோக்கம்: மரபார்ந்த இந்திய அறிவைப் புரிந்துகொள்ளுதல், ஆவணப்படுத்துதல், பாதுகாத்தல், கையளித்தல்' },
      { en: 'Has its own library at the institute (see the Indian Knowledge Systems Library)', ta: 'இத்திட்டத்திற்கெனத் தனி நூலகம் (இந்திய அறிவு மரபுகள் நூலகம்)' },
    ],
  },
  {
    id: 'pm-evidya',
    group: 'institute',
    slide: slide(17),
    title: { en: 'PM e-Vidya Tamil TV Channel', ta: 'பிரதம மந்திரி இ-வித்யா தமிழ்த் தொலைக்காட்சி' },
    short: { en: 'PM e-Vidya Tamil TV', ta: 'இ-வித்யா தொலைக்காட்சி' },
    achievement: {
      en: 'India’s first television channel for language education — also live on YouTube, 24 hours a day',
      ta: 'இந்தியாவில் மொழிக்கல்விக்காகத் தொடங்கப்பட்ட முதல் தொலைக்காட்சி — வலையொளியிலும் 24 மணிநேரமும் நேரலை',
    },
    description: {
      en: 'The channel encourages the country’s many languages and sets out to preserve and spread Tamil language, literature, culture and the arts. It is the first television channel in India started for language education. Its programmes cover learning Tamil for speakers of other languages, Tirukkural stories, Tamil literature, art, culture, temples, Siddha medicine, traditional food, historic monuments, Tamil personalities, inscriptions and water management, and it is streamed live on YouTube around the clock.',
      ta: 'இத்தொலைக்காட்சி நம் நாட்டின் பன்மொழித் தன்மையை ஊக்குவிப்பதையும் தமிழ் மொழி, இலக்கியம், பண்பாடு, கலை முதலியவற்றைப் பாதுகாப்பதையும் பரப்புவதையும் நோக்கமாகக் கொண்டுள்ளது. இந்தியாவில் மொழிக்கல்விக்காகத் தொடங்கப்பட்ட முதல் தொலைக்காட்சி இதுவேயாகும். பிறமொழி மாணவர்கள் தமிழ் மொழியைக் கற்றல், திருக்குறள் கதைகள், தமிழ் இலக்கியம், கலை, பண்பாடு, கோயில்கள், சித்த மருத்துவம், மரபுசார் உணவுகள், வரலாற்று நினைவிடங்கள், தமிழக ஆளுமைகள், கல்வெட்டுகள், நீர் மேலாண்மை ஆகிய வகைமைகளில் எண்ணிம உள்ளடக்கத்தைக் கொண்டு இத்தொலைக்காட்சி ஒளிபரப்பாகின்றது. இத்தொலைக்காட்சி வலையொளியிலும் 24 மணிநேரமும் நேரலையாக ஒளிபரப்பாகின்றது.',
    },
    details: [
      { en: 'Part of the Ministry of Education’s PM e-VIDYA programme', ta: 'கல்வி அமைச்சகத்தின் பிரதம மந்திரி இ-வித்யா திட்டத்தின் ஒரு பகுதி' },
      { en: 'Programmes include Learning Tamil (vowels, parts of the body, with sign language) and a numismatic journey of Tamil Nadu', ta: 'தமிழ் கற்றல் (உயிரெழுத்துகள், உடல் உறுப்புகள் — சைகைமொழியுடன்), தமிழக நாணயவியல் பயணம் முதலிய நிகழ்ச்சிகள்' },
    ],
  },
  {
    id: 'classical-tamil-online',
    group: 'digital',
    slide: slide(18),
    title: { en: 'Classical Tamil Online Education Project', ta: 'இணையவழிச் செம்மொழித் தமிழ்க் கல்வித் திட்டம்' },
    short: { en: 'Classical Tamil Online', ta: 'இணையவழிச் செம்மொழிக் கல்வி' },
    achievement: {
      en: '119 self-study lessons on Akam and Puram, with an online classroom',
      ta: 'அகம், புறம் கருத்தலகுகளில் 119 பாடங்கள்; பேராசிரியர்களின் இணைய வகுப்பறை',
    },
    description: {
      en: 'The main aim of this project is to introduce Classical Tamil online to Tamil enthusiasts and researchers all over the world. Lessons have been created so that students can learn the classical texts by themselves, and 119 lessons on the themes of Akam and Puram have been uploaded. The course includes professors’ online classroom, and flow charts help students understand.',
      ta: 'உலகெங்கிலும் உள்ள தமிழ் ஆர்வலர் ஆய்வாளர் ஆகியோருக்கு இணையவழிச் செம்மொழித் தமிழினை அறிமுகப்படுத்துதல் இத்திட்டத்தின் முதன்மை நோக்கமாகும். மாணவர்கள் தாமாகச் செவ்வியல் தமிழ் நூல்களைக் கற்கும் வகையில் பாடங்கள் உருவாக்கப்பட்டுள்ளன. அகம், புறம் என்னும் கருத்தலகுகளில் 119 பாடங்கள் பதிவேற்றப்பட்டுள்ளன. பேராசிரியர்களின் இணைய வகுப்பறை இடம்பெற்றுள்ளது. மாணவர்களின் புரிதலுக்காக விளக்கப்படங்கள் (Flow Chart) தரப்பட்டுள்ளன.',
    },
    figures: [{ count: '119', en: 'Lessons on Akam and Puram', ta: 'அகம், புறம் பாடங்கள்' }],
    details: [
      { en: 'Self-study lessons with formative and summative assessments', ta: 'உருவாக்க, தொகுநிலை மதிப்பீடுகளுடன் தாமே கற்கும் பாடங்கள்' },
      { en: 'Professors’ online classroom and flow charts', ta: 'பேராசிரியர்களின் இணைய வகுப்பறை, விளக்கப்படங்கள்' },
    ],
    link: { href: 'https://www.ctol.cict.in', label: 'www.ctol.cict.in' },
  },
  {
    id: 'tamil-arts',
    group: 'heritage',
    slide: slide(19),
    title: { en: 'Tamil Nadu Arts Compilation Project', ta: 'தமிழகக் கலைகள் தொகுப்புத் திட்டம்' },
    short: { en: 'Tamil Nadu Arts', ta: 'தமிழகக் கலைகள் தொகுப்பு' },
    achievement: {
      en: 'Documenting the performing arts of Tamil Nadu — 50 books in the first phase',
      ta: 'தமிழக நிகழ்த்துக் கலைகள் ஆவணப்படுத்தல் — முதற்கட்டமாக 50 நூல்கள்',
    },
    description: {
      en: 'The project sets out to document, preserve and publish the performing arts of Tamil Nadu. Information on these arts is being gathered and compiled, and in the first phase 50 books are to be published.',
      ta: 'தமிழக நிகழ்த்துக் கலைகளை ஆவணப்படுத்துதல், பாதுகாத்தல், நூலாக்கம் செய்தல் இத்திட்டத்தின் நோக்கம். இக்கலைகளைக் குறித்த தரவுகளைச் சேகரித்துத் தொகுக்கும் பணி நடைபெற்று வருகிறது. முதற்கட்டமாக 50 நூல்கள் வெளியிடப்படும்.',
    },
    figures: [{ count: '50', en: 'Books in the first phase', ta: 'முதற்கட்ட நூல்கள்' }],
    details: [{ en: 'Documenting, preserving and publishing Tamil Nadu’s performing arts', ta: 'தமிழக நிகழ்த்துக் கலைகளை ஆவணப்படுத்துதல், பாதுகாத்தல், நூலாக்குதல்' }],
  },
  {
    id: 'tirukkural-ai',
    group: 'access',
    slide: slide(20),
    title: { en: 'Tirukkural – Artificial Intelligence (AI)', ta: 'திருக்குறள் - செயற்கை நுண்ணறிவு (AI)' },
    short: { en: 'Tirukkural AI', ta: 'திருக்குறள் (AI)' },
    achievement: {
      en: 'The Tirukkural through artificial intelligence, in 10 languages',
      ta: 'செயற்கை நுண்ணறிவின் மூலம் 10 மொழிகளில் திருக்குறள்',
    },
    description: {
      en: 'This project brings the Tirukkural to people through artificial intelligence. Information about the Tirukkural can be had easily in English, Sanskrit, Hindi, Telugu, Kannada, Malayalam, Odia, Marathi, Gujarati and Assamese. The Thirukkural portal lets anyone learn any kural: choose a chapter and a kural to see its transliteration and translation and hear it recited.',
      ta: 'வளர்ந்துவரும் தொழில்நுட்பமாகிய செயற்கை நுண்ணறிவின் மூலம் திருக்குறளை மக்கள் பயன்பாட்டிற்கு அளித்தல் இத்திட்டத்தின் நோக்கமாகும். இதன்மூலம் ஆங்கிலம், சமஸ்கிருதம், இந்தி, தெலுங்கு, கன்னடம், மலையாளம், ஒடியா, மராத்தி, குஜராத்தி, அசாமி ஆகிய மொழிகளில் திருக்குறள் தொடர்பான தகவல்களை எளிதாகப் பெற இயலும்.',
    },
    figures: [{ count: '10', en: 'Languages', ta: 'மொழிகள்' }],
    details: [
      { en: 'A detailed database of transliterations and translations crafted with Tamil scholars', ta: 'தமிழறிஞர்களுடன் உருவாக்கிய ஒலிபெயர்ப்பு, மொழிபெயர்ப்புத் தரவுத்தளம்' },
      { en: 'An AI text-to-speech engine, built on deep learning, for authentic Tamil pronunciation', ta: 'சரியான தமிழ் உச்சரிப்புக்கு ஆழ்கற்றல் அடிப்படையிலான செயற்கை நுண்ணறிவு உரை-ஒலி இயந்திரம்' },
      { en: 'Feedback and analytics built in, to refine the portal', ta: 'தளத்தை மேம்படுத்தப் பயனர் கருத்து, பகுப்பாய்வு வசதி' },
    ],
  },
  {
    id: 'publications',
    group: 'institute',
    slide: slide(21),
    title: { en: 'CICT Publications', ta: 'செம்மொழி நிறுவன வெளியீடுகள்' },
    short: { en: 'CICT Publications', ta: 'செம்மொழி நிறுவன வெளியீடுகள்' },
    achievement: {
      en: '71 research books, 35 Tirukkural translations, 46 Braille editions, 270 videos, 41 audio books and more',
      ta: '71 ஆய்வு நூல்கள், 35 திருக்குறள் மொழிபெயர்ப்புகள், 46 பிரெய்லி பதிப்புகள், 270 காணொளிகள், 41 ஒலிநூல்கள் முதலியன',
    },
    description: {
      en: 'The institute’s publications, as listed in its Catalogue of Publications (2025): research books in Tamil and English, critical editions, translations of the 41 Classical Tamil texts into English and Hindi and of the classics into other languages, the Manimekalai and Tirukkural translations, Braille editions, videos on Chemmozhi Valaiyoli, mobile apps and audio books.',
      ta: 'நிறுவனத்தின் வெளியீட்டுப் பட்டியலில் (2025) இடம்பெற்றுள்ள வெளியீடுகள்: தமிழ், ஆங்கில ஆய்வு நூல்கள், செம்பதிப்புகள், 41 தமிழ்ச் செவ்வியல் நூல்களின் ஆங்கில, இந்தி மொழிபெயர்ப்புகள், பிற மொழிபெயர்ப்புகள், மணிமேகலை, திருக்குறள் மொழிபெயர்ப்புகள், பிரெய்லி பதிப்புகள், செம்மொழி வலையொளிக் காணொளிகள், அலைபேசிச் செயலிகள், ஒலிநூல்கள்.',
    },
    figures: [
      { count: '71', en: 'Research books (Tamil, English)', ta: 'ஆய்வு நூல்கள் (தமிழ், ஆங்கிலம்)' },
      { count: '6', en: 'Critical editions', ta: 'செம்பதிப்புகள்' },
      { count: '25', en: 'English translations (of the 41 classics)', ta: 'ஆங்கில மொழிபெயர்ப்புகள் (41 செவ்வியல் நூல்கள்)' },
      { count: '35', en: 'Hindi translations (of the 41 classics)', ta: 'இந்தி மொழிபெயர்ப்புகள் (41 செவ்வியல் நூல்கள்)' },
      { count: '13', en: 'Translations into other languages', ta: 'பிற மொழிபெயர்ப்புகள் (செவ்வியல் நூல்கள்)' },
      { count: '7', en: 'Manimekalai translations', ta: 'மணிமேகலை மொழிபெயர்ப்புகள்' },
      { count: '35', en: 'Tirukkural translations', ta: 'திருக்குறள் மொழிபெயர்ப்புகள்' },
      { count: '46', en: 'Braille editions (118 volumes)', ta: 'பிரெய்லி பதிப்புகள் (118 தொகுதிகள்)' },
      { count: '270', en: 'Chemmozhi Valaiyoli videos', ta: 'செம்மொழி வலையொளிக் காணொளிகள்' },
      { count: '11', en: 'Mobile apps', ta: 'அலைபேசிச் செயலிகள்' },
      { count: '41', en: 'Audio books', ta: 'ஒலிநூல்கள்' },
    ],
  },
  {
    id: 'events',
    group: 'institute',
    slide: slide(22),
    title: { en: 'CICT Events', ta: 'செம்மொழி நிறுவன நிகழ்வுகள்' },
    short: { en: 'CICT Events', ta: 'செம்மொழி நிறுவன நிகழ்வுகள்' },
    achievement: {
      en: '82 workshops and 9 seminars from 2021 to 2025, with 2,826 participants',
      ta: '2021 முதல் 2025 வரை 82 பயிலரங்குகள், 9 கருத்தரங்குகள் — 2,826 பங்கேற்பாளர்கள்',
    },
    description: {
      en: 'Year by year, the institute holds Classical Tamil workshops and seminars. 2,826 people have taken part in the workshops, seminars and refresher training it has conducted.',
      ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் ஆண்டுதோறும் செம்மொழிப் பயிலரங்குகளையும் கருத்தரங்குகளையும் நடத்தி வருகிறது. நிறுவனம் நடத்திய பயிலரங்குகள், கருத்தரங்குகள், புத்தொளிப் பயிற்சி ஆகிய நிகழ்வுகளில் கலந்து கொண்டவர்களின் எண்ணிக்கை: 2826.',
    },
    figures: [
      { count: '82', en: 'Workshops (2021–2025)', ta: 'பயிலரங்குகள் (2021–2025)' },
      { count: '9', en: 'Seminars (2023–2025)', ta: 'கருத்தரங்குகள் (2023–2025)' },
      { count: '2,826', en: 'Participants', ta: 'பங்கேற்பாளர்கள்' },
    ],
    details: [
      { en: 'Workshops: 2021 — 20, 2022 — 13, 2023 — 17, 2024 — 25, 2025 — 7', ta: 'பயிலரங்குகள்: 2021 — 20, 2022 — 13, 2023 — 17, 2024 — 25, 2025 — 7' },
      { en: 'Seminars: 2023 — 5, 2024 — 3, 2025 — 1', ta: 'கருத்தரங்குகள்: 2023 — 5, 2024 — 3, 2025 — 1' },
    ],
  },
  {
    id: 'library',
    group: 'heritage',
    slide: slide(23),
    title: { en: 'The CICT Library', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவன நூலகம்' },
    short: { en: 'CICT Library', ta: 'செம்மொழி நிறுவன நூலகம்' },
    achievement: {
      en: 'Over 50,000 research books and more than 1,000 rare printed editions of the classics',
      ta: '50,000க்கும் மேற்பட்ட ஆய்வு நூல்கள்; 1,000க்கும் மேற்பட்ட அரிய அச்சுப் பதிப்புகள்',
    },
    description: {
      en: 'The institute’s library holds more than 50,000 research books and over 1,000 rare printed editions of Classical Tamil texts, with digitized palm-leaf and paper manuscripts of the classics sought out and gathered from across the world. It also keeps books for general readers and children’s literature.',
      ta: 'நிறுவன நூலகத்தில் 50,000க்கும் மேற்பட்ட ஆய்வு நூல்கள், 1,000க்கும் மேற்பட்ட செம்மொழித் தமிழ் நூல்களின் அரிய அச்சுப் பதிப்புகள், உலகம் முழுவதும் தேடிக்கண்டெடுத்துத் திரட்டி வைக்கப்பட்டுள்ள மின்வடிவச் செம்மொழித் தமிழ் நூல்களின் ஓலைச் சுவடிகள், தாட்சுவடிகள், பொது வாசகர்களுக்கான நூல்கள், குழந்தை இலக்கிய நூல்கள் ஆகியன உள்ளன.',
    },
    figures: [
      { count: '50,000+', en: 'Research books', ta: 'ஆய்வு நூல்கள்' },
      { count: '1,000+', en: 'Rare printed editions', ta: 'அரிய அச்சுப் பதிப்புகள்' },
    ],
    details: [
      { en: 'Digitized palm-leaf and paper manuscripts of the classics, gathered from around the world', ta: 'உலகம் முழுவதும் திரட்டிய மின்வடிவ ஓலைச் சுவடிகள், தாட்சுவடிகள்' },
      { en: 'Books for general readers, and children’s literature', ta: 'பொது வாசகர்களுக்கான நூல்கள், குழந்தை இலக்கிய நூல்கள்' },
    ],
  },
  {
    id: 'youtube',
    group: 'institute',
    slide: slide(24),
    title: { en: 'Chemmozhi Valaiyoli (YouTube)', ta: 'செம்மொழி வலையொளி' },
    short: { en: 'Chemmozhi YouTube', ta: 'செம்மொழி வலையொளி' },
    achievement: {
      en: 'More than 300 videos by renowned scholars',
      ta: '300க்கும் மேற்பட்ட காணொளிகள்',
    },
    description: {
      en: 'The Chemmozhi Valaiyoli YouTube channel was created to present the excellence of classical literature in sound and picture, comparatively and from a research point of view, through renowned scholars of each field. Its videos are recorded in the institute’s Chemmozhi Multimedia Centre, and more than 300 have been uploaded so far.',
      ta: 'புகழும், துறைசார் புலமையும் பெற்ற அறிஞர்களைக் கொண்டு செவ்விலக்கிய சிறப்புகளை ஒப்பீட்டு நோக்கிலும், ஆய்வு நோக்கிலும் ஒலி-ஒளியாகக் காட்சிப்படுத்தி வலையொளி (YouTube) மூலம் பரவச்செய்யும் நோக்கில் செம்மொழி வலையொளிப் பக்கம் உருவாக்கப்பட்டுள்ளது. நிறுவனத்தில் உள்ள செம்மொழிப் பல்லூடக மையத்தில் இந்த வலையொளிப் பக்கத்திற்குரிய காணொளிகள் ஒளிப்பதிவு செய்யப்படுகின்றன. செம்மொழி வலையொளிப் பக்கத்தில் இதுவரையில் 300க்கும் மேற்பட்ட காணொளிகள் (Videos) பதிவேற்றம் செய்யப்பட்டுள்ளன.',
    },
    figures: [{ count: '300+', en: 'Videos uploaded', ta: 'பதிவேற்றப்பட்ட காணொளிகள்' }],
    link: { href: 'https://www.youtube.com/@cicttamil', label: 'youtube.com/@cicttamil' },
  },
  {
    id: 'social-media',
    group: 'institute',
    slide: slide(25),
    title: { en: 'CICT on Social Media', ta: 'செம்மொழி நிறுவனச் சமூக ஊடகப் பக்கங்கள்' },
    short: { en: 'Social Media', ta: 'சமூக ஊடகப் பக்கங்கள்' },
    achievement: {
      en: 'On every social-media platform in use today',
      ta: 'இன்றைக்கு நடைமுறையில் உள்ள அனைத்துச் சமூக ஊடகங்களிலும்',
    },
    description: {
      en: 'The institute uses today’s technology to bring the excellence of Tamil to the public, and to that end it is on all the social-media platforms in use today.',
      ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் வளர்ந்துவரும் தொழில்நுட்பத்தைக் கைக்கொண்டு தமிழின் சிறப்புகளைப் பொதுமக்களுக்குக் கொண்டு சேர்க்கும் பணியினைச் சிறப்பாக மேற்கொண்டு வருகின்றது. அந்தவகையில் இன்றைக்கு நடைமுறையில் உள்ள அனைத்துச் சமூக ஊடகங்களையும் பயன்படுத்தி வருகின்றது.',
    },
    details: [
      { en: 'Facebook: Central Institute of Classical Tamil', ta: 'ஃபேஸ்புக்: Central Institute of Classical Tamil' },
      { en: 'X: @CICTOfficial', ta: 'எக்ஸ்: @CICTOfficial' },
      { en: 'Instagram: @CICT_Official', ta: 'இன்ஸ்டாகிராம்: @CICT_Official' },
      { en: 'YouTube: @cicttamil', ta: 'யூடியூப்: @cicttamil' },
      { en: 'WhatsApp: Central Institute of Classical Tamil', ta: 'வாட்ஸ்அப்: Central Institute of Classical Tamil' },
      { en: 'Telegram: @Classicaltamil', ta: 'டெலிகிராம்: @Classicaltamil' },
      { en: 'Threads: @cict_chennai', ta: 'த்ரெட்ஸ்: @cict_chennai' },
      { en: 'LinkedIn: Central Institute of Classical Tamil Chennai', ta: 'லிங்க்ட்இன்: Central Institute of Classical Tamil Chennai' },
    ],
  },
  {
    id: 'iks-library',
    group: 'heritage',
    slide: slide(26),
    title: { en: 'Indian Knowledge Systems Library', ta: 'இந்திய அறிவு மரபுகள் நூலகம்' },
    short: { en: 'IKS Library', ta: 'இந்திய அறிவு மரபுகள் நூலகம்' },
    achievement: {
      en: 'A library of its own for the Indian Knowledge Systems project, with digitized Siddha medicine manuscripts',
      ta: 'இந்திய அறிவு மரபுகள் திட்டத்திற்கெனத் தனி நூலகம்; மின்மயமாக்கப்பட்ட சித்த மருத்துவச் சுவடிகள்',
    },
    description: {
      en: 'To bring out the Tamil knowledge tradition’s contribution to Indian knowledge, the institute runs its Indian Knowledge Systems project, and has set up a separate library for it. The library has gathered books and palm-leaf manuscripts on Agathiyar, an emblem of the Indian knowledge tradition, and palm-leaf and paper manuscripts of Siddha medicine have been digitized.',
      ta: 'இந்திய அறிவு மரபிற்குத் தமிழ் அறிவு மரபு ஆற்றியுள்ள பங்களிப்புகளை வெளிப்படுத்தும் வகையில் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் ‘இந்திய அறிவு மரபுகள் திட்டம்’ மேற்கொள்ளப்பட்டு வருகின்றது. இந்தத் திட்டத்திற்கெனத் தனி நூலகமொன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் அமைக்கப்பட்டுள்ளது. இந்த நூலகத்தில் இந்திய அறிவு மரபின் அடையாளமாகத் திகழும் அகத்தியர் குறித்த நூல்களும், ஓலைச் சுவடிகளும் சேகரித்து வைக்கப்பட்டுள்ளன. சித்த மருத்துவ ஓலைச் சுவடிகள், தாட்சுவடிகள் மின்மயப்படுத்தி வைக்கப்பட்டுள்ளன.',
    },
    details: [
      { en: 'Books and palm-leaf manuscripts on Agathiyar', ta: 'அகத்தியர் குறித்த நூல்கள், ஓலைச் சுவடிகள்' },
      { en: 'Digitized Siddha medicine palm-leaf and paper manuscripts', ta: 'மின்மயமாக்கப்பட்ட சித்த மருத்துவ ஓலைச் சுவடிகள், தாட்சுவடிகள்' },
    ],
  },
  {
    id: 'workshops',
    group: 'institute',
    slide: slide(27),
    title: { en: 'Workshops and Training Programmes', ta: 'செம்மொழி நிறுவனப் பயிலரங்குகளும் பயிற்சி வகுப்புகளும்' },
    short: { en: 'Workshops & Training', ta: 'பயிலரங்குகளும் பயிற்சிகளும்' },
    achievement: {
      en: 'Over 90 workshops, 10 seminars and 5 training programmes, March 2021 – 2025',
      ta: '2021 மார்ச்சு முதல் 2025 வரை 90க்கும் மேற்பட்ட பயிலரங்குகள், 10க்கும் மேற்பட்ட கருத்தரங்குகள், 5க்கும் மேற்பட்ட பயிற்சி வகுப்புகள்',
    },
    description: {
      en: 'The institute cares deeply for Tamil professors and research scholars. To foster their thirst for knowledge and their research skills, it conducts workshops, training programmes and seminars. From March 2021 to 2025 it held more than 90 workshops, over 10 seminars and more than 5 training programmes, from which hundreds of Tamil professors and thousands of research scholars have benefited.',
      ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் தமிழியல் பேராசிரியர்கள், ஆய்வு மாணவர்களின் நலனில் மிகுந்த அக்கறைகொண்டுள்ளது. அவர்களின் அறிவு வேட்கையையும், ஆராய்ச்சித் திறத்தையும் வளர்த்தெடுக்கும் நோக்கில் பயிலரங்குகளையும், பயிற்சி வகுப்புகளையும், கருத்தரங்குகளையும் நடத்தி வருகின்றது. 2021 மார்ச்சு மாதம் முதல் 2025 வரையில் 90க்கும் மேற்பட்ட பயிலரங்களும், 10க்கும் மேற்பட்ட கருத்தரங்குகளும், 5க்கும் மேற்பட்ட பயிற்சி வகுப்புகளும் நடத்தப்பட்டுள்ளன. இவற்றின் மூலம் பலநூறு தமிழியல் பேராசிரியர்களும், பல்லாயிரம் தமிழியல்சார் ஆராய்ச்சி மாணவர்களும் பயன்பெற்றுள்ளனர்.',
    },
    figures: [
      { count: '90+', en: 'Workshops', ta: 'பயிலரங்குகள்' },
      { count: '10+', en: 'Seminars', ta: 'கருத்தரங்குகள்' },
      { count: '5+', en: 'Training programmes', ta: 'பயிற்சி வகுப்புகள்' },
    ],
  },
  {
    id: 'campus',
    group: 'institute',
    slide: slide(28),
    title: { en: 'The Institute Campus', ta: 'நிறுவன வளாகம் - அமைப்பும் சிறப்பும்' },
    short: { en: 'The Campus', ta: 'நிறுவன வளாகம்' },
    achievement: {
      en: 'Libraries, halls, research centres and offices on one campus',
      ta: 'நூலகங்கள், அரங்குகள், ஆய்வு மையங்கள், அலுவலகங்கள் — ஒரே வளாகத்தில்',
    },
    description: {
      en: 'The institute’s campus brings together the facilities its work depends on: the main building, the Chemmozhi Library and Digital Library, the Thiruvalluvar and Tholkappiar halls, the administrative wing and the academic faculty, the Language Technology Centre, the Multimedia Centre and the Visiting Professors’ Office.',
      ta: 'நிறுவனத்தின் பணிகளுக்குரிய வசதிகள் அனைத்தும் ஒரே வளாகத்தில் அமைந்துள்ளன: நிறுவனக் கட்டடம், செம்மொழி நூலகம், செம்மொழி மின்நூலகம், திருவள்ளுவர் அரங்கம், தொல்காப்பியர் அரங்கம், நிருவாகப் பிரிவு, கல்விப் புலம், மொழித் தொழில்நுட்ப மையம், பல்லூடக மையம், வருகைதரு பேராசிரியர் அலுவலகம்.',
    },
    figures: [{ count: '10', en: 'Facilities on the panel', ta: 'வசதிகள்' }],
    details: [
      { en: 'Institute building', ta: 'நிறுவனக் கட்டடம்' },
      { en: 'Chemmozhi Library', ta: 'செம்மொழி நூலகம்' },
      { en: 'Thiruvalluvar Hall', ta: 'திருவள்ளுவர் அரங்கம்' },
      { en: 'Tholkappiar Hall', ta: 'தொல்காப்பியர் அரங்கம்' },
      { en: 'Administrative Wing', ta: 'நிருவாகப் பிரிவு' },
      { en: 'Academic Faculty', ta: 'கல்விப் புலம்' },
      { en: 'Chemmozhi Digital Library', ta: 'செம்மொழி மின்நூலகம்' },
      { en: 'Language Technology Centre', ta: 'மொழித் தொழில்நுட்ப மையம்' },
      { en: 'Multimedia Centre', ta: 'பல்லூடக மையம்' },
      { en: 'Visiting Professors’ Office', ta: 'வருகைதரு பேராசிரியர் அலுவலகம்' },
    ],
  },
  {
    id: 'recording-studio',
    group: 'digital',
    slide: slide(29),
    title: { en: 'Online Education Recording Studio', ta: 'இணையவழிக் கல்வி ஒளிப்பதிவுக்கூடம்' },
    short: { en: 'Recording Studio', ta: 'கல்வி ஒளிப்பதிவுக்கூடம்' },
    achievement: {
      en: 'A studio for recording online lessons by eminent Tamil scholars',
      ta: 'சிறந்த தமிழியல் அறிஞர்களின் இணையவழிப் பாடங்களைப் பதிவுசெய்யும் ஒளிப்பதிவுக்கூடம்',
    },
    description: {
      en: 'To carry out the Classical Tamil online education project, a recording studio has been set up on the institute’s second floor. In it, lectures for the project are given by distinguished Tamil scholars, recorded, and uploaded to the website.',
      ta: 'இணையவழிச் செம்மொழித் தமிழ்க் கல்வித் திட்டத்தைச் செயல்படுத்தும் விதமாக அதற்கான ஒளிப்பதிவுக்கூடம் நிறுவனத்தின் இரண்டாம் தளத்தில் அமைக்கப்பட்டுள்ளது. இந்த ஒளிப்பதிவுக்கூடத்தின் மூலமாகச் சிறந்த தமிழியல் அறிஞர்களைக் கொண்டு திட்ட உரைகள் நிகழ்த்திப் பதிவுசெய்யப்பட்டு இணையத்தளத்தில் பதிவேற்றம் செய்யப்படுகின்றன.',
    },
    details: [
      { en: 'On the institute’s second floor', ta: 'நிறுவனத்தின் இரண்டாம் தளத்தில்' },
      { en: 'Serves the Classical Tamil Online Education project', ta: 'இணையவழிச் செம்மொழித் தமிழ்க் கல்வித் திட்டத்திற்காக' },
    ],
  },
  {
    id: 'performance',
    group: 'institute',
    slide: slide(30),
    title: { en: 'Performance Evaluation by the Ministry of Education', ta: 'கல்வி அமைச்சகத்தின் செயல்திறன் மதிப்பீடு' },
    short: { en: 'Performance Evaluation', ta: 'செயல்திறன் மதிப்பீடு' },
    achievement: {
      en: 'Performance marks up from 35 in 2019–20 to 92 in 2024–25',
      ta: 'செயல்திறன் மதிப்பெண்கள் 2019–20இல் 35இலிருந்து 2024–25இல் 92ஆக உயர்வு',
    },
    description: {
      en: 'Each year the Ministry of Education, Government of India, awards the institute marks in its performance evaluation. Over the last six years those marks have risen from 35 to 92.',
      ta: 'இந்திய அரசின் கல்வி அமைச்சகம் ஒவ்வோர் ஆண்டும் நிறுவனத்தின் செயல்திறனை மதிப்பிட்டு மதிப்பெண்கள் வழங்குகிறது. கடந்த ஆறு ஆண்டுகளில் இம்மதிப்பெண்கள் 35இலிருந்து 92ஆக உயர்ந்துள்ளன.',
    },
    figures: [
      { count: '35', en: '2019–20', ta: '2019–20' },
      { count: '67', en: '2020–21', ta: '2020–21' },
      { count: '63', en: '2021–22', ta: '2021–22' },
      { count: '80', en: '2022–23', ta: '2022–23' },
      { count: '90', en: '2023–24', ta: '2023–24' },
      { count: '92', en: '2024–25', ta: '2024–25' },
    ],
  },
]

// What the room's kiosk opens: the introduction and every achievement, by area; a tile
// opens its own area (`group:<id>`).
export const OVERVIEW_ID = 'overview'
export const OVERVIEW_TITLE = { en: 'Explore Achievements', ta: 'சாதனைகளின் விவரங்கள்' }
export const groupOverviewId = (group) => `group:${group}`
export const overviewGroup = (id) => (typeof id === 'string' && id.startsWith('group:') ? ACHIEVEMENT_GROUPS.find((g) => `group:${g.id}` === id) : null)
export const isOverview = (id) => id === OVERVIEW_ID || !!overviewGroup(id)
export const achievementsIn = (group) => ACHIEVEMENT_ITEMS.filter((a) => a.group === group)
// A title as the room shows it: without the list number some titles carry ("01. …").
export const plainTitle = (title) => title && { ...title, en: title.en.replace(/^\d+\.\s*/, '') }
// The achievements with content: all of them.
export const SHOWN_ACHIEVEMENTS = ACHIEVEMENT_ITEMS.filter((a) => a.description || a.figures)
