import { AKILAN, AROKKIYADASU, CAP, CICT, DIR, E, FO, KARTHIKEYAN, MUTHIAH, R, REG, ROLE, SARAVANAN, STAFF, VC, photos } from './shared'

// Launches, MoUs, awards and institutional milestones of 2024.

export const LAUNCHES = [
  E({
    id: 'braille-distribution',
    category: 'launches',
    when: '2024-02-12',
    title: { en: 'Free Distribution of 46 Braille Books to a Visually Impaired Student', ta: 'பார்வை மாற்றுத்திறனாளி மாணவருக்கு 46 பிரெயில் நூல்கள் இலவசமாக வழங்கும் நிகழ்வு' },
    venue: CICT,
    people: [
      R(ROLE.presentedBy, DIR, REG),
      R(ROLE.recipient, {
        en: 'Thiru. Ashokkumar, visually impaired second-year B.A. Tamil student, Muthurangam Government Arts and Science College, Vellore',
        ta: 'திரு. அசோக்குமார், இளங்கலைத் தமிழ் இரண்டாமாண்டு பயிலும் பார்வை மாற்றுத்திறனாளி மாணவர், முத்துரங்கம் அரசு கலை மற்றும் அறிவியல் கல்லூரி, வேலூர்',
      }),
    ],
    overview: {
      en: [
        "CICT has published Braille editions of its 41 Classical Tamil literary texts and 5 grammatical texts — 46 volumes in all — so that the whole classical corpus can be read without sight. On 12 February 2024 the institute held a ceremony at its Perumbakkam campus to give the complete set, free of cost, to a visually impaired student of Tamil.",
        'The volumes were presented to Thiru. Ashokkumar, a visually impaired second-year B.A. Tamil student of Muthurangam Government Arts and Science College, Vellore. Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari handed over the Braille books and inaugurated the free distribution.',
        "The event marked the start of the institute's practice of giving its Braille editions free to visually impaired readers, opening Tolkappiyam, the Sangam anthologies and the other classics to them in full.",
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் தனது 41 தமிழ்ச் செவ்விலக்கிய நூல்கள், 5 இலக்கண நூல்கள் என மொத்தம் 46 நூல்களைப் பிரெயில் வடிவில் வெளியிட்டுள்ளது. அந்நூல்களைப் பார்வை மாற்றுத்திறனாளி மாணவருக்கு இலவசமாக வழங்கும் நிகழ்வு 12.02.2024 அன்று பெரும்பாக்கத்திலுள்ள நிறுவன வளாகத்தில் நடைபெற்றது.',
        'இந்நிகழ்வில் வேலூர், முத்துரங்கம் அரசு கலை மற்றும் அறிவியல் கல்லூரியில் இளங்கலைத் தமிழ் இரண்டாமாண்டு பயிலும் பார்வை மாற்றுத்திறனாளி மாணவர் திரு. அசோக்குமாருக்கு நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்களும் பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி அவர்களும் பிரெயில் நூல்களை இலவசமாக வழங்கித் தொடங்கிவைத்தனர்.',
        'தொல்காப்பியம், சங்க இலக்கியங்கள் உள்ளிட்ட செவ்விலக்கியங்கள் முழுவதையும் பார்வை மாற்றுத்திறனாளிகள் தடையின்றிப் படிக்க வழிவகுக்கும் வகையில், நிறுவனத்தின் பிரெயில் நூல்களைப் பார்வை மாற்றுத்திறனாளிகளுக்கு இலவசமாக வழங்கும் பணி இந்நிகழ்வின் மூலம் தொடங்கப்பெற்றது.',
      ],
    },
    photos: photos('braille-distribution', [{ en: 'The Braille volumes presented to Thiru. Ashokkumar', ta: 'திரு. அசோக்குமாருக்குப் பிரெயில் நூல்கள் வழங்குதல்' }]),
  }),

  E({
    id: 'manuscripts-handover',
    category: 'launches',
    when: '2024-05-29',
    title: { en: 'Handover of Seven Rare Palm-Leaf Manuscripts Found in Chengalpattu', ta: 'செங்கல்பட்டில் கிடைத்த ஏழு அரிய ஓலைச்சுவடிகள் ஒப்படைப்பு' },
    venue: CICT,
    people: [
      R(
        ROLE.handedOver,
        {
          en: 'Dr. Thanga. Kamarasu, former Director, Senthamizh Etymological Dictionary Project',
          ta: 'முனைவர் தங்க. காமராசு, மேனாள் இயக்குநர், செந்தமிழ்ச் சொற்பிறப்பியல் அகரமுதலித் திட்டம்',
        },
        {
          en: 'Members of the Senthamizh Thiruther pure-Tamil student movement: Thiru. Divakar, Selvi Divya, Thiru. Pasupathi, Madurai Thiruvarasan and Putparasu',
          ta: 'செந்தமிழ்த் திருத்தேர் தூயதமிழ் மாணவர் இயக்கத்தினர்: திரு. திவாகர், செல்வி திவ்யா, திரு. பசுபதி, மதுரை திருவரசன், புட்பராசு',
        },
      ),
      R(ROLE.received, DIR),
    ],
    overview: {
      en: [
        'Seven rare palm-leaf manuscripts discovered in Chengalpattu were handed over to the Central Institute of Classical Tamil on 29 May 2024 for safe keeping and study.',
        'Among them are Aarezhuthanthathi, Tiruvasagam – Neethal Vinnappam, Kandaranubhuti (in two bundles), Tiruvasagam, and Kaniyam – Pambu Manthirigam. They were brought to the institute by a team led by Dr. Thanga. Kamarasu, former Director of the Senthamizh Etymological Dictionary Project, with Thiru. Divakar, Selvi Divya, Thiru. Pasupathi, Madurai Thiruvarasan and Putparasu of the Senthamizh Thiruther pure-Tamil student movement.',
        'The team presented the manuscripts to Director Prof. R. Chandrasekaran, adding them to the manuscript collection that the institute preserves and digitises.',
      ],
      ta: [
        'செங்கல்பட்டில் கிடைத்த ஏழு அரிய ஓலைச்சுவடிகள் 29.05.2024 அன்று பாதுகாப்பிற்காகவும் ஆய்விற்காகவும் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் ஒப்படைக்கப்பட்டன.',
        'ஆறெழுத்தந்தாதி, திருவாசகம் - நீத்தல் விண்ணப்பம், கந்தரனுபூதி (இரு சுவடிக் கட்டுகள்), திருவாசகம், கணியம் - பாம்பு மாந்திரீகம் உள்ளிட்ட இவ்வேழு ஓலைச்சுவடிகளையும் செந்தமிழ்ச் சொற்பிறப்பியல் அகரமுதலித் திட்டத்தின் மேனாள் இயக்குநர் முனைவர் தங்க. காமராசு, செந்தமிழ்த் திருத்தேர் தூயதமிழ் மாணவர் இயக்கத்தினைச் சேர்ந்த திரு. திவாகர், செல்வி திவ்யா, திரு. பசுபதி, மதுரை திருவரசன், புட்பராசு ஆகியோரடங்கிய குழுவினர் கொண்டுவந்தனர்.',
        'அக்குழுவினர் இச்சுவடிகளைச் செம்மொழித் தமிழாய்வு மத்திய நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரனிடம் ஒப்படைத்தனர். நிறுவனம் பாதுகாத்து மின்னாக்கம் செய்துவரும் சுவடித் தொகுப்பில் இவை சேர்க்கப்பட்டன.',
      ],
    },
    photos: photos('manuscripts-handover', [{ en: 'The palm-leaf manuscripts handed over to the Director', ta: 'இயக்குநரிடம் ஓலைச்சுவடிகள் ஒப்படைப்பு' }]),
  }),

  E({
    id: 'pm-evidya-tv-launch',
    category: 'launches',
    when: '2024-07-29',
    title: { en: 'Launch of PM e-Vidya CICT Tamil TV (Channel 34) and MoU with CIET–NCERT', ta: 'பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சி (சேனல் 34) தொடக்க விழா & சிஐஇடி–என்சிஇஆர்டி புரிந்துணர்வு ஒப்பந்தம்' },
    venue: { en: 'Manekshaw Centre, New Delhi (Akhil Bharatiya Shiksha Samagam 2024)', ta: 'மானேக்ஷா மையம், புதுதில்லி (அகில பாரதக் கல்விச் சங்கமம் 2024)' },
    people: [
      R(ROLE.inauguratedBy, { en: "Hon'ble Union Minister of Education Thiru. Dharmendra Pradhan", ta: 'மாண்புமிகு மத்தியக் கல்வி அமைச்சர் திரு. தர்மேந்திர பிரதான்' }),
      R(
        ROLE.dignitaries,
        { en: "Hon'ble Union Minister of State for Education Dr. Sukanta Majumdar", ta: 'மாண்புமிகு மத்தியக் கல்வித்துறை இணை அமைச்சர் முனைவர் சுகந்த மஜூம்தார்' },
        { en: "Hon'ble Union Minister of State for Skill Development and Entrepreneurship Thiru. Jayant Chaudhary", ta: 'மாண்புமிகு மத்தியத் திறன்மேம்பாடு மற்றும் தொழில்முனைவோர் துறை இணை அமைச்சர் திரு. ஜெயந்த் சௌத்ரி' },
      ),
      R(
        { en: 'At the MoU signing', ta: 'புரிந்துணர்வு ஒப்பந்த நிகழ்வில்' },
        DIR,
        REG,
        { en: 'The Director and Joint Director, NCERT', ta: 'தேசியக் கல்வியியல் ஆராய்ச்சி மற்றும் பயிற்சிக் குழும இயக்குநர், இணை இயக்குநர்' },
        { en: 'The Director, Central Institute of Educational Technology (CIET)', ta: 'மத்தியக் கல்வியியல் தொழில்நுட்ப நிறுவன இயக்குநர்' },
      ),
    ],
    overview: {
      en: [
        "To mark the fourth anniversary of the National Education Policy, the Akhil Bharatiya Shiksha Samagam 2024 was held at the Manekshaw Centre, New Delhi, on 29 July 2024. There, to make it easier for people everywhere to learn Classical Tamil, one of the world's oldest languages, the PM e-Vidya CICT Tamil TV channel was launched by the Hon'ble Union Minister of Education, Thiru. Dharmendra Pradhan. The Ministers of State Dr. Sukanta Majumdar (Education) and Thiru. Jayant Chaudhary (Skill Development and Entrepreneurship) were present.",
        "Created by the Union Ministry of Education for the Tamil language, the channel aims to foster bilingualism and multilingualism, to advance the goals of NEP 2020, and to preserve and spread Tamil language, literature, music, dance, culture and art. Its digital programmes span language learning, Tirukkural stories, Tamil literature, art, culture, temples, Siddha medicine, Varmam, yoga, traditional foods, historical monuments, Tamil personalities, inscriptions and water management. It is India's first television channel dedicated to language education, and it also streams live on YouTube 24 hours a day.",
        'On the same day CICT signed a Memorandum of Understanding with the Central Institute of Educational Technology (CIET), a constituent unit of the National Council of Educational Research and Training (NCERT), to broadcast the Tamil Channel 34 of PM e-Vidya. Director Prof. R. Chandrasekaran, Registrar Dr. R. Bhuvaneswari, the Director and Joint Director of NCERT and the Director of CIET took part.',
      ],
      ta: [
        'தேசியக் கல்விக் கொள்கையின் நான்காம் ஆண்டு நிறைவை நினைவுகூரும் வகையில் ‘அகில பாரதக் கல்விச் சங்கமம் – 2024’ என்னும் நிகழ்ச்சி 29.07.2024 அன்று புதுதில்லியிலுள்ள மானேக்ஷா மையத்தில் நடைபெற்றது. இந்நிகழ்ச்சியில் உலகின் பழமையான செம்மொழித் தமிழ் மொழியினைக் கற்பதை எளிதாக்குவதற்காகப் பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சியை மாண்புமிகு மத்தியக் கல்வி அமைச்சர் திரு. தர்மேந்திர பிரதான் அவர்கள் தொடங்கி வைத்தார். மாண்புமிகு மத்தியக் கல்வித்துறை இணை அமைச்சர் முனைவர் சுகந்த மஜூம்தார், மாண்புமிகு மத்தியத் திறன்மேம்பாடு மற்றும் தொழில்முனைவோர் துறை இணை அமைச்சர் திரு. ஜெயந்த் சௌத்ரி ஆகியோர் முன்னிலை வகித்தனர்.',
        'இந்திய அரசின் மத்தியக் கல்வி அமைச்சகம் தமிழ் மொழிக்கென்று உருவாக்கியுள்ள இத்தொலைக்காட்சி, நம் நாட்டில் இருமொழி மற்றும் பன்மொழித் தன்மையை ஊக்குவிப்பதையும் தேசியக் கல்விக் கொள்கை 2020இன் இலக்குகளை அடைவதையும் தமிழ் மொழி, இலக்கியம், இசை, நாட்டியம், பண்பாடு, கலை முதலியவற்றைப் பாதுகாப்பதையும் பரப்புவதையும் நோக்கமாகக் கொண்டுள்ளது. மொழி கற்றல், திருக்குறள் கதைகள், தமிழ் இலக்கியம், கலை, பண்பாடு, கோயில்கள், சித்த மருத்துவம், வர்மம், யோகம், மரபுசார் உணவுகள், வரலாற்று நினைவிடங்கள், தமிழக ஆளுமைகள், கல்வெட்டுகள், நீர் மேலாண்மை ஆகிய வகைமைகளில் எண்ணிம உள்ளடக்கத்தைக் கொண்டு இத்தொலைக்காட்சி ஒளிபரப்பாகின்றது. இந்தியாவில் மொழிக்கல்விக்காகத் தொடங்கப்பட்ட முதல் தொலைக்காட்சி இதுவேயாகும். இது வலையொளியிலும் 24 மணிநேரமும் நேரலையாக ஒளிபரப்பாகின்றது.',
        'அதே நாளில் பிஎம் இ-வித்யா தொலைக்காட்சியின் தமிழ்ச் சேனல் 34ஐ ஒளிபரப்புவதற்காகச் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், தேசியக் கல்வியியல் ஆராய்ச்சி மற்றும் பயிற்சிக் குழுமத்தின் (NCERT) ஒரு பிரிவான மத்தியக் கல்வியியல் தொழில்நுட்ப நிறுவனத்துடன் (CIET) புரிந்துணர்வு ஒப்பந்தத்தில் கையெழுத்திட்டது. இந்நிகழ்வில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, தேசியக் கல்வியியல் ஆராய்ச்சி மற்றும் பயிற்சிக் குழுமத்தின் இயக்குநர், இணை இயக்குநர், மத்தியக் கல்வியியல் தொழில்நுட்ப நிறுவன இயக்குநர் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('pm-evidya-tv-launch', [
      { en: 'Launch of PM e-Vidya CICT Tamil TV on the dais', ta: 'மேடையில் பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சி தொடக்கம்' },
      { en: 'The CICT delegation at the Samagam', ta: 'கல்விச் சங்கமத்தில் நிறுவனக் குழுவினர்' },
      { en: 'Akhil Bharatiya Shiksha Samagam 2024, Manekshaw Centre', ta: 'அகில பாரதக் கல்விச் சங்கமம் 2024, மானேக்ஷா மையம்' },
    ]),
  }),

  E({
    id: 'gandhigram-mou',
    category: 'launches',
    when: '2024-09-12',
    title: { en: 'MoU with Gandhigram Rural Institute for Folklore Video Production', ta: 'காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகத்துடன் புரிந்துணர்வு ஒப்பந்தம்' },
    venue: CICT,
    people: [
      R({ en: 'For CICT', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் சார்பில்' }, DIR, REG, SARAVANAN, AROKKIYADASU, KARTHIKEYAN, AKILAN),
      R(
        { en: 'For Gandhigram Rural Institute', ta: 'காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகத்தின் சார்பில்' },
        MUTHIAH,
        { en: 'Dr. Kantare Sandhu Laxman', ta: 'முனைவர் காந்தரே சந்து லக்ஸ்மண்' },
        { en: 'Dr. D. David Jeyaraj Franklin', ta: 'முனைவர் டி. டேவிட் ஜெயராஜ் ஃப்ராங்க்ளின்' },
      ),
    ],
    overview: {
      en: [
        'The Union Ministry of Education created PM e-Vidya CICT Tamil TV to make Classical Tamil literature known, to teach the Tamil language, and to preserve and spread Tamil culture and art. To produce folklore videos for the channel, CICT entered into a Memorandum of Understanding with the Gandhigram Rural Institute (Deemed to be University), Dindigul.',
        'The MoU was signed at CICT on 12 September 2024. Taking part for CICT were Director Prof. R. Chandrasekaran, Registrar Dr. R. Bhuvaneswari, Junior Research Officers Dr. T. Saravanan and Dr. A. Arokkiyadasu, and Programmers Thiru. S. Karthikeyan and Dr. R. Akilan. For Gandhigram were Prof. O. Muthiah of the Faculty of Tamil, Indian Languages and Rural Arts, Dr. Kantare Sandhu Laxman and Dr. D. David Jeyaraj Franklin.',
      ],
      ta: [
        'செம்மொழித் தமிழ் இலக்கியங்களை அறிந்துகொள்ளல், தமிழ் மொழியினைக் கற்பித்தல், தமிழ்ப் பண்பாடு, கலை உள்ளிட்டவற்றைப் பாதுகாத்தல், பரப்புதல் ஆகியவற்றை நோக்கமாகக் கொண்டு இந்திய அரசின் மத்தியக் கல்வி அமைச்சகம் பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சியை உருவாக்கியுள்ளது. இத்தொலைக்காட்சிக்காக நாட்டுப்புறவியல் தொடர்பான காணொளிகளை உருவாக்குவதற்கான புரிந்துணர்வு ஒப்பந்தம் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கும் திண்டுக்கல் காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகத்திற்கும் இடையே உருவாக்கப்பட்டது.',
        'இப்புரிந்துணர்வு ஒப்பந்த நிகழ்ச்சி செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 12.09.2024 அன்று நடைபெற்றது. இந்நிகழ்ச்சியில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, இளநிலை ஆராய்ச்சி அலுவலர்கள் முனைவர் த. சரவணன், முனைவர் அ. ஆரோக்கியதாசு, நிரலாளர்கள் திரு. சு. கார்த்திகேயன், முனைவர் இரா. அகிலன், காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகத் தமிழ், இந்திய மொழிகள் மற்றும் கிராமியக் கலைகள் புலப் பேராசிரியர் ஒ. முத்தையா, முனைவர் காந்தரே சந்து லக்ஸ்மண், முனைவர் டி. டேவிட் ஜெயராஜ் ஃப்ராங்க்ளின் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('gandhigram-mou', [CAP.mou, CAP.meeting]),
  }),

  E({
    id: 'vice-chairperson-office',
    category: 'launches',
    when: '2024-09-20',
    title: { en: 'Prof. Dr. Sudha Seshayyan Assumes Office as Vice-Chairperson of CICT', ta: 'நிறுவனத் துணைத்தலைவராகப் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் பொறுப்பேற்பு' },
    venue: CICT,
    people: [R({ en: 'Assumed office', ta: 'பொறுப்பேற்றவர்' }, VC), R(ROLE.received, DIR, REG), R(ROLE.attended, FO, STAFF)],
    overview: {
      en: [
        'Prof. Dr. Sudha Seshayyan assumed office as Vice-Chairperson of the Central Institute of Classical Tamil on 20 September 2024.',
        'Director Prof. R. Chandrasekaran welcomed her with a ponnadai (ceremonial shawl) and Registrar Dr. R. Bhuvaneswari with a bouquet, both offering their good wishes. Finance Officer Thiru. A. Kumaresan and all members of the institute’s staff attended.',
      ],
      ta: [
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் துணைத்தலைவராகப் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன் அவர்கள் 20.09.2024 அன்று பொறுப்பேற்றுக் கொண்டார்.',
        'அவருக்கு நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் பொன்னாடையும், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி பூங்கொத்தும் அளித்து வாழ்த்து தெரிவித்தனர். இந்நிகழ்வில் நிறுவன நிதி அலுவலர் திரு. ஆ. குமரேசன், நிறுவனப் பணியாளர்கள் அனைவரும் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('vice-chairperson-office', [{ en: 'The Vice-Chairperson welcomed at CICT', ta: 'துணைத்தலைவருக்கு வரவேற்பு' }]),
  }),

  E({
    id: 'srmist-mou',
    category: 'launches',
    when: '2024-10-08',
    title: { en: 'MoU with SRM Institute of Science and Technology for Tamil Teaching Videos', ta: 'எஸ்.ஆர்.எம். அறிவியல் மற்றும் தொழில்நுட்பக் கல்வி நிறுவனத்துடன் புரிந்துணர்வு ஒப்பந்தம்' },
    venue: { en: 'SRM Institute of Science and Technology, Kattankulathur', ta: 'எஸ்.ஆர்.எம். அறிவியல் மற்றும் தொழில்நுட்பக் கல்வி நிறுவனம், காட்டாங்குளத்தூர்' },
    people: [
      R({ en: 'For CICT', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் சார்பில்' }, DIR, REG, SARAVANAN, AKILAN),
      R(
        { en: 'For SRMIST', ta: 'எஸ்.ஆர்.எம். கல்வி நிறுவனத்தின் சார்பில்' },
        { en: 'Prof. A. Vinay Kumar, Pro-Vice-Chancellor', ta: 'பேராசிரியர் அ. வினய் குமார், இணைத்துணைவேந்தர்' },
        { en: 'Dr. S. Ponnusamy, Registrar', ta: 'முனைவர் ச. பொன்னுசாமி, பதிவாளர்' },
        { en: 'Dr. P. Jaiganesh', ta: 'முனைவர் பா. ஜெய்கணேஷ்' },
        { en: 'Dr. Shanthi Chitra', ta: 'முனைவர் சாந்தி சித்ரா' },
      ),
    ],
    overview: {
      en: [
        'To produce videos that teach the Tamil language on PM e-Vidya CICT Tamil TV, CICT entered into a Memorandum of Understanding with the SRM Institute of Science and Technology (SRMIST).',
        'The signing took place at SRMIST, Kattankulathur, on 8 October 2024, attended by Director Prof. R. Chandrasekaran, Registrar Dr. R. Bhuvaneswari, Junior Research Officer Dr. T. Saravanan and Programmer Dr. R. Akilan of CICT, with SRMIST Pro-Vice-Chancellor Prof. A. Vinay Kumar, Registrar Dr. S. Ponnusamy, Dr. P. Jaiganesh and Dr. Shanthi Chitra.',
      ],
      ta: [
        'பிஎம் இ-வித்யா சிஐசிடி தமிழ்த் தொலைக்காட்சிக்காகத் தமிழ் மொழியைக் கற்பித்தல் தொடர்பான காணொளிகளை உருவாக்குவதற்கான புரிந்துணர்வு ஒப்பந்தம் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கும் எஸ்.ஆர்.எம். அறிவியல் மற்றும் தொழில்நுட்பக் கல்வி நிறுவனத்திற்கும் இடையே உருவாக்கப்பட்டது.',
        'இப்புரிந்துணர்வு ஒப்பந்த நிகழ்ச்சி காட்டாங்குளத்தூரில் உள்ள எஸ்.ஆர்.எம். அறிவியல் மற்றும் தொழில்நுட்பக் கல்வி நிறுவனத்தில் 08.10.2024 அன்று நடைபெற்றது. இந்நிகழ்ச்சியில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன், நிரலாளர் முனைவர் இரா. அகிலன், எஸ்.ஆர்.எம். கல்வி நிறுவன இணைத்துணைவேந்தர் பேராசிரியர் அ. வினய் குமார், பதிவாளர் முனைவர் ச. பொன்னுசாமி, முனைவர் பா. ஜெய்கணேஷ், முனைவர் சாந்தி சித்ரா ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('srmist-mou', [CAP.mou]),
  }),

  E({
    id: 'financial-audit',
    category: 'launches',
    when: ['2024-10-14', '2024-10-18'],
    title: { en: 'Audit of the Institute’s Accounts for 2023–2024', ta: 'நிறுவன வரவுசெலவுத் தணிக்கை (2023–2024)' },
    venue: CICT,
    people: [R({ en: 'Conducted by', ta: 'தணிக்கை செய்தோர்' }, { en: 'Central Government audit officers', ta: 'நடுவண் கணக்குத் தணிக்கை அலுவலர்கள்' })],
    overview: {
      en: ['From 14 to 18 October 2024, central government audit officers audited the institute’s income and expenditure accounts for the financial year 2023–2024 at CICT.'],
      ta: ['செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தில் 14.10.2024 முதல் 18.10.2024 வரை நடுவண் கணக்குத் தணிக்கை அலுவலர்களால் 2023 – 2024ஆம் ஆண்டிற்கான நிறுவன வரவுசெலவுக் கணக்குகள் தணிக்கை செய்யப்பட்டன.'],
    },
  }),

  E({
    id: 'kalaignar-award',
    category: 'launches',
    when: '2024-11-08',
    title: { en: 'Kalaignar M. Karunanidhi Classical Tamil Award 2024 Presented to Dr. M. Selvarasan', ta: '2024ஆம் ஆண்டிற்கான கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது வழங்கும் விழா' },
    venue: { en: 'Chennai', ta: 'சென்னை' },
    people: [
      R(ROLE.presentedBy, { en: "Hon'ble Chief Minister of Tamil Nadu Thiru. M. K. Stalin", ta: 'மாண்புமிகு தமிழ்நாடு முதலமைச்சர் திரு. மு.க. ஸ்டாலின்' }),
      R(ROLE.recipient, { en: 'Dr. M. Selvarasan', ta: 'முனைவர் மா. செல்வராசன்' }),
      R(
        ROLE.attended,
        { en: "Hon'ble Minister for Tamil Development and Information Thiru. M. P. Saminathan", ta: 'மாண்புமிகு தமிழ் வளர்ச்சி மற்றும் செய்தித்துறை அமைச்சர் திரு. மு.பெ. சாமிநாதன்' },
        { en: 'Thiru. N. Muruganandam, IAS, Chief Secretary', ta: 'திரு. நா. முருகானந்தம், இ.ஆ.ப., தலைமைச் செயலாளர்' },
        { en: 'Thiru. V. Rajaraman, IAS, Secretary, Tamil Development and Information', ta: 'திரு. வே. ராஜாராமன், இ.ஆ.ப., தமிழ் வளர்ச்சி மற்றும் செய்தித்துறைச் செயலாளர்' },
        { en: 'Dr. Avvai N. Arul, Director of Tamil Development', ta: 'முனைவர் ஒளவை. ந. அருள், தமிழ் வளர்ச்சித் துறை இயக்குநர்' },
        VC,
        DIR,
        REG,
      ),
    ],
    overview: {
      en: [
        'The Kalaignar M. Karunanidhi Classical Tamil Award is conferred through the Central Institute of Classical Tamil on those who have made outstanding contributions to Classical Tamil. First given for 2009 — to the Finnish scholar Prof. Asko Parpola, at the World Classical Tamil Conference in Coimbatore in 2010 — it has been presented every year since.',
        "On 8 November 2024, the Hon'ble Chief Minister of Tamil Nadu, Thiru. M. K. Stalin, presented the 2024 award to Dr. M. Selvarasan.",
        'The ceremony was attended by the Minister for Tamil Development and Information Thiru. M. P. Saminathan, Chief Secretary Thiru. N. Muruganandam, IAS, Secretary for Tamil Development and Information Thiru. V. Rajaraman, IAS, Director of Tamil Development Dr. Avvai N. Arul, and, from CICT, Vice-Chairperson Prof. Dr. Sudha Seshayyan, Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari.',
      ],
      ta: [
        'செம்மொழித் தமிழுக்குச் சிறப்பான பங்காற்றியோருக்குச் செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் மூலம் கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருது வழங்கப்படுகிறது. 2009ஆம் ஆண்டுக்கான முதல் விருது 2010இல் கோவையில் நடைபெற்ற உலகத் தமிழ்ச் செம்மொழி மாநாட்டில் பின்லாந்து நாட்டு அறிஞர் அஸ்கோ பர்ப்போலா அவர்களுக்கு வழங்கப்பட்டது. அதனைத் தொடர்ந்து ஒவ்வோராண்டும் வழங்கப்பட்டு வருகிறது.',
        'நிறுவனத்தால் வழங்கப்படும் 2024ஆம் ஆண்டிற்கான கலைஞர் மு. கருணாநிதி செம்மொழித் தமிழ் விருதினை மாண்புமிகு தமிழ்நாடு முதலமைச்சர் திரு. மு.க. ஸ்டாலின் அவர்கள் முனைவர் மா. செல்வராசன் அவர்களுக்கு 08.11.2024 அன்று வழங்கிச் சிறப்பித்தார்.',
        'இந்நிகழ்வில் மாண்புமிகு தமிழ் வளர்ச்சி மற்றும் செய்தித்துறை அமைச்சர் திரு. மு.பெ. சாமிநாதன், தலைமைச் செயலாளர் திரு. நா. முருகானந்தம், இ.ஆ.ப., தமிழ் வளர்ச்சி மற்றும் செய்தித்துறைச் செயலாளர் திரு. வே. ராஜாராமன், இ.ஆ.ப., தமிழ் வளர்ச்சித் துறை இயக்குநர் முனைவர் ஒளவை. ந. அருள், நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன், இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('kalaignar-award', [{ en: 'The Chief Minister presents the award to Dr. M. Selvarasan', ta: 'முனைவர் மா. செல்வராசன் அவர்களுக்கு முதலமைச்சர் விருது வழங்குதல்' }]),
  }),

  E({
    id: 'bhasha-utsav-ceremony',
    category: 'launches',
    when: '2024-12-11',
    title: { en: 'Bharatiya Bhasha Utsav — Prize Distribution at Raj Bhavan', ta: 'பாரத மொழிகளின் திருவிழா — ஆளுநர் மாளிகை பரிசளிப்பு விழா' },
    venue: { en: 'Raj Bhavan, Chennai', ta: 'ஆளுநர் மாளிகை, சென்னை' },
    people: [
      R(ROLE.presentedBy, { en: 'His Excellency the Governor of Tamil Nadu Thiru. R. N. Ravi', ta: 'மேதகு தமிழக ஆளுநர் திரு. ஆர்.என். ரவி' }),
      R(ROLE.attended, DIR, REG),
      R(
        { en: 'Essay winners (1st, 2nd, 3rd)', ta: 'கட்டுரைப் போட்டி வெற்றியாளர்கள் (முதல், இரண்டாம், மூன்றாம் பரிசு)' },
        {
          en: 'Classes 6–9, “Paarukkulle Nalla Naadu, Nam Bharatha Naadu”: C. Mohanapriya (Govt. Hr. Sec. School, Paluvanchi, Tiruchi); P. Swetha (Nobel Matric Hr. Sec. School, Periyavallikulam, Virudhunagar); C. Jayasri (Govt. Hr. Sec. School, Ambukovil, Pudukkottai)',
          ta: 'ஆறு முதல் ஒன்பதாம் வகுப்பு, ‘பாருக்குள்ளே நல்ல நாடு, நம் பாரத நாடு’: சி. மோகனப்பிரியா (அரசு மேனிலைப் பள்ளி, பழுவாஞ்சி, திருச்சி); பா. சுவேதா (நோபல் மெட்ரிக் மேல்நிலைப் பள்ளி, பெரியவள்ளிக்குளம், விருதுநகர்); சி. ஜெயஸ்ரீ (அரசு மேனிலைப் பள்ளி, அம்புகோவில், புதுக்கோட்டை)',
        },
        {
          en: 'Classes 10–12, “Theethum Nandrum Pirarthara Vaara”: M. Barkavi (Govt. Model Hr. Sec. School, Vallam, Thanjavur); M. P. Gopika (Govt. Hr. Sec. School, P. Mettupalayam, Erode); K. Vinosri (Vigneshwara Vidyalaya Matric Hr. Sec. School, Perumanallur, Tiruppur)',
          ta: 'பத்து முதல் பன்னிரண்டாம் வகுப்பு, ‘தீதும் நன்றும் பிறர்தர வாரா’: மு. பார்க்கவி (அரசு மாதிரி மேனிலைப் பள்ளி, வல்லம், தஞ்சாவூர்); மோ.பா. கோபிகா (அரசு மேனிலைப் பள்ளி, பி. மேட்டுப்பாளையம், ஈரோடு); கி. வினோஸ்ரீ (விக்னேஷ்வரா வித்யாலயா மெட்ரிக் மேனிலைப் பள்ளி, பெருமாநல்லூர், திருப்பூர்)',
        },
        {
          en: 'College, “Valluvar Unarthum Aram”: R. S. Janani (Bharathiar University, Coimbatore); D. Stephany Rowina (PSG College of Technology, Coimbatore); J. Rathnavinci (M.A.M. College of Engineering and Technology, Tiruchi)',
          ta: 'கல்லூரி மாணவர்கள், ‘வள்ளுவர் உணர்த்தும் அறம்’: ரா.சா. ஜனனி (பாரதியார் பல்கலைக்கழகம், கோயம்புத்தூர்); தி. ஸ்டிபானி ரொவினா (பி.எஸ்.ஜி. தொழில்நுட்பக் கல்லூரி, கோயம்புத்தூர்); ஜா. ரத்னாவின்சி (எம்.ஏ.எம். பொறியியல் மற்றும் தொழில்நுட்பக் கல்லூரி, திருச்சி)',
        },
      ),
      R(
        { en: 'Poetry winners (1st, 2nd, 3rd)', ta: 'கவிதைப் போட்டி வெற்றியாளர்கள் (முதல், இரண்டாம், மூன்றாம் பரிசு)' },
        {
          en: 'Classes 6–9, “Meypporul”: C. Kirithik (YRTV Matric Hr. Sec. School, Sivakasi); V. K. Viveka (Bharathi Vidyabhavan Matric Hr. Sec. School, Thindal, Erode); A. Abi (Panchayat Union Middle School, Upputhurai, Theni)',
          ta: 'ஆறு முதல் ஒன்பதாம் வகுப்பு, ‘மெய்ப்பொருள்’: சி. கிரித்திக் (ஒய்ஆர்டிவி மெட்ரிக் மேனிலைப் பள்ளி, சிவகாசி); வெ.கு. விவேகா (பாரதி வித்யாபவன் மெட்ரிக் மேல்நிலைப் பள்ளி, திண்டல், ஈரோடு); அ. அபி (ஊராட்சி ஒன்றிய நடுநிலைப் பள்ளி, உப்புத்துறை, தேனி)',
        },
        {
          en: 'Classes 10–12, “Sevichelvam”: A. Subathra (Maharajapuram Nagammal Rasaiya Girls Hr. Sec. School, Srivilliputhur); R. Jeevan Prasad (State School of Excellence, Saidapet, Chennai); D. Prathiba (Bedford Academy Matriculation Hr. Sec. School, Vedasandur, Dindigul)',
          ta: 'பத்து முதல் பன்னிரண்டாம் வகுப்பு, ‘செவிச்செல்வம்’: அ. சுபத்ரா (மகாராஜபுரம் நாகம்மாள் ராசய்யா பெண்கள் மேனிலைப் பள்ளி, ஸ்ரீவில்லிப்புத்தூர்); ரா. ஜீவன் பிரசாத் (மாநில தகைசால் பள்ளி, சைதாப்பேட்டை, சென்னை); து. பிரதிபா (பெட்ஃபோர்டு அகாடமி மெட்ரிக்குலேசன் மேனிலைப் பள்ளி, வேடசந்தூர், திண்டுக்கல்)',
        },
        {
          en: 'College, “Pirappokkum Ella Uyirkkum”: S. M. Syed Ameerullah (Thiruvalluvar Govt. Arts College, Rasipuram); P. Karthi (Chikkaiah Naicker College, Erode); A. P. Tamilpozhil (Sri Vijay Vidyalaya College of Arts and Science for Women, Nallampalli, Dharmapuri)',
          ta: 'கல்லூரி மாணவர்கள், ‘பிறப்பொக்கும் எல்லா உயிர்க்கும்’: சை.மு. சையத் அமீருல்லாஹ் (திருவள்ளுவர் அரசு கலைக் கல்லூரி, இராசிபுரம்); பா. கார்த்தி (சிக்கய்ய நாயக்கர் கல்லூரி, ஈரோடு); அ.பி. தமிழ்ப்பொழில் (ஸ்ரீ விஜய் வித்யாலயா கலை மற்றும் அறிவியல் கல்லூரி (மகளிர்), நல்லம்பள்ளி, தருமபுரி)',
        },
      ),
    ],
    overview: {
      en: [
        "Since 2022 the Government of India has celebrated 11 December — the birthday of Mahakavi Subramania Bharati, who sang of the nation and its greatness — as Bharatiya Bhasha Diwas, and marks it with the Bharatiya Bhasha Utsav, a festival of India's languages that seeks to root 'unity in the diversity of Indian languages' in the hearts of the young. In keeping with the multilingualism of the National Education Policy and the ideal of 'Ek Bharat Shreshtha Bharat', the festival is celebrated with the motto 'Many languages; one feeling'.",
        "As part of the festival, CICT announced essay and poetry competitions for school and college students on 25 October 2024. Students of classes 6–9 wrote essays on 'Paarukkulle Nalla Naadu, Nam Bharatha Naadu', classes 10–12 on 'Theethum Nandrum Pirarthara Vaara' and college students on 'Valluvar Unarthum Aram'; the poetry themes were 'Meypporul', 'Sevichelvam' and 'Pirappokkum Ella Uyirkkum'. Entries were due by 23 November 2024, with prizes in every category of ₹30,000, ₹20,000 and ₹10,000.",
        "The 18 prize winners were honoured on Bharati's birthday, 11 December 2024, at Raj Bhavan, Chennai, where His Excellency the Governor of Tamil Nadu, Thiru. R. N. Ravi, presented the prize money and congratulated the school and college students. Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari attended.",
      ],
      ta: [
        'இந்திய நாட்டையும் அதன் பெருமையையும் தலைமேற் கொண்டாடிய, தமிழ்த் தாயின் தவப்புதல்வராக விளங்கிய மகாகவி சுப்பிரமணிய பாரதியாரின் பிறந்த நாளான டிசம்பர் 11ஆம் நாளை 2022ஆம் ஆண்டு முதல் ‘பாரத மொழிகளின் நாள்’ என இந்திய அரசு கொண்டாடி வருகிறது. ‘இந்திய மொழிகளின் வேற்றுமையில் ஒற்றுமை’யை நாட்டின் எதிர்கால இளைஞர்களின் இதயங்களில் ஆழமாக வேரூன்றச் செய்வதற்காகக் கொண்டாடப்படும் பாரத மொழிகளின் திருவிழா, புதிய கல்விக் கொள்கையின் ‘பன்மொழியியம்’, ‘ஒரே பாரதம் உன்னத பாரதம்’ ஆகிய குறிக்கோள்களுக்கு இணங்க ‘மொழிகள் பல; உணர்வு ஒன்றே’ என்ற முழக்கத்துடன் கொண்டாடப்படுகிறது.',
        'பாரத மொழிகளின் திருவிழாவின் ஒரு பகுதியாகச் செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் பள்ளி, கல்லூரி மாணவர்களுக்கான கட்டுரை, கவிதைப் போட்டி குறித்த அறிவிப்பை 25.10.2024 அன்று வெளியிட்டது. ஆறு முதல் ஒன்பதாம் வகுப்பு மாணவர்கள் ‘பாருக்குள்ளே நல்ல நாடு, நம் பாரத நாடு’, பத்து முதல் பன்னிரண்டாம் வகுப்பு மாணவர்கள் ‘தீதும் நன்றும் பிறர்தர வாரா’, கல்லூரி மாணவர்கள் ‘வள்ளுவர் உணர்த்தும் அறம்’ ஆகிய தலைப்புகளில் கட்டுரைகளையும், ‘மெய்ப்பொருள்’, ‘செவிச்செல்வம்’, ‘பிறப்பொக்கும் எல்லா உயிர்க்கும்’ ஆகிய தலைப்புகளில் கவிதைகளையும் 23.11.2024ஆம் நாளுக்குள் அனுப்புமாறு கேட்டுக்கொள்ளப்பெற்றது. ஒவ்வொரு பிரிவிலும் முதற்பரிசாக ரூபாய் முப்பதாயிரமும், இரண்டாம் பரிசாக ரூபாய் இருபதாயிரமும், மூன்றாம் பரிசாக ரூபாய் பத்தாயிரமும் வழங்க நிறுவனம் அறிவித்தது.',
        'கட்டுரைப் போட்டியிலும் கவிதைப் போட்டியிலும் வென்ற பதினெட்டு மாணவர்களுக்கான பரிசளிப்பு விழா மகாகவி பாரதியாரின் பிறந்த நாளன்று (11.12.2024) ஆளுநர் மாளிகையில் நடைபெற்றது. மேதகு தமிழக ஆளுநர் திரு. ஆர்.என். ரவி அவர்கள் வெற்றி பெற்ற பள்ளி, கல்லூரி மாணவர்களுக்குப் பரிசுத்தொகையை வழங்கிப் பாராட்டு தெரிவித்தார். இவ்விழாவில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
  }),
]
