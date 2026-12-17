// செம்மொழிச் செய்திமடல் — the institute's newsletter, one volume a year, shown
// in the Newsletter room (components/NewsletterRoom.jsx).
//
// Every issue's PDF is in public/News Letters 1-18/ (Tamil-News-Letter-N.pdf),
// read in the site's PDF reader and downloadable under that name.
//
// Every volume is described from the issue itself: Vol. 1–5 from their scans,
// Vol. 6–16 from their text (see the note above ISSUE_1), Vol. 17 from its press
// copy and Vol. 18 from the institute's 2024 record (chemmozhi2024.js). An issue
// without details would show PENDING until it is described.

const pad = (n) => String(n).padStart(2, '0')

const EDITORS_RECENT = [
  { role: { en: 'Chief Editor', ta: 'முதன்மை ஆசிரியர்' }, name: { en: 'Prof. R. Chandrasekaran', ta: 'பேராசிரியர் இரா. சந்திரசேகரன்' } },
  { role: { en: 'Editor', ta: 'ஆசிரியர்' }, name: { en: 'Dr. N. Periyasamy', ta: 'முனைவர் ந. பெரியசாமி' } },
  { role: { en: 'Design', ta: 'வடிவமைப்பு' }, name: { en: 'Thiru. K. Sankar', ta: 'திரு. க. சங்கர்' } },
]

// the artwork on each volume's gallery cover (public/ui/newsletter/covers)
const COVER_ART = [
  { en: 'Rock-cut shrines and monoliths', ta: 'குடைவரைக் கோயில்கள்' },
  { en: 'Riverside stone monuments', ta: 'ஆற்றங்கரைக் கற்கோயில்கள்' },
  { en: 'Sangam-age temple ruins', ta: 'சங்ககாலக் கோயில் எச்சங்கள்' },
  { en: 'Stone inscription tablet', ta: 'கல்வெட்டுப் பலகை' },
  { en: 'Portrait bust and temple garden', ta: 'உருவச்சிலையும் கோயில் தோட்டமும்' },
  { en: 'Temple vimanam', ta: 'கோயில் விமானம்' },
  { en: 'Thanjavur gopuram', ta: 'தஞ்சைக் கோபுரம்' },
  { en: 'Temple bull sculpture', ta: 'காளைச் சிற்பம்' },
  { en: 'Pillared mandapam', ta: 'தூண் மண்டபம்' },
  { en: 'Engraved stone inscriptions', ta: 'கல்வெட்டுகள்' },
  { en: 'Chola bronze', ta: 'சோழர் செப்புத் திருமேனி' },
  { en: 'Colonnaded temple corridor', ta: 'கோயில் பிரகாரம்' },
  { en: 'Palm-leaf manuscript', ta: 'ஓலைச்சுவடி' },
  { en: 'Temple complex', ta: 'கோயில் வளாகம்' },
  { en: 'Village shrine under trees', ta: 'மரநிழல் ஊர்க்கோயில்' },
  { en: 'Carved stone friezes', ta: 'கற்சிற்ப வரிசைகள்' },
  { en: 'Temple towers', ta: 'கோயில் கோபுரங்கள்' },
  { en: 'Standing bronze figure', ta: 'நின்ற திருமேனி' },
]

const PENDING = {
  en: 'This issue is part of the newsletter archive. Its contents and publication details are being added.',
  ta: 'இவ்விதழ் செய்திமடல் காப்பகத்தைச் சார்ந்தது. இதன் உள்ளடக்கமும் வெளியீட்டு விவரங்களும் விரைவில் சேர்க்கப்படும்.',
}

const ISSUE_17 = {
  period: {
    en: 'Thiruvalluvar Year 2054, Thai–Margazhi (January–December 2023)',
    ta: 'திருவள்ளுவர் ஆண்டு 2054, தை – மார்கழி (2023 சனவரி – திசம்பர்)',
  },
  year: 2023,
  published: { en: 'Released December 2024', ta: 'வெளியீடு: திசம்பர் 2024' },
  editors: EDITORS_RECENT,
  summary: {
    en: 'The seventeenth issue gathers the institute’s Tamil work and events of 2023: the Prime Minister’s release of CICT’s Braille classics and Tirukkural translations at Kashi Tamil Sangamam 2.0, ten new books released in New Delhi, the Bharatiya Bhasha Utsav, and a full year of workshops, seminars and refresher courses.',
    ta: '2023ஆம் ஆண்டில் நிறுவனம் ஆற்றிய தமிழ்ப் பணிகளையும் நடைபெற்ற அரிய நிகழ்வுகளையும் தாங்கி இப்பதினேழாவது இதழ் வெளிவருகிறது: காசித் தமிழ்ச் சங்கமம் 2.0இல் மாண்புமிகு பாரதப் பிரதமர் வெளியிட்ட பிரெய்லி நூல்களும் திருக்குறள் மொழிபெயர்ப்புகளும், புதுதில்லியில் வெளியிடப்பெற்ற பத்து நூல்கள், பாரத மொழிகளின் திருவிழா, பயிலரங்குகள், கருத்தரங்குகள், புத்தொளிப் பயிற்சி வகுப்புகள்.',
  },
  highlights: [
    {
      en: 'At Kashi Tamil Sangamam 2.0, Varanasi (17.12.2023), the Prime Minister, Thiru. Narendra Modi, released Braille editions of 41 Tamil classics and 5 grammar works, and Tirukkural translations in 15 languages.',
      ta: 'வாரணாசியில் நடைபெற்ற காசித் தமிழ்ச் சங்கமம் 2.0 தொடக்க விழாவில் (17.12.2023) மாண்புமிகு பாரதப் பிரதமர் திரு. நரேந்திர மோடி அவர்கள் 41 தமிழ்ச் செவ்விலக்கிய நூல்கள், 5 இலக்கண நூல்களின் பிரெய்லி பதிப்புகளையும் 15 மொழிகளில் திருக்குறள் மொழிபெயர்ப்புகளையும் வெளியிட்டார்.',
    },
    {
      en: 'The Union Education Minister, Thiru. Dharmendra Pradhan, released ten CICT books at Bharat Mandapam, New Delhi (29.07.2023), on the third anniversary of the National Education Policy.',
      ta: 'தேசியக் கல்விக் கொள்கையின் மூன்றாம் ஆண்டு விழாவில் (29.07.2023) புதுதில்லி பாரத மண்டபத்தில் மாண்புமிகு மத்தியக் கல்வி அமைச்சர் திரு. தர்மேந்திர பிரதான் அவர்கள் நிறுவனத்தின் பத்து நூல்களை வெளியிட்டார்.',
    },
    {
      en: 'Bharatiya Bhasha Utsav (28 September – 11 December 2023): “My Language, My Signature”, Thirumoolar Day, painting, essay and speech competitions, and Agathiyar Day.',
      ta: 'பாரத மொழிகளின் திருவிழா (2023 செப்டம்பர் 28 – திசம்பர் 11): “என் மொழி என் கையொப்பம்”, திருமூலர் நாள் விழா, ஓவிய, கட்டுரை, பேச்சுப் போட்டிகள், அகத்தியர் நாள் விழா.',
    },
    {
      en: 'Twenty workshops, three seminars and two refresher courses for scholars and teachers.',
      ta: 'ஆய்வாளர்களுக்கும் ஆசிரியர்களுக்கும் இருபது பயிலரங்குகள், மூன்று கருத்தரங்குகள், இரண்டு புத்தொளிப் பயிற்சி வகுப்புகள்.',
    },
    {
      en: 'Tirukkural now translated into 35 languages; Manimekalai in Sanskrit, Mongolian, Malay, Thai, Japanese and Chinese; an audio app for Tolkāppiyam’s Ezhuthathikaram.',
      ta: 'இதுவரை 35 மொழிகளில் திருக்குறள் மொழிபெயர்ப்பு; சமஸ்கிருதம், மங்கோலியம், மலாய், தாய், சப்பானியம், சீனம் ஆகிய மொழிகளில் மணிமேகலை; தொல்காப்பிய எழுத்ததிகாரத்திற்கு ஒலி வடிவ அலைபேசிச் செயலி.',
    },
  ],
  stats: [
    { value: '46', en: 'Braille editions', ta: 'பிரெய்லி பதிப்புகள்' },
    { value: '15', en: 'Tirukkural translations released', ta: 'திருக்குறள் மொழிபெயர்ப்புகள்' },
    { value: '20', en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { value: '3', en: 'Seminars', ta: 'கருத்தரங்குகள்' },
  ],
  contents: [
    { en: 'Bharatiya Bhasha Utsav', ta: 'பாரத மொழிகளின் திருவிழா' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'Seminars', ta: 'கருத்தரங்குகள்' },
    { en: 'Refresher courses', ta: 'புத்தொளிப் பயிற்சி வகுப்புகள்' },
    { en: 'Book fairs', ta: 'புத்தகக் காட்சிகள்' },
    { en: 'Kalaignar M. Karunanidhi Classical Tamil Award', ta: 'கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது' },
    { en: 'Research fellowships', ta: 'ஆய்வு உதவித்தொகைகள்' },
    { en: 'Kashi Tamil Sangamam 2.0', ta: 'காசித் தமிழ்ச் சங்கமம் 2.0' },
    { en: 'Agathiyar Day', ta: 'அகத்தியர் நாள் விழா' },
    { en: 'Books published in 2023', ta: '2023ஆம் ஆண்டில் வெளியிடப்பெற்ற நூல்கள்' },
  ],
}

const ISSUE_18 = {
  period: {
    en: 'Thiruvalluvar Year 2055, Thai–Margazhi (January–December 2024)',
    ta: 'திருவள்ளுவர் ஆண்டு 2055, தை – மார்கழி (2024 சனவரி – திசம்பர்)',
  },
  year: 2024,
  published: { en: 'Released June 2026', ta: 'வெளியீடு: சூன் 2026' },
  editors: EDITORS_RECENT,
  summary: {
    en: 'The eighteenth issue chronicles CICT’s academic work in 2024: the launch of PM e-Vidya CICT Tamil TV, new memoranda of understanding, the Bharatiya Bhasha Utsav, national seminars and workshops, new books and Braille volumes, and the institute’s mobile apps.',
    ta: '2024ஆம் ஆண்டில் நிறுவனம் ஆற்றிய கல்விப் பணிகளை இப்பதினெட்டாவது இதழ் பதிவுசெய்கிறது: பிஎம் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சி தொடக்கம், புரிந்துணர்வு ஒப்பந்தங்கள், பாரத மொழிகளின் திருவிழா, தேசியக் கருத்தரங்குகள், பயிலரங்குகள், புதிய நூல்கள், பிரெய்லி நூல்கள், நிறுவனக் கைபேசிச் செயலிகள்.',
  },
  highlights: [
    {
      en: 'PM e-Vidya CICT Tamil TV (Channel 34) launched by the Union Education Minister, Thiru. Dharmendra Pradhan, on 29.07.2024 — India’s first television channel dedicated to language education.',
      ta: 'மொழிக் கல்விக்கென்றே அமைந்த இந்தியாவின் முதல் தொலைக்காட்சியான பிஎம் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சியை (அலைவரிசை 34) மாண்புமிகு மத்தியக் கல்வி அமைச்சர் திரு. தர்மேந்திர பிரதான் அவர்கள் 29.07.2024 அன்று தொடங்கிவைத்தார்.',
    },
    {
      en: 'Memoranda of understanding with CIET–NCERT (29.07.2024), the Gandhigram Rural Institute (12.09.2024) and SRMIST, Kattankulathur (08.10.2024).',
      ta: 'சிஐஇடி–என்சிஇஆர்டி (29.07.2024), காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகம் (12.09.2024), எஸ்ஆர்எம் அறிவியல் தொழில்நுட்ப நிறுவனம், காட்டாங்குளத்தூர் (08.10.2024) ஆகியவற்றுடன் புரிந்துணர்வு ஒப்பந்தங்கள்.',
    },
    {
      en: 'Bharatiya Bhasha Utsav: nationwide essay and poetry competitions on “Many languages; one feeling”, with prizes presented at Raj Bhavan, Chennai (11.12.2024).',
      ta: 'பாரத மொழிகளின் திருவிழா: “மொழிகள் பல; உணர்வு ஒன்றே” என்ற பொருண்மையில் நாடு தழுவிய கட்டுரை, கவிதைப் போட்டிகள்; சென்னை ஆளுநர் மாளிகையில் பரிசளிப்பு (11.12.2024).',
    },
    {
      en: 'Three national seminars and twenty-five workshops; fourteen new books and forty-six Braille volumes; six CICT mobile apps.',
      ta: 'மூன்று தேசியக் கருத்தரங்குகள், இருபத்தைந்து பயிலரங்குகள்; பதினான்கு புதிய நூல்கள், நாற்பத்தாறு பிரெய்லி நூல்கள்; ஆறு நிறுவனக் கைபேசிச் செயலிகள்.',
    },
  ],
  stats: [
    { value: '3', en: 'National seminars', ta: 'தேசியக் கருத்தரங்குகள்' },
    { value: '25', en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { value: '14', en: 'Books', ta: 'நூல்கள்' },
    { value: '46', en: 'Braille volumes', ta: 'பிரெய்லி நூல்கள்' },
    { value: '6', en: 'Mobile apps', ta: 'கைபேசிச் செயலிகள்' },
  ],
  contents: [
    { en: 'PM e-Vidya CICT Tamil TV', ta: 'பிஎம் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சி' },
    { en: 'Memoranda of understanding', ta: 'புரிந்துணர்வு ஒப்பந்தங்கள்' },
    { en: 'Bharatiya Bhasha Utsav', ta: 'பாரத மொழிகளின் திருவிழா' },
    { en: 'National seminars', ta: 'தேசியக் கருத்தரங்குகள்' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'Publications and Braille books', ta: 'வெளியீடுகளும் பிரெய்லி நூல்களும்' },
    { en: 'Mobile apps', ta: 'கைபேசிச் செயலிகள்' },
  ],
}

// Volumes 1–16, described from the issues themselves: Vol. 1–5 from their
// scanned covers, contents and reports, Vol. 6–16 from their text (decoded from
// legacy Tamil fonts by scripts/legacy_tamil). Periods and release dates are as
// printed on each issue's front page; editors as printed in its masthead.

const EDITORS_EARLY = [
  { role: { en: 'Editor', ta: 'ஆசிரியர்' }, name: { en: 'Prof. K. Ramasamy', ta: 'பேராசிரியர் க. இராமசாமி' } },
  {
    role: { en: 'Associate Editors', ta: 'இணையாசிரியர்கள்' },
    name: {
      en: 'Prof. I. Sundaramoorthy, Dr. Ire. Kumaran, Dr. N. Aranamuruval',
      ta: 'பேராசிரியர் இ. சுந்தரமூர்த்தி, முனைவர் இரெ. குமரன், முனைவர் ந. அரணமுறுவல்',
    },
  },
]
const EDITORS_MOHAN = [
  { role: { en: 'Chief Editor', ta: 'முதன்மை ஆசிரியர்' }, name: { en: 'Prof. S. Mohan', ta: 'பேராசிரியர் ச. மோகன்' } },
  ...EDITORS_EARLY,
]
const EDITORS_REVIVED = [EDITORS_RECENT[0]]

const RELEASED = {
  2020: { en: 'Released December 2020', ta: 'வெளியீடு: திசம்பர் 2020' },
  2021: { en: 'Released July 2021', ta: 'வெளியீடு: சூலை 2021' },
  2024: { en: 'Released December 2024', ta: 'வெளியீடு: திசம்பர் 2024' },
}

const WORKSHOPS = { en: 'Workshops', ta: 'பயிலரங்குகள்' }
const SEMINARS = { en: 'Seminars', ta: 'கருத்தரங்குகள்' }

const ISSUE_1 = {
  period: {
    en: 'Thiruvalluvar Year 2037 Maasi – 2039 Chithirai (March 2006 – May 2008)',
    ta: 'திருவள்ளுவர் ஆண்டு 2037 மாசி – 2039 சித்திரை (2006 மார்ச் – 2008 மே)',
  },
  year: 2008,
  pages: 60,
  editors: EDITORS_EARLY,
  summary: {
    en: 'The first issue records how Tamil became India’s first classical language and how the institute began: the Centre of Excellence for Classical Tamil, set up within the Central Institute of Indian Languages in March 2006, its first projects and meetings, and the inauguration of the Central Institute of Classical Tamil in Chennai on 18 August 2007.',
    ta: 'தமிழ் இந்தியாவின் முதல் செம்மொழியாக அறிவிக்கப்பெற்றதையும் நிறுவனம் தோன்றிய வரலாற்றையும் இம்முதல் இதழ் பதிவுசெய்கிறது: 2006 மார்ச்சில் இந்திய மொழிகளின் நடுவண் நிறுவனத்தில் அமைந்த செம்மொழித் தமிழ் உயராய்வு மையம், அதன் முதன்மைத் திட்டப்பணிகள், கூட்டங்கள், 2007 ஆகஸ்ட் 18அன்று சென்னையில் நடைபெற்ற செம்மொழித் தமிழாய்வு மத்திய நிறுவனத் தொடக்க விழா.',
  },
  highlights: [
    {
      en: 'The institute was inaugurated at Kalaivanar Arangam, Chennai, on 18.08.2007, presided over by the Chief Minister, Kalaignar M. Karunanidhi, with the Union Minister for Human Resource Development, Thiru. Arjun Singh.',
      ta: 'மாண்புமிகு தமிழக முதலமைச்சர் கலைஞர் மு. கருணாநிதி அவர்கள் தலைமையில், மாண்புமிகு மனிதவள மேம்பாட்டுத் துறை அமைச்சர் திரு. அர்ஜுன் சிங் அவர்கள் கலந்துகொள்ள, 18.08.2007 அன்று சென்னைக் கலைவாணர் அரங்கில் நிறுவனத் தொடக்க விழா நடைபெற்றது.',
    },
    {
      en: 'At the Chief Minister’s request, the Union Minister announced the Tolkāppiyar national award and two Kural Peedam international awards of ₹5 lakh each, and five young-scholar awards of ₹1 lakh each.',
      ta: 'முதலமைச்சரின் வேண்டுகோளுக்கு இணங்க, தலா ஐந்து லட்சம் ரூபாய் மதிப்புள்ள தொல்காப்பியர் தேசிய விருது ஒன்று, குறள்பீடம் பன்னாட்டு விருது இரண்டு, தலா ஒரு லட்சம் ரூபாய் மதிப்புள்ள இளம் அறிஞர் விருது ஐந்து ஆகியவற்றை நடுவண் அமைச்சர் அறிவித்தார்.',
    },
    {
      en: 'Prof. Udaya Narayana Singh on the schemes for developing classical Tamil, Prof. K. Vellaivaranan on the age of Tolkāppiyar, and a note on early inscriptions.',
      ta: 'செம்மொழித் தமிழ் வளர்ச்சித் திட்டங்கள் குறித்துப் பேராசிரியர் உதய நாராயண சிங், தொல்காப்பியர் காலம் குறித்துப் பேராசிரியர் க. வெள்ளைவாரணன் ஆகியோரின் கட்டுரைகள்; முற்காலக் கல்வெட்டுகள் பற்றிய குறிப்பு.',
    },
    {
      en: 'Reports on the Tamil Language Development Board, workshops, international and national seminars, Dr. U. Ve. Swaminatha Iyer’s birth anniversary, research fellowships, award rules and grants for short-term projects.',
      ta: 'தமிழ் மொழி மேம்பாட்டு வாரியம், பயிலரங்குகள், பன்னாட்டு, தேசியக் கருத்தரங்குகள், டாக்டர் உ.வே.சா. பிறந்த நாள் விழா, ஆய்வு உதவித்தொகை, விருது நெறிமுறைகள், குறுகிய காலத் திட்டப்பணிகளுக்கான நிதியுதவி ஆகியவை பற்றிய செய்திகள்.',
    },
  ],
  contents: [
    { en: 'Classical status for Tamil', ta: 'செம்மொழித் தகுதி' },
    { en: 'Editorial', ta: 'ஆசிரியர் உரை' },
    { en: 'Tamil Language Development Board', ta: 'தமிழ் மொழி மேம்பாட்டு வாரியம்' },
    { en: 'Primary projects', ta: 'முதன்மைத் திட்டப்பணிகள்' },
    { en: 'The age of Tolkāppiyar', ta: 'தொல்காப்பியர் காலம்' },
    { en: 'Inauguration of the institute', ta: 'நிறுவனத் தொடக்க விழா' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'International and national seminars', ta: 'பன்னாட்டு, தேசியக் கருத்தரங்குகள்' },
    { en: 'Research fellowships', ta: 'ஆய்வு உதவித்தொகை' },
    { en: 'Awards: rules', ta: 'விருதுகள்: நெறிமுறைகள்' },
  ],
}

const ISSUE_2 = {
  period: {
    en: 'Thiruvalluvar Year 2039, Chithirai–Margazhi (May–December 2008)',
    ta: 'திருவள்ளுவர் ஆண்டு 2039, சித்திரை – மார்கழி (2008 மே – திசம்பர்)',
  },
  year: 2008,
  pages: 32,
  editors: EDITORS_EARLY,
  summary: {
    en: 'The second issue marks the centre’s change into an autonomous institute: from 19 May 2008 it became the Central Institute of Classical Tamil, Chennai, whose office the Chief Minister opened on 30 June 2008. It also covers the Kalaignar M. Karunanidhi Classical Tamil endowment, the first meetings of the institute’s governing bodies, and essays on Parithimar Kalaignar, the first printed Tirukkural and C. W. Thamotharampillai.',
    ta: 'செம்மொழித் தமிழ் உயராய்வு மையம் தனி நிறுவனமாக மலர்ந்ததை இவ்விரண்டாம் இதழ் பதிவுசெய்கிறது: 2008 மே 19 முதல் அது சென்னையில் செம்மொழித் தமிழாய்வு மத்திய நிறுவனமாக இயங்கத் தொடங்கியது; 2008 சூன் 30அன்று முதலமைச்சர் அதன் அலுவலகத்தைத் திறந்துவைத்தார். கலைஞர் மு. கருணாநிதி செம்மொழி அறக்கட்டளை, ஐம்பெருங்குழு, எண்பேராயக் கூட்டங்கள், பரிதிமாற்கலைஞர், திருக்குறள் முதல் பதிப்பு, சி.வை. தாமோதரம் பிள்ளை பற்றிய கட்டுரைகள் ஆகியவற்றையும் இவ்விதழ் தாங்கியுள்ளது.',
  },
  highlights: [
    {
      en: 'From 19.05.2008 the Centre of Excellence for Classical Tamil became an autonomous institute in Chennai; the Tamil Nadu government renovated the “Palar” building on Kamarajar Salai for it and allotted 17 acres at Perumbakkam.',
      ta: '19.05.2008 முதல் செம்மொழித் தமிழ் உயராய்வு மையம் சென்னையில் தனி நிறுவனமாக இயங்கத் தொடங்கியது; தமிழக அரசு காமராசர் சாலையிலுள்ள ‘பாலாறு’ இல்லத்தைச் சீரமைத்து வழங்கியதோடு பெரும்பாக்கத்தில் 17 ஏக்கர் நிலமும் ஒதுக்கியது.',
    },
    {
      en: 'The Chief Minister, Kalaignar M. Karunanidhi, opened the institute’s office on 30.06.2008, with the Finance Minister, Prof. K. Anbazhagan, presiding.',
      ta: 'மாண்புமிகு தமிழக முதலமைச்சர் கலைஞர் மு. கருணாநிதி அவர்கள் 30.06.2008 அன்று நிறுவன அலுவலகத்தைத் திறந்துவைத்தார்; நிதியமைச்சர் பேராசிரியர் க. அன்பழகன் அவர்கள் தலைமை தாங்கினார்.',
    },
    {
      en: 'The Kalaignar M. Karunanidhi Classical Tamil endowment, the meetings of the governing bodies (Aimperunkuzhu and Enperayam), the selection of research fellows, and a search tool for manuscripts.',
      ta: 'கலைஞர் மு. கருணாநிதி செம்மொழி அறக்கட்டளை, ஐம்பெருங்குழு, எண்பேராயக் கூட்டங்கள், ஆய்வு உதவித்தொகைக்கான தேர்வுக் குழுக் கூட்டம், சுவடிகள் தேடுபொறி.',
    },
    {
      en: 'Parithimar Kalaignar’s “Tamil, a high classical language”; Prof. I. Sundaramoorthy on the first edition of the Tirukkural; Thani Nayagam Adigal on the heroic ideal in Sangam literature; Prof. A. Pandurangan on C. W. Thamotharampillai, pioneer editor of the old classics.',
      ta: 'பரிதிமாற்கலைஞரின் ‘தமிழ் உயர்தனிச் செம்மொழி’; திருக்குறள் முதல் பதிப்பு குறித்துப் பேராசிரியர் இ. சுந்தரமூர்த்தி; சங்க இலக்கியத்தில் விரிவாகும் ஆளுமையின் இயல்பு குறித்துத் தனிநாயக அடிகள்; பழந்தமிழ் இலக்கியப் பதிப்பு முன்னோடி சி.வை. தாமோதரம் பிள்ளை குறித்துப் பேராசிரியர் அ. பாண்டுரங்கன்.',
    },
  ],
  contents: [
    { en: 'Message from Thiru. Arjun Singh', ta: 'வாழ்த்துச் செய்தி – திரு. அர்ஜுன் சிங்' },
    { en: 'Opening of the institute’s office', ta: 'அலுவலகத் திறப்பு விழா' },
    { en: 'Kalaignar M. Karunanidhi Classical Tamil endowment', ta: 'கலைஞர் மு. கருணாநிதி செம்மொழி அறக்கட்டளை' },
    { en: 'Governing bodies', ta: 'ஐம்பெருங்குழு, எண்பேராயம்' },
    { en: 'The first edition of the Tirukkural', ta: 'திருக்குறள் முதல் பதிப்பு' },
    { en: 'Research fellowships', ta: 'ஆய்வு உதவித்தொகை' },
    { en: 'Manuscript search tool', ta: 'சுவடிகள் தேடுபொறி' },
    { en: 'C. W. Thamotharampillai', ta: 'சி.வை. தாமோதரம் பிள்ளை' },
  ],
}

const ISSUE_3 = {
  period: {
    en: 'Thiruvalluvar Year 2040, Thai–Aani (January–June 2009)',
    ta: 'திருவள்ளுவர் ஆண்டு 2040, தை – ஆனி (2009 சனவரி – சூன்)',
  },
  year: 2009,
  pages: 52,
  editors: EDITORS_MOHAN,
  summary: {
    en: 'The third issue, the first under chief editor Prof. S. Mohan, sets out the institute’s aims and reports its workshops and seminars of early 2009, with Arignar Anna on the Tirukkural, V. I. Subramoniam on the art of editing, K. Rajan on the Porunthal excavation, and tributes to Kamil Zvelebil and V. I. Subramoniam.',
    ta: 'முதன்மை ஆசிரியர் பேராசிரியர் ச. மோகன் அவர்களின் பொறுப்பில் வெளிவந்த முதல் இதழான இம்மூன்றாம் இதழ், நிறுவனத்தின் நோக்கங்களை எடுத்துரைத்து, 2009 முற்பகுதியில் நடைபெற்ற பயிலரங்குகளையும் கருத்தரங்குகளையும் பதிவுசெய்கிறது; திருக்குறள் குறித்து அறிஞர் அண்ணா, பதிப்புக்கலை குறித்து வ.அய். சுப்பிரமணியம், பொருந்தல் அகழாய்வு குறித்துக் கா. இராஜன் ஆகியோரின் கட்டுரைகளும் கமில் சுவலபில், வ.அய். சுப்பிரமணியம் ஆகியோருக்கான இரங்கல் செய்திகளும் இடம்பெற்றுள்ளன.',
  },
  highlights: [
    {
      en: 'The institute’s aims: critical editions of 41 ancient Tamil works, their translation into English and other Indian and European languages, teaching classical Tamil online, a historical grammar, and a digital library for ancient Tamil studies.',
      ta: 'நிறுவனத்தின் நோக்கங்கள்: 41 பழந்தமிழ் நூல்களின் செம்பதிப்புகள், அவற்றை ஆங்கிலத்திலும் பிற இந்திய, ஐரோப்பிய மொழிகளிலும் மொழிபெயர்த்தல், இணையவழிச் செம்மொழித் தமிழ்க் கற்பித்தல், வரலாற்றுமுறைத் தமிழ் இலக்கணம், பழந்தமிழ் ஆய்வுக்கான மின் நூலகம்.',
    },
    {
      en: 'A message from Prof. V. C. Kulandaisamy and Arignar Anna’s essay “Service to the Tirukkural”.',
      ta: 'பேராசிரியர் வா.செ. குழந்தைசாமி அவர்களின் வாழ்த்துச் செய்தி; அறிஞர் அண்ணாவின் ‘திருக்குறள் திருப்பணி’.',
    },
    {
      en: 'Prof. K. Rajan’s report on the Porunthal excavation in Theni district; beads found there appear on the cover.',
      ta: 'தேனி மாவட்டப் பொருந்தல் அகழாய்வு குறித்துப் பேராசிரியர் கா. இராஜன் அவர்களின் கட்டுரை; அங்குக் கிடைத்த மணிகள் அட்டையில் இடம்பெற்றுள்ளன.',
    },
    {
      en: 'Tributes to Prof. Kamil V. Zvelebil and Prof. V. I. Subramoniam.',
      ta: 'பேராசிரியர் கமில் வாச்லாவ் சுவலபில், பேராசிரியர் வ.அய். சுப்பிரமணியம் ஆகியோருக்கு இரங்கல் செய்திகள்.',
    },
  ],
  contents: [
    { en: 'Message from Prof. V. C. Kulandaisamy', ta: 'வாழ்த்துச் செய்தி – பேராசிரியர் வா.செ. குழந்தைசாமி' },
    { en: 'Service to the Tirukkural – Arignar Anna', ta: 'திருக்குறள் திருப்பணி – அறிஞர் அண்ணா' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'The art of editing – V. I. Subramoniam', ta: 'பதிப்புக்கலை – வ.அய். சுப்பிரமணியம்' },
    { en: 'Seminars', ta: 'கருத்தரங்குகள்' },
    { en: 'The Porunthal excavation – K. Rajan', ta: 'பொருந்தல் அகழாய்வு – கா. இராஜன்' },
    { en: 'Obituaries', ta: 'இரங்கல் செய்திகள்' },
  ],
}

const ISSUE_4 = {
  period: {
    en: 'Thiruvalluvar Year 2040, Aadi–Margazhi (July–December 2009)',
    ta: 'திருவள்ளுவர் ஆண்டு 2040, ஆடி – மார்கழி (2009 சூலை – திசம்பர்)',
  },
  year: 2009,
  pages: 52,
  editors: EDITORS_MOHAN,
  summary: {
    en: 'The fourth issue announces the Kalaignar M. Karunanidhi Classical Tamil Award and its rules, lists the classical Tamil award winners, reports the half-year’s workshops and seminars, and carries essays on prehistoric Thanjavur, the ancient Tamils’ overseas contacts and Tamil’s links with Australian Aboriginal languages.',
    ta: 'கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருதையும் அதன் நெறிமுறைகளையும் இந்நான்காம் இதழ் அறிவிக்கிறது; செம்மொழி விருதாளர்கள், அரையாண்டில் நடைபெற்ற பயிலரங்குகள், கருத்தரங்குகள் ஆகியவற்றோடு தஞ்சாவூரின் வரலாற்றுக்கு முந்தைய மாந்தர், பண்டைத் தமிழரின் அயல்நாட்டுத் தொடர்புகள், தமிழும் ஆத்திரேலியப் பழங்குடி மக்கள் மொழிகளும் ஆகிய கட்டுரைகளையும் தாங்கியுள்ளது.',
  },
  highlights: [
    {
      en: 'On 24.07.2008 the Chief Minister, Kalaignar M. Karunanidhi, gave ₹1 crore of his own money to found the Kalaignar M. Karunanidhi Classical Tamil Research Endowment.',
      ta: 'மாண்புமிகு தமிழக முதலமைச்சர் கலைஞர் மு. கருணாநிதி அவர்கள் 24.07.2008 அன்று தம் சொந்தப் பணத்திலிருந்து ஒரு கோடி ரூபாய் அளித்துக் ‘கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழாராய்ச்சி அறக்கட்டளை’யை நிறுவினார்.',
    },
    {
      en: 'Its annual award — ₹10 lakh, a citation and a panchaloha memento bearing Kalaignar’s image — honours work in fields from archaeology, epigraphy and linguistics to translation, music, sculpture and cinema, and is presented on 3 June, Kalaignar’s birthday.',
      ta: 'ஆண்டுதோறும் வழங்கப்படும் இவ்விருது பத்து லட்சம் ரூபாய், பாராட்டுச் சான்றிதழ், கலைஞர் உருவம் பொறித்த ஐம்பொன் நினைவுப் பரிசு ஆகியவற்றைக் கொண்டது; தொல்லியல், கல்வெட்டியல், மொழியியல் முதல் மொழிபெயர்ப்பு, இசை, சிற்பம், திரைப்படம் வரையிலான துறைகளுக்கு, கலைஞர் பிறந்த நாளான சூன் 3அன்று வழங்கப்படும்.',
    },
    {
      en: 'Essays on prehistoric people in Thanjavur, K. K. Pillai on the ancient Tamils’ foreign contacts, P. Ramanathan on Tamil and Australian Aboriginal languages, and Manonmani on agriculture (“Erinri amaiyathu ulagu”).',
      ta: 'தஞ்சாவூரில் வரலாற்றுக் காலத்துக்கு முந்தைய மாந்தர்; பண்டைய தமிழரின் அயல்நாட்டுத் தொடர்புகள் – கே.கே. பிள்ளை; தமிழும் ஆத்திரேலியப் பழங்குடி மக்கள் மொழிகளும் – பி. இராமநாதன்; ஏரின்றி அமையாது உலகு – மனோன்மணி.',
    },
    {
      en: 'The cover shows Sangam-age gold rings found on the banks of the Amaravathi at Karur.',
      ta: 'கரூர் அமராவதி ஆற்றங்கரையில் கண்டெடுக்கப்பெற்ற சங்ககாலப் பொன் ஆழிகள் அட்டையில் இடம்பெற்றுள்ளன.',
    },
  ],
  contents: [
    { en: 'Editorial', ta: 'ஆசிரியர் உரை' },
    { en: 'Kalaignar M. Karunanidhi Classical Tamil Award', ta: 'கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது' },
    { en: 'Meetings', ta: 'கூட்டங்கள்' },
    { en: 'Prehistoric people in Thanjavur', ta: 'தஞ்சாவூரில் வரலாற்றுக் காலத்துக்கு முந்தைய மாந்தர்' },
    { en: 'The ancient Tamils’ foreign contacts', ta: 'பண்டைய தமிழரின் அயல்நாட்டுத் தொடர்புகள்' },
    { en: 'Classical Tamil award winners', ta: 'செம்மொழி விருதாளர்கள்' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'Tamil and Australian Aboriginal languages', ta: 'தமிழும் ஆத்திரேலியப் பழங்குடி மக்கள் மொழிகளும்' },
    { en: 'Seminars', ta: 'கருத்தரங்குகள்' },
  ],
}

const ISSUE_5 = {
  period: {
    en: 'Thiruvalluvar Year 2041, Thai–Aani (January–June 2010)',
    ta: 'திருவள்ளுவர் ஆண்டு 2041, தை – ஆனி (2010 சனவரி – சூன்)',
  },
  year: 2010,
  pages: 68,
  editors: [...EDITORS_MOHAN, EDITORS_RECENT[2]],
  summary: {
    en: 'The fifth issue covers the World Classical Tamil Conference in Coimbatore (23–27 June 2010), where the President presented the 2009 Kalaignar M. Karunanidhi Classical Tamil Award to Prof. Asko Parpola and the institute ran a twelve-day exhibition, together with the half-year’s workshops and seminars and Kalaignar’s address on ancient Tamil water management.',
    ta: 'கோவையில் நடைபெற்ற உலகத் தமிழ்ச் செம்மொழி மாநாட்டை (2010 சூன் 23–27) இவ்வைந்தாம் இதழ் பதிவுசெய்கிறது: 2009ஆம் ஆண்டுக்கான கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருதைக் குடியரசுத் தலைவர் பேராசிரியர் அஸ்கோ பர்ப்போலாவுக்கு வழங்கினார்; நிறுவனம் பன்னிரண்டு நாள் கண்காட்சி அரங்கம் அமைத்தது. அரையாண்டின் பயிலரங்குகள், கருத்தரங்குகள், பண்டைத் தமிழர் நீர்மேலாண்மை குறித்த கலைஞர் உரை ஆகியவையும் இடம்பெற்றுள்ளன.',
  },
  highlights: [
    {
      en: 'At the conference’s opening on 23.06.2010, the President, Tmt. Pratibha Devisingh Patil, presented the 2009 Kalaignar M. Karunanidhi Classical Tamil Award — ₹10 lakh, a citation and a Thiruvalluvar statue — to Prof. Asko Parpola of the University of Helsinki.',
      ta: '23.06.2010 அன்று மாநாட்டுத் தொடக்க விழாவில் மேதகு குடியரசுத் தலைவர் திருமதி பிரதிபா தேவிசிங் பாட்டீல் அவர்கள் 2009ஆம் ஆண்டுக்கான கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருதை — பத்து லட்சம் ரூபாய், பாராட்டுச் சான்றிதழ், திருவள்ளுவர் சிலை — பின்லாந்து ஹெல்சின்கி பல்கலைக்கழகப் பேராசிரியர் அஸ்கோ பர்ப்போலா அவர்களுக்கு வழங்கினார்.',
    },
    {
      en: 'On 25.06.2010 Prof. Parpola gave the endowment lecture, “The Indus script problem: a Dravidian solution”.',
      ta: '25.06.2010 அன்று ‘சிந்துவெளி எழுத்துச் சிக்கல் – திராவிடத் தீர்வு’ என்னும் பொருளில் பேராசிரியர் அஸ்கோ பர்ப்போலா அறக்கட்டளைச் சொற்பொழிவாற்றினார்.',
    },
    {
      en: 'The institute’s exhibition at the conference drew about two lakh visitors and fifty thousand schoolchildren in twelve days, showing Indus signs, finds from Porunthal, the manuscript search software and online classical Tamil teaching.',
      ta: 'மாநாட்டில் பன்னிரண்டு நாள் நடைபெற்ற நிறுவனக் கண்காட்சியை ஏறக்குறைய இரண்டு லட்சம் பொதுமக்களும் ஐம்பதாயிரம் பள்ளி மாணவர்களும் கண்டுகளித்தனர்; சிந்துவெளி எழுத்துகள், பொருந்தல் அகழாய்வுப் பொருள்கள், சுவடிகள் தேடுபொறி, இணையவழிச் செம்மொழிக் கல்வி ஆகியவை காட்சிப்படுத்தப்பட்டன.',
    },
    {
      en: 'Kalaignar on ancient Tamil water management, Prof. M. Shanmugam Pillai on textual variants, T. P. Meenakshisundaranar on the history of Tolkāppiyam research, and Prof. K. Anbazhagan on the antiquity of Tamil medicine.',
      ta: 'பண்டைத் தமிழர் நீர்மேலாண்மை – கலைஞர் உரை; பாடவேறுபாடுகள் – பேராசிரியர் மு. சண்முகம் பிள்ளை; தொல்காப்பிய ஆராய்ச்சி வரலாறு – பேராசிரியர் தெ.பொ. மீனாட்சிசுந்தரனார்; தமிழ் மருத்துவத்தின் தொன்மையும் தனித்தன்மையும் – பேராசிரியர் க. அன்பழகன் உரை.',
    },
  ],
  contents: [
    { en: 'Ancient Tamil water management – Kalaignar', ta: 'பண்டைத் தமிழர் நீர்மேலாண்மை – கலைஞர் உரை' },
    { en: 'Workshops', ta: 'பயிலரங்குகள்' },
    { en: 'Textual variants', ta: 'பாடவேறுபாடுகள்' },
    { en: 'Seminars', ta: 'கருத்தரங்குகள்' },
    { en: 'History of Tolkāppiyam research', ta: 'தொல்காப்பிய ஆராய்ச்சி வரலாறு' },
    { en: 'Antiquity of Tamil medicine', ta: 'தமிழ் மருத்துவத்தின் தொன்மையும் தனித்தன்மையும்' },
    { en: 'Kalaignar M. Karunanidhi Classical Tamil Award', ta: 'கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது' },
    { en: 'Exhibition at the World Classical Tamil Conference', ta: 'உலகத் தமிழ்ச் செம்மொழி மாநாடு கண்காட்சி அரங்கம்' },
  ],
}

const ISSUE_6 = {
  period: {
    en: 'Thiruvalluvar Year 2041, Aadi–Margazhi (July–December 2010)',
    ta: 'திருவள்ளுவர் ஆண்டு 2041, ஆடி – மார்கழி (2010 சூலை – திசம்பர்)',
  },
  year: 2010,
  published: RELEASED[2020],
  pages: 33,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'With this sixth issue the newsletter resumed in December 2020 under Prof. R. Chandrasekaran, looking back to July–December 2010: nine seminars, twelve ten-day workshops, and the Chief Minister’s visit to the institute’s research library at Fort St. George.',
    ta: 'பேராசிரியர் இரா. சந்திரசேகரன் அவர்களின் முயற்சியால் 2020 திசம்பரில் மீண்டும் வெளிவரத் தொடங்கிய செய்திமடலின் இவ்வாறாம் இதழ் 2010 சூலை – திசம்பர் காலத்தைப் பதிவுசெய்கிறது: ஒன்பது கருத்தரங்குகள், பன்னிரண்டு பத்து நாள் பயிலரங்குகள், புனித ஜார்ஜ் கோட்டையிலுள்ள நிறுவன ஆய்வு நூலகத்துக்கு முதலமைச்சர் வருகை.',
  },
  highlights: [
    {
      en: 'The director’s note of 2020 sets out the institute’s plans: at least five books a month, a renewed website, a stronger publications division, a Chemmozhi research journal, and a move from rented premises into a building of its own.',
      ta: 'திங்கள்தோறும் குறைந்தது ஐந்து நூல்கள் வெளியிடுதல், நிறுவன இணையத்தளத்தைப் புத்தாக்கம் செய்தல், பதிப்புத்துறையைக் கட்டமைத்தல், செம்மொழி ஆய்விதழ் தொடங்குதல், வாடகைக் கட்டடத்திலிருந்து சொந்தக் கட்டடத்துக்கு மாறுதல் ஆகிய திட்டங்களை 2020இல் எழுதப்பெற்ற இயக்குநர் உரை எடுத்துரைக்கிறது.',
    },
    {
      en: 'The Chief Minister, Kalaignar M. Karunanidhi, visited the institute’s Pavendar Classical Tamil Research Library at Fort St. George on 16.08.2010.',
      ta: 'மாண்புமிகு தமிழக முதலமைச்சர் கலைஞர் அவர்கள் 16.08.2010 அன்று புனித ஜார்ஜ் கோட்டையில் அமைந்துள்ள நிறுவனத்தின் பாவேந்தர் செம்மொழித் தமிழாய்வு நூலகத்தைப் பார்வையிட்டார்.',
    },
    {
      en: 'Seminars included “Society in Sangam literature” at Scott Christian College, Nagercoil (21–23.10.2010), the Chera poets at Kerala University College, and problems of translation at Tamil University, Thanjavur.',
      ta: 'நாகர்கோவில் ஸ்காட் கிறித்தவக் கல்லூரியில் ‘சங்க இலக்கியம் காட்டும் சமுதாயம்’ (21–23.10.2010), கேரளப் பல்கலைக்கழகக் கல்லூரியில் சேரநாட்டுப் புலவர்கள், தஞ்சைத் தமிழ்ப் பல்கலைக்கழகத்தில் மொழிபெயர்ப்புச் சிக்கல்கள் முதலிய கருத்தரங்குகள்.',
    },
    {
      en: 'Ten-day workshops on Tolkāppiyam, Pāṇiniyam and Tolkāppiyam (University of Madras, 13–22.12.2010), the Cilappatikāram at Poompuhar, archaeology, and Sangam-age Tamilakam (Pudukkottai, 5–14.12.2010).',
      ta: 'தொல்காப்பியம், பாணினீயமும் தொல்காப்பியமும் (சென்னைப் பல்கலைக்கழகம், 13–22.12.2010), பூம்புகாரில் சிலப்பதிகாரம், தொல்லியல், சங்ககாலத் தமிழகம் (புதுக்கோட்டை, 5–14.12.2010) முதலிய பத்து நாள் பயிலரங்குகள்.',
    },
  ],
  stats: [
    { value: '9', ...SEMINARS },
    { value: '12', ...WORKSHOPS },
  ],
}

const ISSUE_7 = {
  period: {
    en: 'Thiruvalluvar Year 2042, Thai–Margazhi (January–December 2011)',
    ta: 'திருவள்ளுவர் ஆண்டு 2042, தை – மார்கழி (2011 சனவரி – திசம்பர்)',
  },
  year: 2011,
  published: RELEASED[2020],
  pages: 49,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The seventh issue covers 2011: the Presidential awards for Classical Tamil, presented in New Delhi, a seminar on the women of the Sangam age, the institute’s weekly research circle, twenty-one seminars and nineteen workshops, and a tribute to Prof. Karthigesu Sivathamby.',
    ta: '2011ஆம் ஆண்டை இவ்வேழாம் இதழ் பதிவுசெய்கிறது: புதுதில்லியில் வழங்கப்பெற்ற செம்மொழித் தமிழுக்கான குடியரசுத் தலைவர் விருதுகள், சங்ககால மகளிர் கருத்தரங்கம், வாரந்தோறும் நடைபெறும் செம்மொழி ஆய்வு வட்டம், இருபத்தொரு கருத்தரங்குகள், பத்தொன்பது பயிலரங்குகள், பேராசிரியர் கார்த்திகேசு சிவத்தம்பிக்கு இரங்கல்.',
  },
  highlights: [
    {
      en: 'The Presidential awards for Classical Tamil — the Tolkāppiyar Award, the Kural Peedam Award and the Young Scholar awards — for 2005–06, 2006–07 and 2007–08 were presented in New Delhi on 06.05.2011.',
      ta: '2005–06, 2006–07, 2007–08 ஆண்டுகளுக்கான செம்மொழித் தமிழுக்கான குடியரசுத் தலைவர் விருதுகள் — தொல்காப்பியர் விருது, குறள்பீட விருது, இளம் அறிஞர் விருது — 06.05.2011 அன்று புதுதில்லியில் வழங்கப்பெற்றன.',
    },
    {
      en: 'The seminar “Women of the Sangam age” was opened by Tmt. D. Purandeswari, former Union Minister of State for Human Resource Development; the weekly “Chemmozhi Research Circle” brought papers from many disciplines.',
      ta: '‘சங்ககால மகளிர்’ கருத்தரங்கை நடுவண் மனிதவள மேம்பாட்டு அமைச்சகத்தின் முன்னாள் இணை அமைச்சர் திருமதி ட. புரந்தேசுவரி அவர்கள் தொடங்கிவைத்தார்; வாரந்தோறும் நடைபெற்ற ‘செம்மொழி ஆய்வு வட்டம்’ பல்துறை ஆய்வுகளை அரங்கேற்றியது.',
    },
    {
      en: 'Workshops on Sangam editions and the history of their study (Annamalai University, 3–12.01.2011), the Maṇimēkalai, the Tirukkuṟaḷ and its commentaries, and ancient religion (PILC, Puducherry).',
      ta: 'சங்க இலக்கியப் பதிப்புகளும் ஆய்வு வரலாறும் (அண்ணாமலைப் பல்கலைக்கழகம், 3–12.01.2011), மணிமேகலை, திருக்குறளும் உரைகளும், பண்டைய சமயம் (புதுவை மொழியியல் பண்பாட்டு நிறுவனம்) முதலிய பயிலரங்குகள்.',
    },
    {
      en: 'A tribute to Prof. Karthigesu Sivathamby, who died in Colombo on 06.07.2011.',
      ta: '06.07.2011 அன்று கொழும்பில் மறைந்த பேராசிரியர் கார்த்திகேசு சிவத்தம்பி அவர்களுக்கு இரங்கல்.',
    },
  ],
  stats: [
    { value: '21', ...SEMINARS },
    { value: '19', ...WORKSHOPS },
  ],
}

const ISSUE_8 = {
  period: {
    en: 'Thiruvalluvar Year 2043, Thai–Aani (January–June 2012)',
    ta: 'திருவள்ளுவர் ஆண்டு 2043, தை – ஆனி (2012 சனவரி – சூன்)',
  },
  year: 2012,
  published: RELEASED[2020],
  pages: 49,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The eighth issue covers January–June 2012, when the institute worked through twelve divisions and ten major projects: it reports the seminars, workshops and consultations it funded, carries V. Sp. Manickanar’s essay on akam poetics, and reports on the Kodumanal excavation.',
    ta: 'பன்னிரண்டு துறைகள், பத்துப் பெருந்திட்டங்கள் வழியாக நிறுவனம் இயங்கிய 2012 சனவரி – சூன் காலத்தை இவ்வெட்டாம் இதழ் பதிவுசெய்கிறது: நிறுவன நிதிநல்கையில் நடைபெற்ற கருத்தரங்குகள், பயிலரங்குகள், பணியரங்குகள், கலந்தாய்வரங்குகள், வ.சுப. மாணிக்கனாரின் ‘அகத்திணைக் கல்வி’, கொடுமணல் அகழாய்வுச் செய்திகள்.',
  },
  highlights: [
    {
      en: 'V. Sp. Manickanar’s essay “Akattiṇaik kalvi” on the study of akam poetry.',
      ta: 'வ.சுப. மாணிக்கனாரின் ‘அகத்திணைக் கல்வி’ கட்டுரை.',
    },
    {
      en: 'A report on the Kodumanal excavation, with the director’s note that Tamil Nadu is a treasury of archaeological finds still waiting for systematic study.',
      ta: 'கொடுமணல் அகழாய்வு பற்றிய செய்திகள்; முறையான ஆய்வுகள் நடந்தால் தொல்லியல் புதையல்களின் இருப்பிடமான தமிழ்நாட்டிலிருந்து மேலும் பல உண்மைகள் வெளிப்படும் என்னும் இயக்குநரின் குறிப்பு.',
    },
    {
      en: 'Seminars at Gandhigram Rural University, on the women of the Cilappatikāram and Maṇimēkalai (Government Arts College for Women, Salem), on the Tirukkuṟaḷ among India’s ethical works (with the Mylai Thiruvalluvar Tamil Sangam), and on Sangam-age architecture (13–15.02.2012).',
      ta: 'காந்திகிராம கிராமியப் பல்கலைக்கழகம், சிலம்பும் மேகலையும் காட்டும் மகளிர் (சேலம் அரசு மகளிர் கலைக் கல்லூரி), இந்திய அறநூல்களில் திருக்குறள் (மயிலை திருவள்ளுவர் தமிழ்ச் சங்கத்துடன்), சங்ககாலக் கட்டடக்கலை (13–15.02.2012) முதலிய கருத்தரங்குகள்.',
    },
    {
      en: 'Further seminars on muttamil at Poompuhar, ecology, herbal science in the classics, Tamil and Sanskrit, and a seminar at the Dravidian University.',
      ta: 'பூம்புகாரில் முத்தமிழ், சூழலியல், செவ்வியல் நூல்களில் மூலிகை அறிவியல், தமிழும் சமஸ்கிருதமும், திராவிடப் பல்கலைக்கழகக் கருத்தரங்கு முதலியன.',
    },
  ],
}

const ISSUE_9 = {
  period: {
    en: 'Thiruvalluvar Year 2043, Aadi–Margazhi (July–December 2012)',
    ta: 'திருவள்ளுவர் ஆண்டு 2043, ஆடி – மார்கழி (2012 சூலை – திசம்பர்)',
  },
  year: 2012,
  published: RELEASED[2020],
  pages: 37,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The ninth issue covers July–December 2012; its editorial weighs the evidence for Tamil’s antiquity, and it lists the institute’s sixteen divisions and reports twelve seminars and eleven workshops, with an article on Parithimar Kalaignar.',
    ta: '2012 சூலை – திசம்பர் காலத்தை இவ்வொன்பதாம் இதழ் பதிவுசெய்கிறது; தமிழின் தொன்மைக்கான சான்றுகளை ஆசிரியர் உரை ஆராய்கிறது. நிறுவனத்தின் பதினாறு துறைகள், பன்னிரண்டு கருத்தரங்குகள், பதினொரு பயிலரங்குகள், பரிதிமாற்கலைஞர் பற்றிய கட்டுரை ஆகியவை இடம்பெற்றுள்ளன.',
  },
  highlights: [
    {
      en: 'The editorial on Tamil’s antiquity cites Father Heras’s view that Tamil civilisation reached as far as Spain and Greece, the second-century Greek papyrus found in Egypt and kept in Vienna recording trade between Muziris and Alexandria, and Sangam poets named after their trades.',
      ta: 'தமிழின் தொன்மை குறித்த ஆசிரியர் உரை, தமிழர் நாகரிகம் ஸ்பெயின், கிரேக்கம் வரை பரவியிருந்தது என்னும் ஹீராஸ் பாதிரியாரின் கருத்து, முசிறிக்கும் அலெக்சாந்திரியாவுக்கும் இடையிலான வணிகத்தைப் பதிவுசெய்யும் வியன்னா அருங்காட்சியகத்திலுள்ள இரண்டாம் நூற்றாண்டுக் கிரேக்கப் பாப்பிரசு ஆவணம், தொழிற்பெயர் கொண்ட சங்கப் புலவர்கள் ஆகியவற்றைச் சான்றுகாட்டுகிறது.',
    },
    {
      en: 'Seminars on Tolkāppiyam linguistics (Walajapet, 29–31.10.2012), teaching classical grammars, values in the classics (St. Joseph’s College, Tiruchirappalli), the āṟṟuppaṭai poems, and management in the classics (Kaliswari College, Sivakasi, 27–29.12.2012).',
      ta: 'தொல்காப்பிய மொழியியல் (வாலாஜாபேட்டை, 29–31.10.2012), செவ்வியல் இலக்கணங்களைக் கற்பித்தல், செவ்வியல் நூல்களில் விழுமியங்கள் (திருச்சி தூய வளனார் கல்லூரி), ஆற்றுப்படை நூல்கள், செவ்வியல் நூல்களில் மேலாண்மை (சிவகாசி காளீஸ்வரி கல்லூரி, 27–29.12.2012) முதலிய கருத்தரங்குகள்.',
    },
    {
      en: 'Also seminars on Ettuttokai akam poems, Tolkāppiyam prosody, ecology, and at Manonmaniam Sundaranar University.',
      ta: 'எட்டுத்தொகை அக நூல்கள், தொல்காப்பிய யாப்பியல், சூழலியல், மனோன்மணியம் சுந்தரனார் பல்கலைக்கழகக் கருத்தரங்கு முதலியனவும் இடம்பெற்றுள்ளன.',
    },
    {
      en: 'An article on Parithimar Kalaignar, who first argued for Tamil’s classical status.',
      ta: 'தமிழ் உயர்தனிச் செம்மொழி என முதன்முதலில் நிறுவிய பரிதிமாற்கலைஞர் பற்றிய கட்டுரை.',
    },
  ],
  stats: [
    { value: '16', en: 'Divisions', ta: 'துறைகள்' },
    { value: '12', ...SEMINARS },
    { value: '11', ...WORKSHOPS },
  ],
}

const ISSUE_10 = {
  period: {
    en: 'Thiruvalluvar Year 2044, Thai–Margazhi (January–December 2013)',
    ta: 'திருவள்ளுவர் ஆண்டு 2044, தை – மார்கழி (2013 சனவரி – திசம்பர்)',
  },
  year: 2013,
  published: RELEASED[2021],
  pages: 36,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The tenth issue covers 2013: the selection of fifty-eight minor research projects, a consultation on the critical edition of the Aiṅkuṟunūṟu, a project to collect U. Ve. Swaminatha Iyer’s letters, twenty-nine seminars and twenty-one workshops.',
    ta: '2013ஆம் ஆண்டை இப்பத்தாம் இதழ் பதிவுசெய்கிறது: ஐம்பத்தெட்டு சிறு ஆய்வுத் திட்டங்களின் தேர்வு, ஐங்குறுநூறு செம்பதிப்புக் கலந்தாய்வு, உ.வே.சா. கடிதங்களைத் தொகுக்கும் திட்டம், இருபத்தொன்பது கருத்தரங்குகள், இருபத்தொரு பயிலரங்குகள்.',
  },
  highlights: [
    {
      en: 'Fifty-eight minor research projects were selected for 2013–14 at meetings on 20 and 26.09.2013.',
      ta: '20.09.2013, 26.09.2013 ஆகிய நாள்களில் நடைபெற்ற கூட்டங்களில் 2013–14ஆம் ஆண்டுக்கான ஐம்பத்தெட்டு சிறு ஆய்வுத் திட்டங்கள் தேர்ந்தெடுக்கப்பட்டன.',
    },
    {
      en: 'A consultation on the critical edition of the Aiṅkuṟunūṟu (01.08.2013), and a project to collect U. Ve. Swaminatha Iyer’s letters of 1860–1942.',
      ta: 'ஐங்குறுநூறு செம்பதிப்புக் கலந்தாய்வு (01.08.2013); 1860–1942 காலத்திய உ.வே.சா. கடிதங்களைத் தொகுக்கும் திட்டம்.',
    },
    {
      en: 'Seminars on computing and Sangam studies (6–8.02.2013), inscriptions and excavations up to 600 CE, variant readings in the Ettuttokai (Tamil University’s manuscriptology department), departures from Tolkāppiyam tradition in the classics (Loyola College, 7–9.01.2013), and Iḷampūraṇar and Cēṉāvaraiyar (Annamalai University).',
      ta: 'கணினியும் சங்க இலக்கிய ஆய்வும் (6–8.02.2013), கி.பி. 600 வரையிலான கல்வெட்டுகளும் அகழாய்வுகளும், எட்டுத்தொகைப் பாடவேறுபாடுகள் (தமிழ்ப் பல்கலைக்கழகச் சுவடியியல் துறை), தமிழ்ச் செவ்வியல் இலக்கியங்களில் தொல்காப்பிய மரபு மீறல்கள் (இலயோலா கல்லூரி, 7–9.01.2013), இளம்பூரணரும் சேனாவரையரும் (அண்ணாமலைப் பல்கலைக்கழகம்) முதலிய கருத்தரங்குகள்.',
    },
    {
      en: 'The editor notes that Volumes 6–9 were released on 21.12.2020.',
      ta: 'செய்திமடல் 6–9 இதழ்கள் 21.12.2020 அன்று வெளியிடப்பெற்றதை ஆசிரியர் உரை குறிப்பிடுகிறது.',
    },
  ],
  stats: [
    { value: '58', en: 'Minor research projects', ta: 'சிறு ஆய்வுத் திட்டங்கள்' },
    { value: '29', ...SEMINARS },
    { value: '21', ...WORKSHOPS },
  ],
}

const ISSUE_11 = {
  period: {
    en: 'Thiruvalluvar Year 2045, Thai–Margazhi (January–December 2014)',
    ta: 'திருவள்ளுவர் ஆண்டு 2045, தை – மார்கழி (2014 சனவரி – திசம்பர்)',
  },
  year: 2014,
  published: RELEASED[2021],
  pages: 40,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The eleventh issue covers 2014, the institute’s busiest year of funded events: seventy-two seminars and fifty-six workshops, project evaluation meetings, a short-film scheme for 2014–15, and workshops to build an online course in classical Tamil.',
    ta: '2014ஆம் ஆண்டை இப்பதினொன்றாம் இதழ் பதிவுசெய்கிறது: எழுபத்திரண்டு கருத்தரங்குகள், ஐம்பத்தாறு பயிலரங்குகள், திட்ட மதிப்பீட்டுக் கூட்டங்கள், 2014–15ஆம் ஆண்டுக்கான குறும்படத் திட்டம், இணையவழிச் செம்மொழித் தமிழ்ப் பாடநெறி உருவாக்கப் பணியரங்குகள்.',
  },
  highlights: [
    {
      en: 'Workshops to prepare an online course in classical Tamil (21–25.03.2014 and 7–11.06.2014).',
      ta: 'இணையவழிச் செம்மொழித் தமிழ்ப் பாடநெறி உருவாக்கப் பணியரங்குகள் (21–25.03.2014, 7–11.06.2014).',
    },
    {
      en: 'Evaluation meetings for the institute’s research projects, and a scheme of short films for 2014–15.',
      ta: 'நிறுவன ஆய்வுத் திட்டங்களுக்கான மதிப்பீட்டுக் கூட்டங்கள்; 2014–15ஆம் ஆண்டுக்கான குறும்படத் திட்டம்.',
    },
    {
      en: 'Seminars and workshops on the Muttoḷḷāyiram and Iṟaiyaṉār Kaḷaviyal (Jamal Mohamed College), palm-leaf manuscriptology with the Institute of Tamil Studies, epigraphy, and Siddha medicine.',
      ta: 'முத்தொள்ளாயிரமும் இறையனார் களவியலும் (ஜமால் முகமது கல்லூரி), உலகத் தமிழாராய்ச்சி நிறுவனத்துடன் ஓலைச்சுவடியியல், கல்வெட்டியல், சித்த மருத்துவம் முதலிய கருத்தரங்குகளும் பயிலரங்குகளும்.',
    },
    {
      en: 'The institute’s vice-chairman, Prof. Avvai Natarasan, presided over a centenary seminar held at the institute on 21–22.04.2014.',
      ta: 'நிறுவனத்தில் 2014 ஏப்ரல் 21, 22 ஆகிய நாள்களில் நடைபெற்ற நூற்றாண்டு விழாக் கருத்தரங்கிற்கு நிறுவனத் துணைத் தலைவர் பேராசிரியர் ஔவை நடராசன் அவர்கள் தலைமை தாங்கினார்.',
    },
  ],
  stats: [
    { value: '72', ...SEMINARS },
    { value: '56', ...WORKSHOPS },
  ],
}

const ISSUE_12 = {
  period: {
    en: 'Thiruvalluvar Year 2046, Thai–Margazhi (January–December 2015)',
    ta: 'திருவள்ளுவர் ஆண்டு 2046, தை – மார்கழி (2015 சனவரி – திசம்பர்)',
  },
  year: 2015,
  published: RELEASED[2021],
  pages: 28,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The twelfth issue covers 2015: the selection of minor research projects, evaluations of projects and postdoctoral fellows, and a long list of three-day college seminars funded by the institute, with an editorial drawing on Parithimar Kalaignar.',
    ta: '2015ஆம் ஆண்டை இப்பன்னிரண்டாம் இதழ் பதிவுசெய்கிறது: சிறு ஆய்வுத் திட்டத் தேர்வு, திட்டங்களுக்கும் முனைவர் பட்ட மேலாய்வாளர்களுக்குமான மதிப்பீடு, நிறுவன நிதிநல்கையில் கல்லூரிகள் நடத்திய மூன்று நாள் கருத்தரங்குகளின் நீண்ட பட்டியல், பரிதிமாற்கலைஞரை மேற்கோள்காட்டும் ஆசிரியர் உரை.',
  },
  highlights: [
    {
      en: 'Selection meetings for minor research projects and evaluations of ongoing projects and postdoctoral fellows.',
      ta: 'சிறு ஆய்வுத் திட்டங்களுக்கான தேர்வுக் கூட்டங்கள்; நடைபெறும் திட்டங்களுக்கும் முனைவர் பட்ட மேலாய்வாளர்களுக்குமான மதிப்பீடு.',
    },
    {
      en: 'Three-day seminars in colleges across Tamil Nadu, many held in January 2015, funded by the institute.',
      ta: 'நிறுவன நிதிநல்கையில் தமிழகமெங்கும் கல்லூரிகள் நடத்திய மூன்று நாள் கருத்தரங்குகள்; அவற்றுள் பல 2015 சனவரியில் நடைபெற்றன.',
    },
    {
      en: 'Greetings from the vice-chairman, Prof. T. Gnanasundaram, and an editorial quoting Parithimar Kalaignar.',
      ta: 'நிறுவனத் துணைத் தலைவர் பேராசிரியர் தெ. ஞானசுந்தரம் அவர்களின் வாழ்த்து; பரிதிமாற்கலைஞரை மேற்கோள்காட்டும் ஆசிரியர் உரை.',
    },
  ],
}

const ISSUE_13 = {
  period: {
    en: 'Thiruvalluvar Year 2047, Thai–Margazhi (January–December 2016)',
    ta: 'திருவள்ளுவர் ஆண்டு 2047, தை – மார்கழி (2016 சனவரி – திசம்பர்)',
  },
  year: 2016,
  published: RELEASED[2021],
  pages: 24,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The thirteenth issue covers 2016: twenty minor research projects chosen, Tirukkural translations begun in Eighth Schedule languages, short films, the “Chemmozhi Ayvu Muttram” talk series, monthly seminars, and advice to Andhra Pradesh on a classical Telugu institute.',
    ta: '2016ஆம் ஆண்டை இப்பதின்மூன்றாம் இதழ் பதிவுசெய்கிறது: இருபது சிறு ஆய்வுத் திட்டங்களின் தேர்வு, எட்டாம் அட்டவணை மொழிகளில் திருக்குறள் மொழிபெயர்ப்புப் பணி தொடக்கம், குறும்படங்கள், ‘செம்மொழி ஆய்வு முற்றம்’ சொற்பொழிவுகள், திங்கள்தோறும் கருத்தரங்குகள், செவ்வியல் தெலுங்கு நிறுவனம் அமைக்க ஆந்திரத்துக்கு ஆலோசனை.',
  },
  highlights: [
    {
      en: 'Twenty minor research projects selected from thirty-four candidates interviewed (13.01.2016 and 23–24.03.2016).',
      ta: 'நேர்காணலுக்கு வந்த முப்பத்து நால்வருள் இருபது சிறு ஆய்வுத் திட்டங்கள் தேர்ந்தெடுக்கப்பட்டன (13.01.2016, 23–24.03.2016).',
    },
    {
      en: 'Tirukkural translation into the Eighth Schedule languages, with translators chosen for Marathi (N. Lalitha) and Odia (Giribala Mohanty).',
      ta: 'எட்டாம் அட்டவணை மொழிகளில் திருக்குறள் மொழிபெயர்ப்பு: மராத்திக்கு ந. லலிதா, ஒடியாவுக்குக் கிரிபாலா மொகந்தி ஆகியோர் தேர்வு.',
    },
    {
      en: 'Eight “Chemmozhi Ayvu Muttram” talks (June–October 2016); monthly seminars, among them Bharathidasan’s 125th birth anniversary (28.04.2016) and Maraimalai Ilakkuvanar on Tamil education abroad (26.05.2016).',
      ta: 'எட்டு ‘செம்மொழி ஆய்வு முற்றம்’ சொற்பொழிவுகள் (2016 சூன் – அக்டோபர்); பாவேந்தர் பாரதிதாசனின் 125ஆம் பிறந்த நாள் (28.04.2016), அயல்நாடுகளில் தமிழ்க் கல்வி குறித்து மறைமலை இலக்குவனார் (26.05.2016) உள்ளிட்ட திங்கள் கருத்தரங்குகள்.',
    },
    {
      en: 'Andhra Pradesh’s Information Technology Minister, Thiru. Palle Raghunatha Reddy, visited on 19.09.2016 for advice on setting up a classical Telugu institute; the 7th Finance Committee met on 09.01.2016.',
      ta: 'செம்மொழித் தெலுங்கு நிறுவனம் அமைப்பது குறித்து ஆலோசனை பெற ஆந்திர மாநிலத் தகவல் தொழில்நுட்ப அமைச்சர் திரு. பள்ளே இரகுநாத ரெட்டி அவர்கள் 19.09.2016 அன்று வருகைபுரிந்தார்; 7ஆவது நிதிக் குழுக் கூட்டம் 09.01.2016 அன்று நடைபெற்றது.',
    },
  ],
  stats: [
    { value: '20', en: 'Minor research projects', ta: 'சிறு ஆய்வுத் திட்டங்கள்' },
    { value: '8', en: 'Research talks', ta: 'ஆய்வு முற்றச் சொற்பொழிவுகள்' },
  ],
}

const ISSUE_14 = {
  period: {
    en: 'Thiruvalluvar Year 2048 Thai – 2051 Margazhi (January 2017 – December 2020)',
    ta: 'திருவள்ளுவர் ஆண்டு 2048 தை – 2051 மார்கழி (2017 சனவரி – 2020 திசம்பர்)',
  },
  year: 2020,
  published: RELEASED[2021],
  pages: 36,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The fourteenth issue spans 2017 to 2020: the Governing Body meeting under the Chief Minister in 2017, PhD and postdoctoral selections, reviews of the Hindi and Sanskrit Tirukkural translations, the Aiṅkuṟunūṟu Pālai critical edition, and Prof. R. Chandrasekaran’s taking charge as the first full-time director on 15 June 2020.',
    ta: '2017 முதல் 2020 வரையிலான காலத்தை இப்பதினான்காம் இதழ் பதிவுசெய்கிறது: 2017இல் முதலமைச்சர் தலைமையில் ஆட்சிக் குழுக் கூட்டம், முனைவர் பட்ட, மேலாய்வுத் தேர்வுகள், திருக்குறள் இந்தி, சமஸ்கிருத மொழிபெயர்ப்புகளின் மீளாய்வு, ஐங்குறுநூறு பாலைச் செம்பதிப்பு, 2020 சூன் 15அன்று முதல் முழுநேர இயக்குநராகப் பேராசிரியர் இரா. சந்திரசேகரன் பொறுப்பேற்றமை.',
  },
  highlights: [
    {
      en: 'The Governing Body met under the Chief Minister, Thiru. Edappadi K. Palaniswami, on 26.07.2017; the 9th Finance Committee met by video on 18.11.2020.',
      ta: 'மாண்புமிகு முதலமைச்சர் திரு. எடப்பாடி க. பழனிசாமி அவர்கள் தலைமையில் 26.07.2017 அன்று ஆட்சிக் குழுக் கூட்டம்; 18.11.2020 அன்று காணொலி வழியாக 9ஆவது நிதிக் குழுக் கூட்டம்.',
    },
    {
      en: 'Prof. R. Chandrasekaran took charge as the institute’s first full-time director on 15.06.2020.',
      ta: '15.06.2020 அன்று நிறுவனத்தின் முதல் முழுநேர இயக்குநராகப் பேராசிரியர் இரா. சந்திரசேகரன் பொறுப்பேற்றார்.',
    },
    {
      en: 'A written test (19.03.2017) and interviews (19.07.2017) for PhD and postdoctoral fellowships; reviews of the Hindi and Sanskrit Tirukkural translations (29.01.2018); an expert committee for the Aiṅkuṟunūṟu Pālai critical edition.',
      ta: 'முனைவர் பட்ட, மேலாய்வு உதவித்தொகைக்கான எழுத்துத் தேர்வு (19.03.2017), நேர்காணல் (19.07.2017); திருக்குறள் இந்தி, சமஸ்கிருத மொழிபெயர்ப்புகளின் மீளாய்வு (29.01.2018); ஐங்குறுநூறு பாலைச் செம்பதிப்புக்கான வல்லுநர் குழு.',
    },
    {
      en: 'A book fair in New Delhi on International Mother Language Day (22.02.2020), monthly seminars, about twenty workshops, and the essay “Aintiram niṟainta Tolkāppiyaṉ”.',
      ta: 'உலகத் தாய்மொழி நாளில் புதுதில்லியில் புத்தகக் காட்சி (22.02.2020), திங்கள் கருத்தரங்குகள், ஏறக்குறைய இருபது பயிலரங்குகள், ‘ஐந்திரம் நிறைந்த தொல்காப்பியன்’ கட்டுரை.',
    },
  ],
}

const ISSUE_15 = {
  period: {
    en: 'Thiruvalluvar Year 2052, Thai–Margazhi (January–December 2021)',
    ta: 'திருவள்ளுவர் ஆண்டு 2052, தை – மார்கழி (2021 சனவரி – திசம்பர்)',
  },
  year: 2021,
  published: RELEASED[2024],
  pages: 72,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The fifteenth issue covers 2021: twenty-two workshops run by the institute’s own divisions, the 8th Governing Body meeting under the Chief Minister, Thiru. M. K. Stalin, and the new translation projects that followed, and the arrival of Prof. I. Sundaramoorthy as vice-chairman.',
    ta: '2021ஆம் ஆண்டை இப்பதினைந்தாம் இதழ் பதிவுசெய்கிறது: நிறுவனத் துறைகளே நடத்திய இருபத்திரண்டு பயிலரங்குகள், மாண்புமிகு முதலமைச்சர் திரு. மு.க. ஸ்டாலின் அவர்கள் தலைமையில் 8ஆவது ஆட்சிக் குழுக் கூட்டம், அதனைத் தொடர்ந்த புதிய மொழிபெயர்ப்புத் திட்டங்கள், துணைத் தலைவராகப் பேராசிரியர் இ. சுந்தரமூர்த்தி பொறுப்பேற்றமை.',
  },
  highlights: [
    {
      en: 'The 8th Governing Body met under the Chief Minister, Thiru. M. K. Stalin, on 30.08.2021, followed by new projects to translate the classics into Japanese, Mongolian, Korean and other languages.',
      ta: 'மாண்புமிகு முதலமைச்சர் திரு. மு.க. ஸ்டாலின் அவர்கள் தலைமையில் 30.08.2021 அன்று 8ஆவது ஆட்சிக் குழுக் கூட்டம்; அதனைத் தொடர்ந்து சப்பானியம், மங்கோலியம், கொரியம் முதலிய மொழிகளில் செவ்வியல் நூல்களை மொழிபெயர்க்கும் புதிய திட்டங்கள்.',
    },
    {
      en: 'Workshops on Tolkāppiyam poetics (22–28.03.2021), translation, editing principles (with a visit to the U. Ve. Sa. library), lexicography, oral traditions (with fieldwork at Pungeri), Dravidian comparative grammar, the Tamizhi and Vatteluttu scripts, Tamil music and print history.',
      ta: 'தொல்காப்பியப் பொருளியல் (22–28.03.2021), மொழிபெயர்ப்பு, பதிப்பு நெறிமுறைகள் (உ.வே.சா. நூலகப் பார்வையுடன்), அகராதியியல், வாய்மொழி மரபுகள் (பூங்கேரி களப்பணியுடன்), திராவிட ஒப்பிலக்கணம், தமிழி, வட்டெழுத்து, தமிழிசை, அச்சு வரலாறு முதலிய பயிலரங்குகள்.',
    },
    {
      en: 'The director met the Chief Minister on 08.07.2021 and the Governor, Thiru. R. N. Ravi, on 13.10.2021; Prof. I. Sundaramoorthy took charge as vice-chairman on 23.10.2021.',
      ta: 'நிறுவன இயக்குநர் 08.07.2021 அன்று முதலமைச்சரையும் 13.10.2021 அன்று ஆளுநர் திரு. ஆர்.என். இரவி அவர்களையும் சந்தித்தார்; 23.10.2021 அன்று பேராசிரியர் இ. சுந்தரமூர்த்தி துணைத் தலைவராகப் பொறுப்பேற்றார்.',
    },
    {
      en: 'A consultation on a grammatical concordance of the Akanāṉūṟu (25–28.03.2021).',
      ta: 'அகநானூறு இலக்கணச் சொல்லடைவு குறித்த கலந்தாய்வு (25–28.03.2021).',
    },
  ],
  stats: [{ value: '22', ...WORKSHOPS }],
}

const ISSUE_16 = {
  period: {
    en: 'Thiruvalluvar Year 2053, Thai–Margazhi (January–December 2022)',
    ta: 'திருவள்ளுவர் ஆண்டு 2053, தை – மார்கழி (2022 சனவரி – திசம்பர்)',
  },
  year: 2022,
  published: RELEASED[2024],
  pages: 58,
  editors: EDITORS_REVIVED,
  summary: {
    en: 'The sixteenth issue covers 2022: twenty-four new books released by the Chief Minister, Thiru. M. K. Stalin, the Kalaignar M. Karunanidhi Classical Tamil Award ceremony, the Prime Minister’s release of Tirukkural translations at Kashi Tamil Sangamam, book fairs, twenty-three workshops, and the institute’s new home on Chemmozhi Salai, Perumbakkam.',
    ta: '2022ஆம் ஆண்டை இப்பதினாறாம் இதழ் பதிவுசெய்கிறது: மாண்புமிகு முதலமைச்சர் திரு. மு.க. ஸ்டாலின் அவர்கள் வெளியிட்ட இருபத்து நான்கு புதிய நூல்கள், கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது வழங்கும் விழா, காசித் தமிழ்ச் சங்கமத்தில் பாரதப் பிரதமர் வெளியிட்ட திருக்குறள் மொழிபெயர்ப்புகள், புத்தகக் காட்சிகள், இருபத்து மூன்று பயிலரங்குகள், பெரும்பாக்கம் செம்மொழிச் சாலையில் நிறுவனத்தின் புதிய இல்லம்.',
  },
  highlights: [
    {
      en: 'The Chief Minister, Thiru. M. K. Stalin, released eight new CICT books on 17.01.2022 and sixteen more on 22.08.2022.',
      ta: 'மாண்புமிகு முதலமைச்சர் திரு. மு.க. ஸ்டாலின் அவர்கள் 17.01.2022 அன்று எட்டு, 22.08.2022 அன்று பதினாறு என நிறுவனத்தின் புதிய நூல்களை வெளியிட்டார்.',
    },
    {
      en: 'The Kalaignar M. Karunanidhi Classical Tamil Award ceremony at the Anna Centenary Library on 22.01.2022.',
      ta: '22.01.2022 அன்று அண்ணா நூற்றாண்டு நூலகத்தில் கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது வழங்கும் விழா.',
    },
    {
      en: 'At the opening of Kashi Tamil Sangamam, the Prime Minister, Thiru. Narendra Modi, released CICT’s Tirukkural translations in thirteen languages, including Hindi and Sanskrit.',
      ta: 'காசித் தமிழ்ச் சங்கமத் தொடக்க விழாவில் மாண்புமிகு பாரதப் பிரதமர் திரு. நரேந்திர மோடி அவர்கள் இந்தி, சமஸ்கிருதம் உள்ளிட்ட பதின்மூன்று மொழிகளில் நிறுவனத்தின் திருக்குறள் மொழிபெயர்ப்புகளை வெளியிட்டார்.',
    },
    {
      en: 'Book fairs in Chennai, Coimbatore, Erode and Kashi; Yoga Day, tree planting, Chemmozhi Day and the Bharatiya Bhasha Utsav; workshops from the Indus civilisation to Keeladi, Buddhism and the Maṇimēkalai, syntax, and prosody for critical editions.',
      ta: 'சென்னை, கோவை, ஈரோடு, காசி புத்தகக் காட்சிகள்; யோகா நாள், மரம் நடுதல், செம்மொழி நாள், பாரத மொழிகளின் திருவிழா; சிந்துவெளி முதல் கீழடி வரையிலான அகழாய்வுகள், பௌத்தமும் மணிமேகலையும், தொடரியல், செம்பதிப்புக்கான யாப்பியல் முதலிய பயிலரங்குகள்.',
    },
  ],
  stats: [
    { value: '24', en: 'Books released', ta: 'நூல்கள் வெளியீடு' },
    { value: '13', en: 'Tirukkural translations released', ta: 'திருக்குறள் மொழிபெயர்ப்புகள்' },
    { value: '23', ...WORKSHOPS },
  ],
}

const DETAILS = {
  1: ISSUE_1,
  2: ISSUE_2,
  3: ISSUE_3,
  4: ISSUE_4,
  5: ISSUE_5,
  6: ISSUE_6,
  7: ISSUE_7,
  8: ISSUE_8,
  9: ISSUE_9,
  10: ISSUE_10,
  11: ISSUE_11,
  12: ISSUE_12,
  13: ISSUE_13,
  14: ISSUE_14,
  15: ISSUE_15,
  16: ISSUE_16,
  17: ISSUE_17,
  18: ISSUE_18,
}

// each issue's PDF, for the reader and for download
const pdfOf = (n) => ({ docId: `newsletter-${n}`, url: `/News Letters 1-18/Tamil-News-Letter-${n}.pdf`, downloadName: `Tamil-News-Letter-${n}.pdf` })

export const NEWSLETTERS = COVER_ART.map((art, i) => {
  const n = i + 1
  const details = DETAILS[n]
  return {
    id: `vol-${pad(n)}`,
    number: n,
    label: `Vol. ${pad(n)}`,
    title: { en: `Chemmozhi Newsletter – Issue ${n}`, ta: `செம்மொழிச் செய்திமடல் ${n}` },
    cover: `/ui/newsletter/covers/vol-${pad(n)}.webp`,
    coverArt: art,
    year: null,
    period: null,
    published: null,
    editors: [],
    summary: PENDING,
    highlights: [],
    stats: [],
    contents: [],
    pages: null,
    ...details,
    pdf: pdfOf(n),
    pending: !details,
  }
})

export const LATEST = NEWSLETTERS[NEWSLETTERS.length - 1]

// Saves an issue's PDF (`issue.pdf`) under its own name, Tamil-News-Letter-N.pdf:
// fetched as a file first, so the browser downloads it rather than opening it.
export async function downloadIssue(pdf) {
  const url = encodeURI(pdf.url)
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    const href = URL.createObjectURL(await res.blob())
    const a = Object.assign(document.createElement('a'), { href, download: pdf.downloadName })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(href), 10_000)
  } catch {
    // a plain link still downloads (some browsers keep the server's file name)
    Object.assign(document.createElement('a'), { href: url, download: pdf.downloadName }).click()
  }
}

export const SORTS = [
  { id: 'volume', en: 'Volume 01 – 18', ta: 'இதழ் வரிசை' },
  { id: 'latest', en: 'Latest First', ta: 'அண்மையது முதலில்' },
  { id: 'oldest', en: 'Oldest First', ta: 'பழையது முதலில்' },
]

const fold = (s) => (s ?? '').toLowerCase().normalize('NFC')

// The words a visitor might search an issue by (numbers are matched apart:
// see findNewsletters): titles, cover art, period, summary and highlights.
const haystack = (v) =>
  fold(
    [
      v.title?.en,
      v.title?.ta,
      v.coverArt?.en,
      v.coverArt?.ta,
      v.period?.en,
      v.period?.ta,
      v.summary?.en,
      v.summary?.ta,
      ...(v.highlights ?? []).flatMap((h) => [h.en, h.ta]),
      ...(v.contents ?? []).flatMap((c) => [c.en, c.ta]),
    ].join(' · '),
  )
const INDEX = new Map(NEWSLETTERS.map((v) => [v.id, haystack(v)]))

/** Rebuilds the search index after the volumes' texts change (the admin dashboard's edits). */
export function reindexNewsletters() {
  INDEX.clear()
  for (const v of NEWSLETTERS) INDEX.set(v.id, haystack(v))
}

// The volumes matching `query` (every term must match), in `sort` order. A
// number is a volume or a year ("7", "07", "vol. 7", "2023"); any other word
// is looked for in the issue's text.
export function findNewsletters(query, sort) {
  const terms = fold(query)
    .replace(/(^|\s)(vol(ume)?\.?|இதழ்)\s*/gu, '$1')
    .split(/\s+/)
    .filter(Boolean)
  const found = NEWSLETTERS.filter((v) => {
    const text = INDEX.get(v.id)
    return terms.every((t) => (/^\d+$/.test(t) ? Number(t) === v.number || Number(t) === v.year : text.includes(t)))
  })
  return sort === 'latest' ? found.reverse() : found
}
