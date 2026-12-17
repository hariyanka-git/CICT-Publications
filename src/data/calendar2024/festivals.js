import { CAP, CICT, DIR, E, FO, KARUMBAYIRAM, R, REG, ROLE, SELVASHANMUGAM, STAFF, photos } from './shared'

// Festivals, campus observances, the health camp and the book fairs of 2024.

const NANDANAM = { en: 'YMCA College of Physical Education Grounds, Nandanam, Chennai', ta: 'நந்தனம் ஒய்.எம்.சி.ஏ. உடற்கல்வியியல் கல்லூரி வளாகம், சென்னை' }
const MURUGESAN = { en: 'Thiru. A. Murugesan, Junior Clerk', ta: 'திரு. அ. முருகேசன், இளநிலை எழுத்தர்' }

export const FESTIVALS = [
  E({
    id: 'chennai-book-fair-47',
    category: 'festivals',
    when: ['2024-01-03', '2024-01-21'],
    title: { en: '47th Chennai Book Fair — CICT Stalls 440 & 441', ta: '47-வது சென்னைப் புத்தகக் காட்சி (அரங்கு எண் 440, 441)' },
    venue: NANDANAM,
    people: [R(ROLE.inauguratedBy, DIR), R(ROLE.sales, KARUMBAYIRAM, { en: 'Thiru. S. Saravanan, Data Entry Operator', ta: 'திரு. சோ. சரவணன், தரவு உள்ளீட்டாளர்' })],
    overview: {
      en: [
        'The 47th Chennai Book Fair was held from 3 to 21 January 2024 at the YMCA College of Physical Education grounds, Nandanam. Director Prof. R. Chandrasekaran inaugurated the institute’s stalls, numbers 440 and 441, where CICT’s publications were offered to readers and scholars.',
        'Junior Research Officer Dr. S. Karumbayiram and Data Entry Operator Thiru. S. Saravanan were in charge of book sales at the stalls throughout the fair.',
      ],
      ta: [
        'நாற்பத்தேழாவது சென்னைப் புத்தகக் காட்சி 03.01.2024 முதல் 21.01.2024 வரை நந்தனம் ஒய்.எம்.சி.ஏ. உடற்கல்வியியல் கல்லூரி வளாகத்தில் நடைபெற்றது. இப்புத்தகக் காட்சியில் நிறுவன அரங்குகளை (எண் 440, 441) இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் திறந்துவைத்தார். நிறுவன வெளியீடுகள் வாசகர்களுக்கும் ஆய்வாளர்களுக்கும் அங்கு வழங்கப்பட்டன.',
        'புத்தகக் காட்சியில் நூல் விற்பனைப் பொறுப்பாளர்களாக நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் சே. கரும்பாயிரம், தரவு உள்ளீட்டாளர் திரு. சோ. சரவணன் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('chennai-book-fair-47', [CAP.stall]),
  }),

  E({
    id: 'pongal',
    category: 'festivals',
    when: '2024-01-11',
    title: { en: 'Pongal Festival at CICT', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனப் பொங்கல் விழா' },
    venue: CICT,
    people: [
      R(
        ROLE.attended,
        { en: 'Prof. E. Sundaramoorthy, then Vice-Chairperson, CICT', ta: 'பேராசிரியர் இ. சுந்தரமூர்த்தி, அப்போதைய நிறுவனத் துணைத்தலைவர்' },
        DIR,
        REG,
        FO,
        STAFF,
      ),
    ],
    overview: {
      en: [
        'The harvest festival of Pongal was celebrated at CICT on 11 January 2024, with pongal cooked in the traditional way in the campus forecourt.',
        'The celebration was attended by the then Vice-Chairperson Prof. E. Sundaramoorthy, Director Prof. R. Chandrasekaran, Registrar Dr. R. Bhuvaneswari, Finance Officer Thiru. A. Kumaresan and all members of the institute’s staff.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 11.01.2024 அன்று பொங்கல் விழா கொண்டாடப்பட்டது. நிறுவன வளாக முற்றத்தில் பாரம்பரிய முறைப்படி பொங்கலிட்டுக் கொண்டாடப்பட்டது.',
        'இவ்விழாவில் நிறுவனத் துணைத்தலைவர் பேராசிரியர் இ. சுந்தரமூர்த்தி, இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, நிதி அலுவலர் திரு. ஆ. குமரேசன், நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('pongal', [
      { en: 'Cooking pongal in the campus forecourt', ta: 'வளாக முற்றத்தில் பொங்கலிடுதல்' },
      { en: 'Staff gathered for the celebration', ta: 'விழாவில் நிறுவனப் பணியாளர்கள்' },
      CAP.honour,
      CAP.audience,
      CAP.address,
      CAP.group,
    ]),
  }),

  E({
    id: 'republic-day',
    category: 'festivals',
    when: '2024-01-26',
    title: { en: '75th Republic Day Celebration and Bharatiya Bhasha Utsav Prizes', ta: '75ஆவது குடியரசு நாள் விழா & பாரத மொழிகளின் திருவிழாப் பரிசளிப்பு' },
    venue: CICT,
    people: [R({ en: 'Hoisted the national flag', ta: 'தேசியக் கொடியேற்றியவர்' }, DIR), R(ROLE.attended, STAFF)],
    overview: {
      en: [
        "At CICT's celebration of the nation's 75th Republic Day on 26 January 2024, Director Prof. R. Chandrasekaran hoisted the national flag and addressed the gathering. All members of the institute's staff took part.",
        'As part of the Bharatiya Bhasha Utsav, CICT had held a drawing competition for school students and an essay competition for college students (announced on 3 November 2023). At the Republic Day celebration, prizes were presented to the 24 school students who won in the three categories of the drawing competition and to the 16 college students who won in the two categories of the essay competition.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 26.01.2024 அன்று நாட்டின் 75ஆவது இந்தியக் குடியரசு நாளையொட்டி நடைபெற்ற விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் தேசியக் கொடியை ஏற்றிவைத்துச் சிறப்புரையாற்றினார். இவ்விழாவில் நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.',
        'பாரத மொழிகளின் திருவிழாவின் ஒரு பகுதியாகச் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் பள்ளி மாணவர்களுக்கான ஓவியப் போட்டியையும், கல்லூரி மாணவர்களுக்கான கட்டுரைப் போட்டியையும் (அறிவிப்பு நாள்: 03.11.2023) நடத்தியது. ஓவியப் போட்டியின் மூன்று பிரிவுகளிலும் வெற்றிபெற்ற பள்ளி மாணவர்கள் இருபத்துநான்கு பேருக்கும், கட்டுரைப் போட்டியின் இரண்டு பிரிவுகளிலும் வெற்றிபெற்ற கல்லூரி மாணவர்கள் பதினாறு பேருக்கும் குடியரசு நாள் விழாவில் பரிசுகள் வழங்கப்பட்டன.',
      ],
    },
    photos: photos('republic-day', [CAP.flag, CAP.audience, CAP.audience, { en: 'The prize winners', ta: 'பரிசு பெற்ற மாணவர்கள்' }, CAP.prize, CAP.prize, CAP.prize, CAP.audience]),
  }),

  E({
    id: 'mother-language-day',
    category: 'festivals',
    when: '2024-02-21',
    title: { en: 'International Mother Language Day', ta: 'உலகத் தாய்மொழி நாள் விழா' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(
        ROLE.special,
        { en: 'Dr. Jean-Luc Chevillard, researcher, French National Centre for Scientific Research (CNRS), France', ta: 'முனைவர் ழான் லூய்க் செவ்வியார், ஆராய்ச்சியாளர், பிரெஞ்சு தேசிய அறிவியல் ஆராய்ச்சி மையம், பிரான்சு' },
        { en: 'Prof. P. Marudhanayagam, former Senior Fellow, CICT', ta: 'பேராசிரியர் ப. மருதநாயகம், மேனாள் ஆய்வறிஞர், செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' },
      ),
      R(ROLE.attended, STAFF),
    ],
    overview: {
      en: [
        'International Mother Language Day was observed at CICT on 21 February 2024. Director Prof. R. Chandrasekaran presided and Registrar Dr. R. Bhuvaneswari offered felicitations.',
        'Special addresses were delivered by Dr. Jean-Luc Chevillard, researcher at the French National Centre for Scientific Research (CNRS), France, and Prof. P. Marudhanayagam, former Senior Fellow of CICT. All members of the institute’s staff attended.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 21.02.2024 அன்று உலகத் தாய்மொழி நாள் விழா நடைபெற்றது. இவ்விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரையும், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி வாழ்த்துரையும் வழங்கினர்.',
        'பிரான்சு, பிரெஞ்சு தேசிய அறிவியல் ஆராய்ச்சி மைய ஆராய்ச்சியாளர் முனைவர் ழான் லூய்க் செவ்வியார், செம்மொழித் தமிழாய்வு மத்திய நிறுவன மேனாள் ஆய்வறிஞர் பேராசிரியர் ப. மருதநாயகம் ஆகியோர் சிறப்புரை ஆற்றினர். விழாவில் நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('mother-language-day', [CAP.address, CAP.address, CAP.address, CAP.honour, CAP.dais, CAP.audience, CAP.honour]),
  }),

  E({
    id: 'womens-day',
    category: 'festivals',
    when: '2024-03-08',
    title: { en: "International Women's Day", ta: 'உலக மகளிர் நாள் விழா' },
    venue: CICT,
    people: [R(ROLE.presided, DIR), R(ROLE.felicitation, REG, FO), R(ROLE.attended, STAFF)],
    overview: {
      en: ["At CICT's celebration of International Women's Day on 8 March 2024, Director Prof. R. Chandrasekaran presided, and Registrar Dr. R. Bhuvaneswari and Finance Officer Thiru. A. Kumaresan offered felicitations. All members of the institute's staff took part."],
      ta: ['செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 08.03.2024 அன்று நடைபெற்ற உலக மகளிர் நாள் விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி அவர்களும், நிதி அலுவலர் திரு. ஆ. குமரேசன் அவர்களும் வாழ்த்துரை வழங்கிச் சிறப்பித்தனர். இவ்விழாவில் நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.'],
    },
    photos: photos('womens-day', [CAP.address, CAP.audience, CAP.honour, CAP.honour, CAP.address]),
  }),

  E({
    id: 'medical-camp',
    category: 'festivals',
    when: '2024-05-02',
    title: { en: 'Eye Check-up and Neurology Awareness Camp', ta: 'கண் பரிசோதனை மற்றும் நரம்பியல் விழிப்புணர்வு மருத்துவ முகாம்' },
    venue: CICT,
    people: [
      R({ en: 'Conducted by', ta: 'நடத்தியோர்' }, { en: 'Gleneagles Hospital, Chennai', ta: 'கிளெனீகல்ஸ் மருத்துவமனை, சென்னை' }),
      R(ROLE.inauguratedBy, DIR),
      R(ROLE.attended, REG, FO, STAFF),
    ],
    overview: {
      en: [
        'On 2 May 2024 Gleneagles Hospital, Chennai, held an eye check-up camp and an awareness camp on methods of neurological treatment at CICT.',
        'Director Prof. R. Chandrasekaran inaugurated the medical camp. Registrar Dr. R. Bhuvaneswari, Finance Officer Thiru. A. Kumaresan and all members of the institute’s staff took part.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 02.05.2024 அன்று சென்னை, கிளெனீகல்ஸ் மருத்துவமனையின் கண் பரிசோதனை முகாமும் நரம்பியல் சிகிச்சை முறைகள் குறித்த விழிப்புணர்வு முகாமும் நடைபெற்றது.',
        'நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் மருத்துவ முகாமைத் தொடங்கி வைத்தார். இம்முகாமில் நிறுவனப் பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, நிதி அலுவலர் திரு. ஆ. குமரேசன், நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('medical-camp', [
      { en: 'Eye check-ups at the camp', ta: 'முகாமில் கண் பரிசோதனை' },
      { en: 'Eye check-ups at the camp', ta: 'முகாமில் கண் பரிசோதனை' },
      CAP.dais,
      CAP.address,
      { en: 'Neurology awareness talk', ta: 'நரம்பியல் விழிப்புணர்வு உரை' },
      CAP.audience,
    ]),
  }),

  E({
    id: 'environment-day',
    category: 'festivals',
    when: '2024-06-05',
    title: { en: 'World Environment Day — Tree Planting', ta: 'உலகச் சுற்றுச்சூழல் நாள் விழா' },
    venue: CICT,
    people: [R(ROLE.attended, DIR, REG, STAFF)],
    overview: {
      en: ['World Environment Day was celebrated at CICT on 5 June 2024. Director Prof. R. Chandrasekaran, Registrar Dr. R. Bhuvaneswari and all members of the institute’s staff took part and planted saplings on the campus.'],
      ta: ['செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 05.06.2024 அன்று உலகச் சுற்றுச்சூழல் நாள் விழா கொண்டாடப்பட்டது. இவ்விழாவில் இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டு நிறுவன வளாகத்தில் மரக்கன்றுகளை நட்டனர்.'],
    },
    photos: photos('environment-day', [
      CAP.group,
      { en: 'Planting saplings on the campus', ta: 'வளாகத்தில் மரக்கன்றுகள் நடுதல்' },
      { en: 'Planting saplings on the campus', ta: 'வளாகத்தில் மரக்கன்றுகள் நடுதல்' },
      { en: 'Planting saplings on the campus', ta: 'வளாகத்தில் மரக்கன்றுகள் நடுதல்' },
    ]),
  }),

  E({
    id: 'yoga-day',
    category: 'festivals',
    when: '2024-06-21',
    title: { en: '10th International Day of Yoga', ta: 'பத்தாவது பன்னாட்டு யோகா நாள் விழா' },
    venue: CICT,
    people: [
      R(ROLE.presided, DIR),
      R(ROLE.felicitation, REG),
      R(ROLE.special, SELVASHANMUGAM),
      R({ en: 'Yoga training', ta: 'யோகாசனப் பயிற்சி' }, { en: 'Dr. M. Murugesan, yoga teacher', ta: 'முனைவர் மா. முருகேசன், யோகா ஆசிரியர்' }),
    ],
    overview: {
      en: [
        'The 10th International Day of Yoga was observed at CICT on 21 June 2024. Director Prof. R. Chandrasekaran presided, Registrar Dr. R. Bhuvaneswari offered felicitations, and Siddha physician Dr. P. Selvashanmugam delivered the special address.',
        'Yoga teacher Dr. M. Murugesan attended as special guest and led the institute’s staff in a session of yoga asanas.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 21.06.2024 அன்று பத்தாவது பன்னாட்டு யோகா நாள் விழா நடைபெற்றது. இவ்விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் தலைமையுரை ஆற்றினார். பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி வாழ்த்துரை வழங்கினார். சித்த மருத்துவர் முனைவர் ப. செல்வசண்முகம் சிறப்புரையாற்றினார்.',
        'யோகா ஆசிரியர் முனைவர் மா. முருகேசன் சிறப்பு விருந்தினராகக் கலந்துகொண்டு நிறுவனப் பணியாளர்களுக்கு யோகாசனப் பயிற்சியளித்தார்.',
      ],
    },
    photos: photos('yoga-day', [
      { en: 'Lighting the lamp', ta: 'குத்துவிளக்கேற்றுதல்' },
      { en: 'Yoga training for the staff', ta: 'பணியாளர்களுக்கு யோகாசனப் பயிற்சி' },
      { en: 'Yoga training for the staff', ta: 'பணியாளர்களுக்கு யோகாசனப் பயிற்சி' },
      CAP.audience,
      CAP.honour,
    ]),
  }),

  E({
    id: 'erode-book-festival',
    category: 'festivals',
    when: ['2024-08-02', '2024-08-13'],
    title: { en: 'Erode Book Festival — CICT Stalls 144 & 145 and Release of 11 Books', ta: 'ஈரோடு புத்தகத் திருவிழா (அரங்கு எண் 144, 145) & 11 நூல்கள் வெளியீடு' },
    venue: { en: 'Chikkaiah Naicker College Grounds, Erode', ta: 'சிக்கய்ய நாயக்கர் கல்லூரி வளாகம், ஈரோடு' },
    people: [R({ en: 'Inaugurated the stalls and released the books', ta: 'அரங்குகளைத் திறந்து நூல்களை வெளியிட்டவர்' }, DIR), R(ROLE.sales, KARUMBAYIRAM, MURUGESAN)],
    overview: {
      en: [
        'The Erode Book Festival was held from 2 to 13 August 2024 at the Chikkaiah Naicker College grounds, Erode. Director Prof. R. Chandrasekaran inaugurated the institute’s stalls, numbers 144 and 145.',
        "He also released eleven of the institute's new books: (1) Silappathikarathil Aadal Arangetra Nutpangal, (2) Silappathikara Kalanjiyam, (3) Tamilin Thonmai: Ulaga Mozhiyiyalar Parvaiyil, (4) Tolkappiya Seithi, (5) Perunkathai (concordance), (6) Seevaka Chinthamani (concordance), (7) Tamil Vazhakkatru Sorkal – Kalappani Pothu Vinaniral, (8) Tamizh Sevvilakkiyangalil Vilangina Sorkal: Sirappagarathi (concordance, phrase index and dictionary), (9) Pallipattu Irular Pazhangudiyina Makkalin Vattara Vazhakku Sollagarathi, (10) Sangam Ilakkiyathil Kurinji Thinai Padalkal (an analytical approach) and (11) Kainnilai.",
        'Junior Research Officer Dr. S. Karumbayiram and Junior Clerk Thiru. A. Murugesan were in charge of book sales at the stalls.',
      ],
      ta: [
        'ஈரோடு புத்தகத் திருவிழா 02.08.2024 முதல் 13.08.2024 வரை ஈரோடு சிக்கய்ய நாயக்கர் கல்லூரி வளாகத்தில் நடைபெற்றது. இத்திருவிழாவில் செம்மொழித் தமிழாய்வு மத்திய நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் நிறுவன அரங்குகளைத் (எண் 144, 145) திறந்துவைத்தார்.',
        'மேலும் நிறுவனத்தின் 1. சிலப்பதிகாரத்தில் ஆடல் அரங்கேற்ற நுட்பங்கள், 2. சிலப்பதிகாரக் களஞ்சியம், 3. தமிழின் தொன்மை: உலக மொழியியலார் பார்வையில், 4. தொல்காப்பியச் செய்தி, 5. பெருங்கதை (சொல்லடைவு), 6. சீவகசிந்தாமணி (சொல்லடைவு), 7. தமிழ் வழக்காற்றுச் சொற்கள் - களப்பணிப் பொது வினாநிரல், 8. தமிழ்ச் செவ்விலக்கியங்களில் விலங்கினச் சொற்கள்: சிறப்பகராதி (சொல்லடைவு, தொடரடைவு, அகராதி), 9. பள்ளிப்பட்டு இருளர் பழங்குடியின மக்களின் வட்டார வழக்குச் சொல்லகராதி, 10. சங்க இலக்கியத்தில் குறிஞ்சித் திணைப் பாடல்கள் (பகுப்பாய்வு அணுகுமுறை), 11. கைந்நிலை ஆகிய பதினொரு நூல்களை வெளியிட்டுச் சிறப்பித்தார்.',
        'புத்தகக் காட்சியில் நூல் விற்பனைப் பொறுப்பாளர்களாக நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் சே. கரும்பாயிரம், இளநிலை எழுத்தர் திரு. அ. முருகேசன் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('erode-book-festival', [{ en: 'New CICT books at the Erode stall', ta: 'ஈரோடு அரங்கில் நிறுவனத்தின் புதிய நூல்கள்' }]),
  }),

  E({
    id: 'independence-day',
    category: 'festivals',
    when: '2024-08-15',
    title: { en: '78th Independence Day Celebration', ta: '78ஆவது விடுதலைத் திருநாள் விழா' },
    venue: CICT,
    people: [R({ en: 'Hoisted the national flag and presided', ta: 'தேசியக் கொடியேற்றித் தலைமையுரை' }, DIR), R(ROLE.felicitation, REG), R(ROLE.attended, STAFF)],
    overview: {
      en: ["At CICT's celebration of the nation's 78th Independence Day on 15 August 2024, Director Prof. R. Chandrasekaran hoisted the national flag, paid his respects and delivered the presidential address. Registrar Dr. R. Bhuvaneswari offered felicitations, and all members of the institute's staff took part."],
      ta: ['செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 15.08.2024 அன்று நாட்டின் 78ஆவது விடுதலைத் திருநாளையொட்டி நடைபெற்ற விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் தேசியக் கொடியை ஏற்றிவைத்து மரியாதை செலுத்தித் தலைமையுரை ஆற்றினார். நிறுவனப் பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி வாழ்த்துரை வழங்கினார். நிறுவனப் பணியாளர்கள் அனைவரும் இவ்விழாவில் கலந்துகொண்டு சிறப்பித்தனர்.'],
    },
    photos: photos('independence-day', [CAP.flag, { en: 'Saluting the national flag', ta: 'தேசியக் கொடிக்கு மரியாதை' }, CAP.address, CAP.address, CAP.audience]),
  }),

  E({
    id: 'chennai-book-fair-48',
    category: 'festivals',
    when: ['2024-12-27', '2025-01-12'],
    title: { en: '48th Chennai Book Fair — CICT Stalls 161 & 162', ta: '48-வது சென்னைப் புத்தகக் காட்சி (அரங்கு எண் 161, 162)' },
    venue: NANDANAM,
    people: [R(ROLE.inauguratedBy, DIR), R(ROLE.sales, KARUMBAYIRAM, MURUGESAN)],
    overview: {
      en: [
        'The 48th Chennai Book Fair was held from 27 December 2024 to 12 January 2025 at the YMCA College of Physical Education grounds, Nandanam. Director Prof. R. Chandrasekaran inaugurated the institute’s stalls, numbers 161 and 162.',
        'Junior Research Officer Dr. S. Karumbayiram and Junior Clerk Thiru. A. Murugesan were in charge of book sales at the stalls.',
      ],
      ta: [
        'நாற்பத்தெட்டாவது சென்னைப் புத்தகக் காட்சி 27.12.2024 முதல் 12.01.2025 வரை நந்தனம் ஒய்.எம்.சி.ஏ. உடற்கல்வியியல் கல்லூரி வளாகத்தில் நடைபெற்றது. இப்புத்தகக் காட்சியில் நிறுவன அரங்குகளை (எண் 161, 162) இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்கள் திறந்துவைத்தார்.',
        'புத்தகக் காட்சியில் நூல் விற்பனைப் பொறுப்பாளர்களாக நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் சே. கரும்பாயிரம், இளநிலை எழுத்தர் திரு. அ. முருகேசன் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
  }),
]
