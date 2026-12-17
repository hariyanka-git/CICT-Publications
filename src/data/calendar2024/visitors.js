import { ARULOLI, CAP, CICT, DIR, E, FO, R, REG, ROLE, SARAVANAN, VC, photos } from './shared'

// Distinguished visitors to CICT in 2024.

export const VISITORS = [
  E({
    id: 'visit-minister',
    category: 'visitors',
    when: '2024-03-07',
    title: { en: "Visit of the Hon'ble Minister for Tamil Development and Information, Thiru. M. P. Saminathan", ta: 'மாண்புமிகு தமிழ் வளர்ச்சி மற்றும் செய்தித்துறை அமைச்சர் திரு. மு.பெ. சாமிநாதன் வருகை' },
    venue: CICT,
    people: [
      R(ROLE.visitors, { en: "Hon'ble Minister for Tamil Development and Information Thiru. M. P. Saminathan", ta: 'மாண்புமிகு தமிழ் வளர்ச்சி மற்றும் செய்தித்துறை அமைச்சர் திரு. மு.பெ. சாமிநாதன்' }),
      R(
        ROLE.attended,
        { en: 'Dr. L. Subramanian, IAS, Secretary, Tamil Development and Information', ta: 'முனைவர் இல. சுப்பிரமணியன், இ.ஆ.ப., தமிழ் வளர்ச்சி மற்றும் செய்தித்துறைச் செயலாளர்' },
        { en: 'Dr. Avvai N. Arul, Director of Tamil Development', ta: 'முனைவர் ஔவை. ந. அருள், தமிழ் வளர்ச்சித் துறை இயக்குநர்' },
        DIR,
        REG,
        FO,
      ),
    ],
    overview: {
      en: [
        "The Hon'ble Minister for Tamil Development and Information, Thiru. M. P. Saminathan, visited the Central Institute of Classical Tamil on 7 March 2024 and toured the institute, including its library, galleries and studio.",
        'Director Prof. R. Chandrasekaran explained the research work being carried out by the institute to the Minister. Secretary for Tamil Development and Information Dr. L. Subramanian, IAS, Director of Tamil Development Dr. Avvai N. Arul, CICT Registrar Dr. R. Bhuvaneswari and Finance Officer Thiru. A. Kumaresan took part.',
      ],
      ta: [
        'மாண்புமிகு தமிழ் வளர்ச்சி மற்றும் செய்தித்துறை அமைச்சர் திரு. மு.பெ. சாமிநாதன் அவர்கள் 07.03.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கு வருகைபுரிந்து நூலகம், காட்சிக்கூடங்கள், படப்பிடிப்புக் கூடம் உள்ளிட்டவற்றைப் பார்வையிட்டார்.',
        'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் மேற்கொண்டுவரும் ஆய்வுப் பணிகள் குறித்து நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அமைச்சர் அவர்களிடம் விளக்கிக் கூறினார். இந்நிகழ்ச்சியில் தமிழ் வளர்ச்சி மற்றும் செய்தித்துறைச் செயலாளர் முனைவர் இல. சுப்பிரமணியன், இ.ஆ.ப., தமிழ் வளர்ச்சித் துறை இயக்குநர் முனைவர் ஔவை. ந. அருள், நிறுவனப் பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, நிதி அலுவலர் திரு. ஆ. குமரேசன் ஆகியோர் கலந்துகொண்டனர்.',
      ],
    },
    photos: photos('visit-minister', [CAP.welcome, CAP.library, CAP.discussion, CAP.welcome, CAP.tour, CAP.group]),
  }),

  E({
    id: 'visit-morehouse',
    category: 'visitors',
    when: '2024-10-17',
    title: { en: 'Visit of Postgraduate Medical Students from Morehouse School of Medicine, Atlanta, USA', ta: 'அமெரிக்க மோர்ஹவுஸ் மருத்துவக் கல்லூரி முதுநிலை மாணவர்கள் வருகை' },
    venue: CICT,
    people: [
      R(ROLE.visitors, {
        en: 'Postgraduate students of Morehouse School of Medicine, Atlanta: Dr. Jaleshia Jade Gregory, Dr. Kailen Turnet, Dr. Gabriela Seplovich and Dr. Jean Osuho',
        ta: 'அட்லாண்டா மோர்ஹவுஸ் மருத்துவக் கல்லூரியின் முதுநிலை மாணவர்கள்: மருத்துவர் ஜலேஷியா ஜேட் கிரிகோரி, மருத்துவர் கைலென் டர்னட், மருத்துவர் கேபிரியலா செப்லோவிச், மருத்துவர் ஜீன் ஓசுஹோ',
      }),
      R(
        ROLE.attended,
        DIR,
        REG,
        { en: 'Prof. Dr. Rajagopala Sridharan, Morehouse School of Medicine', ta: 'பேராசிரியர் மருத்துவர் ராஜகோபால ஸ்ரீதரன், மோர்ஹவுஸ் மருத்துவக் கல்லூரி' },
        { en: 'Dr. P. Selvashanmugam, Secretary, Indian Health and Wellness Trust, Chennai', ta: 'மருத்துவர் முனைவர் ப. செல்வசண்முகம், செயலர், இந்திய நலவாழ்வு நல்லறம், சென்னை' },
        SARAVANAN,
        ARULOLI,
      ),
    ],
    overview: {
      en: [
        'Postgraduate students of Morehouse School of Medicine in Atlanta, USA — Dr. Jaleshia Jade Gregory, Dr. Kailen Turnet, Dr. Gabriela Seplovich and Dr. Jean Osuho — came to Chennai for a course of training in Siddha medicine as part of their degree. As part of the programme they visited the Central Institute of Classical Tamil on 17 October 2024.',
        'They were received by Director Prof. R. Chandrasekaran and Registrar Dr. R. Bhuvaneswari. Prof. Dr. Rajagopala Sridharan of Morehouse School of Medicine, Dr. P. Selvashanmugam, Secretary of the Indian Health and Wellness Trust, Chennai, Junior Research Officer Dr. T. Saravanan and Data Entry Operator Thiru. T. N. Arul Oli also took part.',
      ],
      ta: [
        'அமெரிக்காவில் அட்லாண்டாவில் உள்ள மோர்ஹவுஸ் மருத்துவக் கல்லூரியின் முதுநிலை மாணவர்கள் மருத்துவர் ஜலேஷியா ஜேட் கிரிகோரி, மருத்துவர் கைலென் டர்னட், மருத்துவர் கேபிரியலா செப்லோவிச், மருத்துவர் ஜீன் ஓசுஹோ ஆகியோர் தம் பட்டப்படிப்பின் ஒரு பகுதியாகச் ‘சித்த மருத்துவம்’ குறித்த பாடப் பயிற்சிக்காகச் சென்னை வருகைபுரிந்தனர். அதன் ஒரு பகுதியாக 17.10.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கு வருகைபுரிந்து பார்வையிட்டனர்.',
        'இந்நிகழ்வில் நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி, மோர்ஹவுஸ் மருத்துவக் கல்லூரியின் பேராசிரியர் மருத்துவர் ராஜகோபால ஸ்ரீதரன், சென்னையிலுள்ள இந்திய நலவாழ்வு நல்லறச் செயலர் மருத்துவர் முனைவர் ப. செல்வசண்முகம், நிறுவன இளநிலை ஆராய்ச்சி அலுவலர் முனைவர் த. சரவணன், தரவு உள்ளீட்டாளர் திரு. தி.ஞா. அருள்ஒளி ஆகியோர் பங்கேற்றனர்.',
      ],
    },
    photos: photos('visit-morehouse', [CAP.discussion, CAP.group]),
  }),

  E({
    id: 'visit-barnwal',
    category: 'visitors',
    when: '2024-11-28',
    title: { en: 'Visit of Thiru. Sunil Kumar Barnwal, IAS, Additional Secretary, Ministry of Education', ta: 'மத்தியக் கல்வி அமைச்சகக் கூடுதல் செயலாளர் திரு. சுனில் குமார் பர்ன்வால், இ.ஆ.ப. வருகை' },
    venue: CICT,
    people: [
      R(ROLE.visitors, { en: 'Thiru. Sunil Kumar Barnwal, IAS, Additional Secretary, Ministry of Education, Government of India', ta: 'திரு. சுனில் குமார் பர்ன்வால், இ.ஆ.ப., கூடுதல் செயலாளர், மத்தியக் கல்வி அமைச்சகம்' }),
      R(ROLE.received, DIR, VC, REG),
    ],
    overview: {
      en: [
        'Thiru. Sunil Kumar Barnwal, IAS, Additional Secretary of the Union Ministry of Education, visited the Central Institute of Classical Tamil on 28 November 2024 and was briefed on the institute’s research work by Director Prof. R. Chandrasekaran.',
        'Vice-Chairperson Prof. Dr. Sudha Seshayyan and Registrar Dr. R. Bhuvaneswari also took part. During the visit he toured the institute’s library, galleries and studio.',
      ],
      ta: [
        'மத்தியக் கல்வி அமைச்சகத்தின் கூடுதல் செயலாளர் திரு. சுனில் குமார் பர்ன்வால், இ.ஆ.ப., அவர்கள் 28.11.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கு வருகைபுரிந்து, ஆய்வுப் பணிகள் குறித்து நிறுவன இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்களிடம் கேட்டறிந்தார்.',
        'இந்நிகழ்வில் நிறுவனத் துணைத்தலைவர் பேராசிரியர் மருத்துவர் சுதா சேஷய்யன், பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி ஆகியோர் கலந்துகொண்டனர். இவ்வருகையின்போது நிறுவன நூலகம், காட்சிக்கூடங்கள், படப்பிடிப்புக் கூடம் ஆகியவற்றை அவர் பார்வையிட்டார்.',
      ],
    },
    photos: photos('visit-barnwal', [CAP.honour, CAP.tour, CAP.tour, CAP.tour, CAP.studio, CAP.library]),
  }),

  E({
    id: 'visit-panda',
    category: 'visitors',
    when: '2024-12-12',
    title: { en: 'Visit of Prof. Basanta Kumar Panda, Project Director, Centre of Excellence for Studies in Classical Odia', ta: 'செம்மொழி ஒடியா மையத் திட்ட இயக்குநர் பேராசிரியர் பசந்தகுமார் பாண்டா வருகை' },
    venue: CICT,
    people: [
      R(ROLE.visitors, { en: 'Prof. Basanta Kumar Panda, Project Director, Centre of Excellence for Studies in Classical Odia, Bhubaneswar', ta: 'பேராசிரியர் பசந்தகுமார் பாண்டா, திட்ட இயக்குநர், செம்மொழி ஒடியா மையம், புவனேஸ்வர்' }),
      R(ROLE.received, DIR, REG),
    ],
    overview: {
      en: [
        'Prof. Basanta Kumar Panda, Project Director of the Centre of Excellence for Studies in Classical Odia, Bhubaneswar, Odisha, visited the Central Institute of Classical Tamil on 12 December 2024 and learned from Director Prof. R. Chandrasekaran about the research being carried out at the institute.',
        'Registrar Dr. R. Bhuvaneswari took part in the visit, during which Prof. Panda toured the institute’s library and galleries.',
      ],
      ta: [
        'ஒடிசாவின் புவனேஸ்வரிலுள்ள செம்மொழி ஒடியா மையத்தின் திட்ட இயக்குநர் பேராசிரியர் பசந்தகுமார் பாண்டா அவர்கள் 12.12.2024 அன்று செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்திற்கு வருகைபுரிந்து, நிறுவனத்தில் மேற்கொள்ளப்பட்டு வரும் ஆய்வுப் பணிகள் குறித்து இயக்குநர் பேராசிரியர் இரா. சந்திரசேகரன் அவர்களிடம் கேட்டறிந்தார்.',
        'நிறுவனப் பதிவாளர் முனைவர் ரெ. புவனேஸ்வரி இந்நிகழ்வில் பங்கேற்றார். இவ்வருகையின்போது நிறுவன நூலகம், காட்சிக்கூடங்கள் ஆகியவற்றை அவர் பார்வையிட்டார்.',
      ],
    },
    photos: photos('visit-panda', [CAP.honour, CAP.welcome, CAP.library, CAP.discussion, CAP.group, CAP.discussion, CAP.tour, CAP.tour]),
  }),
]
