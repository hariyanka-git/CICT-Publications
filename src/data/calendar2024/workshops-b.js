import {
  ALAGUMUTHU,
  ARULMANI,
  ARULOLI,
  AROKKIYADASU,
  BALUSAMY,
  CAP,
  CICT,
  DIR,
  E,
  GOVINDARAJAN,
  JAYAKUMARI,
  KARUMBAYIRAM,
  MARIAPPAN,
  MUTHIAH,
  R,
  REG,
  ROLE,
  SELVADURAI,
  SUSILA,
  TAMILVANAN,
  VC,
  VENKATESAN,
  photos,
} from './shared'

// Workshops 12–22 of 2024 (the multi-day workshops, in the newsletter's numbering).

const CHAIR = [R(ROLE.presided, DIR), R(ROLE.felicitation, REG)]
const CHAIR_EN = 'At the inaugural and valedictory functions, Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations.'
const CHAIR_TA = 'பயிலரங்கின் தொடக்க விழாவிலும் நிறைவு விழாவிலும் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் முறையே தலைமையுரையும் வாழ்த்துரையும் வழங்கினர்.'
const g = (en, ta) => ({ en, ta })

export const WORKSHOPS_B = [
  E({
    id: 'ws12-seyon',
    category: 'seminars',
    when: ['2024-05-15', '2024-05-21'],
    sessions: 26,
    title: { en: 'Workshop 12: Seyon in the Classical Tamil Literary Tradition', ta: 'பயிலரங்கம் 12: தமிழ்ச் செவ்விலக்கிய மரபில் சேயோன்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. P. Murugan, Head, Department of Tamil, Dwaraka Doss Goverdhan Doss Vaishnav College, Arumbakkam, Chennai', 'முனைவர் ப. முருகன், தமிழ்த் துறைத் தலைவர், துவாரகதாஸ் கோவர்தன்தாஸ் வைணவக் கல்லூரி, அரும்பாக்கம், சென்னை')),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, ARULMANI),
      R(ROLE.cocoordinator, TAMILVANAN),
    ],
    overview: {
      en: [
        "The Tamils are among the most ancient and distinctive of the world's peoples, and their way of life is in harmony with nature. Dividing their land into four landscapes, they shaped their lives to each — herding, gathering honey, farming and fishing — and their culture, civilisation and way of life can be known from the grammars and literature born of that long continuity. Tolkappiyam, the earliest surviving Tamil grammar, names four deities, Mayon, Seyon, Vendhan and Varunan; Seyon is honoured as the deity of the Kurinji landscape of hills, and in the Sangam poems he is mostly called 'Murugu'. References to Seyon run through Akananuru, Purananuru, Paripadal, Natrinai, Ainkurunuru, Tirumurugatruppadai and Malaipadukadam.",
        "To set out for research students the worship of Seyon that begins in Tolkappiyam, its continuity and its distinctiveness, the seven-day workshop 'Seyon in the Classical Tamil Literary Tradition' was held at CICT from 15 to 21 May 2024. Twenty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + ' Dr. P. Murugan, Head of the Department of Tamil, Dwaraka Doss Goverdhan Doss Vaishnav College, Arumbakkam, delivered the special address at the inauguration. Research Officer Dr. R. Arulmani coordinated the workshop, with Junior Research Officer Dr. M. Tamilvanan as co-coordinator.',
      ],
      ta: [
        'உலக மாந்தர் இனங்களில் தொன்மையும் தனித்தன்மையும் பெற்றவர்களுள் தமிழர் இனமும் ஒன்றாகும். தமிழர்களின் வாழ்வியல் முறையானது இயற்கையோடு இயைந்ததாகும். தமிழர்கள் தாம் வாழும் நிலப்பரப்பினை நானிலமாகப் பிரித்துத் தம் நில அமைப்பிற்கேற்ப கால்நடை வளர்ப்பு, தேனெடுத்தல், பயிரிடுதல், மீன்பிடித்தல் என வாழ்வியல் சூழலை அமைத்து, இயற்கையோடு தங்களை இணைத்துக் கொண்டு வாழ்ந்தனர். தமிழில் கிடைத்துள்ள முதல் இலக்கண நூலான தொல்காப்பியம் மாயோன், சேயோன், வேந்தன், வருணன் என்று நால்வகைத் தெய்வங்களைக் குறிப்பிடுகிறது. இவற்றுள் மலையும் மலைசார்ந்த இடமான குறிஞ்சி நிலத்திற்குரிய தெய்வமாகச் ‘சேயோன்’ சிறப்பிக்கப்படுகிறார். குறிஞ்சி நிலத் தெய்வமான சேயோன், ‘முருகு’ என்னும் பெயரில் சங்க இலக்கியங்களில் பெரும்பான்மையான இடங்களில் சுட்டப்படுகிறார். அகநானூறு, புறநானூறு, பரிபாடல், நற்றிணை, ஐங்குறுநூறு, திருமுருகாற்றுப்படை, மலைபடுகடாம் போன்ற இலக்கியங்களில் சேயோனைப் பற்றிய குறிப்புகள் விரவிக் கிடக்கின்றன.',
        'தொல்காப்பியத்தில் தொடங்கிய சேயோன் வழிபாடு, அதன் தொடர்ச்சி, தனித்தன்மை ஆகியவற்றை ஆய்வு மாணவர்களுக்கு எடுத்துரைக்கும் நோக்கில் ‘தமிழ்ச் செவ்விலக்கிய மரபில் சேயோன்’ என்னும் ஏழு நாள் பயிலரங்கம் 15.05.2024 முதல் 21.05.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' சென்னை, அரும்பாக்கம், துவாரகதாஸ் கோவர்தன்தாஸ் வைணவக் கல்லூரியின் தமிழ்த் துறைத் தலைவர் முனைவர் ப. முருகன் சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ம. தமிழ்வாணன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws12-seyon', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws13-tribal',
    category: 'seminars',
    when: ['2024-06-19', '2024-06-28'],
    sessions: 38,
    title: { en: 'Workshop 13: Old Tamil Words in the Tribal Languages of South India', ta: 'பயிலரங்கம் 13: தென்னகப் பழங்குடி மொழிகளில் பழந்தமிழ்ச் சொற்கள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Prof. M. Sampathkumar, Director, Centre of Excellence for Studies in Classical Telugu, Nellore', 'பேராசிரியர் மா. சம்பத்குமார், இயக்குநர், செம்மொழித் தெலுங்கு உயராய்வு மையம், நெல்லூர்')),
      R(ROLE.participants, g('27 scholars', 'இருபத்தேழு ஆய்வாளர்கள்')),
      R(ROLE.coordinator, SELVADURAI),
      R(ROLE.cocoordinator, MARIAPPAN),
    ],
    overview: {
      en: [
        "Research shows that Tamil is a source not only for the languages of South India but also for languages spoken beyond the Indian landmass, such as Brahui. Through the fieldwork of many linguists, the tribal languages of South India have been identified — among them Mullukurumbar, Bettakurumbar, Kattunayakkar, Palukurumbar, Urali, Kanikkarar, Kathaba, Kadar, Paniyar, Sholigar, Eravallar, Koraga, Irular, Narikuravar and Kui. Many old words of ancient Tamil remain in use among the tribal communities of Tamil Nadu, rooted in their culture, folk arts and ways of life, and appear in their words for history, polity, religion, philosophy, music, drama, the arts, painting, sculpture, architecture, games, food, dress, pastimes and rituals.",
        "To identify these words, the ten-day workshop 'Old Tamil Words in the Tribal Languages of South India' was held at CICT from 19 to 28 June 2024. Twenty-seven scholars took part, and subject experts presented papers across a wide range of subjects in all thirty-eight sessions.",
        CHAIR_EN + ' Prof. M. Sampathkumar, Director of the Centre of Excellence for Studies in Classical Telugu, Nellore, delivered the special address at the inauguration. Junior Research Officers Dr. M. Selvadurai and Dr. V. Mariappan served as coordinator and co-coordinator.',
      ],
      ta: [
        'தமிழ் மொழியானது தென்னிந்தியாவில் பேசப்படும் மொழிகளுக்கு மட்டுமின்றி இந்திய நிலப்பரப்பிற்கு வெளியே பேசப்படும் ‘பிராகுயி’ போன்ற மொழிகளுக்கும் மூலமாக இருப்பதை ஆய்வு முடிவுகள் வெளிப்படுத்துகின்றன. பல்வேறு மொழியியல் அறிஞர்களின் களஆய்வு முயற்சிகளால் தென்னிந்தியப் பழங்குடி மொழிகளாக முள்ளுக்குறும்பர் மொழி, பெட்டக்குறும்பர் மொழி, காட்டுநாயக்கர் மொழி, பாலுக்குறும்பர் மொழி, ஊராளி மொழி, காணிக்காரர் மொழி, கதபா மொழி, காடர் மொழி, பணியர் மொழி, சோளிகர் மொழி, எரவள்ளா மொழி, கொரகா மொழி, இருளர் மொழி, நரிக்குறவர் மொழி, கூய் மொழி போன்றவை இனங்காணப்பட்டுள்ளன. தொன்மையான தமிழ் மொழியின் பழஞ்சொற்கள் பலவும் தமிழகப் பழங்குடிச் சமூகத்தில் இன்றும் வழக்கிலிருக்கின்றன. பழங்குடிச் சமூகம் சார்ந்த வரலாறு, அரசியல், சமயம், தத்துவம், இயல், இசை, நாடகம், கலைகள், ஓவியம், சிற்பம், கட்டடக்கலை, விளையாட்டு, உணவு, உடைகள், பொழுதுபோக்குகள், சடங்குகள் ஆகியவற்றில் வழங்கப்படும் வழக்குச் சொற்களில் பழந்தமிழ்ச் சொற்கள் பல காணப்படுகின்றன.',
        'இவற்றைக் கண்டறியும் நோக்கில் “தென்னகப் பழங்குடி மொழிகளில் பழந்தமிழ்ச் சொற்கள்” என்னும் பத்து நாள் பயிலரங்கம் 19.06.2024 முதல் 28.06.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தேழு ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' நெல்லூர், செம்மொழித் தெலுங்கு உயராய்வு மைய இயக்குநர் பேராசிரியர் மா. சம்பத்குமார் சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் மு. செல்வதுரை ஒருங்கிணைப்பாளராகவும் முனைவர் வ. மாரியப்பன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws13-tribal', [CAP.release, CAP.group]),
  }),

  E({
    id: 'ws14-environment',
    category: 'seminars',
    when: ['2024-06-25', '2024-07-04'],
    sessions: 38,
    title: { en: 'Workshop 14: Thoughts on the Natural Environment in Classical Tamil Literature — Tradition and Continuity (Astronomy, Geology, Seasons and Ecology)', ta: 'பயிலரங்கம் 14: செம்மொழித் தமிழ் இலக்கியங்களில் இயற்கைச் சூழல் சிந்தனைகள் – மரபும் நீட்சியும் (வானியல், நிலவியல், பொழுது மற்றும் சூழலியல்)' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Dr. C. Maheswaran, Senior Fellow, Indian Council of Social Science Research, Department of Linguistics, Bharathiar University, Coimbatore', 'முனைவர் சி. மகேசுவரன், முதுநிலை ஆய்வுத் தகைஞர், இந்தியச் சமூக அறிவியல்கள் ஆய்வுக் குழு, மொழியியல் துறை, பாரதியார் பல்கலைக்கழகம், கோயம்புத்தூர்')),
      R(ROLE.valedictory, g('Prof. Palani Krishnasamy, Professor Emeritus, Christ (Deemed to be University), Bengaluru', 'பேராசிரியர் பழனி. கிருஷ்ணசாமி, மதிப்புறு பேராசிரியர், கிறித்து நிகர்நிலைப் பல்கலைக்கழகம், பெங்களூரு')),
      R(ROLE.participants, g('40 scholars from universities and colleges', 'பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளைச் சேர்ந்த நாற்பது ஆய்வாளர்கள்')),
      R(ROLE.coordinator, AROKKIYADASU),
      R(ROLE.cocoordinator, KARUMBAYIRAM),
    ],
    overview: {
      en: [
        'It is a marvel that the poets and patrons of the Tamil classics perceived the natural structures, movements and workings of the five elements — and the thought around them — with scientific subtlety and the knowledge of the tinai landscapes, and sang of them in verse.',
        "To classify and examine the ideas and traditions about nature in the Tamil literary tradition, and their contemporary continuations, the ten-day workshop 'Thoughts on the Natural Environment in Classical Tamil Literature' was held at CICT from 25 June to 4 July 2024. Forty scholars from universities and colleges took part, and subject experts presented papers in all thirty-eight sessions.",
        CHAIR_EN + ' Dr. C. Maheswaran, Senior Fellow of the Indian Council of Social Science Research in the Department of Linguistics, Bharathiar University, gave the special address at the inauguration, and Prof. Palani Krishnasamy, Professor Emeritus of Christ University, Bengaluru, at the valedictory. Junior Research Officers Dr. A. Arokkiyadasu and Dr. S. Karumbayiram served as coordinator and co-coordinator.',
      ],
      ta: [
        'தமிழ்ச் செவ்விலக்கியங்களில் புலவர்களும் புரவலர்களும் ஐம்பூதங்களின் இயற்கை அமைப்புகள், இயக்கங்கள், செயல்பாடுகள், அவை சார்ந்த சிந்தனைகள் போன்றவற்றை அறிவியல் நுட்பத்தோடும், திணைசார் அறிவுத்திறத்தோடும் உணர்ந்து, பாடல் பாடியிருப்பது வியப்பிற்குரியது.',
        'தமிழிலக்கிய மரபில் இடம்பெற்றுள்ள இயற்கை சார்ந்த சிந்தனைகளையும் மரபுகளையும் அவற்றின் சமகால நீட்சிப் போக்குகளையும் வகைதொகைப்படுத்தி ஆராயும் நோக்கில் “செம்மொழித் தமிழ் இலக்கியங்களில் இயற்கைச் சூழல் சிந்தனைகள்” என்னும் பத்து நாள் பயிலரங்கம் 25.06.2024 முதல் 04.07.2024 வரை நிறுவனத்தில் நடைபெற்றது. பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளிலிருந்து நாற்பது ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' கோயம்புத்தூர், பாரதியார் பல்கலைக்கழக மொழியியல் துறையின் இந்தியச் சமூக அறிவியல்கள் ஆய்வுக் குழுவின் முதுநிலை ஆய்வுத் தகைஞர் முனைவர் சி. மகேசுவரன் தொடக்க விழாவிலும், பெங்களூரு, கிறித்து நிகர்நிலைப் பல்கலைக்கழகத்தின் மதிப்புறு பேராசிரியர் பழனி. கிருஷ்ணசாமி நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் அ. ஆரோக்கியதாசு ஒருங்கிணைப்பாளராகவும் முனைவர் சே. கரும்பாயிரம் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws14-environment', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws15-vendhan',
    category: 'seminars',
    when: ['2024-08-07', '2024-08-13'],
    sessions: 26,
    title: { en: 'Workshop 15: Vendhan in the Classical Tamil Literary Tradition', ta: 'பயிலரங்கம் 15: தமிழ்ச் செவ்விலக்கிய மரபில் வேந்தன்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Thiru. S. Krishnamurthy, archaeologist', 'திரு. ச. கிருஷ்ணமூர்த்தி, தொல்லியல் அறிஞர்')),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, ARULMANI),
      R(ROLE.cocoordinator, TAMILVANAN),
    ],
    overview: {
      en: [
        "Historians hold that human civilisation arose on the river plains. Settling near water, human society moved to producing food and grew into a land-owning society, building tanks and lakes to increase its yield and meet its basic needs. On the basis of such lives lived in harmony with nature, Tolkappiyar named four landscapes — Mullai, Kurinji, Marutham and Neythal — and of the Marutham landscape of fields he wrote 'Vendhan meya theempunal ulagam', placing Vendhan foremost as its lord. In later times Vendhan came to be called Indiran, portrayed as the god of the rain that gives life to all beings, and the people of the Marutham land worshipped him as the protector of their crops.",
        "To explain to research students the significance of Indiran, deity of the Marutham landscape, long present in the Tamil tradition of worship, the seven-day workshop 'Vendhan in the Classical Tamil Literary Tradition' was held at CICT from 7 to 13 August 2024. Twenty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + ' Archaeologist Thiru. S. Krishnamurthy delivered the special address at the inauguration. Research Officer Dr. R. Arulmani coordinated the workshop, with Junior Research Officer Dr. M. Tamilvanan as co-coordinator.',
      ],
      ta: [
        'உலக மாந்தர் வரலாற்றில் சமவெளிப் பகுதிகளைக் கொண்ட ஆற்றங்கரைகளில் மனித நாகரிகம் தோன்றியது என்பது வரலாற்று ஆய்வாளர்களின் கருத்தாகும். நீர் நிலைகளின் அருகில் வாழத்தொடங்கிய மனித சமூகம் உணவு உற்பத்தி நிலைக்கு மாறி நிலவுடைமைச் சமுதாயமாக வளர்ச்சி பெற்றது. உற்பத்தித் திறனைப் பெருக்கிக்கொள்ள குளங்களையும் ஏரிகளையும் உருவாக்கித் தன் அடிப்படைத் தேவைகளையும் நிறைவு செய்துகொண்டது. இவ்வாறு இயற்கையோடு இயைந்த மக்களின் வாழ்வியல் அடிப்படையில் முல்லை, குறிஞ்சி, மருதம், நெய்தல் எனத் தொல்காப்பியர் நான்கு நிலப்பிரிவுகளைக் குறிப்பிட்டுள்ளார். இதில் வயலும் வயல் சார்ந்த இடமான மருத நிலத்தைக் குறிக்குமிடத்து “வேந்தன் மேய தீம்புனல் உலகம்” என்று வேந்தனை மருத நிலத் தலைவனாக முதன்மைப்படுத்துகிறார். மருத நிலத் தலைவனான வேந்தன் பிற்காலத்தில் இந்திரனாக அழைக்கப்படுகிறான். இந்திரன் உலக உயிர்களை உயிர்ப்பிக்கும் மழைக்குரிய கடவுளாகச் சித்தரிக்கப்படுகிறான். மருத நில மக்கள் தாம் விளைவிக்கும் பயிர்களைக் காக்கும் கடவுளாகக் கருதி இந்திரனை வழிபட்டனர்.',
        'தமிழர் வழிபாட்டு மரபில் நெடுங்காலமாக இருந்துவரும் மருத நிலத் தெய்வமான இந்திரனின் சிறப்புப் பற்றி ஆய்வு மாணவர்களுக்கு விளக்கும் வகையில் “தமிழ்ச் செவ்விலக்கிய மரபில் வேந்தன்” என்னும் ஏழு நாள் பயிலரங்கம் 07.08.2024 முதல் 13.08.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' தொல்லியல் அறிஞர் திரு. ச. கிருஷ்ணமூர்த்தி சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ம. தமிழ்வாணன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws15-vendhan', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws16-indian-art',
    category: 'seminars',
    when: ['2024-09-24', '2024-09-30'],
    sessions: 26,
    title: { en: 'Workshop 16: Indian Art Traditions, and the Release of Tamilnattu Samana Oviyangal', ta: "பயிலரங்கம் 16: இந்தியக் கலை மரபுகள் & 'தமிழ்நாட்டுச் சமண ஓவியங்கள்' நூல் வெளியீடு" },
    venue: CICT,
    people: [
      ...CHAIR,
      R({ en: 'Chief guest, inauguration; released the book', ta: 'தொடக்க விழாச் சிறப்பு விருந்தினர் & நூல் வெளியீடு' }, VC),
      R({ en: 'Received the first copy', ta: 'முதல்படி பெற்றவர்' }, g('Prof. T. Gnanasundaram, former Vice-Chairperson, CICT', 'பேராசிரியர் தெ. ஞானசுந்தரம், மேனாள் நிறுவனத் துணைத்தலைவர்')),
      R({ en: 'Author (acceptance speech)', ta: 'நூலாசிரியர் (ஏற்புரை)' }, BALUSAMY),
      R(ROLE.participants, g('30 scholars', 'முப்பது ஆய்வாளர்கள்')),
      R(ROLE.coordinator, VENKATESAN),
      R(ROLE.cocoordinator, ARULMANI),
    ],
    overview: {
      en: [
        "India is renowned among the nations for its arts and culture. Handed down from generation to generation over a very long time, its art traditions have flourished with many distinctive qualities, each generation creating fine works with the materials and techniques of its age. They thrive in many forms — applied, folk and tribal art, crafts and ritual art — distinctive among the art traditions of the world and yet sharing common features. Having grown by uniting people's lives with religious practice, they hold a place of their own in the world of art, and their preservation is essential.",
        "To set out India's art traditions for researchers, the seven-day workshop 'Indian Art Traditions' was held at CICT from 24 to 30 September 2024. Thirty scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        CHAIR_EN + " At the inauguration, Vice-Chairperson Prof. Dr. Sudha Seshayyan attended as chief guest, released the book 'Tamilnattu Samana Oviyangal' (Jain Paintings of Tamil Nadu) and delivered the special address. Prof. T. Gnanasundaram, former Vice-Chairperson of CICT, received the first copy and offered his appreciation, and the author, Dr. S. Balusamy, former Professor of Tamil at Madras Christian College, gave the acceptance speech. Junior Research Officer Dr. R. Venkatesan coordinated the workshop, with Research Officer Dr. R. Arulmani as co-coordinator.",
      ],
      ta: [
        'உலக நாடுகளுள் கலைகளுக்கும் கலாச்சாரத்திற்கும் புகழ்பெற்று விளங்கும் நாடாகத் திகழ்வது இந்தியாவாகும். இந்தியக் கலை மரபு பன்னெடுங்காலமாக ஒரு தலைமுறையிலிருந்து மற்றொரு தலைமுறைக்கு வழிவழியாகக் கையளிக்கப்பட்டு வருவதால் பல தனித்துவத் தன்மைகளுடன் சிறப்புற்று விளங்குகிறது. இந்தியாவிலுள்ள ஒவ்வொருகாலத் தலைமுறையும் குறிப்பிட்ட பொருட்கள், தொழில்நுட்பத்தைப் பயன்படுத்திச் சிறந்த கலைப் படைப்புகளை உருவாக்கியது. இந்தக் கலை வடிவங்கள் பயன்பாட்டுக் கலை, நாட்டுப்புறக் கலை, பழங்குடி கலை, கைவினைப்பொருட்கள், சடங்குக் கலை எனப் பன்முகத் தன்மையில் வளம்பெற்று விளங்குகின்றன. மக்கள் வாழ்வினையும் சமயச் சார்பான முறைகளையும் ஒருங்கே இணைக்கின்ற வகையில் வளர்ச்சி பெற்றதன் அடிப்படையில் கலை உலகில் தனக்கெனத் தனித்துவமான ஓர் இடத்தினை இந்தியக் கலை மரபுகள் பெற்று நிற்கின்றன. இவற்றைப் பேணிக்காப்பது மிகவும் இன்றியமையாததாகும்.',
        'இந்தியக் கலை மரபுகளை ஆய்வாளர்களுக்கு எடுத்துரைக்கும் நோக்கில் “இந்தியக் கலை மரபுகள்” என்னும் ஏழு நாள் பயிலரங்கம் 24.09.2024 முதல் 30.09.2024 வரை நிறுவனத்தில் நடைபெற்றது. முப்பது ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' தொடக்க விழாவில் நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் சிறப்பு விருந்தினராகக் கலந்துகொண்டு “தமிழ்நாட்டுச் சமண ஓவியங்கள்” என்னும் நூலை வெளியிட்டுச் சிறப்புரை ஆற்றினார். நிறுவன மேனாள் துணைத்தலைவர் பேராசிரியர் தெ. ஞானசுந்தரம் நூலின் முதல்படியைப் பெற்றுப் பாராட்டுரை வழங்கினார். நூலாசிரியரும் சென்னைக் கிறித்துவக் கல்லூரியின் மேனாள் தமிழ்ப் பேராசிரியருமான முனைவர் சா. பாலுசாமி ஏற்புரை ஆற்றினார். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் இரா. வெங்கடேசன் ஒருங்கிணைப்பாளராகவும் ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws16-indian-art', [g("Release of 'Tamilnattu Samana Oviyangal'", '‘தமிழ்நாட்டுச் சமண ஓவியங்கள்’ நூல் வெளியீடு'), g('A dance performance at the workshop', 'பயிலரங்கில் நடன நிகழ்ச்சி')]),
  }),

  E({
    id: 'ws17-kural-translations',
    category: 'seminars',
    when: ['2024-10-03', '2024-10-09'],
    sessions: 26,
    title: { en: 'Workshop 17: Tirukkural Translations in Indian Languages', ta: 'பயிலரங்கம் 17: இந்திய மொழிகளில் திருக்குறள் மொழிபெயர்ப்புகள்' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R({ en: 'Introductory address and felicitations', ta: 'அறிமுகவுரை & வாழ்த்துரை' }, REG),
      R({ en: 'Felicitations at the inauguration', ta: 'தொடக்க விழா வாழ்த்துரை' }, VC),
      R(ROLE.inaugural, g('Dr. P. V. Jaganmohan, IAS, former Additional Chief Secretary, Department of Public Enterprises, Government of Uttar Pradesh', 'முனைவர் பி.வி. ஜெகன்மோகன், இ.ஆ.ப., மேனாள் கூடுதல் தலைமைச் செயலாளர், பொது நிறுவனங்கள் துறை, உத்தரப்பிரதேச அரசு')),
      R({ en: 'Keynote and concluding addresses', ta: 'நோக்கவுரை & நிறைவுரை' }, GOVINDARAJAN),
      R(ROLE.participants, g('25 scholars', 'இருபத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinators, ALAGUMUTHU, GOVINDARAJAN),
    ],
    overview: {
      en: [
        "India is home to people who speak many languages, twenty-two of which the Government of India recognises as scheduled languages; many great works have been written in them and are still read. In Tamil, Tolkappiyam, the Sangam literature and the Tirukkural were composed thousands of years ago and remain in use, and the Tirukkural, written two thousand years ago, stands as a great work for all humanity, beyond language, race and nation. So that people the world over might read its high moral thought and live by it, CICT has translated and published the Tirukkural in 25 Indian languages and 8 world languages, along with an English translation and an anthology of the English translations of eighteen translators; translations into 32 Indian and 9 world languages are in progress.",
        "Across India, people whose mother tongue is not Tamil read the Tirukkural with love and treasure its ideas. To learn what change the Tirukkural has wrought in the eyes of these readers of other languages, the seven-day workshop 'Tirukkural Translations in Indian Languages' was held at CICT from 3 to 9 October 2024. Twenty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        "Director Prof. R. Chandrasekaran presided at the inaugural and valedictory functions, and Registrar Dr. R. Bhuvaneswari gave the introductory address and the felicitations. Vice-Chairperson Prof. Dr. Sudha Seshayyan offered felicitations at the inauguration, where Dr. P. V. Jaganmohan, IAS, former Additional Chief Secretary of Uttar Pradesh's Department of Public Enterprises, delivered the special address as chief guest. Hindi scholar Dr. M. Govindarajan gave the keynote and the concluding address, and coordinated the workshop with Junior Research Officer Dr. V. Alagumuthu.",
      ],
      ta: [
        'இந்தியாவில் பல்வேறு மொழிகளைப் பேசும் மக்கள் வாழ்ந்து வருகின்றனர். அம்மொழிகளில் 22 மொழிகளை இந்திய அரசு பட்டியல் மொழிகளாக அங்கீகரித்துள்ளது. இத்தகைய மொழிகளில் பல்வேறு இலக்கியங்கள் பல்வேறு காலகட்டங்களில் படைக்கப்பட்டு இன்றும் மக்களால் படிக்கப்பட்டு வருகின்றன. தமிழ் மொழியில் தொல்காப்பியம், சங்க இலக்கியம், திருக்குறள் உள்ளிட்ட நூல்கள் பல ஆயிரம் ஆண்டுகளுக்கு முன்பே படைக்கப்பட்டு இன்றும் வழக்கில் உள்ளன. இரண்டாயிரம் ஆண்டுகளுக்கு முன்பு படைக்கப்பட்ட திருக்குறள் மொழி, இனம், நாடு கடந்து இம்மானிடச் சமூகத்திற்காகப் படைக்கப்பட்ட ஒரு பேரிலக்கியமாகத் திகழ்கிறது. திருக்குறளின் மேன்மையான அறச்சிந்தனைகளை உலகின் பல்வேறு நாடுகளில் வாழும் மக்கள் படித்துச் செம்மையான வாழ்க்கையினை நடத்திடவேண்டும் என்னும் உயரிய நோக்கத்தில் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் 25 இந்திய மொழிகளிலும் 8 உலக மொழிகளிலும் திருக்குறளை மொழிபெயர்த்து வெளியிட்டுள்ளது. திருக்குறளின் ஆங்கில மொழிபெயர்ப்பும், பதினெட்டு மொழிபெயர்ப்பாளர்களின் ஆங்கில மொழிபெயர்ப்புத் தொகுப்பும் நிறுவனத்தில் வெளியிடப்பட்டுள்ளது. மேலும், 32 இந்திய மொழிகளிலும் 9 உலக மொழிகளிலும் திருக்குறள் மொழிபெயர்க்கப்பட்டு வருகிறது.',
        'இந்தியா முழுவதுமுள்ள பிற மொழிகளைத் தாய்மொழியாகக் கொண்டுள்ளவர்கள் திருக்குறளை விரும்பிக் கற்றும், திருக்குறள் கருத்துகளைப் போற்றியும் மகிழ்கின்றனர். அவ்வாறு திருக்குறளில் ஆர்வமிக்க பிறமொழியாளர்களின் பார்வையில் திருக்குறள் எத்தகைய மாற்றத்தை ஏற்படுத்தியுள்ளது என்பதை அறியும் நோக்கில் “இந்திய மொழிகளில் திருக்குறள் மொழிபெயர்ப்புகள்” என்னும் ஏழு நாள் பயிலரங்கம் 03.10.2024 முதல் 09.10.2024 வரை நிறுவனத்தில் நடைபெற்றது. இருபத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        'பயிலரங்கின் தொடக்க விழாவிலும் நிறைவு விழாவிலும் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி முறையே அறிமுகவுரையும் வாழ்த்துரையும் வழங்கினார். நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் தொடக்க விழாவில் வாழ்த்துரை வழங்கினார். உத்தரப்பிரதேச அரசு, பொது நிறுவனங்கள் துறையின் மேனாள் கூடுதல் தலைமைச் செயலாளர் முனைவர் பி.வி. ஜெகன்மோகன், இ.ஆ.ப., சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார். இந்தி மொழி வல்லுநர் முனைவர் மா. கோவிந்தராஜன் தொடக்க விழாவில் நோக்கவுரையும் நிறைவு விழாவில் நிறைவுரையும் ஆற்றினார். இப்பயிலரங்கின் ஒருங்கிணைப்பாளர்களாக நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் வே. அழகுமுத்துவும் முனைவர் மா. கோவிந்தராஜனும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws17-kural-translations', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'ws18-grammar',
    category: 'seminars',
    when: ['2024-11-05', '2024-11-11'],
    sessions: 26,
    title: { en: 'Workshop 18: Grammatical Relations between the South Indian Languages', ta: 'பயிலரங்கம் 18: தென்னிந்திய மொழிகளுக்கிடையேயான இலக்கண உறவுகள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Prof. R. Saranya, Director, Centre of Advanced Study in Linguistics, Annamalai University, Chidambaram', 'பேராசிரியர் இரா. சரண்யா, இயக்குநர், மொழியியல் உயராய்வு மையம், அண்ணாமலைப் பல்கலைக்கழகம், சிதம்பரம்')),
      R({ en: 'Chief guest, valedictory; released the translations', ta: 'நிறைவு விழாச் சிறப்பு விருந்தினர் & நூல் வெளியீடு' }, VC),
      R(
        { en: 'Translators (received the first copies)', ta: 'மொழிபெயர்ப்பாளர்கள் (முதல்படி பெற்றோர்)' },
        g('Prof. Naduvattam Gopalakrishnan — Silappathikaram and Ainkurunuru in Malayalam', 'பேராசிரியர் நடுவட்டம் கோபாலகிருஷ்ணன் — சிலப்பதிகாரம், ஐங்குறுநூறு (மலையாளம்)'),
        g('Prof. Jayalalitha — Tolkappiyam in Kannada', 'பேராசிரியர் ஜெயலலிதா — தொல்காப்பியம் (கன்னடம்)'),
      ),
      R(ROLE.participants, g('35 scholars', 'முப்பத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, SELVADURAI),
      R(ROLE.cocoordinator, MARIAPPAN),
    ],
    overview: {
      en: [
        "Bharat, praised the world over, is a home of many languages, and among those of the south Tamil stands as the most ancient — a high classical language rich in literature without number and in the grammars that set its rules. To compare the ideas of Tamil's grammars with those of Telugu, Kannada and Malayalam, the languages most closely related to it, the seven-day workshop 'Grammatical Relations between the South Indian Languages' was held at CICT from 5 to 11 November 2024.",
        'Thirty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions. ' + CHAIR_EN + ' Prof. R. Saranya, Director of the Centre of Advanced Study in Linguistics, Annamalai University, gave the special address at the inauguration, and Vice-Chairperson Prof. Dr. Sudha Seshayyan at the valedictory.',
        "At the valedictory, the Vice-Chairperson released three translations made with the institute's funding — Silappathikaram and Ainkurunuru in Malayalam by Prof. Naduvattam Gopalakrishnan, and Tolkappiyam in Kannada by Prof. Jayalalitha — and the translators received the first copies. Junior Research Officers Dr. M. Selvadurai and Dr. V. Mariappan served as coordinator and co-coordinator.",
      ],
      ta: [
        'பார் புகழும் பாரத நாடு பல மொழிகளின் உறைவிடமாக விளங்குகிறது. இப்பாரத நாட்டின் தென்னகத்தே சிறப்புற்று விளங்கும் மொழிகளுள் தமிழ்மொழி தொன்மையானதாகவும் உயர்தனிச் செம்மொழியாகவும் திகழ்கிறது. எண்ணிலடங்கா இலக்கியங்களும் அவற்றுக்கு வரையறைகளை வகுத்துக்கூறும் இலக்கண நூல்கள் பலவும் இம்மொழியில் உண்டு. இத்தகைய தமிழ் மொழியின் இலக்கண நூல்களின் கருத்துகளோடு நெருங்கிய உறவுகள் கொண்ட மொழிகளான தெலுங்கு, கன்னடம், மலையாளம் ஆகியவற்றின் இலக்கண நூல்களின் கருத்துகளையும் ஒப்பிட்டு ஆராயும் நோக்கில் “தென்னிந்திய மொழிகளுக்கிடையேயான இலக்கண உறவுகள்” என்னும் ஏழு நாள் பயிலரங்கம் 05.11.2024 முதல் 11.11.2024 வரை நிறுவனத்தில் நடைபெற்றது.',
        'முப்பத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். ' + CHAIR_TA + ' சிதம்பரம், அண்ணாமலைப் பல்கலைக்கழக மொழியியல் உயராய்வு மைய இயக்குநர் பேராசிரியர் இரா. சரண்யா தொடக்க விழாவிலும், நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர்.',
        'நிறுவன நிதிநல்கையுடன் பேராசிரியர் நடுவட்டம் கோபாலகிருஷ்ணன் மொழிபெயர்த்த சிலப்பதிகாரம், ஐங்குறுநூற்றின் மலையாள மொழிபெயர்ப்பு நூல்களையும், பேராசிரியர் ஜெயலலிதா மொழிபெயர்த்த தொல்காப்பியத்தின் கன்னட மொழிபெயர்ப்பு நூலையும் நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் வெளியிட நூலாசிரியர்கள் முதல்படியைப் பெற்றுக்கொண்டனர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் மு. செல்வதுரை ஒருங்கிணைப்பாளராகவும் முனைவர் வ. மாரியப்பன் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws18-grammar', [CAP.dais, g('Release of the Malayalam and Kannada translations', 'மலையாள, கன்னட மொழிபெயர்ப்பு நூல்கள் வெளியீடு')]),
  }),

  E({
    id: 'ws19-varunan',
    category: 'seminars',
    when: ['2024-11-06', '2024-11-12'],
    sessions: 26,
    title: { en: 'Workshop 19: Varunan in the Classical Tamil Literary Tradition', ta: 'பயிலரங்கம் 19: தமிழ்ச் செவ்விலக்கிய மரபில் வருணன்' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R({ en: 'Introductory address and felicitations', ta: 'அறிமுகவுரை & வாழ்த்துரை' }, REG),
      R({ en: 'Felicitations at the inauguration', ta: 'தொடக்க விழா வாழ்த்துரை' }, VC),
      R(ROLE.inaugural, g('Thiru. Bala Seenivasan, Advocate', 'வழக்குரைஞர் திரு. பால சீனிவாசன்')),
      R(ROLE.valedictory, MUTHIAH),
      R(ROLE.participants, g('35 scholars', 'முப்பத்தைந்து ஆய்வாளர்கள்')),
      R(ROLE.coordinator, TAMILVANAN),
      R(ROLE.cocoordinator, ARULMANI),
    ],
    overview: {
      en: [
        "Continuing their worship of nature, the ancient Tamils came to follow modes of worship according to the land they lived on, and worship proper to each of the five tinai — Kurinji, Mullai, Marutham, Neythal and Palai — is held essential in the Tamil tradition. Tolkappiyam, describing the tinai deities, says 'Varunan meya perumanal ulagamum'; references to Varunan, deity of the Neythal coast, appear in the Sangam literature, and his worship runs through epics such as the Kamba Ramayanam, through devotional literature and through folk tradition.",
        "To explain to research students the significance of Varunan, long present in the Tamil tradition of worship, and the lives of the people of the Neythal coast, the seven-day workshop 'Varunan in the Classical Tamil Literary Tradition' was held at CICT from 6 to 12 November 2024. Thirty-five scholars took part, and subject experts presented papers across a wide range of subjects in all twenty-six sessions.",
        'Director Prof. R. Chandrasekaran presided at the inaugural and valedictory functions; Registrar Dr. R. Bhuvaneswari gave the introductory address at the inauguration and the felicitations at the valedictory, and Vice-Chairperson Prof. Dr. Sudha Seshayyan offered felicitations at the inauguration. Advocate Thiru. Bala Seenivasan gave the special address at the inauguration, and Prof. O. Muthiah of the Gandhigram Rural Institute at the valedictory. Junior Research Officer Dr. M. Tamilvanan coordinated the workshop, with Research Officer Dr. R. Arulmani as co-coordinator.',
      ],
      ta: [
        'பழந்தமிழர்கள் இயற்கையை வழிபட்டு வந்ததன் தொடர்ச்சியாகத் தாங்கள் வாழ்ந்து வந்த நிலத்தின் அடிப்படையில் வழிபாட்டு முறைகளைக் கடைபிடிக்கத் தொடங்கினர். தமிழர் மரபில் குறிஞ்சி, முல்லை, மருதம், நெய்தல், பாலை என்னும் ஐந்திணைக்குரிய வழிபாடு இன்றியமையாததாகப் போற்றப்படுகிறது. திணைக்கடவுள்கள் பற்றி எடுத்துரைக்கும் தொல்காப்பியம், “வருணன் மேய பெருமணல் உலகமும்” என்று கூறுகிறது. நெய்தல் நிலத் தெய்வமான வருணன் குறித்துச் சங்க இலக்கியங்களில் குறிப்புகள் காணப்படுகின்றன. கம்பராமாயணம் போன்ற காப்பியங்களிலும் பக்தி இலக்கியங்களிலும் நாட்டார் வழக்காறுகளிலும் வருணன் வழிபாடுகள் விரவிக் காணப்படுகின்றன.',
        'தமிழர் வழிபாட்டு மரபில் நெடுங்காலமாக இருந்துவரும் நெய்தல் நிலத் தெய்வமான வருணனின் சிறப்புப் பற்றியும் நெய்தல் நில மக்கள் வாழ்வியல் பற்றியும் ஆய்வு மாணவர்களுக்கு விளக்கும் வகையில் ‘தமிழ்ச் செவ்விலக்கிய மரபில் வருணன்’ என்னும் ஏழு நாள் பயிலரங்கம் 06.11.2024 முதல் 12.11.2024 வரை நிறுவனத்தில் நடைபெற்றது. முப்பத்தைந்து ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபத்தாறு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        'பயிலரங்கின் தொடக்க விழாவிலும் நிறைவு விழாவிலும் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி தொடக்க விழாவில் அறிமுக உரையும் நிறைவு விழாவில் வாழ்த்துரையும் வழங்கினார். நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் தொடக்க விழாவில் வாழ்த்துரை வழங்கினார். வழக்குரைஞர் திரு. பால சீனிவாசன் தொடக்க விழாவிலும், காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகப் பேராசிரியர் ஒ. முத்தையா நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் ம. தமிழ்வாணன் ஒருங்கிணைப்பாளராகவும் ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws19-varunan', [CAP.dais, CAP.group]),
  }),

  E({
    id: 'ws20-manuscripts',
    category: 'seminars',
    when: ['2024-11-19', '2024-11-28'],
    sessions: 38,
    title: { en: 'Workshop 20: Manuscript Training for Siddha Physicians', ta: 'பயிலரங்கம் 20: சித்த மருத்துவர்களுக்கான சுவடிப் பயிற்சி' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g("Prof. Dr. G. Anbuganapathi, former Principal, Kandaswami Kandar's College, Namakkal, and Director, Anbu Siddha Hospital and Wellness Centre, Chennai", 'பேராசிரியர் மருத்துவர் கோ. அன்புகணபதி, மேனாள் முதல்வர், கந்தசாமிக் கண்டர் கல்லூரி, நாமக்கல் & இயக்குநர், அன்பு சித்த மருத்துவமனை மற்றும் நல மையம், சென்னை')),
      R(ROLE.valedictory, VC),
      R(ROLE.participants, g('30 postgraduate Siddha medical students', 'முப்பது முதுநிலைச் சித்த மருத்துவ மாணவர்கள்')),
      R(ROLE.coordinator, ARULOLI),
      R(ROLE.cocoordinator, KARUMBAYIRAM),
    ],
    overview: {
      en: [
        'The knowledge of the Tamil medical tradition was written down on palm leaves by the Siddhars and by the Siddha physicians who followed them, and was copied and preserved from age to age. Tamil manuscripts form the majority of the palm-leaf manuscripts found across India today, and among them medical manuscripts are the most numerous.',
        "To train Siddha physicians in this unique knowledge of medical manuscripts, the ten-day workshop 'Manuscript Training for Siddha Physicians' was held at CICT from 19 to 28 November 2024. Thirty postgraduate Siddha medical students took part, and subject experts presented papers across a wide range of subjects in all thirty-eight sessions.",
        CHAIR_EN + " Prof. Dr. G. Anbuganapathi, former Principal of Kandaswami Kandar's College, Namakkal, and Director of Anbu Siddha Hospital and Wellness Centre, Chennai, gave the special address at the inauguration, and Vice-Chairperson Prof. Dr. Sudha Seshayyan at the valedictory. Data Entry Operator Thiru. T. N. Arul Oli coordinated the workshop, with Junior Research Officer Dr. S. Karumbayiram as co-coordinator.",
      ],
      ta: [
        'தமிழ் மருத்துவ மரபுசார் அறிவானது அறிவர்களாகிய சித்தர் பெருமக்களாலும் அவர்களின் வழிவந்த சித்த மருத்துவர்களாலும் ஓலைச்சுவடிகளில் எழுதப்பட்டுக் காலங்காலமாகப் படியெடுக்கப்பட்டும் பேணப்பட்டும் வந்துள்ளது. இன்றளவும் இந்தியா முழுவதும் கிடைக்கின்ற ஓலைச்சுவடிகளில் தமிழ்ச் சுவடிகளே பெரும்பான்மை ஆகும். அவற்றுள்ளும் மருத்துவச் சுவடிகளின் எண்ணிக்கை அதிகம்.',
        'இந்தத் தனித்தன்மை வாய்ந்த மருத்துவ ஓலைச்சுவடி அறிவைச் சித்த மருத்துவர்களுக்குப் பயிற்றுவிக்கும் நோக்கில் ‘சித்த மருத்துவர்களுக்கான சுவடிப் பயிற்சி’ என்னும் பத்து நாள் பயிலரங்கம் 19.11.2024 முதல் 28.11.2024 வரை நிறுவனத்தில் நடைபெற்றது. முப்பது முதுநிலைச் சித்த மருத்துவ மாணவர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் பல்வேறு பரந்துபட்ட ஆய்வுப்பரப்பில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        CHAIR_TA + ' நாமக்கல், கந்தசாமிக் கண்டர் கல்லூரியின் மேனாள் முதல்வரும் சென்னை, அன்பு சித்த மருத்துவமனை மற்றும் நல மையத்தின் இயக்குநருமான பேராசிரியர் மருத்துவர் கோ. அன்புகணபதி தொடக்க விழாவிலும், நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவனத் தரவு உள்ளீட்டாளர் திரு. தி.ஞா. அருள்ஒளி ஒருங்கிணைப்பாளராகவும் இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் சே. கரும்பாயிரம் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws20-manuscripts', [CAP.address, CAP.group]),
  }),

  E({
    id: 'ws21-arts',
    category: 'seminars',
    when: ['2024-11-20', '2024-11-29'],
    sessions: 20,
    title: { en: 'Workshop 21: Arts of Tamil Nadu — Antiquity and Continuity (with 14 Folk Performances)', ta: 'பயிலரங்கம் 21: தமிழகக் கலைகள்: தொன்மையும் தொடர்ச்சியும்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, g('Prof. R. Seenivasan, former Principal, Arignar Anna Government Arts College for Women, Walajapet', 'பேராசிரியர் இரா. சீனிவாசன், மேனாள் முதல்வர், அறிஞர் அண்ணா அரசு மகளிர் கலைக் கல்லூரி, வாலாஜாபேட்டை')),
      R(ROLE.valedictory, VC),
      R(ROLE.performance, g(
        'Paliyar Attam, Pambai Attam, Udukkai Attam, Kaichilambattam, Marappavai Koothu, Jimla Melam, Nalan Kummi, Annanmar Saami Udukkai Pattu, Raja Rani Attam (with Naiyandi Melam, Mookkayi Attam, Nallathangal Koothu, Vellaiyammal Koothu, Kunravar Koothu and Peyattam) and Tholpavai Koothu',
        'பளியர் ஆட்டம், பம்பை ஆட்டம், உடுக்கை ஆட்டம், கைச்சிலம்பாட்டம், மரப்பாவைக் கூத்து, ஜிம்ளா மேளம், நளன் கும்மி, அண்ணன்மார் சாமி உடுக்கைப் பாட்டு, ராஜா ராணி ஆட்டம் (இணைப்புக் கலைகள்: நையாண்டி மேளம், மூக்காயி ஆட்டம், நல்லதங்காள் கூத்து, வெள்ளையம்மாள் கூத்து, குன்றவர் கூத்து, பேயாட்டம்), தோற்பாவைக்கூத்து',
      )),
      R(ROLE.participants, g('40 scholars from universities and colleges', 'பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளைச் சேர்ந்த நாற்பது ஆய்வாளர்கள்')),
      R(ROLE.coordinator, AROKKIYADASU),
      R(ROLE.cocoordinator, KARUMBAYIRAM),
    ],
    overview: {
      en: [
        "The arts of Tamil Nadu play a vital part in understanding Tamil culture. They have taken shape as cultural expressions and collective creations of the people's lives, surroundings, worship, rituals and traditions. The Tamil classics are full of records of the arts, and the Sangam poems bear witness that the panar, viraliyar and koothar lived not only as artists but also as poets.",
        "To grow knowledge of the arts among the generations to come, the ten-day workshop 'Arts of Tamil Nadu: Antiquity and Continuity' was held at CICT from 20 to 29 November 2024. Forty scholars from universities and colleges took part, and subject experts presented papers in twenty sessions. To revive and document Tamil folk traditions, the workshop staged Paliyar Attam, Pambai Attam, Udukkai Attam, Kaichilambattam, Marappavai Koothu, Jimla Melam, Nalan Kummi, Annanmar Saami Udukkai Pattu, Raja Rani Attam — with the allied arts of Naiyandi Melam, Mookkayi Attam, Nallathangal Koothu, Vellaiyammal Koothu, Kunravar Koothu and Peyattam — and Tholpavai Koothu. Participants were also shown ancient Tamil musical instruments and given training in playing them.",
        CHAIR_EN + ' Prof. R. Seenivasan, former Principal of Arignar Anna Government Arts College for Women, Walajapet, gave the special address at the inauguration, and Vice-Chairperson Prof. Dr. Sudha Seshayyan at the valedictory. Junior Research Officers Dr. A. Arokkiyadasu and Dr. S. Karumbayiram served as coordinator and co-coordinator.',
      ],
      ta: [
        'தமிழர்களின் பண்பாட்டை அறியத் தமிழகக் கலைகள் முக்கியப் பங்காற்றுகின்றன. தமிழக மக்களின் வாழ்வியல், சூழல், வழிபாடுகள், சடங்குகள், மரபுகள் போன்றவற்றின் பண்பாட்டுக் கூறாகவும் கூட்டுப் படைப்பாகவும் தமிழகக் கலைகள் வடிவம் பெற்றுள்ளன. தமிழ்ச் செவ்விலக்கியங்களில் கலைகள் குறித்த பதிவுகள் மிகுந்து காணப்படுகின்றன. பாணர், விறலியர், கூத்தர் போன்றோர் கலைஞர்களாக மட்டுமின்றிப் புலவர்களாகவும் வாழ்ந்துள்ளனர் என்பதற்குச் சங்க இலக்கியங்கள் சான்றுகளாகின்றன.',
        'எதிர்காலத் தலைமுறையினரிடையே கலைகள் குறித்த அறிவை வளர்த்தெடுக்கும் நோக்கில் “தமிழகக் கலைகள்: தொன்மையும் தொடர்ச்சியும்” என்னும் பத்து நாள் பயிலரங்கம் 20.11.2024 முதல் 29.11.2024 வரை நிறுவனத்தில் நடைபெற்றது. பல்வேறு பல்கலைக்கழகங்கள், கல்லூரிகளிலிருந்து நாற்பது ஆய்வாளர்கள் பங்கேற்ற இப்பயிலரங்கின் இருபது அமர்வுகளில் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். மேலும், தமிழக நாட்டுப்புற மரபுகளை மீட்டுருவாக்கம் செய்யும் நோக்கிலும் ஆவணப்படுத்தும் நோக்கிலும் பளியர் ஆட்டம், பம்பை ஆட்டம், உடுக்கை ஆட்டம், கைச்சிலம்பாட்டம், மரப்பாவைக் கூத்து, ஜிம்ளா மேளம், நளன் கும்மி, அண்ணன்மார் சாமி உடுக்கைப் பாட்டு, ராஜா ராணி ஆட்டம் (இணைப்புக் கலைகள்: நையாண்டி மேளம், மூக்காயி ஆட்டம், நல்லதங்காள் கூத்து, வெள்ளையம்மாள் கூத்து, குன்றவர் கூத்து, பேயாட்டம்), தோற்பாவைக்கூத்து ஆகிய தமிழக நாட்டுப்புறக் கலைகள் அரங்கேற்றம் செய்யப்பட்டன. பழந்தமிழ் இசைக்கருவிகளின் காட்சியும் கலைப் பயிற்சியும் பங்கேற்பாளர்களுக்கு அளிக்கப்பட்டது.',
        CHAIR_TA + ' வாலாஜாபேட்டை, அறிஞர் அண்ணா அரசு மகளிர் கலைக் கல்லூரியின் மேனாள் முதல்வர் பேராசிரியர் இரா. சீனிவாசன் தொடக்க விழாவிலும், நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் நிறைவு விழாவிலும் சிறப்பு விருந்தினர்களாகக் கலந்துகொண்டு சிறப்புரையாற்றினர். நிறுவன இளநிலை ஆராய்ச்சி அலுவலர்களான முனைவர் அ. ஆரோக்கியதாசு ஒருங்கிணைப்பாளராகவும் முனைவர் சே. கரும்பாயிரம் இணை ஒருங்கிணைப்பாளராகவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws21-arts', [CAP.dais, CAP.group]),
  }),

  E({
    id: 'ws22-methodology',
    category: 'seminars',
    when: ['2024-12-10', '2024-12-19'],
    sessions: 38,
    title: { en: 'Workshop 22: Research Methodology in Classical Tamil Literature — for CICT Ph.D. Fellows', ta: 'பயிலரங்கம் 22: தமிழ்ச் செவ்விலக்கிய ஆய்வு நெறிமுறைகள்' },
    venue: CICT,
    people: [
      ...CHAIR,
      R(ROLE.inaugural, VC),
      R(ROLE.participants, g('25 Ph.D. scholars holding CICT doctoral fellowships', 'நிறுவன முனைவர் பட்ட ஆய்வு உதவித்தொகை பெறும் இருபத்தைந்து ஆய்வு மாணவர்கள்')),
      R(ROLE.coordinator, JAYAKUMARI),
      R(ROLE.cocoordinator, SUSILA),
    ],
    overview: {
      en: [
        "To set out the methods of research for the doctoral scholars who hold Ph.D. fellowships under the institute's funding, the ten-day workshop 'Research Methodology in Classical Tamil Literature' was held at CICT from 10 to 19 December 2024.",
        'Twenty-five Ph.D. scholars took part, and subject experts presented papers in all thirty-eight sessions. ' + CHAIR_EN + ' Vice-Chairperson Prof. Dr. Sudha Seshayyan attended as chief guest and delivered the special address at the inauguration.',
        'Research Officer Dr. K. Jayakumari coordinated the workshop, with Junior Research Officer Dr. M. Susila as co-coordinator.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் நிதி நல்கையின்கீழ் முனைவர் பட்ட ஆய்வு உதவித்தொகை பெறும் முனைவர் பட்ட ஆய்வு மாணவர்களுக்கு ஆய்வு நெறிமுறைகள் குறித்து எடுத்துரைக்கும் நோக்கில் “தமிழ்ச் செவ்விலக்கிய ஆய்வு நெறிமுறைகள்” என்னும் பத்து நாள் பயிலரங்கம் 10.12.2024 முதல் 19.12.2024 வரை நிறுவனத்தில் நடைபெற்றது.',
        'இருபத்தைந்து முனைவர் பட்ட ஆய்வு மாணவர்கள் பங்கேற்ற இப்பயிலரங்கின் முப்பத்தெட்டு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர். ' + CHAIR_TA + ' நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார்.',
        'இப்பயிலரங்கின் ஒருங்கிணைப்பாளராக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரியும் இணை ஒருங்கிணைப்பாளராக இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் மா. சுசிலாவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('ws22-methodology', [CAP.dais, CAP.audience]),
  }),
]
