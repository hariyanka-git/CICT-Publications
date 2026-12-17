import { AKILAN, AROKKIYADASU, BALUSAMY, BHARATHI, CAP, CICT, DEVI, DIR, E, JAYAKUMARI, KARTHIKEYAN, MUTHIAH, PERIYASAMY, R, REG, ROLE, photos } from './shared'

// Academic, syllabus and evaluation meetings of 2024.

const g = (en, ta) => ({ en, ta })
// the syllabus committees met for the School of Languages and Language Education
// wing and the Language Technology wing, with the same institute members
const SYLLABUS_TEAM = R(ROLE.attended, DEVI, PERIYASAMY, KARTHIKEYAN, AKILAN)
const SYLLABUS_EN = 'It was held on behalf of the School of Languages and Language Education wing and the Language Technology wing. Research Officer Dr. N. Devi, Junior Research Officer Dr. N. Periyasamy and Programmers Thiru. S. Karthikeyan and Dr. R. Akilan took part.'
const SYLLABUS_TA = 'மொழிகள் பள்ளி, மொழிக் கல்வியியல் புலம் மற்றும் மொழித் தொழில்நுட்பவியல் புலத்தின் சார்பில் நடைபெற்ற இக்கூட்டத்தில் நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் ந. தேவி, இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ந. பெரியசாமி, நிரலாளர்கள் திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன் ஆகியோர் கலந்துகொண்டனர்.'

const syllabus = (id, n, when, course, expert, days) =>
  E({
    id,
    category: 'meetings',
    when,
    title: {
      en: `Meeting ${n}: Online Certificate Course Syllabus Committee — ${course.en}`,
      ta: `கூட்டம் ${n}: இணையவழிச் சான்றிதழ் படிப்பு (‘${course.ta}’) பாடத்திட்ட உருவாக்கக் குழுக் கூட்டம்`,
    },
    venue: CICT,
    people: [R(ROLE.expert, expert), SYLLABUS_TEAM],
    overview: {
      en: [
        `A syllabus committee met at CICT on ${days.en} to frame the syllabus of the online certificate course '${course.en}'. The external expert, ${expert.en}, drew up the syllabus.`,
        SYLLABUS_EN,
      ],
      ta: [
        `செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் இணையவழிச் சான்றிதழ் படிப்பிற்கான ‘${course.ta}’ பாடத்திற்குப் பாடத்திட்ட உருவாக்கக் குழுக் கூட்டம் ${days.ta} நடைபெற்றது. ${expert.ta} புறநிலை வல்லுநராகக் கலந்துகொண்டு பாடத்திட்டத்தை உருவாக்கினார்.`,
        SYLLABUS_TA,
      ],
    },
  })

export const MEETINGS = [
  E({
    id: 'm01-literary-folklore',
    category: 'meetings',
    when: ['2024-01-04', '2024-01-09'],
    title: { en: "Meeting 1: Discussion Meeting on 'Literary Folklore'", ta: "கூட்டம் 1: 'இலக்கிய நாட்டுப்புறவியல்' கருத்துரையாடல் கூட்டம்" },
    venue: CICT,
    people: [R(ROLE.expert, MUTHIAH), R({ en: 'Report submitted to', ta: 'அறிக்கை அளிக்கப்பட்டது' }, DIR, REG), R(ROLE.coordinator, AROKKIYADASU)],
    overview: {
      en: [
        "A discussion meeting on 'Literary Folklore' was held at CICT from 4 to 9 January 2024. It drew up a long-term project to identify the cultural records preserved in Classical Tamil literature and grammar and to study them through the approach of literary folkloristics.",
        'Prof. O. Muthiah of the Faculty of Tamil, Indian Languages and Rural Arts, Gandhigram Rural Institute, Dindigul, took part as external expert. At the end of the six days, the research project report prepared on literary folklore was presented to Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari. Junior Research Officer Dr. A. Arokkiyadasu coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் ‘இலக்கிய நாட்டுப்புறவியல்’ என்னும் பொருண்மையிலான கருத்துரையாடல் கூட்டம் 04.01.2024 முதல் 09.01.2024 வரை நடைபெற்றது. செம்மொழித் தமிழிலக்கிய, இலக்கணங்களில் பதிவாகியுள்ள பண்பாட்டுப் பதிவுகளை அடையாளங்கண்டு, அவற்றை இலக்கிய நாட்டுப்புறவியல் ஆய்வு அணுகுமுறையில் ஆராயும் தொலைநோக்குச் செயற்திட்டம் உருவாக்கப்பட்டது.',
        'இக்கூட்டத்தில் திண்டுக்கல், காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகத் தமிழ், இந்திய மொழிகள் மற்றும் கிராமியக் கலைகள் புலப் பேராசிரியர் ஒ. முத்தையா புறநிலை வல்லுநராகக் கலந்துகொண்டார். ஆறு நாட்கள் நடைபெற்ற இக்கூட்ட முடிவில் இலக்கிய நாட்டுப்புறவியல் என்னும் பொருண்மையில் உருவாக்கப்பட்ட ஆய்வுத்திட்ட அறிக்கை, நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோரிடம் அளிக்கப்பட்டது. நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் அ. ஆரோக்கியதாசு இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
  }),

  E({
    id: 'm02-phd-evaluation-2022',
    category: 'meetings',
    when: '2024-01-11',
    title: { en: 'Meeting 2: Evaluation Committee for Ph.D. Scholars (2022–2024)', ta: 'கூட்டம் 2: முனைவர் பட்ட ஆய்வாளர்களுக்கான மதிப்பீட்டுக் குழுக் கூட்டம் (2022–2024)' },
    venue: CICT,
    people: [R(ROLE.expert, g('Prof. P. Marudhanayagam, former Senior Fellow, CICT', 'பேராசிரியர் ப. மருதநாயகம், மேனாள் ஆய்வறிஞர், செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்')), R(ROLE.coordinator, JAYAKUMARI)],
    overview: {
      en: [
        "An evaluation committee met at CICT on 11 January 2024 to assess the research of the scholars pursuing doctoral research (2022–2024) under the institute's funding.",
        'Prof. P. Marudhanayagam, former Senior Fellow of CICT, took part as expert and evaluated the scholars’ work. Research Officer Dr. K. Jayakumari coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் நிதி நல்கையின்கீழ் முனைவர் பட்ட ஆய்வு (2022 – 2024) மேற்கொள்பவர்களின் ஆய்வுப் பணிகளை மதிப்பிடுவதற்கான மதிப்பீட்டுக் குழுக் கூட்டம் 11.01.2024 அன்று நிறுவனத்தில் நடைபெற்றது.',
        'இக்கூட்டத்தில் நிறுவனத்தின் மேனாள் ஆய்வறிஞர் பேராசிரியர் ப. மருதநாயகம் வல்லுநராகக் கலந்துகொண்டு ஆய்வாளர்களின் ஆய்வுப் பணிகளை மதிப்பீடு செய்தார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரி இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
  }),

  E({
    id: 'm03-folklore-publication',
    category: 'meetings',
    when: ['2024-03-23', '2024-03-24'],
    title: { en: 'Meeting 3: Publishing the Irular and Fishermen Folklore Collections, and Planning a National Seminar', ta: 'கூட்டம் 3: இருளர் மற்றும் மீனவர் வழக்காறுகள் நூல் வெளியீடு & கருத்தரங்கக் கூட்டம்' },
    venue: CICT,
    people: [R(ROLE.experts, MUTHIAH, BHARATHI), R(ROLE.coordinator, AROKKIYADASU)],
    overview: {
      en: [
        'A two-day discussion meeting was held at CICT on 23 and 24 March 2024 on publishing as books the Irular and fishermen folk traditions collected through fieldwork, holding a national seminar on them, and publishing the seminar papers as a volume of proceedings.',
        'Prof. O. Muthiah of the Gandhigram Rural Institute, Dindigul, and Prof. S. Bhakthavatsala Bharathi, former Director of the Pondicherry Institute of Linguistics and Culture, took part as external experts. Junior Research Officer Dr. A. Arokkiyadasu coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் ‘கள ஆய்வின் மூலமாகத் தொகுத்து வைக்கப்பட்டுள்ள இருளர் மற்றும் மீனவர் வழக்காறுகளை நூல்களாக வெளியிடுதல், தேசியக் கருத்தரங்கு நடத்துதல், அக்கருத்தரங்கின் ஆய்வுக் கட்டுரைகளைத் தொகுத்து ஆய்வுக்கோவையாக வெளியிடுதல்’ என்னும் பொருண்மையிலான கருத்துரையாடல் கூட்டம் 23.03.2024, 24.03.2024 ஆகிய இரண்டு நாட்கள் நடைபெற்றது.',
        'இக்கூட்டத்தில் திண்டுக்கல், காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகப் பேராசிரியர் ஒ. முத்தையாவும், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவன மேனாள் இயக்குநர் பேராசிரியர் சீ. பக்தவத்சல பாரதியும் புறநிலை வல்லுநர்களாகக் கலந்துகொண்டனர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் அ. ஆரோக்கியதாசு இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
    photos: photos('m03-folklore-publication', [CAP.meeting]),
  }),

  syllabus(
    'm04-hindi',
    4,
    ['2024-04-03', '2024-04-05'],
    g('Learning Tamil through Hindi', 'இந்தி வழித் தமிழ்க் கற்றல்'),
    g('Dr. M. Govindarajan, Hindi teacher', 'இந்தி ஆசிரியர் முனைவர் மா. கோவிந்தராஜன்'),
    g('three days, 3, 4 and 5 April 2024', '03.04.2024, 04.04.2024, 05.04.2024 ஆகிய மூன்று நாட்கள்'),
  ),
  syllabus(
    'm05-numismatics',
    5,
    { days: ['2024-04-25', '2024-05-03'] },
    g('Numismatics', 'நாணயவியல்'),
    g('numismatist Thiru. S. Karthik', 'நாணயவியலாளர் திரு. ச. கார்த்திக்'),
    g('two days, 25 April and 3 May 2024', '25.04.2024, 03.05.2024 ஆகிய இரண்டு நாட்கள்'),
  ),
  syllabus(
    'm06-manuscriptology',
    6,
    ['2024-07-19', '2024-07-20'],
    g('Manuscriptology', 'சுவடியியல்'),
    g('Dr. K. Sasikala, Coordinator, State Manuscripts Committee, Department of Archaeology, Government of Tamil Nadu', 'தமிழ்நாடு அரசு, தொல்லியல் துறையின் மாநில சுவடியியல் குழுவின் ஒருங்கிணைப்பாளர் முனைவர் கோ. சசிகலா'),
    g('two days, 19 and 20 July 2024', '19.07.2024, 20.07.2024 ஆகிய இரண்டு நாட்கள்'),
  ),

  E({
    id: 'm07-folk-arts-encyclopedia',
    category: 'meetings',
    when: ['2024-08-11', '2024-08-12'],
    title: { en: 'Meeting 7: Compiling an Encyclopedia of the Folk Performing Arts of Tamil Nadu', ta: "கூட்டம் 7: 'தமிழக நாட்டுப்புற நிகழ்த்துக்கலைகளின் களஞ்சியம்' உருவாக்கக் கூட்டம்" },
    venue: CICT,
    people: [R(ROLE.experts, MUTHIAH, BHARATHI), R(ROLE.coordinator, AROKKIYADASU)],
    overview: {
      en: [
        "A two-day discussion meeting on 'Compiling an Encyclopedia of the Folk Performing Arts of Tamil Nadu' was held at CICT on 11 and 12 August 2024.",
        'Prof. O. Muthiah of the Gandhigram Rural Institute and Prof. S. Bhakthavatsala Bharathi, former Director of the Pondicherry Institute of Linguistics and Culture, took part as external experts. Junior Research Officer Dr. A. Arokkiyadasu coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் ‘தமிழக நாட்டுப்புற நிகழ்த்துக்கலைகளின் களஞ்சியம் உருவாக்குதல்’ என்னும் பொருண்மையிலான கருத்துரையாடல் கூட்டம் 11.08.2024, 12.08.2024 ஆகிய இரண்டு நாட்கள் நடைபெற்றது.',
        'இக்கூட்டத்தில் காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகப் பேராசிரியர் ஒ. முத்தையாவும், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவன மேனாள் இயக்குநர் பேராசிரியர் சீ. பக்தவத்சல பாரதியும் புறநிலை வல்லுநர்களாகக் கலந்துகொண்டனர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் அ. ஆரோக்கியதாசு இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
  }),

  E({
    id: 'm08-folk-video-topics',
    category: 'meetings',
    when: '2024-08-13',
    title: { en: 'Meeting 8: 51 Folk Culture Topics Chosen for PM e-Vidya CICT Tamil TV', ta: 'கூட்டம் 8: பிஎம் இ-வித்யா தொலைக்காட்சிக்கான 51 தமிழக நாட்டுப்புறப் பண்பாட்டுத் தலைப்புகள் தேர்வுக் கூட்டம்' },
    venue: CICT,
    people: [R(ROLE.experts, MUTHIAH, BHARATHI), R({ en: 'Topics submitted to', ta: 'தலைப்புகள் அளிக்கப்பட்டது' }, DIR, REG), R(ROLE.coordinator, AROKKIYADASU)],
    overview: {
      en: [
        "A discussion meeting on 'Folk cultural events and forms of Tamil Nadu', for the videos of PM e-Vidya CICT Tamil TV, was held at CICT on 13 August 2024, with Prof. O. Muthiah of the Gandhigram Rural Institute and Prof. S. Bhakthavatsala Bharathi, former Director of the Pondicherry Institute of Linguistics and Culture, as external experts.",
        'Folk cultural events and forms of Tamil Nadu were listed under fifty-one topics and presented to Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari. Junior Research Officer Dr. A. Arokkiyadasu coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சியின் காணொளிகளுக்காகத் ‘தமிழக நாட்டுப்புறப் பண்பாட்டு நிகழ்வுகள், வடிவமைப்புகள்’ என்னும் பொருண்மையிலான கருத்துரையாடல் கூட்டம் 13.08.2024 அன்று நடைபெற்றது. இக்கூட்டத்தில் காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகப் பேராசிரியர் ஒ. முத்தையாவும், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவன மேனாள் இயக்குநர் பேராசிரியர் சீ. பக்தவத்சல பாரதியும் புறநிலை வல்லுநர்களாகக் கலந்துகொண்டனர்.',
        'ஐம்பத்தொரு தலைப்புகளில் தமிழக நாட்டுப்புறப் பண்பாட்டு நிகழ்வுகள், வடிவமைப்புகள் பட்டியலிடப்பட்டு நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோரிடம் அளிக்கப்பட்டது. நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் அ. ஆரோக்கியதாசு இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
  }),

  syllabus(
    'm09-archaeology-epigraphy',
    9,
    { days: ['2024-12-03', '2024-12-05', '2024-12-09'] },
    g('Archaeology and Epigraphy', 'தொல்லியலும் கல்வெட்டியலும்'),
    g('Thiru. C. Ramachandran, former epigraphist, Department of Archaeology, Government of Tamil Nadu', 'தமிழ்நாடு அரசு, தொல்லியல் துறையின் மேனாள் கல்வெட்டாய்வாளர் திரு. சி. ராமச்சந்திரன்'),
    g('three days, 3, 5 and 9 December 2024', '03.12.2024, 05.12.2024, 09.12.2024 ஆகிய மூன்று நாட்கள்'),
  ),

  E({
    id: 'm10-phd-evaluation-2023',
    category: 'meetings',
    when: '2024-12-20',
    title: { en: 'Meeting 10: Evaluation Committee for Ph.D. Scholars (2023–2025)', ta: 'கூட்டம் 10: முனைவர் பட்ட ஆய்வாளர்களுக்கான மதிப்பீட்டுக் குழுக் கூட்டம் (2023–2025)' },
    venue: CICT,
    people: [
      R(ROLE.experts, BALUSAMY, g('Dr. A. Padmavathi, former Senior Epigraphist, Department of Archaeology, Government of Tamil Nadu', 'முனைவர் ஆ. பத்மாவதி, மேனாள் முதுநிலைக் கல்வெட்டாய்வாளர், தொல்லியல் துறை, தமிழ்நாடு அரசு')),
      R(ROLE.coordinator, JAYAKUMARI),
    ],
    overview: {
      en: [
        "An evaluation committee met at CICT on 20 December 2024 to assess the research of the scholars pursuing doctoral research (2023–2025) under the institute's funding.",
        'Dr. S. Balusamy, former Professor of Tamil at Madras Christian College, and Dr. A. Padmavathi, former Senior Epigraphist of the Tamil Nadu Department of Archaeology, took part as experts and evaluated the scholars’ work. Research Officer Dr. K. Jayakumari coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் நிதி நல்கையின்கீழ் முனைவர் பட்ட ஆய்வு (2023 – 2025) மேற்கொள்பவர்களின் ஆய்வுப் பணிகளை மதிப்பிடுவதற்கான மதிப்பீட்டுக் குழுக் கூட்டம் 20.12.2024 அன்று நிறுவனத்தில் நடைபெற்றது.',
        'இக்கூட்டத்தில் சென்னைக் கிறித்துவக் கல்லூரியின் மேனாள் தமிழ்ப் பேராசிரியர் முனைவர் சா. பாலுசாமி, தமிழ்நாடு அரசு, தொல்லியல் துறையின் மேனாள் முதுநிலைக் கல்வெட்டாய்வாளர் முனைவர் ஆ. பத்மாவதி ஆகியோர் வல்லுநர்களாகக் கலந்துகொண்டு ஆய்வாளர்களின் ஆய்வுப் பணிகளை மதிப்பீடு செய்தனர். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரி இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
    photos: photos('m10-phd-evaluation-2023', [g('Scholars presenting their research to the committee', 'மதிப்பீட்டுக் குழு முன் ஆய்வாளர்கள்')]),
  }),

  E({
    id: 'm11-malayalam-evaluation',
    category: 'meetings',
    when: '2024-12-23',
    title: { en: 'Meeting 11: Evaluation Committee for the Malayalam Translations of the Tamil Classics', ta: 'கூட்டம் 11: தமிழ்ச் செவ்விலக்கியங்கள் – மலையாள மொழிபெயர்ப்புத் திட்ட மதிப்பீட்டுக் குழுக் கூட்டம்' },
    venue: CICT,
    people: [R(ROLE.expert, g('Prof. C. G. Rajendra Babu, former Professor, Department of Malayalam, University of Madras', 'பேராசிரியர் சி. ஜி. ராஜேந்திர பாபு, மேனாள் பேராசிரியர், மலையாள மொழித் துறை, சென்னைப் பல்கலைக்கழகம்')), R(ROLE.coordinator, JAYAKUMARI)],
    overview: {
      en: [
        "An evaluation committee met at CICT on 23 December 2024 to assess the work of the institute's project to translate the Tamil classics into Malayalam.",
        'Prof. C. G. Rajendra Babu, former Professor in the Department of Malayalam, University of Madras, took part as expert and evaluated the completed Malayalam translations. Research Officer Dr. K. Jayakumari coordinated the meeting.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் மேற்கொண்டுவரும் தமிழ்ச் செவ்விலக்கிய மலையாள மொழிபெயர்ப்புத் திட்டப் பணிகளை மதிப்பீடு செய்வதற்கான மதிப்பீட்டுக் குழுக் கூட்டம் 23.12.2024 அன்று நிறுவனத்தில் நடைபெற்றது.',
        'இக்கூட்டத்தில் சென்னைப் பல்கலைக்கழக மலையாள மொழித் துறையின் மேனாள் பேராசிரியர் சி. ஜி. ராஜேந்திர பாபு வல்லுநராகக் கலந்துகொண்டு முடித்தளிக்கப்பெற்ற மலையாள மொழிபெயர்ப்புத் திட்டப் பணிகளை மதிப்பீடு செய்தார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரி இக்கூட்டத்தை ஒருங்கிணைத்தார்.',
      ],
    },
    photos: photos('m11-malayalam-evaluation', [g('Prof. C. G. Rajendra Babu reviewing the translations', 'மொழிபெயர்ப்புகளை மதிப்பீடு செய்யும் பேராசிரியர் சி. ஜி. ராஜேந்திர பாபு')]),
  }),
]
