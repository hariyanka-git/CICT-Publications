import { AKILAN, ARULMANI, CAP, CICT, DIR, E, JAYAKUMARI, KANNAN, KARTHIKEYAN, MURUGASWAMI, R, REG, ROLE, SARAVANAN, SELVASHANMUGAM, SUSILA, VC, photos } from './shared'

// The national seminars and the one-day workshops of 2024.

export const SEMINARS = [
  E({
    id: 'seminar-twin-epics',
    category: 'seminars',
    when: ['2024-02-07', '2024-02-08'],
    sessions: 7,
    title: { en: 'National Seminar 1: The Twin Epics — Commentaries, Critical Essays and Translations', ta: 'கருத்தரங்கம் 1: இரட்டைக் காப்பியங்கள் — உரைகள், திறனாய்வுக் கட்டுரைகள், மொழிபெயர்ப்புகள்' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(ROLE.inaugural, { en: 'Dr. M. P. Amanullah, Head, Department of Arabic, Persian and Urdu, University of Madras', ta: 'முனைவர் மு.பா. அமானுல்லா, துறைத்தலைவர், அரபு, பாரசீகம் மற்றும் உருதுத் துறை, சென்னைப் பல்கலைக்கழகம்' }),
      R(ROLE.participants, { en: '46 scholars', ta: 'நாற்பத்தாறு ஆய்வாளர்கள்' }),
      R(ROLE.coordinator, JAYAKUMARI),
      R(ROLE.cocoordinator, SUSILA),
    ],
    overview: {
      en: [
        "Silappathikaram holds the distinction of being the first epic in Tamil — 'the heart-stealing Silappathikaram', as Bharati called it. Manimekalai, its twin, is rich in sub-plots and is sung on the basis of the moral paths by which human life may be refined.",
        "To stimulate thorough research thinking on the twin epics among research students and the young, the two-day national seminar 'The Twin Epics: Commentaries, Critical Essays and Translations' was held at CICT on 7 and 8 February 2024. Forty-six scholars took part, and subject experts presented papers in all seven sessions.",
        'At the inauguration Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations. Dr. M. P. Amanullah, Head of the Department of Arabic, Persian and Urdu, University of Madras, delivered the special address as chief guest. Research Officer Dr. K. Jayakumari coordinated the seminar, with Junior Research Officer Dr. M. Susila as co-coordinator.',
      ],
      ta: [
        'தமிழில் தோன்றிய முதல் காப்பியம் என்ற சிறப்பைச் சிலப்பதிகாரம் பெறுகிறது. நெஞ்சையள்ளும் சிலப்பதிகாரம் எனப் பாரதியார் கூறுகிறார். இரட்டைக் காப்பியத்தில் கிளைக்கதைகள் மிகுந்த நூல் மணிமேகலை. இக்காப்பியம் மனித வாழ்வு செம்மை அடைவதற்கான அறநெறிகளை அடிப்படையாகக் கொண்டு பாடப்பட்டது.',
        'ஆய்வு மாணவர்களுக்கும் இளம் தலைமுறையினருக்கும் இரட்டைக் காப்பியங்கள் குறித்த முழுமையான ஆய்வுச் சிந்தனைகளைத் தூண்டும் வகையில் ‘இரட்டைக் காப்பியங்கள்: உரைகள், திறனாய்வுக் கட்டுரைகள், மொழிபெயர்ப்புகள்’ என்னும் இரண்டு நாள் தேசியக் கருத்தரங்கம் 07.02.2024 முதல் 08.02.2024 வரை செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. நாற்பத்தாறு ஆய்வாளர்கள் பங்கேற்ற இக்கருத்தரங்கின் ஏழு அமர்வுகளிலும் துறைசார் அறிஞர்கள் ஆய்வுரை வழங்கினர்.',
        'கருத்தரங்கின் தொடக்க விழாவில் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் முறையே தலைமையுரையும் வாழ்த்துரையும் வழங்கினர். சென்னைப் பல்கலைக்கழக அரபு, பாரசீகம் மற்றும் உருதுத் துறையின் துறைத்தலைவர் முனைவர் மு.பா. அமானுல்லா சிறப்பு விருந்தினராகக் கலந்துகொண்டு தொடக்க விழாவில் சிறப்புரையாற்றினார். இக்கருத்தரங்கின் ஒருங்கிணைப்பாளராக நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் கு. ஜெயகுமாரியும் இணை ஒருங்கிணைப்பாளராக இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் மா. சுசிலாவும் செயல்பட்டனர்.',
      ],
    },
    photos: photos('seminar-twin-epics', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'seminar-thirumoolar',
    category: 'seminars',
    when: '2024-11-14',
    sessions: 3,
    title: { en: 'Seminar 2: Thirumoolar Day Seminar — Thirumandiram, Sivayoga and Siddha Medicine', ta: 'கருத்தரங்கம் 2: திருமூலர் நாள் கருத்தரங்கம்' },
    venue: CICT,
    people: [
      R(ROLE.welcome, SARAVANAN),
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(ROLE.special, { en: 'Thiru. Sivayogi Sivarajan, Founder, Thirumoolar Siddha Yoga Peetam, Coimbatore', ta: 'திரு. சிவயோகி சிவராஜன், நிறுவனர், திருமூலர் சித்த யோக பீடம், கோயம்புத்தூர்' }),
      R(ROLE.speakers, { en: 'Thiru. Sivayogi Sivarajan (session 1)', ta: 'திரு. சிவயோகி சிவராஜன் (முதல் அமர்வு)' }, { en: `${SELVASHANMUGAM.en} (sessions 2 and 3)`, ta: `${SELVASHANMUGAM.ta} (இரண்டாம், மூன்றாம் அமர்வுகள்)` }),
      R(ROLE.thanks, ARULMANI),
      R(ROLE.participants, {
        en: '43 students of the Government Siddha Medical College, Sairam Siddha Medical College and Velumailu Siddha Medical College',
        ta: 'அரசினர் சித்த மருத்துவக் கல்லூரி, சாய்ராம் சித்த மருத்துவக் கல்லூரி, வேலுமயிலு சித்த மருத்துவக் கல்லூரி ஆகியவற்றைச் சேர்ந்த 43 மாணவர்கள்',
      }),
    ],
    overview: {
      en: [
        "Every year CICT celebrates Thirumoolar's sacred star day, the Aswini star in the month of Aippasi, as Thirumoolar Day. In 2024 the Thirumoolar Day seminar was held at the institute on 14 November, attended by 43 students of the Government Siddha Medical College, Sairam Siddha Medical College and Velumailu Siddha Medical College.",
        "Junior Research Officer Dr. T. Saravanan welcomed the gathering, Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations. In his special address, Thiru. Sivayogi Sivarajan, founder of the Thirumoolar Siddha Yoga Peetam, Coimbatore, said that Thirumoolar had set down in his Thirumandiram all the secrets a person needs to live long and in good health, and that those who follow Siddha medicine should read the Thirumandiram in full. Research Officer Dr. R. Arulmani proposed the vote of thanks.",
        "In the first session Thiru. Sivayogi Sivarajan spoke on 'Sivayoga and Siddha medicine in the Thirumandiram'. In the second and third sessions Dr. P. Selvashanmugam spoke on 'Ashtanga yoga in the Thirumandiram' and led 'Yoga and meditation — a practical demonstration'.",
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் திருமூலரின் திருநட்சத்திர நாளான ஐப்பசி அசுவினி நட்சத்திர நாளினைத் திருமூலர் நாள் விழாவாக ஆண்டுதோறும் கொண்டாடி வருகிறது. அவ்வகையில் 14.11.2024 அன்று திருமூலர் நாள் விழாக் கருத்தரங்கம் நிறுவனத்தில் நடைபெற்றது. இக்கருத்தரங்கில் அரசினர் சித்த மருத்துவக் கல்லூரி, சாய்ராம் சித்த மருத்துவக் கல்லூரி, வேலுமயிலு சித்த மருத்துவக் கல்லூரி ஆகியவற்றைச் சேர்ந்த 43 மாணவர்கள் கலந்துகொண்டனர்.',
        'தொடக்க விழாவில் நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன் வரவேற்புரை ஆற்றினார். இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி வாழ்த்துரை வழங்கினார். கோயம்புத்தூரிலுள்ள திருமூலர் சித்த யோக பீட நிறுவனர் திரு. சிவயோகி சிவராஜன் சிறப்புரை நிகழ்த்தினார். அவ்வுரையில் அவர், ஒரு மனிதன் நீண்ட காலம் ஆரோக்கியமாக வாழ்வதற்குத் தேவையான அனைத்து இரகசியங்களையும் திருமூலர் தமது திருமந்திரத்தில் எழுதி வைத்துள்ளார்; சித்த மருத்துவத்தைப் பின்பற்றுபவர்கள் திருமந்திரத்தை முழுமையாகப் படித்திருக்க வேண்டும் என்று குறிப்பிட்டார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி நன்றியுரை ஆற்றினார்.',
        'கருத்தரங்கின் முதல் அமர்வில் திரு. சிவயோகி சிவராஜன் ‘திருமந்திரத்தில் சிவயோகமும் சித்த மருத்துவமும்’ என்னும் தலைப்பில் உரையாற்றினார். இரண்டாம், மூன்றாம் அமர்வுகளில் மருத்துவர் ப. செல்வசண்முகம் ‘திருமந்திரத்தில் அட்டாங்க யோகம்’, ‘யோகமும் தியானமும் – செயல்முறை விளக்கப்பயிற்சி’ என்னும் தலைப்புகளில் உரையாற்றினார்.',
      ],
    },
    photos: photos('seminar-thirumoolar', [CAP.honour, CAP.audience]),
  }),

  E({
    id: 'seminar-agathiyar',
    category: 'seminars',
    when: '2024-12-19',
    sessions: 3,
    title: { en: 'Seminar 3: Agathiyar Day Seminar (National Siddha Medicine Day)', ta: 'கருத்தரங்கம் 3: அகத்தியர் நாள் கருத்தரங்கம் (தேசியச் சித்த மருத்துவ நாள்)' },
    venue: CICT,
    people: [
      R(ROLE.welcome, SARAVANAN),
      R(ROLE.presided, DIR),
      R(ROLE.introduction, REG),
      R(ROLE.felicitation, VC),
      R(ROLE.special, { en: "Dr. R. Manickavasagam, former Professor of Tamil, Pachaiyappa's College, Chennai", ta: 'மருத்துவர் இரா. மாணிக்கவாசகம், மேனாள் தமிழ்ப் பேராசிரியர், பச்சையப்பன் கல்லூரி, சென்னை' }),
      R(
        ROLE.speakers,
        { en: "Prof. Dr. Sudha Seshayyan — 'Agathiyar's scientific vision'", ta: 'பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் — ‘அகத்தியரின் அறிவியல் பார்வை’' },
        { en: "Dr. M. Arun, Aindhiram Siddha Hospital, Thiruvananthapuram — 'Agathiyar's medical vision'", ta: 'மருத்துவர் மு. அருண், ஐந்திரம் சித்த மருத்துவமனை, திருவனந்தபுரம் — ‘அகத்தியரின் மருத்துவப் பார்வை’' },
        { en: "Prof. C. Sadanandan, D. G. Vaishnav College, Arumbakkam — 'Agathiyar's literary vision'", ta: 'பேராசிரியர் சி. சதானந்தன், துவாரகதாஸ் கோவர்தன்தாஸ் வைணவக் கல்லூரி, அரும்பாக்கம் — ‘அகத்தியரின் இலக்கியப் பார்வை’' },
      ),
      R(ROLE.thanks, ARULMANI),
      R(ROLE.participants, {
        en: '55 students of Velumailu Siddha Medical College, Sriperumbudur, and the National Institute of Siddha, Tambaram Sanatorium',
        ta: 'திருப்பெரும்புதூர் வேலுமயிலு சித்த மருத்துவக் கல்லூரி, தாம்பரம் சானடோரியம் தேசியச் சித்த மருத்துவ நிறுவனம் ஆகியவற்றில் பயிலும் 55 மாணவர்கள்',
      }),
    ],
    overview: {
      en: [
        "Agathiyar's birthday, the Ayilyam star in the month of Margazhi, is celebrated every year as Agathiyar Day and as National Siddha Medicine Day. On 19 December 2024 the Agathiyar Day seminar was held at CICT, attended by 55 students of Velumailu Siddha Medical College, Sriperumbudur, and the National Institute of Siddha, Tambaram Sanatorium.",
        "Junior Research Officer Dr. T. Saravanan welcomed the gathering, Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari gave the introductory address. In her felicitations, Vice-Chairperson Prof. Dr. Sudha Seshayyan observed that research into whether Agathiyar was one person or many, or when he lived, would bring little benefit; attention to the ideas in the works Agathiyar composed would serve society best. Dr. R. Manickavasagam, former Professor of Tamil at Pachaiyappa's College, spoke on who the Siddhars were and on Agathiyar's contributions to Siddha medicine. Research Officer Dr. R. Arulmani proposed the vote of thanks.",
        "In the sessions that followed, Prof. Dr. Sudha Seshayyan spoke on 'Agathiyar's scientific vision', Dr. M. Arun of Aindhiram Siddha Hospital, Thiruvananthapuram, on 'Agathiyar's medical vision', and Prof. C. Sadanandan of D. G. Vaishnav College, Arumbakkam, on 'Agathiyar's literary vision'.",
      ],
      ta: [
        'அகத்தியரின் பிறந்த நாளான மார்கழி ஆயில்ய நட்சத்திரம் அன்று ஆண்டுதோறும் அகத்தியர் நாளாகவும் தேசியச் சித்த மருத்துவ நாளாகவும் கொண்டாடப்பட்டு வருகிறது. அவ்வகையில் 19.12.2024 அன்று அகத்தியர் நாள் விழாக் கருத்தரங்கம் நிறுவனத்தில் நடைபெற்றது. இக்கருத்தரங்கில் திருப்பெரும்புதூரில் உள்ள வேலுமயிலு சித்த மருத்துவக் கல்லூரி, தாம்பரம் சானடோரியத்தில் உள்ள தேசியச் சித்த மருத்துவ நிறுவனம் ஆகியவற்றில் பயிலும் 55 மாணவர்கள் பங்கேற்றனர்.',
        'தொடக்க விழாவில் நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன் வரவேற்புரை ஆற்றினார். இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி அறிமுகவுரை நிகழ்த்தினார். நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் வாழ்த்துரை வழங்கினார். அவ்வுரையில் அவர், அகத்தியர் ஒருவரா பலரா என்றும் அகத்தியர் எந்தக் காலத்தில் வாழ்ந்தார் என்பது குறித்தும் ஆராய்ச்சி மேற்கொண்டிருந்தால் அவற்றால் பலன் ஏதும் ஏற்படப் போவதில்லை; அகத்தியர் இயற்றிய நூல்களில் உள்ள கருத்துகளில் கவனம் செலுத்துவதே சமூகத்துக்குப் பயனுடையதாக இருக்கும் என்றார். சென்னைப் பச்சையப்பன் கல்லூரியின் மேனாள் தமிழ்ப் பேராசிரியர் மருத்துவர் இரா. மாணிக்கவாசகம் சிறப்புரையாற்றினார். அவ்வுரையில் அவர், சித்தர்கள் யார் என்பது குறித்தும் அகத்தியர் சித்த மருத்துவத் துறைக்கு ஆற்றிய பங்களிப்புகள் குறித்தும் பேசினார். நிறுவன ஆராய்ச்சி அலுவலர் முனைவர் இரா. அருள்மணி நன்றி நவின்றார்.',
        'கருத்தரங்கின் முதல் அமர்வில் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் ‘அகத்தியரின் அறிவியல் பார்வை’ என்ற தலைப்பிலும், இரண்டாம் அமர்வில் திருவனந்தபுரத்தில் உள்ள ஐந்திரம் சித்த மருத்துவமனை மருத்துவர் மு. அருண் ‘அகத்தியரின் மருத்துவப் பார்வை’ என்னும் தலைப்பிலும், மூன்றாம் அமர்வில் சென்னை அரும்பாக்கத்தில் உள்ள துவாரகதாஸ் கோவர்தன்தாஸ் வைணவக் கல்லூரித் தமிழ்ப் பேராசிரியர் சி. சதானந்தன் ‘அகத்தியரின் இலக்கியப் பார்வை’ என்னும் தலைப்பிலும் உரைநிகழ்த்தினர்.',
      ],
    },
    photos: photos('seminar-agathiyar', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'od1-tirukkural-values',
    category: 'seminars',
    when: '2024-06-22',
    title: { en: 'One-Day Workshop 1: Spreading the Values of the Tirukkural in Educational Institutions', ta: 'ஒரு நாள் பயிலரங்கம் 1: கல்வி நிறுவனங்களில் திருக்குறளின் விழுமியங்களைப் பரப்புதல்' },
    venue: CICT,
    people: [
      R({ en: 'Organised with', ta: 'இணைந்து நடத்தியது' }, { en: 'Bharatiya Bhasha Samiti, New Delhi', ta: 'பாரத மொழிகளின் குழு, புதுதில்லி' }),
      R(ROLE.welcome, { en: 'Thiru. B. J. Soundararajan, Adviser, Bharatiya Bhasha Samiti', ta: 'திரு. பா.ஜா. சௌந்தரராஜன், ஆலோசகர், பாரத மொழிகளின் குழு' }),
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(ROLE.special, { en: 'Padma Shri Dr. Chamu Krishna Shastry, Chairman, Bharatiya Bhasha Samiti', ta: 'பத்மஸ்ரீ முனைவர் சாமு கிருஷ்ண சாஸ்திரி, தலைவர், பாரத மொழிகளின் குழு' }),
      R(ROLE.participants, { en: '38 Tirukkural scholars from many disciplines across Tamil Nadu', ta: 'தமிழகம் முழுவதிலுமிருந்து திருக்குறளில் புலமைபெற்ற பல்துறை அறிஞர்கள் 38 பேர்' }),
      R({ en: 'Coordinator and vote of thanks', ta: 'ஒருங்கிணைப்பாளர் & நன்றியுரை' }, SARAVANAN),
    ],
    overview: {
      en: [
        "CICT and the Bharatiya Bhasha Samiti, New Delhi, jointly held a workshop on 'Spreading the Values of the Tirukkural in Educational Institutions' at CICT on 22 June 2024. Thiru. B. J. Soundararajan, Adviser to the Samiti, welcomed the gathering; Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations.",
        "In his special address, Padma Shri Dr. Chamu Krishna Shastry, Chairman of the Bharatiya Bhasha Samiti, said that, as the Prime Minister wished, the people of every language across Bharat could be united through the ideas of the Tirukkural, and that Tirukkural and Thiruvalluvar should be taken to students at every level nationwide, setting aside differences of language to stress the unity of all as children of Mother Bharat.",
        'Thirty-eight Tirukkural scholars from many disciplines across Tamil Nadu took part and gave their recommendations on ways to take the Tirukkural to students throughout the country. Workshop coordinator and Junior Research Officer Dr. T. Saravanan proposed the vote of thanks.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனமும் புதுதில்லியிலுள்ள பாரத மொழிகளின் குழுவும் இணைந்து 22.06.2024 அன்று “கல்வி நிறுவனங்களில் திருக்குறளின் விழுமியங்களைப் பரப்புதல்” என்னும் பொருண்மையிலான பயிலரங்கைச் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடத்தின. இப்பயிலரங்கின் தொடக்க விழாவில் பாரத மொழிகளின் குழுவின் ஆலோசகர் திரு. பா.ஜா. சௌந்தரராஜன் வரவேற்புரை ஆற்றினார். நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரையாற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி வாழ்த்துரை வழங்கினார்.',
        'பாரத மொழிகளின் குழுத் தலைவர் பத்மஸ்ரீ முனைவர் சாமு கிருஷ்ண சாஸ்திரி அவர்கள் சிறப்புரையாற்றினார். அவ்வுரையில் அவர், பாரதப் பிரதமர் அவர்களின் விருப்பத்திற்கிணங்கப் பாரத நாடு முழுவதும் உள்ள அனைத்து மொழி பேசும் மக்களையும் திருக்குறள் கருத்துகள் மூலம் ஒன்றிணைக்க முடியும் என்றும், மொழிவாரியான வேறுபாடுகளைக் களைந்து நாம் அனைவரும் பாரதத் தாயின் தவப் புதல்வர்கள் என்ற ஒற்றுமையினை வலியுறுத்தும் வண்ணம் திருக்குறளையும் திருவள்ளுவரையும் தேசிய அளவில் அனைத்து நிலை மாணவர்களுக்கும் பரப்ப வேண்டும் என்றும் பேசினார்.',
        'இந்நிகழ்ச்சியில் தமிழகம் முழுவதிலுமிருந்து திருக்குறளில் புலமைபெற்ற பல்துறை அறிஞர்கள் 38 பேர் பங்கேற்றனர். திருக்குறளை நாடு முழுவதும் மாணவர்களிடையே கொண்டு சேர்ப்பதற்கான வழிமுறைகள் குறித்த பரிந்துரைகள் அவர்களிடமிருந்து பெறப்பட்டன. நிகழ்ச்சியின் இறுதியில் பயிலரங்க ஒருங்கிணைப்பாளரும் நிறுவன இளநிலை ஆராய்ச்சி அலுவலருமான முனைவர் த. சரவணன் நன்றி கூறினார்.',
      ],
    },
    photos: photos('od1-tirukkural-values', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'od2-mgr-janaki',
    category: 'seminars',
    when: '2024-09-25',
    title: { en: 'One-Day Workshop 2: Digital Manuscripts, AI Platforms and Language Technology for Dr. MGR Janaki College', ta: 'ஒரு நாள் பயிலரங்கம் 2: டாக்டர் எம்.ஜி.ஆர். ஜானகி மகளிர் கலை மற்றும் அறிவியல் கல்லூரி மாணவிகளுக்கான பயிலரங்கம்' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(ROLE.special, { en: 'Dr. Sugumari, Assistant Professor of Tamil, Dr. MGR Janaki College of Arts and Science for Women', ta: 'முனைவர் சுகுமாரி, தமிழ்த் துறை உதவிப் பேராசிரியர், டாக்டர் எம்.ஜி.ஆர். ஜானகி மகளிர் கலை மற்றும் அறிவியல் கல்லூரி' }),
      R(ROLE.welcome, AKILAN),
      R(ROLE.thanks, MURUGASWAMI),
      R(ROLE.speakers, MURUGASWAMI, KARTHIKEYAN, AKILAN, KANNAN),
      R(ROLE.coordinators, KARTHIKEYAN, AKILAN, MURUGASWAMI, KANNAN),
      R(ROLE.participants, { en: '60 undergraduate students of Dr. MGR Janaki College of Arts and Science for Women, Chennai', ta: 'சென்னை டாக்டர் எம்.ஜி.ஆர். ஜானகி மகளிர் கலை மற்றும் அறிவியல் கல்லூரியின் 60 இளங்கலை மாணவியர்' }),
    ],
    overview: {
      en: [
        'A one-day workshop for students of Dr. MGR Janaki College of Arts and Science for Women, Chennai, was held at CICT on 25 September 2024, with 60 undergraduate students taking part. Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations; Dr. Sugumari, Assistant Professor of Tamil at the college, delivered the special address. Programmers Dr. R. Akilan and Thiru. A. Murugaswaminathan gave the welcome and the vote of thanks.',
        "The institute's programmers then spoke on 'Creating e-manuscripts and AI platforms' (Thiru. A. Murugaswaminathan), 'Classical Tamil online education and e-Vidya Chemmozhi Tamil TV' (Thiru. S. Karthikeyan), 'Language technology tools for Sangam literature' (Dr. R. Akilan) and 'CICT's Google Android apps' (Thiru. K. Kannan).",
        'The students also received hands-on training in digitising rare books, manuscript conservation, searching for manuscripts online, photography and the use of corpus tools. The workshop was coordinated by Thiru. S. Karthikeyan, Dr. R. Akilan, Thiru. A. Murugaswaminathan and Thiru. K. Kannan.',
      ],
      ta: [
        'சென்னையிலுள்ள டாக்டர் எம்.ஜி.ஆர். ஜானகி மகளிர் கலை மற்றும் அறிவியல் கல்லூரி மாணவிகளுக்கான ஒரு நாள் பயிலரங்கம் 25.09.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. இப்பயிலரங்கில் 60 இளங்கலை மாணவியர்கள் பங்கேற்றனர். தொடக்க விழாவில் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் முறையே தலைமையுரையும் வாழ்த்துரையும் வழங்கினர். கல்லூரியின் தமிழ்த் துறை உதவிப் பேராசிரியர் முனைவர் சுகுமாரி சிறப்புரையாற்றினார். நிறுவன நிரலாளர்களான முனைவர் இரா. அகிலன், திரு. அ. முருகசுவாமிநாதன் ஆகியோர் முறையே வரவேற்புரையும் நன்றியுரையும் ஆற்றினர்.',
        'பயிலரங்கப் பங்கேற்பாளர்களுக்கு நிறுவன நிரலாளர்களான திரு. அ. முருகசுவாமிநாதன், திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன், திரு. கி. கண்ணன் ஆகியோர் முறையே ‘மின்சுவடிகள் உருவாக்கம் மற்றும் செயற்கை நுண்ணறிவுத் தளங்கள்’, ‘செம்மொழித் தமிழ் இணையவழிக் கல்வி மற்றும் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சி’, ‘சங்க இலக்கியங்களுக்கான மொழித் தொழில்நுட்பக் கருவிகள்’, ‘செம்மொழித் தமிழாய்வு மத்திய நிறுவனக் கூகுள் ஆண்ட்ராய்டு செயலிகள்’ ஆகிய தலைப்புகளில் கருத்துரை வழங்கினர்.',
        'மேலும், மாணவியர்களுக்கு அரிதான நூல்களை மின்னாக்கம் செய்தல், சுவடிப் பாதுகாப்பு முறைகள், இணையவழிச் சுவடி தேடும் முறைகள், படப்பிடிப்பு முறைகள், தரவகக் கருவிகளைப் பயன்படுத்தும் முறைகள் குறித்து நேரடிப் பயிற்சியும் அளிக்கப்பட்டது. இப்பயிலரங்கின் ஒருங்கிணைப்பாளர்களாகத் திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன், திரு. அ. முருகசுவாமிநாதன், திரு. கி. கண்ணன் ஆகியோர் செயல்பட்டனர்.',
      ],
    },
    photos: photos('od2-mgr-janaki', [CAP.dais, CAP.audience]),
  }),

  E({
    id: 'od3-kerala',
    category: 'seminars',
    when: '2024-11-19',
    title: { en: 'One-Day Workshop 3: Corpus, NLP Tools and e-Manuscripts for University of Kerala Scholars', ta: 'ஒரு நாள் பயிலரங்கம் 3: கேரளப் பல்கலைக்கழக ஆய்வு மாணவர்களுக்கான பயிலரங்கம்' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(
        ROLE.special,
        { en: 'Dr. L. Darwin, Head, Department of Linguistics, University of Kerala', ta: 'முனைவர் எல். டார்வின், துறைத்தலைவர், மொழியியல் துறை, கேரளப் பல்கலைக்கழகம்' },
        { en: 'T. T. Sreeja, Assistant Professor, Department of Linguistics, University of Kerala', ta: 'டி.டி. ஸ்ரீஜா, உதவிப் பேராசிரியர், மொழியியல் துறை, கேரளப் பல்கலைக்கழகம்' },
      ),
      R(ROLE.welcome, AKILAN),
      R(ROLE.thanks, KARTHIKEYAN),
      R(ROLE.speakers, AKILAN, KARTHIKEYAN, MURUGASWAMI, KANNAN),
      R(ROLE.coordinators, KARTHIKEYAN, AKILAN),
      R(ROLE.participants, { en: '30 postgraduate and research students, Department of Linguistics, University of Kerala, Thiruvananthapuram', ta: 'திருவனந்தபுரம் கேரளப் பல்கலைக்கழக மொழியியல் துறையின் 30 முதுகலை மற்றும் ஆய்வு மாணவர்கள்' }),
    ],
    overview: {
      en: [
        'A one-day workshop for postgraduate and research students of the Department of Linguistics, University of Kerala, Thiruvananthapuram, was held at CICT on 19 November 2024, with 30 students taking part. Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations. Dr. L. Darwin, Head of the Department of Linguistics, and Assistant Professor T. T. Sreeja delivered special addresses; Programmers Dr. R. Akilan and Thiru. S. Karthikeyan gave the welcome and the vote of thanks.',
        "The institute's programmers spoke on 'Corpus creation and natural language processing tools for language research' (Dr. R. Akilan), 'Classical Tamil certificate courses and e-Vidya Chemmozhi Tamil TV' (Thiru. S. Karthikeyan), 'The e-manuscript search engine and AI platforms 2024' (Thiru. A. Murugaswaminathan) and 'CICT's Google Android apps at the forefront of technology' (Thiru. K. Kannan).",
        'The scholars also received hands-on training in digitising rare books, manuscript conservation, searching for manuscripts online, photography and the use of corpus tools. Thiru. S. Karthikeyan and Dr. R. Akilan coordinated the workshop.',
      ],
      ta: [
        'கேரள மாநிலம், திருவனந்தபுரத்திலுள்ள கேரளப் பல்கலைக்கழக மொழியியல் துறையின் முதுகலை மற்றும் ஆய்வு மாணவர்களுக்கான ஒரு நாள் பயிலரங்கம் 19.11.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் நடைபெற்றது. 30 மாணவர்கள் பங்கேற்ற இப்பயிலரங்கின் தொடக்க விழாவில் நிறுவனத்தின் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் முறையே தலைமையுரையும் வாழ்த்துரையும் வழங்கினர். கேரளப் பல்கலைக்கழக மொழியியல் துறையின் துறைத்தலைவர் முனைவர் எல். டார்வின், உதவிப் பேராசிரியர் டி.டி. ஸ்ரீஜா ஆகியோர் சிறப்புரை ஆற்றினர். நிறுவன நிரலாளர்களான முனைவர் இரா. அகிலன், திரு. சு. கார்த்திகேயன் ஆகியோர் முறையே வரவேற்புரையும் நன்றியுரையும் ஆற்றினர்.',
        'பயிலரங்கப் பங்கேற்பாளர்களுக்கு நிறுவன நிரலாளர்களான முனைவர் இரா. அகிலன், திரு. சு. கார்த்திகேயன், திரு. அ. முருகசுவாமிநாதன், திரு. கி. கண்ணன் ஆகியோர் முறையே ‘தரவக உருவாக்கம் மற்றும் மொழி ஆய்விற்கான இயற்கை மொழியாய்வுக் கருவிகள்’, ‘செம்மொழித் தமிழ்ச் சான்றிதழ் கல்வி மற்றும் இ-வித்யா செம்மொழித் தமிழ்த் தொலைக்காட்சி’, ‘மின்சுவடிகள் தேடுபொறி மற்றும் செயற்கை நுண்ணறிவுத் தளங்கள் 2024’, ‘தொழில்நுட்பத்தில் முன்னணி வகிக்கும் செம்மொழித் தமிழாய்வு மத்திய நிறுவனக் கூகுள் ஆண்ட்ராய்டு செயலிகள்’ ஆகிய தலைப்புகளில் கருத்துரை வழங்கினர்.',
        'மேலும், ஆய்வாளர்களுக்கு அரிதான நூல்களை மின்னாக்கம் செய்தல், சுவடிப் பாதுகாப்பு முறைகள், இணையவழிச் சுவடி தேடும் முறைகள், படப்பிடிப்பு முறைகள், தரவகக் கருவிகளைப் பயன்படுத்தும் முறைகள் குறித்து நேரடிப் பயிற்சியும் அளிக்கப்பட்டது. இப்பயிலரங்கின் ஒருங்கிணைப்பாளர்களாகத் திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன் ஆகியோர் செயல்பட்டனர்.',
      ],
    },
    photos: photos('od3-kerala', [CAP.dais, CAP.group]),
  }),
]
