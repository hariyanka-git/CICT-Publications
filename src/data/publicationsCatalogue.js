// The CICT publications catalogue: 217 titles in 7 categories, from
// "CICT Publications Catalogue — Verified catalogue metadata for 217
// institutional publications" (CICT_217_Publications_Bilingual_Catalogue.pdf,
// source https://library.cict.in/resources/publications, accessed 16 November
// 2026).
//
// Official titles and author names are kept exactly as the catalogue prints
// them. They were transcribed from the rendered pages: the PDF's text layer
// scrambles Tamil (its legacy font maps glyphs out of order) and punctuation,
// so text pulled straight from it would not match what the catalogue shows.
// Every number, year, language and price is checked against the PDF's text by
// scripts/verify-catalogue.mjs, as are the Latin-script titles letter for
// letter.
//
// As the catalogue notes, ISBNs, page counts and "About the Book" text are not
// exposed for all titles on the official listing, so none are given here.

export const CATALOGUE_SOURCE = 'https://library.cict.in/resources/publications'
export const CATALOGUE_ACCESSED = '16 November 2026'
export const CATALOGUE_NOTE = {
  en: '50% OFF is displayed on the publication listing; prices are subject to change.',
  ta: '50% தள்ளுபடி காட்டப்படுகிறது; விலைகள் மாற்றத்திற்குட்பட்டவை.',
}
export const PUBLISHER = { en: 'Central Institute of Classical Tamil', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' }

// the catalogue's language names, English / Tamil
const LANGS = {
  en: ['English', 'ஆங்கிலம்'],
  ta: ['Tamil', 'தமிழ்'],
  hi: ['Hindi', 'இந்தி'],
  ml: ['Malayalam', 'மலையாளம்'],
  kn: ['Kannada', 'கன்னடம்'],
  te: ['Telugu', 'தெலுங்கு'],
  fr: ['French', 'பிரெஞ்சு'],
  my: ['Burmese', 'பர்மிய'],
  de: ['German', 'ஜெர்மன்'],
  hu: ['Hungarian', 'ஹங்கேரியன்'],
  es: ['Spanish', 'ஸ்பானிஷ்'],
  ar: ['Arabic', 'அரபு'],
  as: ['Assamese', 'அசாமி'],
  ms: ['Malay', 'மலாய்'],
  or: ['Odia', 'ஒடியா'],
  tcy: ['Tulu', 'துளு'],
  ur: ['Urdu', 'உருது'],
  zh: ['Chinese', 'சீனம்'],
  ja: ['Japanese', 'ஜப்பானியம்'],
  th: ['Thai', 'தாய்'],
  mn: ['Mongolian', 'மங்கோலியம்'],
  sa: ['Sanskrit', 'சமஸ்கிருதம்'],
  awa: ['Awadhi', 'அவதி'],
  bfq: ['Badaga', 'படகா'],
  bho: ['Bhojpuri', 'போஜ்புரி'],
  brx: ['Bodo', 'போடோ'],
  da: ['Danish', 'டேனிஷ்'],
  doi: ['Dogri', 'டோக்ரி'],
  gu: ['Gujarati', 'குஜராத்தி'],
  ks: ['Kashmiri', 'காஷ்மீரி'],
  km: ['Khmer', 'கெமர்'],
  kfa: ['Kodava', 'கொடவ'],
  kfd: ['Koraga', 'கொரகா'],
  mfe: ['Kreol (Morisien)', 'கிரியோல் (மொரிசியன்)'],
  mai: ['Maithili', 'மைதிலி'],
  mni: ['Manipuri', 'மணிப்பூரி'],
  mr: ['Marathi', 'மராத்தி'],
  ne: ['Nepali', 'நேபாளி'],
  fa: ['Persian', 'பாரசீகம்'],
  pa: ['Punjabi', 'பஞ்சாபி'],
  ru: ['Russian', 'ரஷ்யம்'],
  saz: ['Saurashtri', 'சௌராஷ்டிரம்'],
  vgr: ['Vāgri Bōli', 'வாக்ரி போலி'],
}

export const CATEGORIES = [
  { id: 'research', en: 'Research Books', ta: 'ஆய்வு நூல்கள்', from: 1, to: 71 },
  { id: 'critical', en: 'Critical Editions', ta: 'செம்பதிப்புகள்', from: 72, to: 77 },
  { id: 'translations', en: 'Translations', ta: 'மொழிபெயர்ப்புகள்', from: 78, to: 155 },
  { id: 'tolkappiyam', en: 'Tolkāppiyam Translations', ta: 'தொல்காப்பிய மொழிபெயர்ப்புகள்', from: 156, to: 168 },
  { id: 'manimekalai', en: 'Maṇimēkalai Translations', ta: 'மணிமேகலை மொழிபெயர்ப்புகள்', from: 169, to: 175 },
  { id: 'tirukkural', en: 'Tirukkuṟaḷ Translations', ta: 'திருக்குறள் மொழிபெயர்ப்புகள்', from: 176, to: 215 },
  { id: 'learn', en: "Let's Learn Tamil", ta: 'தமிழ் கற்போம்', from: 216, to: 217 },
]

const PKB = 'P.K. Balasubramanian'
const RC = 'இரா. சந்திரசேகரன்'
const KKAB = 'க. கமலா ஏஞ்சல் பிரைட்'
const KVP = 'கு. வெ. பாலசுப்பிரமணியன்'
const SSRR = 'சி. சுப்பிரமணியன், சு. இராசாராம்.'
const SM = 'Sethumani Manian'
const KMB = 'குடவாயில் மு. பாலசுப்பிரமணியன்'
const MGPKB = 'M. Govindarajan, P.K. Balasubramanian'
const DKKM = 'D. Krishnamoorthy, K. Malarvili'

// [no, official title, author, year (null: not provided), language, list price ₹, current price ₹]
const ROWS = [
  // Research Books / ஆய்வு நூல்கள் (71)
  [1, 'A Historical Grammar of Tamil: Noun Morphology', 'S. V. Shanmugam', 2021, 'en', 400, 200],
  [2, 'Applied Linguistic Readings of Tolkāppiyam', 'V. Murugan', 2023, 'en', 500, 250],
  [3, 'Dravidian Comparative Grammar - I', 'P. S. Subrahmanyam', 2008, 'en', 350, 175],
  [4, 'Dravidian Comparative Grammar - II', 'P. S. Subrahmanyam', 2021, 'en', 600, 300],
  [5, 'Dravidian Comparative Grammar - III', 'P. S. Subrahmanyam', 2022, 'en', 400, 200],
  [6, 'Early Tamil Epigraphy: from the earliest times to the sixth century, C. E., Volume - I; Tamil - Brāhmi Inscriptions', 'Iravatham Mahadeven', 2021, 'en', 4500, 2250],
  [7, 'The Indigenous Speech Varieties of Tribal Communities of Tamil Nadu: A Study', 'V. Gnanasundaram', 2024, 'en', 400, 200],
  [8, 'Theory of Music in Classical Tamil: Tolkāppiyam through Cilappatikāram', 'Amutha Pandian', 2024, 'en', 350, 175],
  [9, 'Toward Formulating Formal Phonological Rules of Tolkāppiyam: Eḻuttatikāram', 'K. Rangan', 2012, 'en', 250, 125],
  [10, 'तमिळ्नाडु में राम मन्दिर', 'तिरुप्पुगऴ् अमुदऩ्, वलैयप्पेट्टै रा. कृष्णऩ, हिंदी अनुवाद के. रामनाथ', null, 'ta', 3000, 1500],
  [11, 'அகநானூற்று அகரமுதலி – பெயர்ச்சொற்கள்', RC, null, 'ta', 1200, 600],
  [12, 'அகநானூற்று அகரமுதலி – வினைச்சொற்கள்', RC, null, 'ta', 1000, 500],
  [13, 'உ. வே. சா. இலக்கிய அரும்பத அகராதியும் சங்கநூற் சொல்லடைவும்', 'பெ. சுயம்பு', 2023, 'ta', 750, 375],
  [14, 'உ. வே. சா. நாட்குறிப்பு', 'பெ. சுயம்பு', 2023, 'ta', 600, 300],
  [15, 'உடம்பினை உறுதிசெய்யத் திருமூலர் காட்டும் வழிகள்', 'ப. செல்வசண்முகம்', 2023, 'ta', 350, 175],
  [16, 'ஐங்குறுநூறு கவிதை உரை', 'கனலி விஜயலட்சுமி', null, 'ta', 800, 400],
  [17, 'கலித்தொகையில் நாடகக் கூறுகளும் காட்சி மொழிகளும்', 'கு. முருகேசன்', 2023, 'ta', 600, 300],
  [18, 'கல்வெட்டுச் சொற்களின் பொருட்புல அடைவு (கி. மு. 300 முதல் கி.பி. 1300 வரை)', 'பா. ரா. சுப்பிரமணியன், ப. சண்முகம்', 2023, 'ta', 1800, 900],
  [19, 'கால்நடை வளர்ப்புக் கலைச்சொல்லகராதி', 'இரா. சந்திரசேகரன், சு. ஏழுமலை', 2023, 'ta', 450, 225],
  [20, 'கேரள – தமிழ்நாட்டுப் பாணர் வழக்காறுகளில் சங்க இலக்கியம்', 'நா. ஞானப்பழம்', 2023, 'ta', 500, 250],
  [21, 'சங்க இலக்கிய அகராதி', 'வைதேகி ஹெர்பர்ட்', null, 'ta', 1500, 750],
  [22, 'சங்க இலக்கிய உரைகளில் இலக்கணக் குறிப்புகள்', 'சு. அழகேசன்', 2023, 'ta', 1000, 500],
  [23, 'சங்க இலக்கியச் சொல்வளம்', 'பா. ரா. சுப்பிரமணியன்', null, 'ta', 400, 200],
  [24, 'சங்க இலக்கியத்தில் கடல் வணிகமும் பண்பாட்டுப் பரிமாற்றங்களும்', 'பெ. சுபாசு சந்திர போசு', 2023, 'ta', 500, 250],
  [25, 'சங்க இலக்கியத்தில் குறிஞ்சித்திணைப் பாடல்கள்: பகுப்பாய்வு அணுகுமுறை', 'இலா. குளோறியா சுந்தரமதி', 2024, 'ta', 1000, 500],
  [26, 'சங்க இலக்கியத்தில் சைவ சமய மூலக் கூறுகள்', 'பழ. முத்தப்பன்', 2023, 'ta', 600, 300],
  [27, 'சங்க கால மக்கட் பெயர்க் களஞ்சியம்', 'பா. இறையரசன்', 2022, 'ta', 800, 400],
  [28, 'சங்ககாலக் கடற்கரையோரக் குடியிருப்புகளும் துறைமுகங்களும் (இராமேஸ்வரம் முதல் பூம்புகார் வரை)', 'சு. இராசவேலு', 2023, 'ta', 200, 100],
  [29, 'சங்ககாலக் கடற்கரையோரக் குடியிருப்புகளும் துறைமுகங்களும் (கன்னியாகுமரி முதல் இராமேஸ்வரம் வரை)', 'ந. அதியமான்', 2023, 'ta', 200, 100],
  [30, 'சிலப்பதிகாரக் களஞ்சியம்', 'தி. மகாலட்சுமி', 2024, 'ta', 1000, 500],
  [31, 'சிலப்பதிகாரத்தில் ஆடல் அரங்கேற்ற நுட்பங்கள்', 'சண்முக செல்வகணபதி', 2024, 'ta', 500, 250],
  [32, 'சீவகசிந்தாமணி – சொல்லடைவு', 'வ. ஜெயதேவன்', 2024, 'ta', 800, 400],
  [33, 'செம்மொழித் தமிழ் இலக்கணக் கலைச்சொற் களஞ்சியம்: எழுத்ததிகாரம்', SSRR, 2022, 'ta', 1100, 550],
  [34, 'செம்மொழித் தமிழ் இலக்கணக் கலைச்சொற் களஞ்சியம்: சொல்லதிகாரம்', SSRR, 2022, 'ta', 1700, 850],
  [35, 'செம்மொழித் தமிழ் இலக்கணக் கலைச்சொற் களஞ்சியம்: பொருளதிகாரம்', SSRR, 2022, 'ta', 2600, 1300],
  [36, 'செம்மொழித் தமிழ் இலக்கிய இலக்கண மேற்கோள் அடைவு', 'ஜெ. அரங்கராஜ்.', 2022, 'ta', 4000, 2000],
  [37, 'செம்மொழித் தமிழ் நூல்களில் தொன்மக் கூறுகளும் அவற்றின் கலை வடிவங்களும்', KMB, 2023, 'ta', 1000, 500],
  [38, 'செவ்வியல் தமிழில் கிளைமொழிகள்: ஒரு வரலாற்று அளவீடு (தொல்காப்பியம், சங்க இலக்கியம்)', 'ஜெ. நீதிவாணன், இராம. சுந்தரம்', 2023, 'ta', 500, 250],
  [39, 'செவ்வியல் நூல்களில் அளவைகள்', 'ப. சத்யா', 2023, 'ta', 600, 300],
  [40, 'தமிழக மீனவர் தொழில் – பண்பாட்டுச் சொல்லகராதி', 'இரா. சந்திரசேகரன், சு. ஏழுமலை', 2023, 'ta', 900, 450],
  [41, 'தமிழர் அளவை முறைகள்', 'இரா. சந்திரசேகரன், ந. பெரியசாமி', 2023, 'ta', 400, 200],
  [42, 'தமிழர் பாரம்பரிய நெல் வகைச் சொல்லகராதி', 'இரா. சந்திரசேகரன், ந. பெரியசாமி', 2023, 'ta', 400, 200],
  [43, 'தமிழ் இலக்கியமும் தமிழகத்துக் கலைப் படைப்புகளும்', KMB, 2023, 'ta', 1000, 500],
  [44, 'தமிழ் வழக்காற்றுச் சொற்கள் – களப்பணிப் பொது வினாநிரல்', 'இரா. சந்திரசேகரன், ச. மனோகரன், க. கமலா ஏஞ்சல் பிரைட்', 2024, 'ta', 800, 400],
  [45, 'தமிழ் வினையடிகள் வரலாற்று மொழியியல் ஆய்வு', 'இராசேந்திரன் சங்கர வேலாயுதன்', null, 'ta', 800, 400],
  [46, 'தமிழ்ச் செவ்விலக்கியங்களில் விலங்கினச் சொற்கள்: சிறப்பகராதி', 'எச். சித்திரபுத்திரன்', 2024, 'ta', 500, 250],
  [47, 'தமிழ்நாட்டில் இராமர் திருக்கோயில்கள்', 'வலையப்பேட்டை ரா. கிருஷ்ணன்', null, 'ta', 3000, 1500],
  [48, 'தமிழ்நாட்டில் சமணம் (கி. பி. ஆறாம் நூற்றாண்டு வரை)', 'அனந்தபுரம் கோ. கிருட்டினமூர்த்தி', 2022, 'ta', 600, 300],
  [49, 'தமிழ்நாட்டு மரச் சிற்பங்கள்', 'சா. பாலுசாமி', null, 'ta', 3000, 1500],
  [50, 'தமிழ்நாட்டுச் சமண ஓவியங்கள்', 'சா.பாலுசாமி', 2024, 'ta', 3500, 1750],
  [51, 'திருக்குறள் மூலமும் ஆய்வுரையும்', 'ப. மருதநாயகம்', null, 'ta', 500, 250],
  [52, 'திருப்புடைமருதூர் ஓவியங்கள்', 'சா. பாலுசாமி', 2023, 'ta', 3000, 1500],
  [53, 'துளு, கொடுவ, கொங்கணி மக்களின் பண்பாட்டில் சங்க இலக்கியக் கூறுகள்', 'வி. லிண்டா கிறிஸ்டி', 2024, 'ta', 400, 200],
  [54, 'தெய்வச்சிலையார் உரைநெறி', 'ச. குருசாமி', 2021, 'ta', 600, 300],
  [55, 'தென்னிந்திய மொழிகளின் இலக்கண நூல்கள்', 'த. சத்தியராஜ்', 2023, 'ta', 400, 200],
  [56, 'தொல்காப்பிய ஆய்வு', 'அடிகளாசிரியர்', 2023, 'ta', 300, 150],
  [57, 'தொல்காப்பியச் செய்தி', 'சாமி. தியாகராசன்', 2023, 'ta', 200, 100],
  [58, 'தொல்காப்பியமும் சங்க இலக்கியமும்', 'சோ.ந. கந்தசாமி', 2023, 'ta', 2000, 1000],
  [59, 'தொல்காப்பியம் – ஆய்வுகளும் பதிப்புகளும்', 'மு. செல்வதுரை', null, 'ta', 500, 250],
  [60, 'நற்றிணை வழக்குச் சொல்லகராதி', KKAB, null, 'ta', 600, 300],
  [61, 'பண்டைய தமிழ்ச் செவ்விலக்கியங்களும் நடுகற்களும் (சமூகம், அரசியல், மொழி)', 'ர. பூங்குன்றன்', 2023, 'ta', 800, 400],
  [62, 'பதினெண் கீழ்க்கணக்கு நூல்களில் வழக்குச் சொல்லகராதி', KKAB, null, 'ta', 900, 450],
  [63, 'பத்துப்பாட்டில் இசை', 'கூ. மு. புவனேஸ்வரி', 2023, 'ta', 500, 250],
  [64, 'பழந்தமிழ் இலக்கியங்களில் ஊர்திகளும் உப்பும் மீன்களும்', 'ஜெ. அரங்கராஜ்', 2024, 'ta', 300, 150],
  [65, 'பள்ளிப்பட்டு இருளர் பழங்குடியின மக்களின் வட்டார வழக்குச் சொல்லகராதி', 'சு. ஏழுமலை', 2024, 'ta', 600, 300],
  [66, 'புதிய நோக்கில் களப்பிரர் வரலாறு', 'ஆ. பத்மாவதி', 2023, 'ta', 400, 200],
  [67, 'பெருங்கதை – சொல்லடைவு', 'வ. ஜெயதேவன்', 2024, 'ta', 800, 400],
  [68, 'மணிமேகலை வழக்குச் சொல்லகராதி', KKAB, 2023, 'ta', 800, 400],
  [69, 'மணிமேகலைக் களஞ்சியம்', 'மு. சற்குணவதி', null, 'ta', 600, 300],
  [70, 'வாய்மொழி வாய்பாட்டுக் கோட்பாட்டு நோக்கில் சங்க இலக்கியம்', 'ச. கார்லோஸ் (தமிழவன்)', 2022, 'ta', 300, 150],
  [71, 'விளவங்கோடு வட்டார வழக்குகளில் செவ்விலக்கிய மொழிக்கூறுகள்', KKAB, 2023, 'ta', 900, 450],

  // Critical Editions / செம்பதிப்புகள் (6)
  [72, 'இறையனார் களவியல் மூலமும் உரையும்', 'அ. தாமோதரன்', 2013, 'ta', 800, 400],
  [73, 'ஐங்குறுநூறு: குறிஞ்சி', KVP, 2021, 'ta', 900, 450],
  [74, 'ஐங்குறுநூறு: நெய்தல்', KVP, 2017, 'ta', 700, 350],
  [75, 'ஐங்குறுநூறு: பாலை', KVP, 2021, 'ta', 700, 350],
  [76, 'ஐங்குறுநூறு: மருதம்', KVP, 2017, 'ta', 800, 400],
  [77, 'கைந்நிலை', 'சே.கரும்பாயிரம்', 2024, 'ta', 300, 150],

  // Translations / மொழிபெயர்ப்புகள் (78)
  [78, 'Ācārakkōvai - Hindi Translation', PKB, 2024, 'hi', 200, 100],
  [79, 'Aiṅkuṟunūṟu', 'Sujatha Vijayaraghavan, Vaidehi Herbert', 2024, 'en', 1000, 500],
  [80, 'Aiṅkuṟunūṟu - Hindi Translation', 'N. Sundaram', 2024, 'hi', 1000, 500],
  [81, 'Aiṅkuṟunūṟu - Malayalam Translation', 'Ulloor M. Parameswaran', null, 'ml', 1000, 500],
  [82, 'Aiṅkuṟunūṟu – Kannada Translation', 'G. Subramaniyan, M. Rangaswamy', null, 'kn', 800, 400],
  [83, 'Aintiṇai Aimpatu', SM, 2017, 'en', 200, 100],
  [84, 'Aintiṇai Aimpatu - Hindi Translation', PKB, 2024, 'hi', 150, 75],
  [85, 'Aintiṇai Eḻupatu', SM, 2017, 'en', 200, 100],
  [86, 'Aintiṇai Eḻupatu - Hindi Translation', PKB, 2024, 'hi', 200, 100],
  [87, 'Akanāṉūṟu', 'A. Dakshinamurthy, Palani Arangasamy, Vaidehi Herbert', 2024, 'en', 2000, 1000],
  [88, 'Akanāṉūṟu - Hindi Translation', 'N. Sundaram, P. Ramasamy', 2024, 'hi', 1600, 800],
  [89, 'Akanāṉūṟu – Kannada Translation', 'K. Vanaja Kulkarni, N. Krishnamurthy', null, 'kn', 1500, 750],
  [90, 'Cilappatikāram', 'K. Chellappan', 2023, 'en', 1300, 650],
  [91, 'Cilappatikāram - Hindi Translation', 'Veer Singh Prabhakar Gole', null, 'hi', 1400, 700],
  [92, 'Cilappatikāram - Telugu Translation', 'Jayaprakash', null, 'te', 1600, 800],
  [93, 'Cilappatikāram – Malayalam Translation', 'Naduvattom Gopalakrishnan', null, 'ml', 1600, 800],
  [94, 'Ciṟupañcamūlam - Hindi Translation', PKB, 2024, 'hi', 200, 100],
  [95, 'Ēlāti - Hindi Translation', PKB, 2024, 'hi', 200, 100],
  [96, 'Iṉiyavai Nāṟpatu - Hindi Translation', PKB, 2024, 'hi', 150, 75],
  [97, 'Iṉṉā Nāṟpatu - Hindi Translation', PKB, null, 'hi', 150, 75],
  [98, 'Iṉṉā nāṟpatu, Iṉiyavai Nāṟpatu, Kārnāṟpatu, Kaḷavaḻi Nāṟpatu', 'P. Raja', 2012, 'en', 300, 150],
  [99, 'Iṟaiyaṉār Akapporuḷ', 'V. Ramasamy', 2012, 'en', 200, 100],
  [100, 'Iṟaiyaṉār Kaḷaviyal - Hindi Translation', 'K. Ramanathan', 2024, 'hi', 150, 75],
  [101, 'Kainnilai - Hindi Translation', PKB, null, 'hi', 150, 75],
  [102, 'Kaḷavaḻi Nāṟpatu - Hindi Translation', PKB, null, 'hi', 150, 75],
  [103, 'Kalittokai', 'V. Murugan, Vaidehi Herbert, Sriskandarajah, K. Sivasubramani', 2024, 'en', 1600, 800],
  [104, 'Kalittokai - Hindi Translation', PKB, null, 'hi', 1000, 500],
  [105, 'Kalittokai – Kannada Translation', 'G. Subramaniyan, M. Rangaswamy', null, 'kn', 1000, 500],
  [106, 'Kār Nāṟpatu - Hindi Translation', PKB, 2024, 'hi', 150, 75],
  [107, 'Kuṟuntokai', 'Jayanthasri Balakrishnan', 2013, 'en', 600, 300],
  [108, 'Kuṟuntokai - Hindi Translation', 'P. Ramasamy', 2024, 'hi', 800, 400],
  [109, 'Kuṟuntokai – French Translation', 'S. A. Vengada Soupraya Nayagar', null, 'fr', 1000, 500],
  [110, 'Kuṟuntokai – Kannada Translation', 'A. Sankari', null, 'kn', 900, 450],
  [111, 'Maṇimēkalai', 'K. G. Seshadri', 2023, 'en', 1300, 650],
  [112, 'Muttoḷḷāyiram', 'P. Pandian', 2010, 'en', 300, 150],
  [113, 'Muttoḷḷāyiram - Hindi Translation', 'K. Ramanathan', 2024, 'hi', 200, 100],
  [114, 'Muttoḷḷāyiram - Malayalam Translation', 'Suja S.A.', null, 'ml', 300, 150],
  [115, 'Mutumoḻikkāñci - Hindi Translation', PKB, null, 'hi', 150, 75],
  [116, 'Nālaṭiyār', 'R. Sundaram, Sudarssane', 2017, 'en', 400, 200],
  [117, 'Nālaṭiyār - Hindi Translation', PKB, 2024, 'hi', 500, 250],
  [118, 'Nālaṭiyār – Telugu Translation', 'Jayaprakash', null, 'te', 350, 175],
  [119, 'Nāṉāṟpatu (Iṉṉā nāṟpatu, Iṉiyavai nāṟpatu, Kār nāṟpatu, Kaḷavaḻi nāṟpatu) - Malayalam Translation', 'Kulachal Yoosuf', null, 'ml', 350, 175],
  [120, 'Nāṉmaṇikkaṭikai', 'N. Murugaiyan', 2011, 'en', 200, 100],
  [121, 'Nāṉmaṇikkaṭikai - Hindi Translation', PKB, null, 'hi', 200, 100],
  [122, 'Nāṉmaṇikkaṭikai - Malayalam Translation', 'Kulachal Yoosuf', null, 'ml', 300, 150],
  [123, 'Naṟṟiṇai - Hindi Translation', 'L.V.K. Sridharan', 2024, 'hi', 1000, 500],
  [124, 'Naṟṟiṇai - Kannada Translation', 'P D. Krishnamoorthy, K. Malarvili', null, 'kn', 1200, 600],
  [125, 'Naṟṟiṇai (Part. I)', 'V. Murugan', 2011, 'en', 850, 425],
  [126, 'Naṟṟiṇai (Part. II)', 'V. Murugan', 2011, 'en', 850, 425],
  [127, 'Paḻamoḻi Nāṉūṟu', 'M.D. Jayabalan', 2012, 'en', 300, 150],
  [128, 'Paḻamoḻi Nāṉūṟu - Hindi Translation', PKB, 2024, 'hi', 500, 250],
  [129, 'Paripāṭal', 'Nirmal Selvamony', 2022, 'en', 600, 300],
  [130, 'Paripāṭal - Hindi Translation', PKB, 2024, 'hi', 500, 250],
  [131, 'Paripāṭal – Kannada Translation', DKKM, null, 'kn', 500, 250],
  [132, 'Patiṉeṇ Kīḻkkaṇakku Nūlkaḷ: Ciṟupañcamūlam, Ēlāti, Mutumoḻikkāñci, Kainnilai, Ācārakkōvai', 'T. N. Ramachandran, N. Ramani, A. Arunachalam, D. Thomas; M. Dominic Raj', 2022, 'en', 500, 250],
  [133, 'Patiṉeṇkīḻkkaṇakku Nūlkaḷ (Volume - I) - Hindi Translation', MGPKB, 2024, 'hi', 1500, 750],
  [134, 'Patiṉeṇkīḻkkaṇakku Nūlkaḷ (Volume - II) - Hindi Translation', MGPKB, 2024, 'hi', 1000, 500],
  [135, 'Patiṉeṇkīḻkkaṇakku Nūlkaḷ (Volume - III) - Hindi Translation', MGPKB, 2024, 'hi', 800, 400],
  [136, 'Patiṟṟuppattu', 'P. Marudanayagam, Vaidehi Herbert, A.V. Subramanian, Sriskandarajah', 2024, 'en', 800, 400],
  [137, 'Patiṟṟuppattu - Hindi Translation', 'L.V.K. Sridharan', 2024, 'hi', 500, 250],
  [138, 'Patiṟṟuppattu - Malayalam Translation', 'N. Manoharan', null, 'ml', 600, 300],
  [139, 'Patiṟṟuppattu – Kannada Translation', DKKM, null, 'kn', 500, 250],
  [140, 'Pattuppāṭṭu', 'A. Dakshinamurthy', 2023, 'en', 1200, 600],
  [141, 'Pattuppāṭṭu - Hindi Translation', 'P.K. Balasubramanian, P. Ramasamy, L.V.K. Sridharan', 2024, 'hi', 1000, 500],
  [142, 'Pattuppāṭṭu - Malayalam Translation', 'R. Gopinathan', null, 'ml', 700, 350],
  [143, 'Pattuppāṭṭu – Kannada Translation', 'K. Vanaja Kulkarni, N. Krishnamurthy, A. Sankari, G. Subramaniyan, M. Rangaswamy, D.Krishnamoorthy, K. Malarvili', null, 'kn', 700, 350],
  [144, 'Puṟanāṉūṟu', 'P. Marudanayagam', 2023, 'en', 1400, 700],
  [145, 'Puṟanāṉūṟu - Hindi Translation', 'N. Sundaram', 2024, 'hi', 1600, 800],
  [146, 'Puṟanāṉūṟu - Malayalam Translation', 'Midhun K.S.', null, 'ml', 1200, 600],
  [147, 'Puṟanāṉūṟu – Kannada Translation', 'A. Sankari', null, 'kn', 1100, 550],
  [148, 'Tamiḻ Ilakkiya Varalāṟu - Hindi Translation', 'K. Ramanathan', 2024, 'hi', 400, 200],
  [149, 'Tiṇaimālai Nūṟṟaimpatu', SM, 2017, 'en', 300, 150],
  [150, 'Tiṇaimālai Nūṟṟaimpatu - Hindi Translation', PKB, 2024, 'hi', 300, 150],
  [151, 'Tiṇaimoḻi Aimpatu', SM, 2017, 'en', 200, 100],
  [152, 'Tiṇaimoḻi Aimpatu - Hindi Translation', PKB, 2024, 'hi', 150, 75],
  [153, 'Tirikaṭukam', 'T.N. Ramachandran', 2012, 'en', 200, 100],
  [154, 'Tirikaṭukam - Hindi Translation', PKB, 2024, 'hi', 200, 100],
  [155, 'Tolkāppiyam Eḻuttatikāram Iḷampūraṇar Commentary', 'Palani Arangasamy', null, 'en', 600, 300],

  // Tolkāppiyam Translations / தொல்காப்பிய மொழிபெயர்ப்புகள் (13)
  [156, 'A Compendium of Tolkāppiyam – English', 'P.S. Subrahmanya Sastri, S. Ilakkuvanar, Kamil V. Zvelebil, V. Murugan', null, 'en', 1600, 800],
  [157, 'Tholkappiyam - Burmese Translation', 'Rani Natarajan', null, 'my', 1400, 700],
  [158, 'Tholkappiyam - German Translation', 'Ulrike Niklas', null, 'de', 1000, 500],
  [159, 'Tholkappiyam - Hungarian Translation', 'Roland Ferencz', null, 'hu', 1000, 500],
  [160, 'Tholkappiyam - Spanish Translation', 'Renato Dávalos Ramírez', null, 'es', 1200, 600],
  [161, 'Tolkāppiyam - Arabic Translation', 'A. Basheer Ahmed', null, 'ar', 1000, 500],
  [162, 'Tolkāppiyam – Assamese Translation', 'B. Vijayakumar', null, 'as', 1200, 600],
  [163, 'Tolkāppiyam – Hindi Translation', 'H. Balasubrahmanyam, K. Nachimuthu', null, 'hi', 1500, 750],
  [164, 'Tolkāppiyam – Kannada Translation', 'Jayalalitha', null, 'kn', 2000, 1000],
  [165, 'Tolkāppiyam – Malay Translation', 'Selvajothi Ramlingam', null, 'ms', 1200, 600],
  [166, 'Tolkāppiyam – Odia Translation', 'Basanta Kumar Panda', null, 'or', 1800, 900],
  [167, 'Tolkāppiyam – Tulu Translation', 'Sayeegeetha Hegde, Padmanabha Kekunnaya', null, 'tcy', 1500, 750],
  [168, 'Tolkāppiyam – Urdu Translation', 'M. B. Amanulla', null, 'ur', 1200, 600],

  // Maṇimēkalai Translations / மணிமேகலை மொழிபெயர்ப்புகள் (7)
  [169, 'Maṇimēkalai - Chinese Translation', 'Zhang Qi', null, 'zh', 1000, 500],
  [170, 'Maṇimēkalai - Hindi Translation', 'M. Gnanam', null, 'hi', 900, 450],
  [171, 'Maṇimēkalai - Japanese Translation', 'Balamurugan Kasinathan', null, 'ja', 1000, 500],
  [172, 'Maṇimēkalai - Thai Translation', 'Suvit Vibulsresth', null, 'th', 1000, 500],
  [173, 'Maṇimēkalai – Malay Translation', 'Kumaran Suberamanian', null, 'ms', 1000, 500],
  [174, 'Maṇimēkalai – Mongolian Translation', 'Nomintsetseg Dashnyam', null, 'mn', 1000, 500],
  [175, 'Maṇimēkalai – Sanskrit Translation', 'Rajalakshmi Srinivasan', null, 'sa', 800, 400],

  // Tirukkuṟaḷ Translations / திருக்குறள் மொழிபெயர்ப்புகள் (40)
  [176, 'A Compendium of Tirukkuṟaḷ, Vol – I (Aṟattuppāl) - English', 'A. A. Manavalan', null, 'en', 800, 400],
  [177, 'A Compendium of Tirukkuṟaḷ, Volume – 2 (Poruṭpāl) - English', 'A. A. Manavalan', null, 'en', 800, 400],
  [178, 'A Compendium of Tirukkuṟaḷ, Volume – 3 (Kāmattuppāl) - English', 'A. A. Manavalan', null, 'en', 400, 200],
  [179, 'Tirukkuṟaḷ - Arabic Translation', 'Basheer Ahmad', null, 'ar', 1300, 650],
  [180, 'Tirukkuṟaḷ - Assamese Translation', 'B. Vijayakumar', null, 'as', 400, 200],
  [181, 'Tirukkuṟaḷ - Awadhi Translation', 'Lakhan Pratap Garhi', null, 'awa', 600, 300],
  [182, 'Tirukkuṟaḷ - Badaga Translation', 'C. P. Krishniah', null, 'bfq', 550, 275],
  [183, 'Tirukkuṟaḷ - Bhojpuri Translation', 'Harish Chandra Mishra', null, 'bho', 600, 300],
  [184, 'Tirukkuṟaḷ - Bodo Translation', 'Rupali Swargiary & B. Vijayakumar', null, 'brx', 400, 200],
  [185, 'Tirukkuṟaḷ - Burmese Translation', 'Parimala Devi Thinagara Suwami', null, 'my', 600, 300],
  [186, 'Tirukkuṟaḷ - Danish Translation', 'Anjaly Pathmanathan Ratnam', null, 'da', 1000, 500],
  [187, 'Tirukkuṟaḷ - Dogri Translation', 'Vineet Budki', null, 'doi', 600, 300],
  [188, 'Tirukkuṟaḷ - Gujarati Translation', 'Kokila', null, 'gu', 500, 250],
  [189, 'Tirukkuṟaḷ - Hindi Translation', 'M. Govindarajan', null, 'hi', 600, 300],
  [190, 'Tirukkuṟaḷ - Japanese Translation', 'Balamurugan Kasinathan', null, 'ja', 1000, 500],
  [191, 'Tirukkuṟaḷ - Kannada Translation', 'S. Srinivasan', null, 'kn', 500, 250],
  [192, 'Tirukkuṟaḷ - Kashmiri Translation', 'Beena Budki', null, 'ks', 600, 300],
  [193, 'Tirukkuṟaḷ - Khmer Translation', 'Thang Rou', null, 'km', 900, 450],
  [194, 'Tirukkuṟaḷ - Kodava Translation', 'Revathi C.M.', null, 'kfa', 400, 200],
  [195, 'Tirukkuṟaḷ - Koraga Translation', 'Meenakshi. A, Babu Koraga & Sayeegeetha', null, 'kfd', 400, 200],
  [196, 'Tirukkuṟaḷ - Kreol (Morisien) Translation', 'Umadevi Allaghery', null, 'mfe', 1000, 500],
  [197, 'Tirukkuṟaḷ - Maithili Translation', 'Ramachandra Ray', null, 'mai', 600, 300],
  [198, 'Tirukkuṟaḷ - Malay Translation', 'Arulselvan Raju', null, 'ms', 1000, 500],
  [199, 'Tirukkuṟaḷ - Malayalam Translation', 'N. Manoharan', null, 'ml', 600, 300],
  [200, 'Tirukkuṟaḷ - Manipuri Translation', 'Soibam Rebika Devi', null, 'mni', 800, 400],
  [201, 'Tirukkuṟaḷ - Marathi Translation', 'N. Lalitha', null, 'mr', 500, 250],
  [202, 'Tirukkuṟaḷ - Nepali Translation', 'Sunita Dahal', null, 'ne', 700, 350],
  [203, 'Tirukkuṟaḷ - Odia Translation', 'Giribala Mohanty', null, 'or', 560, 280],
  [204, 'Tirukkuṟaḷ - Persian Translation', 'S. Sathappan', null, 'fa', 700, 350],
  [205, 'Tirukkuṟaḷ - Punjabi Translation', 'Singh Bedi', null, 'pa', 300, 150],
  [206, 'Tirukkuṟaḷ - Russian Translation', 'Naira Mkrtchyan', null, 'ru', 1000, 500],
  [207, 'Tirukkuṟaḷ - Sanskrit Translation', 'S. Rajagopalan', null, 'sa', 600, 300],
  [208, 'Tirukkuṟaḷ - Saurashtri Translation', 'T. R. Damodaran', null, 'saz', 700, 350],
  [209, 'Tirukkuṟaḷ - Telugu Translation', 'Jayaprakash', null, 'te', 700, 350],
  [210, 'Tirukkuṟaḷ - Tulu Translation', 'Sayeegeetha & Meenakshi, A', null, 'tcy', 600, 300],
  [211, 'Tirukkuṟaḷ - Urdu Translation', 'M.B. Amanulla', null, 'ur', 550, 275],
  [212, 'Tirukkuṟaḷ - Vāgri Bōli Translation', 'G. Srinivasa Varma', null, 'vgr', 400, 200],
  [213, 'Tirukkuṟaḷ English Translation', 'V.V.S. Ayyar', null, 'en', 500, 250],
  [214, 'Tirukkuṟaḷ English Translation', 'Yogi Shuddhananda Bharathi', null, 'en', 500, 250],
  [215, 'Tirukkuṟaḷ English Translation', 'Manikodi Srinivasan', null, 'en', 500, 250],

  // Let's Learn Tamil / தமிழ் கற்போம் (2)
  [216, 'चलो तमिल सीखते हैं। - 5 खंड', 'CICT', null, 'hi', 200, 100],
  [217, 'तमिल अभ्यास मैनुअल - 2 खंड', 'CICT', null, 'hi', 400, 200],
]

const categoryOf = (no) => CATEGORIES.find((c) => no >= c.from && no <= c.to)

export const PUBLICATIONS = ROWS.map(([no, officialTitle, author, year, lang, listPrice, currentPrice]) => {
  const category = categoryOf(no)
  const [languageEn, languageTa] = LANGS[lang]
  return {
    no,
    officialTitle,
    author,
    year: year == null ? null : String(year),
    languageEn,
    languageTa,
    categoryId: category.id,
    categoryEn: category.en,
    categoryTa: category.ta,
    publisherEn: PUBLISHER.en,
    publisherTa: PUBLISHER.ta,
    listPrice,
    currentPrice,
    discount: Math.round((1 - currentPrice / listPrice) * 100),
  }
})

export const publicationByNo = (no) => PUBLICATIONS[no - 1] ?? null

export const CATEGORY_COUNTS = Object.fromEntries(CATEGORIES.map((c) => [c.id, PUBLICATIONS.filter((p) => p.categoryId === c.id).length]))

// the languages present, most titles first; and the years, newest first
export const LANGUAGES = Object.values(
  PUBLICATIONS.reduce((acc, p) => {
    acc[p.languageEn] ??= { en: p.languageEn, ta: p.languageTa, count: 0 }
    acc[p.languageEn].count++
    return acc
  }, {}),
).sort((a, b) => b.count - a.count || a.en.localeCompare(b.en))
export const YEARS = [...new Set(PUBLICATIONS.map((p) => p.year).filter(Boolean))].sort((a, b) => b.localeCompare(a))

export const PRICE_RANGES = [
  { id: 'under200', en: 'Under ₹200', test: (p) => p < 200 },
  { id: '200-500', en: '₹200 – ₹500', test: (p) => p >= 200 && p <= 500 },
  { id: '500-1000', en: '₹500 – ₹1,000', test: (p) => p > 500 && p <= 1000 },
  { id: 'over1000', en: 'Above ₹1,000', test: (p) => p > 1000 },
]

export const SORTS = [
  { id: 'no', en: 'Catalogue No. (1–217)' },
  { id: 'year', en: 'Latest Year First' },
  { id: 'priceAsc', en: 'Price: Low to High' },
  { id: 'priceDesc', en: 'Price: High to Low' },
  { id: 'title', en: 'Title A–Z' },
]

// lower-case, without diacritics (Latin marks, Tamil pulli and vowel signs kept
// as they carry meaning there), with punctuation folded to spaces
export const foldText = (s) =>
  String(s ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()

const INDEX = PUBLICATIONS.map((p) => foldText([p.officialTitle, p.author, p.categoryEn, p.categoryTa, p.languageEn, p.languageTa, p.year].join(' ')))

/**
 * The publications matching `filters` ({ query, category, language, year,
 * price, sort }), sorted. A query of a catalogue number ("6", "#217") finds
 * that title; otherwise every word must appear in the title, author,
 * category, language or year (case- and diacritic-insensitive).
 */
export function filterPublications({ query = '', category = 'all', language = 'all', year = 'all', price = 'all', sort = 'no' } = {}) {
  const raw = query.trim()
  const asNumber = /^#?\s*(\d{1,3})$/.exec(raw)
  const words = foldText(raw).split(' ').filter(Boolean)
  const range = PRICE_RANGES.find((r) => r.id === price)
  const out = PUBLICATIONS.filter((p, i) => {
    if (category !== 'all' && p.categoryId !== category) return false
    if (language !== 'all' && p.languageEn !== language) return false
    if (year === 'none' ? p.year !== null : year !== 'all' && p.year !== year) return false
    if (range && !range.test(p.currentPrice)) return false
    if (!words.length) return true
    if (asNumber) return Number(asNumber[1]) === p.no
    return words.every((w) => INDEX[i].includes(w))
  })
  const byTitle = (a, b) => foldText(a.officialTitle).localeCompare(foldText(b.officialTitle))
  const sorters = {
    no: (a, b) => a.no - b.no,
    year: (a, b) => (b.year ?? '0').localeCompare(a.year ?? '0') || a.no - b.no,
    priceAsc: (a, b) => a.currentPrice - b.currentPrice || a.no - b.no,
    priceDesc: (a, b) => b.currentPrice - a.currentPrice || a.no - b.no,
    title: byTitle,
  }
  return out.sort(sorters[sort] ?? sorters.no)
}
