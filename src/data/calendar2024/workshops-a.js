import {
  AKILAN,
  ARULMANI,
  ARULOLI,
  AROKKIYADASU,
  BALUSAMY,
  BHARATHI,
  CAP,
  CICT,
  DEVI,
  DIR,
  E,
  GOVINDARAJAN,
  JAYAKUMARI,
  KARTHIKEYAN,
  KARUMBAYIRAM,
  MARIAPPAN,
  MUTHIAH,
  NAGARAJAN,
  PERIYASAMY,
  R,
  REG,
  ROLE,
  SARAVANAN,
  SELVADURAI,
  SUSILA,
  TAMILVANAN,
  THAMARAI,
  VC,
  VENKATESAN,
  photos,
} from './shared'

// Workshops 1–11 of 2024 (the multi-day workshops, in the newsletter's numbering).

// the same at nearly every workshop
const CHAIR = [R(ROLE.presided, DIR), R(ROLE.felicitation, REG)]
const CHAIR_EN = 'At the inaugural and valedictory functions, Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations.'
const CHAIR_TA = 'பயிலரங்கின் தொடக்க விழாவிலும் நிறைவு விழாவிலும் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் முறையே தலைமையுரையும் வாழ்த்துரையும் வழங்கினர்.'
const g = (en, ta) => ({ en, ta })

export const WORKSHOPS_A = [
  E({
    id: 'ws01-visva-bharati',
    category: 'seminars',
    when: ['2024-01-18', '2024-01-26'],
    sessions: 34,
    title: { en: 'Workshop 1: Introducing Classical Tamil Literature to Students of Visva-Bharati University', ta: 'பயிலரங்கம் 1: விஸ்வ பாரதி மத்தியப் பல்கலைக்கழக மாணவர்களுக்குத் தமிழ்ச் செவ்விலக்கியங்களை அறிமுகப்படுத்துதல்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. Seethalakshmi Viswanath, educational consultant and translator', 'முனைவர் சீதாலட்சுமி விஸ்வநாத், கல்வியியல் ஆலோசகர் மற்றும் மொழிபெயர்ப்பாளர்')),
      R(ROLE.participants, g('33 undergraduate students of Visva-Bharati (Central University), Santiniketan', 'விஸ்வ பாரதி மத்தியப் பல்கலைக்கழகத்தைச் சேர்ந்த முப்பத்துமூன்று இளநிலை மாணவர்கள்')),
      R(ROLE.coordinator, JAYAKUMARI),
      R(ROLE.cocoordinator, SUSILA),
    ],
    overview: {
      en: [
        'To introduce Classical Tamil literature to students of Visva-Bharati (Central University), Santiniketan, a nine-day workshop was held at CICT from 18 to 26 January 2024. Thirty-three undergraduate students of the university took part.',
        'In all thirty-four sessions, subject experts delivered lectures introducing the Tamil classics. ' + CHAIR_EN + ' Dr. Seethalakshmi Viswanath, educational consultant and translator, attended as chief guest and delivered the special address at the inauguration.',
        'Research Officer Dr. K. Jayakumari coordinated the workshop, with Junior Research Officer Dr. M. Susila as co-coordinator. The workshop is one of the ways in which the institute takes Tamil to students from other states.',
      ],
      ta: [
        'விஸ்வ பாரதி மத்தியப் பல்கலைக்கழக மாணவர்களுக்குத் தமிழ்ச் செவ்விலக்கியங்களை அறிமுகப்படுத்தும் நோக்கில் ஒன்பது நாள் பயிலரங்கம் 18.01.2024 முதல் 26.01.2024 வரை செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. இப்பயிலரங்கில் விஸ்வ பாரதி மத்தியப் பல்கலைக்கழகத்தைச் சேர்ந்த முப்பத்துமூன்று இளநிலை மாணவர்கள் பங்கேற்றனர்.',
        'பயிலரங்கின் முப்பத்துநான்கு அமர்வுகளிலும் தமிழ்ச் செவ்விலக்கியங்களை அறிமுகப்படுத்தும் நோக்கில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். ' + CHAIR_TA + ' கல்வியியல் ஆலோசகரும் மொழிபெயர்ப்பாளருமான முனைவர் சீதாலட்சுமி விஸ்வநாத் சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார்.',
        'இப்பயிலரங்கின் ஒருங்கிணைப்பாளராக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரியும் இணை ஒருங்கிணைப்பாளராக இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் மா. சுசிலாவும் செயல்பட்டனர். பிற மாநிலத்தவருக்கும் தமிழைக் கொண்டு சேர்க்கும் நிறுவனப் பணிகளுள் இப்பயிலரங்கமும் ஒன்றாகும்.',
      ],
    },
    photos: photos('ws01-visva-bharati', [CAP.dais, g('Students of Visva-Bharati University', 'விஸ்வ பாரதி பல்கலைக்கழக மாணவர்கள்')]),
  }),

  E({
    id: 'ws02-tradition',
    category: 'seminars',
    when: ['2024-02-14', '2024-02-23'],
    sessions: 30,
    title: { en: 'Workshop 2: Tamil Tradition and Its Continuity in Classical Grammar and Literature (Deity, Worship, Ritual, Totem)', ta: 'பயிலரங்கம் 2: செம்மொழித் தமிழ் இலக்கண, இலக்கியங்கள் காட்டும் தமிழர் மரபும் நீட்சியும் (தெய்வம், வழிபாடு, சடங்கு, குலக்குறி)' },
    venue: {
      en: 'CICT Campus, Perumbakkam; fieldwork among the fishermen of Mamallapuram (17.02.2024) and the Irular of Kotthimangalam village, Thirukkazhukundram (18.02.2024)',
      ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், பெரும்பாக்கம்; கள ஆய்வு: மாமல்லபுரம் மீனவர்கள் (17.02.2024), திருக்கழுக்குன்றம், கொத்திமங்கலம் கிராம இருளர் பழங்குடியினர் (18.02.2024)',
    },
    people: [
      ...CHAIR,
      R(ROLE.inaugural, BHARATHI),
      R(ROLE.valedictory, g('Prof. G. Stephen, Director, Postgraduate Extension Centre, Manonmaniam Sundaranar University, Tirunelveli', 'பேராசிரியர் ஞா. ஸ்டீபன், இயக்குநர், முதுகலை விரிவாக்க மையம், மனோன்மணியம் சுந்தரனார் பல்கலைக்கழகம், திருநெல்வேலி')),
      R(ROLE.trainer, MUTHIAH),
      R(ROLE.participants, g('40 scholars from universities and colleges', 'பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளைச் சேர்ந்த நாற்பது ஆய்வாளர்கள்')),
      R(ROLE.coordinator, AROKKIYADASU),
      R(ROLE.cocoordinator, KARUMBAYIRAM),
    ],
    overview: {
      en: [
        'Many scholars have shown that folk traditions lie at the source of the origin and growth of Classical Tamil grammar and literature. To view the deities, myths, worship, rituals and totems recorded in the classics through the approach of folkloristics, the ten-day workshop "Tamil Tradition and Its Continuity in Classical Tamil Grammar and Literature" was held at CICT from 14 to 23 February 2024.',
        'Forty scholars from universities and colleges took part, and subject experts presented papers on a wide range of subjects in all thirty sessions. As part of the workshop, fieldwork was carried out on 17 February among the fishermen of Mamallapuram and on 18 February among the Irular tribal people of Kotthimangalam village, Thirukkazhukundram. Prof. O. Muthiah of the Gandhigram Rural Institute spoke to the scholars on the methods of fieldwork and trained them in it.',
        CHAIR_EN + ' Prof. S. Bhakthavatsala Bharathi, former Director of the Pondicherry Institute of Linguistics and Culture, gave the special address at the inauguration, and Prof. G. Stephen, Director of the Postgraduate Extension Centre of Manonmaniam Sundaranar University, Tirunelveli, at the valedictory. Junior Research Officers Dr. A. Arokkiyadasu and Dr. S. Karumbayiram served as coordinator and co-coordinator.',
      ],
      ta: [
        'செம்மொழித் தமிழ் இலக்கண, இலக்கியங்களின் தோற்றத்திற்கும் வளர்ச்சிக்கும் நாட்டுப்புற வழக்காறுகள் மூலமாக இருக்கின்றன என்பது குறித்து அறிஞர்கள் பலரும் ஆராய்ந்து வெளிப்படுத்தியுள்ளனர். செம்மொழித் தமிழ் இலக்கண, இலக்கியங்கள் காட்டும் தெய்வம், தொன்மம், வழிபாடு, சடங்கு, குலக்குறி போன்றவற்றை நாட்டுப்புறவியல் அணுகுமுறையில் நோக்கும் வகையில் “செம்மொழித் தமிழ் இலக்கண, இலக்கியங்கள் காட்டும் தமிழர் மரபும் நீட்சியும்” என்னும் பத்து நாள் பயிலரங்கம் 14.02.2024 முதல் 23.02.2024 வரை செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது.',
        'பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளிலிருந்து நாற்பது ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பது அமர்வுகளிலும் பல்வேறு ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். இப்பயிலரங்கின் ஒருபகுதியாக 17.02.2024, 18.02.2024 ஆகிய இரண்டு நாட்கள் முறையே மாமல்லபுரம் மீனவர்களிடமும் திருக்கழுக்குன்றம், கொத்திமங்கலம் கிராம இருளர் பழங்குடியினரிடமும் கள ஆய்வு மேற்கொள்ளப்பட்டது. இக்கள ஆய்வுப் பணியில் ஈடுபட்ட ஆய்வாளர்களுக்குக் காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகப் பேராசிரியர் ஒ. முத்தையா அவர்கள் கள ஆய்வு நெறிமுறைகள் குறித்து உரைவழங்கிக் கள ஆய்வுப் பயிற்சியும் அளித்தார்.',
        CHAIR_TA + ' புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவன மேனாள் இயக்குநர் பேராசிரியர் சீ. பக்தவத்சல பாரதி தொடக்க விழாவிலும், திருநெல்வேலி, மனோன்மணியம் சுந்தரனார் பல்கலைக்கழக முதுகலை விரிவாக்க மையத்தின் இயக்குநர் பேராசிரியர் ஞா. ஸ்டீபன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரை ஆற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் அ. ஆரோக்கியதாசு ஒருங்கிணைப்பாளராகவும் முனைவர் சே. கரும்பாயிரம் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws02-tradition', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws03-tolkappiyam',
    category: 'seminars',
    when: ['2024-02-20', '2024-02-29'],
    sessions: 38,
    title: { en: 'Workshop 3: Tolkappiyam Commentaries from Sociological, Psychological, Linguistic and Cultural Perspectives', ta: 'பயிலரங்கம் 3: சமூகவியல், உளவியல், மொழியியல் மற்றும் பண்பாட்டியல் நோக்கில் தொல்காப்பிய உரைகள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. N. Lalitha Raja, Assistant Professor, Centre of Advanced Study in Linguistics, Annamalai University, Chidambaram', 'முனைவர் ந. லலிதா ராஜா, உதவிப் பேராசிரியர், மொழியியல் உயராய்வு மையம், அண்ணாமலைப் பல்கலைக்கழகம், சிதம்பரம்')),
      R(ROLE.valedictory, g('Prof. R. Muralidharan, former Head, School of Indian Languages, Tamil University, Thanjavur', 'பேராசிரியர் இரா. முரளிதரன், மேனாள் துறைத்தலைவர், இந்திய மொழிகள் பள்ளி, தமிழ்ப் பல்கலைக்கழகம், தஞ்சாவூர்')),
      R(ROLE.participants, g('37 scholars from universities and colleges', 'பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளைச் சேர்ந்த முப்பத்தேழு ஆய்வாளர்கள்')),
      R(ROLE.coordinator, SELVADURAI),
      R(ROLE.cocoordinator, MARIAPPAN),
    ],
    overview: {
      en: [
        "Tolkappiyam, one of the oldest books in the world, reveals the linguistic power of the Tamils and the elements of their cultural life, and remains a guide for the future; it is a touchstone for Tamil grammar and culture. François Gros called it 'the conscience of the Sangam poets'. Commentators such as Ilampooranar, Senavaraiyar, Nachinarkkiniyar, Perasiriyar and Kalladar wrote on it, and as scholars in every age produced new commentaries, it grew into a great grammar rich in exegesis. Tolkappiyar's approach, setting down a grammar for Tamil three thousand years ago, was a linguistic one.",
        "To approach the social, cultural and psychological elements of Tolkappiyam through its commentaries from a linguistic viewpoint, the ten-day workshop 'Tolkappiyam Commentaries from Sociological, Psychological, Linguistic and Cultural Perspectives' was held at CICT from 20 to 29 February 2024. Thirty-seven scholars from universities and colleges took part, and subject experts presented papers in all thirty-eight sessions.",
        CHAIR_EN + ' Dr. N. Lalitha Raja, Assistant Professor at the Centre of Advanced Study in Linguistics, Annamalai University, gave the special address at the inauguration, and Prof. R. Muralidharan, former Head of the School of Indian Languages, Tamil University, Thanjavur, at the valedictory. Junior Research Officers Dr. M. Selvadurai and Dr. V. Mariappan served as coordinator and co-coordinator.',
      ],
      ta: [
        'உலகின் பழமையான நூல்களில் ஒன்றான தொல்காப்பியம், தமிழரின் மொழி ஆற்றலையும், பண்பாட்டு வாழ்வியல் கூறுகளையும் வெளிக்காட்டுவதோடு வருங்காலப் புதுஉலகுக்கு வழிகாட்டியாகவும் திகழ்கிறது. தமிழ்மொழியின் இலக்கணம், பண்பாடு ஆகியவற்றிற்கு ஓர் உரைகல்லாகவும் இந்நூல் விளங்குகிறது. சங்கக் கவிஞர்களின் மனச்சாட்சி ‘தொல்காப்பியம்’ என்று பிரான்சுவா குரோ கூறியுள்ளார். இந்நூலுக்கு இளம்பூரணர், சேனாவரையர், நச்சினார்க்கினியர், பேராசிரியர், கல்லாடர் முதலான உரையாசிரியர்கள் உரையெழுதியுள்ளனர். புலவர் பெருமக்கள் காலந்தோறும் பல உரைகளை உருவாக்கியதன் விளைவாய் இந்நூல் உரைவளம் கொண்ட பேரிலக்கணமாகத் திகழ்கிறது. மூவாயிரம் ஆண்டுகளுக்கு முன்னர்த் தமிழ்மொழிக்கு இலக்கணம் வகுத்த தொல்காப்பியரின் அணுகுமுறை மொழியியல் சார்ந்ததாகும்.',
        'தொல்காப்பிய உரைகளை முன்வைத்துத் தொல்காப்பியத்தில் காணப்படும் சமூகம், பண்பாடு, உளவியல் கூறுகளை மொழியியல் பார்வையில் அணுகி ஆராய்ந்து ஆய்வாளர்களுக்கு எடுத்தியம்பும் நோக்கில் ‘சமூகவியல், உளவியல், மொழியியல் மற்றும் பண்பாட்டியல் நோக்கில் தொல்காப்பிய உரைகள்’ என்னும் பத்து நாள் பயிலரங்கம் 20.02.2024 முதல் 29.02.2024 வரை நிறுவனத்தில் நடைபெற்றது. பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளிலிருந்து முப்பத்தேழு ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' சிதம்பரம், அண்ணாமலைப் பல்கலைக்கழக மொழியியல் உயராய்வு மையத்தின் உதவிப் பேராசிரியர் முனைவர் ந. லலிதா ராஜா தொடக்க விழாவிலும், தஞ்சாவூர்த் தமிழ்ப் பல்கலைக்கழக இந்திய மொழிகள் பள்ளியின் மேனாள் துறைத்தலைவர் பேராசிரியர் இரா. முரளிதரன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் மு. செல்வதுரை ஒருங்கிணைப்பாளராகவும் முனைவர் வ. மாரியப்பன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws03-tolkappiyam', [CAP.release, CAP.audience]),
  }),

  E({
    id: 'ws04-editions',
    category: 'seminars',
    when: ['2024-02-28', '2024-03-05'],
    sessions: 26,
    title: { en: 'Workshop 4: First Editions and Reprints of the Tamil Classics — A Comparative Study', ta: 'பயிலரங்கம் 4: தமிழ்ச் செவ்வியல் நூல்களின் முதற்பதிப்புகளும் மறுபதிப்புகளும் - ஒப்பாய்வு' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. S. Venugopal, Associate Professor of Tamil, Kumaraguru College of Arts and Science, Coimbatore', 'முனைவர் சு. வேணுகோபால், தமிழ்த் துறை இணைப்பேராசிரியர், குமரகுரு கலை மற்றும் அறிவியல் கல்லூரி, கோயம்புத்தூர்')),
      R(ROLE.valedictory, g('Prof. E. Sundaramoorthy, then Vice-Chairperson, CICT', 'பேராசிரியர் இ. சுந்தரமூர்த்தி, அப்போதைய நிறுவனத் துணைத்தலைவர்')),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, NAGARAJAN),
      R(ROLE.cocoordinator, THAMARAI),
    ],
    overview: {
      en: [
        'We know much about the first editions of the forty-one Tamil classics and how they were edited. But it is equally essential to know the history of how those first editions were reprinted from time to time, and how each reprint was edited. Why did an editor publish the same book several times? Why do reprints become necessary, and what further need do they meet? To know this history is to know the history of the Tamil scholarly community — and by studying the first editions and reprints of the forty-one classics, from Tolkappiyam to Muthollayiram, one can understand the need for critical editions.',
        "To make researchers in Tamil studies aware of critical-edition work and draw them into research on it, the seven-day workshop 'First Editions and Reprints of the Tamil Classics — A Comparative Study' was held at CICT from 28 February to 5 March 2024. Twenty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + ' Dr. S. Venugopal, Associate Professor of Tamil at Kumaraguru College of Arts and Science, Coimbatore, gave the special address at the inauguration, and the then Vice-Chairperson of CICT, Prof. E. Sundaramoorthy, at the valedictory. Junior Research Officer Dr. M. Nagarajan coordinated the workshop, with Junior Research Fellow Tmt. M. Thamaraiselvi as co-coordinator.',
      ],
      ta: [
        'நாற்பத்தொரு தமிழ்ச் செவ்வியல் நூல்களின் முதற்பதிப்புகள் குறித்த செய்திகளையும் அவற்றின் பதிப்பு முறைகள் குறித்த விவரங்களையும் நாம் அறிந்துவைத்திருக்கிறோம். ஆனால் இம்முதற்பதிப்பு நூல்கள் மீண்டும் மறுபதிப்புகளாக அவ்வப்போது வெளிவந்திருக்கின்ற வரலாறு குறித்தும் அவற்றின் பதிப்பு முறைகள் குறித்தும் அறிவது இன்றியமையாததாகின்றது. ஒரு பதிப்பாசிரியர் ஒரு நூலைப் பலமுறைப் பதிப்பிப்பதற்கான காரணங்களையும் நோக்கங்களையும் அறிவது ஆய்வுச் சூழலின் தேவையாகும். மறுபதிப்புகளின் தேவை ஏன் எழுகிறது? எதற்காகப் பதிப்பிக்கப்படுகிறது? என்ற வரலாற்றை அறிவது தமிழ்ப் புலமைச் சமூகத்தின் வரலாற்றை அறிவதாகும். தொல்காப்பியம் முதலாக முத்தொள்ளாயிரம் ஈறாக நாற்பத்தொரு செவ்வியல் நூல்களின் முதற்பதிப்புகள், மறுபதிப்புகள் குறித்து அறிந்துகொள்வதன் மூலம் செம்பதிப்பின் தேவைகளையும் அறிந்துகொள்ள முடியும்.',
        'தமிழ்க் கல்விப் புலத்திலுள்ள ஆய்வாளர்களிடம் செம்பதிப்புப் பணிகளை அறியவைத்தலும் அது குறித்த ஆய்வில் ஈடுபட வைப்பதுமான விழிப்புணர்வை ஏற்படுத்தும் நோக்கில் “தமிழ்ச் செவ்வியல் நூல்களின் முதற்பதிப்புகளும் மறுபதிப்புகளும் – ஒப்பாய்வு” என்னும் ஏழு நாள் பயிலரங்கம் 28.02.2024 முதல் 05.03.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' கோயம்புத்தூர், குமரகுரு கலை மற்றும் அறிவியல் கல்லூரியின் தமிழ்த் துறை இணைப்பேராசிரியர் முனைவர் சு. வேணுகோபால் தொடக்க விழாவிலும், நிறுவனத்தின் அப்போதைய துணைத்தலைவர் பேராசிரியர் இ. சுந்தரமூர்த்தி நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ம. நாகராஜன் ஒருங்கிணைப்பாளராகவும் இளநிலை ஆய்வு வளமையர் திருமதி ம. தாமரைச்செல்வி இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws04-editions', [CAP.certificate, CAP.audience]),
  }),

  E({
    id: 'ws05-mayon',
    category: 'seminars',
    when: ['2024-03-01', '2024-03-07'],
    sessions: 26,
    title: { en: 'Workshop 5: Mayon in the Classical Tamil Literary Tradition', ta: 'பயிலரங்கம் 5: தமிழ்ச் செவ்விலக்கிய மரபில் மாயோன்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g("Navalar Narayanan, Vice-President, All India Tamil Writers' Association", 'நாவலர் நாராயணன், துணைத்தலைவர், அனைத்திந்திய தமிழ் எழுத்தாளர்கள் சங்கம்')),
      R(ROLE.valedictory, g('Thiru. P. N. Parasuraman, former Honorary Editor, Sakthi Vikatan', 'திரு. பி. என். பரசுராமன், மேனாள் கெளரவப் பொறுப்பாசிரியர், சக்தி விகடன்')),
      R(ROLE.participants, g('26 scholars', 'இருபத்தாறு ஆய்வாளர்கள்')),
      R(ROLE.coordinator, ARULMANI),
      R(ROLE.cocoordinator, TAMILVANAN),
    ],
    overview: {
      en: [
        "The culture of the Tamils, one of the world's ancient peoples, is unique. Matching each landscape with its own elements, the Tamils named its deity among them; Tolkappiyam, the oldest Tamil text, speaks of four deities — Mayon, Seyon, Vendhan and Varunan. Of these, Mayon is honoured foremost as the deity of the Mullai landscape of forests and their surroundings, and the Tolkappiyam sutra 'Mayon meya kaadurai ulagamum' bears witness to his worship over a very long period.",
        "To set out this tradition of worship for students from a research perspective, the seven-day workshop 'Mayon in the Classical Tamil Literary Tradition' was held at CICT from 1 to 7 March 2024. Twenty-six scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + " Navalar Narayanan, Vice-President of the All India Tamil Writers' Association, gave the special address at the inauguration, and Thiru. P. N. Parasuraman, former Honorary Editor of Sakthi Vikatan, at the valedictory. Research Officer Dr. R. Arulmani coordinated the workshop, with Junior Research Officer Dr. M. Tamilvanan as co-coordinator.",
      ],
      ta: [
        'உலகின் தொல்குடிகளுள் ஒன்றான தமிழ்க்குடியின் பண்பாடு தனித்தன்மை வாய்ந்ததாகும். தமிழர்கள் தாம் வாழும் சூழலுக்கு ஏற்ப ஒவ்வொரு நிலத்திற்கும் ஏற்ற கருப்பொருள்களில் ஒன்றாகத் தெய்வங்களைக் குறிப்பிட்டுள்ளனர். தமிழின் தொன்மையான நூலான தொல்காப்பியம் மாயோன், சேயோன், வேந்தன், வருணன் என்று நால்வகைத் தெய்வங்களைக் குறிப்பிடுகிறது. இவற்றுள் காடும் காடுசார்ந்த இடமான முல்லை நிலத்திற்குரிய தெய்வமாக மாயோன் முதன்மையாகச் சிறப்பிக்கப்படுகிறார். “மாயோன் மேய காடுறை உலகமும்” என்னும் தொல்காப்பிய நூற்பா மாயோனின் பன்னெடுங்கால வழிபாட்டை உணர்த்துவதாக உள்ளது.',
        'இவ்வழிபாட்டு மரபை ஆய்வு நோக்கில் மாணவர்களுக்கு எடுத்துரைக்கும் வகையில் ‘தமிழ்ச் செவ்விலக்கிய மரபில் மாயோன்’ என்னும் ஏழு நாள் பயிலரங்கம் 01.03.2024 முதல் 07.03.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தாறு ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' அனைத்திந்திய தமிழ் எழுத்தாளர்கள் சங்கத்தின் துணைத்தலைவர் நாவலர் நாராயணன் தொடக்க விழாவிலும், சக்தி விகடனின் மேனாள் கெளரவப் பொறுப்பாசிரியர் திரு. பி. என். பரசுராமன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ம. தமிழ்வாணன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws05-mayon', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws06-palaeography',
    category: 'seminars',
    when: ['2024-03-06', '2024-03-15'],
    sessions: 38,
    title: { en: 'Workshop 6: Palaeography of Classical Tamil — From the Indus Script to Vatteluttu', ta: 'பயிலரங்கம் 6: செவ்வியல் தமிழின் தொல்லெழுத்தியல் பயிலரங்கு' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Prof. R. Mathivanan, former Director, Senthamizh Etymological Dictionary Project, Government of Tamil Nadu', 'பேராசிரியர் இரா. மதிவாணன், மேனாள் இயக்குநர், செந்தமிழ்ச் சொற்பிறப்பியல் அகரமுதலித் திட்டம், தமிழ்நாடு அரசு')),
      R(ROLE.valedictory, g('Prof. P. Marudhanayagam, former Director, Pondicherry Institute of Linguistics and Culture', 'பேராசிரியர் ப. மருதநாயகம், மேனாள் இயக்குநர், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவனம்')),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, THAMARAI),
      R(ROLE.cocoordinator, SARAVANAN),
    ],
    overview: {
      en: [
        "The Indus Valley civilisation is one of the oldest in the world, and scholars such as the Finnish Asko Parpola and Iravatham Mahadevan have argued before the world that it was a Tamil (Dravidian) civilisation. By the tradition of the three Tamil Sangams, pictographic writing belongs to the first, the Indus script to the second, and Tamili — from which came Vatteluttu, and in the Chola period today's Tamil letters — to the third: an unbroken chain revealing 5,000 years of Tamil writing. The ancient Indus script has been found in Tamil Nadu at Sembian Kandiyur and Keeladi, and evidence mixing the Indus and Tamili scripts has been found in Andhra Pradesh, Kerala and Sri Lanka, confirming that they once stood as a pan-Indian script.",
        "Tolkappiyam records that Tamil was written in 'kannezhuthu' and 'kolezhuthu'. Through the ages Tamil letters were written on hero stones, palm leaves, paper, teak, fired clay tablets, pots, copper plates, leather and stone inscriptions. To examine, from many angles, writing and its making, changes of script over time, kinds of writing and writing materials, scribes, words, word formation and meaning, the ten-day 'Workshop on the Palaeography of Classical Tamil' was held at CICT from 6 to 15 March 2024. Twenty-five scholars took part, and subject experts presented papers in all thirty-eight sessions.",
        CHAIR_EN + ' Prof. R. Mathivanan, former Director of the Senthamizh Etymological Dictionary Project, Government of Tamil Nadu, gave the special address at the inauguration, and Prof. P. Marudhanayagam, former Director of the Pondicherry Institute of Linguistics and Culture, at the valedictory. Junior Research Fellow Tmt. M. Thamaraiselvi coordinated the workshop, with Junior Research Officer Dr. T. Saravanan as co-coordinator.',
      ],
      ta: [
        'உலகின் தொன்முது நாகரிகங்களில் ஒன்று என்னும் சிறப்புடையது சிந்துவெளி நாகரிகம். அது தமிழிய நாகரிகமே எனப் பின்லாந்து அறிஞர் அஸ்கோ பர்போலோ, ஐராவதம் மகாதேவன் போன்றோர் உலக அரங்கில் நிலைநாட்டியுள்ளனர். மூன்று தமிழ்ச்சங்க வரலாற்றின்படி முதல் தமிழ்ச்சங்க காலத்தில் ஓவிய எழுத்தும் இரண்டாம் தமிழ்ச்சங்க காலத்தில் சிந்துவெளி எழுத்தும் மூன்றாம் தமிழ்ச்சங்க காலத்தில் தமிழி எழுத்தும் அதிலிருந்து வட்டெழுத்தும் சோழர் காலத்தில் இன்றைய தமிழ் எழுத்துமாக வளர்ந்த தமிழ் எழுத்துகளின் வளர்ச்சி வரலாறு, தொடர்பறாத 5000 ஆண்டுகாலத் தமிழ் எழுத்தின் தொன்மையைப் புலப்படுத்துகிறது. மிகத் தொன்மையான சிந்துவெளி எழுத்து தமிழ்நாட்டில் செம்பியன் கண்டியூர், கீழடி ஆகிய இடங்களில் கிடைத்துள்ளது. ஆந்திர, கேரள மாநிலங்களிலும் இலங்கையிலும் சிந்துவெளி எழுத்தும் தமிழி எழுத்துகளும் கலந்த நிலையில் தொல்லியல் தரவுகள் கண்டறியப்பட்டுள்ளன. ஆகவே சிந்துவெளி எழுத்தும் தமிழி எழுத்தும் இந்தியாவின் ஒரே பொது எழுத்தாக (Pan Indian Script) நின்று நிலவின என்பது உறுதிப்படுகிறது.',
        'தமிழ் மொழியின் எழுத்தியல் வரலாறு பண்டைய காலந்தொட்டு கண்ணெழுத்து, கோலெழுத்து முறையில் எழுதப் பெற்றதைத் தொல்காப்பியம் குறிப்பிடுகிறது. நடுகற்கள், ஓலைச்சுவடி, தாட்சுவடி, தேக்குமரம், சுட்ட களிமண் பலகைகள், பானைகள், செப்புத்தகடுகள், தோல் ஆவணங்கள், கல்வெட்டுகள் ஆகிய பல்வேறு எழுதுபொருட்களில் காலந்தோறும் தமிழ் எழுத்துகள் எழுதப்பெற்று வந்துள்ளன. எழுத்து, அதன் ஆக்கம், காலந்தோறும் நிகழ்ந்த வரிவடிவ மாற்றம், எழுதும் வகைமை, எழுதுபொருட்களின் வகைப்பாடு, எழுத்தர்கள், சொல், சொல்லாக்கம், பொருண்மை ஆகிய கருத்தியல்களைப் பன்முக நோக்கில் ஆய்ந்து எடுத்துரைக்கும் நோக்கில் “செவ்வியல் தமிழின் தொல்லெழுத்தியல் பயிலரங்கு” என்னும் பத்து நாள் பயிலரங்கம் 06.03.2024 முதல் 15.03.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' தமிழ்நாடு அரசின் செந்தமிழ்ச் சொற்பிறப்பியல் அகரமுதலித் திட்ட மேனாள் இயக்குநர் பேராசிரியர் இரா. மதிவாணன் தொடக்க விழாவிலும், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவன மேனாள் இயக்குநர் பேராசிரியர் ப. மருதநாயகம் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரை ஆற்றினர். நிறுவன இளநிலை ஆய்வு வளமையர் திருமதி ம. தாமரைச்செல்வி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws06-palaeography', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws07-malaysia',
    category: 'seminars',
    when: ['2024-04-06', '2024-04-10'],
    sessions: 18,
    title: { en: 'Workshop 7: Translating Classical Tamil Literature — for Malaysian Tamil Professors', ta: 'பயிலரங்கம் 7: மலேசியத் தமிழ்ப் பேராசிரியர்களுக்குத் தமிழ்ச் செவ்விலக்கியங்களின் மொழிபெயர்ப்புக் குறித்த பயிலரங்கம்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. Selvajothi Ramalingam, Senior Lecturer, Faculty of Languages and Linguistics, University of Malaya, Malaysia', 'முனைவர் செல்வஜோதி இராமலிங்கம், முதுநிலை விரிவுரையாளர், மொழிகள் மற்றும் மொழியியல் புலம், மலாயாப் பல்கலைக்கழகம், மலேசியா')),
      R(ROLE.valedictory, g('Dr. Manonmani Devi Muthu A. Annamalai, Associate Professor, Sultan Idris Education University, Malaysia', 'முனைவர் மனோன்மணி தேவி முத்து. ஆறு. அண்ணாமலை, இணைப்பேராசிரியர், சுலுத்தான் இதுரீசு கல்வியியல் பல்கலைக்கழகம், மலேசியா')),
      R(ROLE.participants, g('28 Tamil professors from Malaysian universities', 'மலேசியப் பல்கலைக்கழகங்களைச் சேர்ந்த இருபத்தெட்டு தமிழ்ப் பேராசிரியர்கள்')),
      R(ROLE.coordinator, JAYAKUMARI),
      R(ROLE.cocoordinator, SUSILA),
    ],
    overview: {
      en: [
        'A five-day workshop on the translation of Classical Tamil literature for Malaysian Tamil professors was held at CICT from 6 to 10 April 2024. Twenty-eight Tamil professors from Malaysian universities took part, and subject experts presented papers in all eighteen sessions.',
        CHAIR_EN + ' Dr. Selvajothi Ramalingam, Senior Lecturer in the Faculty of Languages and Linguistics, University of Malaya, gave the special address at the inauguration, and Dr. Manonmani Devi Muthu A. Annamalai, Associate Professor at Sultan Idris Education University, Malaysia, at the valedictory.',
        'Research Officer Dr. K. Jayakumari coordinated the workshop, with Junior Research Officer Dr. M. Susila as co-coordinator.',
      ],
      ta: [
        'மலேசியத் தமிழ்ப் பேராசிரியர்களுக்குத் தமிழ்ச் செவ்விலக்கியங்களின் மொழிபெயர்ப்புக் குறித்த ஐந்து நாள் பயிலரங்கம் 06.04.2024 முதல் 10.04.2024 வரை செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. மலேசியப் பல்கலைக்கழகங்களிலிருந்து இருபத்தெட்டு தமிழ்ப் பேராசிரியர்கள் பங்கேற்ற இப்பயிலரங்கின் பதினெட்டு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' மலேசியா, மலாயாப் பல்கலைக்கழக மொழிகள் மற்றும் மொழியியல் புலத்தின் முதுநிலை விரிவுரையாளர் முனைவர் செல்வஜோதி இராமலிங்கம் தொடக்க விழாவிலும், மலேசியா, சுலுத்தான் இதுரீசு கல்வியியல் பல்கலைக்கழக இணைப்பேராசிரியர் முனைவர் மனோன்மணி தேவி முத்து. ஆறு. அண்ணாமலை நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர்.',
        'இப்பயிலரங்கின் ஒருங்கிணைப்பாளராக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரியும் இணை ஒருங்கிணைப்பாளராக இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் மா. சுசிலாவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws07-malaysia', [CAP.dais, g('The Malaysian Tamil professors at the sessions', 'அமர்வுகளில் மலேசியத் தமிழ்ப் பேராசிரியர்கள்')]),
  }),

  E({
    id: 'ws08-painting',
    category: 'seminars',
    when: ['2024-04-24', '2024-04-30'],
    sessions: 26,
    title: { en: 'Workshop 8: Painting Traditions of Tamil Nadu', ta: 'பயிலரங்கம் 8: தமிழக ஓவிய மரபுகள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Artist Thiru. Trotsky Marudu (address)', 'ஓவியர் திரு. டிராட்ஸ்கி மருது (கருத்துரை)'), g('Writer Thiru. S. Ramakrishnan (special address)', 'எழுத்தாளர் திரு. எஸ். ராமகிருஷ்ணன் (சிறப்புரை)')),
      R(ROLE.keynote, BALUSAMY),
      R(ROLE.valedictory, g('Dr. Thiyaga. Sathiyamoorthy, former Superintendent, Archaeological Survey of India', 'முனைவர் தியாக. சத்தியமூர்த்தி, மேனாள் கண்காணிப்பாளர், இந்தியத் தொல்லியல் துறை')),
      R(ROLE.participants, g('30 scholars', 'முப்பது ஆய்வாளர்கள்')),
      R(ROLE.coordinator, VENKATESAN),
      R(ROLE.cocoordinator, ARULMANI),
    ],
    overview: {
      en: [
        "Painting is matchless among the art forms, praised as the king of the arts. From the very dawn of civilisation, people drew what they loved on the things around them in natural colours, making them into objects of beauty; before recorded history they painted what they saw each day on the walls of the natural rock shelters where they lived. The Sangam literature's records of paintings on the walls of buildings are especially noteworthy, and archaeological evidence shows that images of deities were painted and worshipped before they were carved in stone. The mural tradition that flourished under the Pallavas and Pandyas reached its height under Rajaraja Chola. Most of the paintings across Tamil Nadu have been lost, and what remains must be preserved.",
        "To make this need felt, the seven-day workshop 'Painting Traditions of Tamil Nadu' was held at CICT from 24 to 30 April 2024. Thirty scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + ' At the inauguration, artist Thiru. Trotsky Marudu offered his reflections, writer Thiru. S. Ramakrishnan delivered the special address, and Dr. S. Balusamy, former Professor of Tamil at Madras Christian College, gave the keynote. Dr. Thiyaga. Sathiyamoorthy, former Superintendent of the Archaeological Survey of India, spoke at the valedictory. Junior Research Officer Dr. R. Venkatesan coordinated the workshop, with Research Officer Dr. R. Arulmani as co-coordinator.',
      ],
      ta: [
        '‘ஓவியம்’ ஏனைய கலை வடிவங்களுள்ளும் ஒப்பற்ற சிறப்புடையது; கலைகளின் அரசனாகப் போற்றப்படுவது. மனித நாகரிகத்தின் மிகத் தொடக்கக் காலத்திலேயே, தன்னைச் சூழ்ந்திருக்கும் பொருள்களின் மீது தனக்கு விருப்பமானவற்றை இயற்கை வண்ணங்களைக் கொண்டு வரைந்து அவற்றை அழகியல் நிறைந்த கலைப்பொருளாக்கியுள்ளான் மனிதன். வரலாற்றுக் காலத்திற்கு முன்னரே தான் தங்கியிருந்த இயற்கைக் குகைத்தளங்களில் அன்றாடம் கண்டுணர்ந்தவற்றை வரைந்து வைத்திருந்தான். கட்டடச் சுவர்களில் தீட்டப்பட்டிருந்த ஓவியங்கள் குறித்த சங்க இலக்கியப் பதிவுகள் மிகவும் கவனத்திற்குரியனவாகும். கல்லில் சிலையாக வடித்து வழிபடுவதற்குமுன் தெய்வ உருவங்கள் ஓவியங்களாகத் தீட்டி வழிபடப்பட்டதைத் தொல்லியல் சான்றுகள் உணர்த்துகின்றன. பல்லவர், பாண்டியர் காலத்தில் செழித்த சுவரோவிய மரபு, இராசராச சோழன் காலத்தில் புகழின் உச்சம் அடைந்தது. தமிழகத்தின் பல பகுதிகளிலுள்ள ஓவியங்களில் பெரும்பாலானவை இழக்கப்பட்டுவிட்டன. இருப்பவற்றைப் பேணிக் காப்பது இன்றியமையாததாகும்.',
        'இவற்றின் தேவையை உணரும் வகையில் “தமிழக ஓவிய மரபுகள்” என்னும் ஏழு நாள் பயிலரங்கம் 24.04.2024 முதல் 30.04.2024 வரை நிறுவனத்தில் நடைபெற்றது. முப்பது ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' தொடக்க விழாவில் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்ட ஓவியர் திரு. டிராட்ஸ்கி மருது கருத்துரையும் எழுத்தாளர் திரு. எஸ். ராமகிருஷ்ணன் சிறப்புரையும் சென்னைக் கிறித்துவக் கல்லூரியின் மேனாள் தமிழ்ப் பேராசிரியர் முனைவர் சா. பாலுசாமி நோக்கவுரையும் ஆற்றினர். நிறைவு விழாவில் இந்தியத் தொல்லியல் துறையின் மேனாள் கண்காணிப்பாளர் முனைவர் தியாக. சத்தியமூர்த்தி சிறப்புரையாற்றினார். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் இரா. வெங்கடேசன் ஒருங்கிணைப்பாளராகவும் ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws08-painting', [CAP.certificate]),
  }),

  E({
    id: 'ws09-census',
    category: 'seminars',
    when: ['2024-05-01', '2024-05-14'],
    sessions: 54,
    title: { en: 'Workshop 9: Teaching Basic Tamil to Census Officials', ta: 'பயிலரங்கம் 9: மக்கள் தொகைக் கணக்கெடுப்பு அலுவலர்களுக்கு அடிப்படைத் தமிழ்க் கற்பித்தல்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Thiru. Sajjan Singh R. Chavan, IAS, Director, Ministry of Home Affairs, and Director of Census Operations, Tamil Nadu', 'திரு. சஜ்ஜன்சிங் ஆர் சவான், இ.ஆ.ப., இயக்குநர், இந்திய அரசின் உள்துறை அமைச்சகம் & இயக்குநர், தமிழ்நாடு மக்கள் தொகைக் கணக்கெடுப்பு இயக்குநரகம்')),
      R(ROLE.valedictory, g('Thiru. S. Chinnadurai, Joint Director, Directorate of Census Operations, Tamil Nadu', 'திரு. சு. சின்னத்துரை, இணை இயக்குநர், தமிழ்நாடு மக்கள் தொகைக் கணக்கெடுப்பு இயக்குநரகம்')),
      R({ en: 'Keynote and concluding addresses', ta: 'நோக்கவுரை & நிறைவுரை' }, GOVINDARAJAN),
      R(ROLE.participants, g('16 officials of the central government’s Census office, Chennai', 'சென்னையிலுள்ள மத்திய அரசின் மக்கள் தொகைக் கணக்கெடுப்பு அலுவலகத்தைச் சேர்ந்த பதினாறு அலுவலர்கள்')),
      R(ROLE.coordinator, JAYAKUMARI),
      R(ROLE.cocoordinator, SUSILA),
    ],
    overview: {
      en: [
        "A fourteen-day workshop to teach basic Tamil to Census officials was held at CICT from 1 to 14 May 2024. Sixteen officials of the central government's Census office in Chennai took part, and subject experts gave lessons in basic Tamil across all fifty-four sessions.",
        CHAIR_EN + ' Thiru. Sajjan Singh R. Chavan, IAS, Director in the Union Ministry of Home Affairs and Director of Census Operations, Tamil Nadu, gave the special address at the inauguration, and Thiru. S. Chinnadurai, Joint Director of Census Operations, Tamil Nadu, at the valedictory. Hindi scholar Dr. M. Govindarajan gave the keynote at the inauguration and the concluding address at the valedictory.',
        'Research Officer Dr. K. Jayakumari coordinated the workshop, with Junior Research Officer Dr. M. Susila as co-coordinator. Like the Visva-Bharati workshop, it is part of the institute’s work of taking Tamil, without barriers, to people from other states.',
      ],
      ta: [
        'மக்கள் தொகைக் கணக்கெடுப்பு அலுவலர்களுக்கு அடிப்படைத் தமிழ்க் கற்பிக்கும் நோக்கில் பதினான்கு நாள் பயிலரங்கம் 01.05.2024 முதல் 14.05.2024 வரை செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. சென்னையிலுள்ள மத்திய அரசின் மக்கள் தொகைக் கணக்கெடுப்பு அலுவலகத்திலிருந்து பதினாறு அலுவலர்கள் பங்கேற்ற இப்பயிலரங்கின் ஐம்பத்துநான்கு அமர்வுகளிலும் துறைசார் அறிஞர்கள் அடிப்படைத் தமிழ் குறித்த ஆய்வுரைகளை வழங்கினர்.',
        CHAIR_TA + ' இந்திய அரசின் உள்துறை அமைச்சகத்தின் இயக்குநரும் தமிழ்நாடு, மக்கள் தொகைக் கணக்கெடுப்பு இயக்குநரகத்தின் இயக்குநருமான திரு. சஜ்ஜன்சிங் ஆர் சவான், இ.ஆ.ப., தொடக்க விழாவிலும், தமிழ்நாடு, மக்கள் தொகைக் கணக்கெடுப்பு இயக்குநரகத்தின் இணை இயக்குநர் திரு. சு. சின்னத்துரை நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். இந்தி மொழியறிஞர் முனைவர் மா. கோவிந்தராஜன் பயிலரங்கத் தொடக்க விழாவில் நோக்கவுரையும் நிறைவு விழாவில் நிறைவுரையும் ஆற்றினார்.',
        'இப்பயிலரங்கின் ஒருங்கிணைப்பாளராக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரியும் இணை ஒருங்கிணைப்பாளராக இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் மா. சுசிலாவும் செயல்பட்டனர். பிற மாநிலத்தவருக்கும் தமிழைத் தடையின்றிக் கொண்டு சேர்க்கும் நிறுவனப் பணியின் ஒரு பகுதியாக இப்பயிலரங்கம் அமைந்தது.',
      ],
    },
    photos: photos('ws09-census', [CAP.dais, g('The Census officials with CICT faculty', 'நிறுவன அலுவலர்களுடன் மக்கள் தொகைக் கணக்கெடுப்பு அலுவலர்கள்')]),
  }),

  E({
    id: 'ws10-women',
    category: 'seminars',
    when: ['2024-05-07', '2024-05-13'],
    sessions: 26,
    title: { en: 'Workshop 10: The Multifaceted Personality of Women in Classical Tamil Literature', ta: 'பயிலரங்கம் 10: தமிழ்ச் செவ்விலக்கியங்களில் மகளிரின் பன்முக ஆளுமை' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, VC),
      R(ROLE.valedictory, g('Tmt. Bharathi Baskar, speaker and writer', 'திருமதி பாரதி பாஸ்கர், பேச்சாளர் மற்றும் எழுத்தாளர்')),
      R(ROLE.performance, g('Silappathikaram Tholpavai Koothu (leather-puppet theatre), afternoon of day 3 (09.05.2024)', 'சிலப்பதிகாரத் தோற்பாவைக் கூத்து, மூன்றாம் நாள் (09.05.2024) பிற்பகல் அமர்வு')),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinators, DEVI, PERIYASAMY, KARTHIKEYAN, AKILAN),
    ],
    overview: {
      en: [
        "The Tamil classics vividly record that women in ancient Tamil Nadu lived with independence. Women's rights were upheld, and subjugation of women had not yet arisen; from the Sangam age to the age of the epics, the classics show the old Tamil society as a golden age for women. The Sangam poems confirm that the birth of a girl was a cause for joy, and they point to how well women's education flourished. Forty-one women poets contributed their verses to the Sangam literature, and the classics record women's lives, economy, education, social standing and contribution at many levels.",
        "To set out, through these records, women's learning, thought, personality and many-sided knowledge for women research scholars and professors, the seven-day workshop 'The Multifaceted Personality of Women in Classical Tamil Literature' was held at CICT from 7 to 13 May 2024. Twenty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions. On the afternoon of the third day, 9 May 2024, a Silappathikaram Tholpavai Koothu (leather-puppet theatre) was performed.",
        CHAIR_EN + ' Vice-Chairperson Prof. Dr. Sudha Seshayyan gave the special address at the inauguration, and speaker and writer Tmt. Bharathi Baskar at the valedictory. The workshop was coordinated by Research Officer Dr. N. Devi, Junior Research Officer Dr. N. Periyasamy and Programmers Thiru. S. Karthikeyan and Dr. R. Akilan.',
      ],
      ta: [
        'பண்டைத் தமிழகத்தில் பெண்கள் தனித்துவத்தோடு வாழ்ந்திருந்ததைத் தமிழ்ச் செவ்விலக்கியங்கள் சிறப்பாகப் பதிவு செய்திருக்கின்றன. பெண்ணுரிமை பேணப்பட்ட அக்காலத்தில் பெண்ணடிமைத்தனம் தோன்றியிருக்கவில்லை. மகளிருக்கான பொற்காலமாகப் பழந்தமிழ்ச் சமூகம் விளங்கியதைச் சங்க இலக்கியம் தொடங்கி காப்பியக் காலம் வரை தோன்றிய செவ்விலக்கியங்களின் பதிவுகள் வெளிப்படுத்துகின்றன. பெண் குழந்தைப் பிறப்பு மகிழ்ச்சிக்குரிய நிகழ்வாகக் கருதப்பெற்றதைச் சங்க இலக்கியங்கள் உறுதி செய்கின்றன. பண்டைச் சமூகத்தில் பெண் கல்வி சிறந்திருந்த பான்மையினையும் செவ்விலக்கியங்கள் சுட்டிச் சென்றுள்ளன. சங்க கால இலக்கியங்களில் நாற்பத்தொரு பெண் ஆளுமைகள் தம் கவிதைகளை வழங்கியிருக்கின்றனர். தமிழ்ச் செவ்விலக்கியங்கள் மகளிரின் வாழ்வியல், பொருளாதாரம், கல்வி, சமூகத்தகுதி, பங்களிப்பு எனப் பல நிலைகளில் தரவுகளைப் பதிவு செய்திருக்கின்றன.',
        'அப்பதிவுகளின்வழி மகளிரின் கல்வி, சிந்தனை, ஆளுமை, பல்துறை அறிவு ஆகியவற்றினை ஆய்வு மாணவியருக்கும் பேராசிரியைகளுக்கும் எடுத்துரைக்கும் வகையில் “தமிழ்ச் செவ்விலக்கியங்களில் மகளிரின் பன்முக ஆளுமை” என்னும் ஏழு நாள் பயிலரங்கம் 07.05.2024 முதல் 13.05.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். இப்பயிலரங்கின் மூன்றாம் நாள் (09.05.2024) பிற்பகல் அமர்வில் சிலப்பதிகாரத் தோற்பாவைக் கூத்து நிகழ்த்தப்பெற்றது.',
        CHAIR_TA + ' நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் தொடக்க விழாவிலும், பேச்சாளர் மற்றும் எழுத்தாளர் திருமதி பாரதி பாஸ்கர் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். இப்பயிலரங்கின் ஒருங்கிணைப்பாளர்களாக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் ந. தேவி, இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ந. பெரியசாமி, நிரலாளர்கள் திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன் ஆகியோர் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws10-women', [CAP.dais, CAP.audience, CAP.release]),
  }),

  E({
    id: 'ws11-medicine',
    category: 'seminars',
    when: ['2024-05-13', '2024-05-22'],
    sessions: 38,
    title: { en: 'Workshop 11: Tamil Medical Traditions — for Postgraduate Siddha Students', ta: 'பயிலரங்கம் 11: தமிழ் மருத்துவ மரபுகள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Prof. Dr. R. Meenakumari, Director, National Institute of Siddha, Chennai', 'பேராசிரியர் மருத்துவர் இரா. மீனாகுமாரி, இயக்குநர், தேசிய சித்த மருத்துவ நிறுவனம், சென்னை')),
      R(ROLE.valedictory, g('Tmt. Mythili K. Rajendran, IAS, Commissioner, Department of Indian Medicine and Homoeopathy, Chennai', 'திருமதி மைதிலி கே. ராஜேந்திரன், இ.ஆ.ப., ஆணையாளர், இந்திய மருத்துவம் மற்றும் ஓமியோபதித் துறை, சென்னை')),
      R(ROLE.performance, g("'Tirukkural Yoga Dance' on the ten couplets of Kadavul Vazhthu, by trainee Siddha physician Selvi G. Divya", 'கடவுள் வாழ்த்து அதிகாரப் பத்துப் பாடல்களுக்குத் ‘திருக்குறள் யோக நடனம்’ — பயிற்சிச் சித்த மருத்துவர் செல்வி ஜி. திவ்யா')),
      R(ROLE.participants, g('29 postgraduate Siddha medical students', 'இருபத்தொன்பது முதுநிலைச் சித்த மருத்துவ மாணவர்கள்')),
      R(ROLE.coordinator, ARULOLI),
      R(ROLE.cocoordinator, SARAVANAN),
    ],
    overview: {
      en: [
        'Among the few most ancient source languages of the thousands spoken across the world, Classical Tamil has many distinctive glories — traditions of its own in astronomy, mathematics, philosophy, agriculture, medicine, dance, music and architecture. Of these, the Tamil medical tradition is the one most precious to the inner and outer well-being of humankind. It is one of the systems of medicine still practised in the world with its tradition unbroken, and pharmaceutical methods such as alchemy (rasavadam), parpam, pashanam and senthooram are found in Tamil medicine alone.',
        "To set out for Siddha medical students the uniqueness of the Tamil medical traditions — with their divisions of vaithiyam, vadham, yogam and gnanam — from a research perspective, the ten-day workshop 'Tamil Medical Traditions' was held at CICT from 13 to 22 May 2024. Twenty-nine postgraduate Siddha students took part, and subject experts presented papers across a wide range of subjects in all thirty-eight sessions. At the valedictory, trainee Siddha physician Selvi G. Divya performed the 'Tirukkural Yoga Dance' on the ten couplets of the Kadavul Vazhthu chapter of the Tirukkural.",
        CHAIR_EN + ' Prof. Dr. R. Meenakumari, Director of the National Institute of Siddha, Chennai, gave the special address at the inauguration, and Tmt. Mythili K. Rajendran, IAS, Commissioner of the Department of Indian Medicine and Homoeopathy, Chennai, at the valedictory. Data Entry Operator Thiru. T. N. Arul Oli coordinated the workshop, with Junior Research Officer Dr. T. Saravanan as co-coordinator.',
      ],
      ta: [
        'உலகெங்கினும் வழங்கிவருகின்ற ஆயிரக்கணக்கான மொழிகளில் மிகப் பழைமையான மூல மொழிகளாக விளங்கக்கூடிய சிலவற்றில் செம்மொழித் தமிழிற்குத் தனித்தன்மை வாய்ந்த சிறப்புகள் பலவுள. தமிழ் வானியல் மரபு, தமிழ்க் கணிய மரபு, தமிழ் மெய்யியல் மரபு, தமிழ் வேளாண்மை மரபு, தமிழ் மருத்துவ மரபு, தமிழ் நடன மரபு, தமிழிசை மரபு, தமிழ்க் கட்டடக் கலை மரபு எனத் தமிழுக்கே உரித்தான துறைகள் நீளும். இவற்றில் மாந்த இனத்தின் அகப்புற நலவாழ்விற்கும் போற்றுதலுக்கும் உரியதாக விளங்குவது தமிழ் மருத்துவ மரபாகும். உலகில் இன்றளவும் மரபு அறுபடாமல் வழக்கில் உள்ள மருத்துவ முறைகளில் தமிழ் மருத்துவமும் ஒன்று. உலகில் வேறெந்தத் தொன்மையான மருத்துவ முறைகளிலும் காணப்படாத இரசவாதம், பற்பம், பாசாணம், செந்தூரம் போன்ற மருந்தியல் முறைகள் தமிழ் மருத்துவத்தில் மட்டுமே உள்ளன.',
        'வைத்தியம், வாதம், யோகம், ஞானம் என்னும் வகைமைகளைக் கொண்ட தமிழ் மருத்துவ மரபுகளின் தனித்தன்மையை ஆய்வு நோக்கில் சித்த மருத்துவ மாணவர்களுக்கு எடுத்துரைக்கும் வகையில் ‘தமிழ் மருத்துவ மரபுகள்’ என்னும் பத்து நாள் பயிலரங்கம் 13.05.2024 முதல் 22.05.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தொன்பது முதுநிலைச் சித்த மருத்துவ மாணவர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். பயிலரங்கின் நிறைவு விழாவில் திருக்குறளின் கடவுள் வாழ்த்து அதிகாரத்தின் பத்துப் பாடல்களுக்குத் ‘‘திருக்குறள் யோக நடனம்’’ என்ற ஆடற் கலை நிகழ்ச்சியைப் பயிற்சிச் சித்த மருத்துவர் செல்வி ஜி. திவ்யா நிகழ்த்தினார்.',
        CHAIR_TA + ' சென்னை, தேசிய சித்த மருத்துவ நிறுவனத்தின் இயக்குநர் பேராசிரியர் மருத்துவர் இரா. மீனாகுமாரி தொடக்க விழாவிலும், சென்னை, இந்திய மருத்துவம் மற்றும் ஓமியோபதித் துறையின் ஆணையாளர் திருமதி மைதிலி கே. ராஜேந்திரன், இ.ஆ.ப., நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவனத் தரவு உள்ளீட்டாளர் திரு. தி. ஞா. அருள்ஒளி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws11-medicine', [CAP.dais, g("The 'Tirukkural Yoga Dance' by Selvi G. Divya", 'செல்வி ஜி. திவ்யா நிகழ்த்திய ‘திருக்குறள் யோக நடனம்’')]),
  }),
]
