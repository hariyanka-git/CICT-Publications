// The films shown in the Video Archive: listed in its gallery, played on the
// auditorium's screen. Each plays from `src` in public/ (the archive's films
// are in public/video archive/); a film whose file isn't there yet is listed
// as coming soon. `blurb` / `blurbTa` are the English and Tamil descriptions.
// The Tamil descriptions of Kallanai and Sangam are drafts for the institute to
// review. The institute's YouTube films (YOUTUBE_VIDEOS) follow below.

// The first film is the archive's featured one: the auditorium's screen shows it
// until another is chosen (videoPlayer.js starts on VIDEOS[0]).
export const VIDEOS = [
  {
    id: 'cict-intro',
    number: '01',
    titleEn: 'Introduction to CICT',
    titleTa: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் — அறிமுகம்',
    blurb: 'Official introductory film presenting the antiquity of Classical Tamil, the establishment and mission of the Central Institute of Classical Tamil (CICT), and its landmark academic and national initiatives.',
    blurbTa: 'செம்மொழித் தமிழின் தொன்மை, செம்மொழித் தமிழாய்வு மத்திய நிறுவனத்தின் (CICT) தோற்றம், நோக்கங்கள் மற்றும் முக்கிய கல்வி மற்றும் தேசியத் திட்டங்களை விளக்கும் அதிகாரப்பூர்வ அறிமுகக் காணொளி.',
    category: { en: 'Institutional Introduction', ta: 'நிறுவன அறிமுகம்' },
    // H.264 / AAC, 1280 × 720, 4 min 48 s; its index is at the end of the file, so it
    // needs a server that answers range requests (Vite and ordinary hosts do)
    src: '/video archive/Cict Intro W Modi Final.m4v',
    featured: true,
  },
  {
    id: 'kallanai',
    number: '02',
    titleEn: 'Kallanai (Grand Anicut) — Ancient Tamil Hydraulic Engineering',
    titleTa: 'கல்லணை — பழந்தமிழர் நீர்ப்பாசனப் பொறியியல் சாதனைகள்',
    blurb: 'A documentary covering Kallanai built across the Kaveri river by Chola King Karikala, showcasing ancient Tamil engineering excellence.',
    blurbTa: 'சோழ மன்னன் கரிகாலன் காவிரி ஆற்றின் குறுக்கே கட்டிய கல்லணையையும், பழந்தமிழரின் பொறியியல் திறனையும் விளக்கும் ஆவணப்படம்.',
    category: { en: 'Engineering & Heritage', ta: 'பொறியியல் மற்றும் பாரம்பரியம்' },
    src: '/video archive/kallanai.mp4',
  },
  {
    id: 'sangam',
    number: '03',
    titleEn: 'Sangam — Classical Tamil Sangam Heritage',
    titleTa: 'சங்கம் — செவ்வியல் தமிழ்ச் சங்க மரபு',
    blurb: 'A documentary on the Tamil Sangams and the classical poetry of the Sangam age, the foundation of Tamil literary heritage.',
    blurbTa: 'தமிழ்ச் சங்கங்களையும், தமிழ் இலக்கிய மரபின் அடித்தளமான சங்க காலச் செவ்வியல் கவிதைகளையும் விளக்கும் ஆவணப்படம்.',
    category: { en: 'Literature & Heritage', ta: 'இலக்கியம் மற்றும் பாரம்பரியம்' },
    src: '/video archive/Sangam.mp4',
  },
]

export const videoById = (id) => VIDEOS.find((v) => v.id === id) ?? null

// The institute's films on YouTube, listed after the auditorium's own. They open on
// YouTube in a new tab (a YouTube film can't be drawn on the 3D screen), from `url`
// exactly as the institute gave it; the card's picture is YouTube's own thumbnail
// (youtubeThumbnail). The Tamil titles are the films' own and are always shown;
// `titleEn` (what the title means, for other languages) and the categories' Tamil
// are drafts for the institute to review.
const YT_CATEGORY = {
  events: { en: 'Events & Awards', ta: 'நிகழ்வுகள் மற்றும் விருதுகள்' },
  literature: { en: 'Classical Literature', ta: 'செவ்வியல் இலக்கியம்' },
  technology: { en: 'Traditional Technology', ta: 'மரபுவழித் தொழில்நுட்பம்' },
  episodes: { en: 'Visual Episodes', ta: 'இலக்கியக் காட்சித் தொடர்' },
  akananuru: { en: 'Akananuru Series', ta: 'அகநானூற்றுக் காட்சிகள்' },
}

export const YOUTUBE_VIDEOS = [
  {
    id: 'yt-presidential-awards',
    titleTa: 'குடியரசுத்தலைவர் விருதுகள் வழங்கும் விழா',
    titleEn: 'Presidential Awards Ceremony',
    url: 'https://youtu.be/Xn_o8PdlGyg?si=b7BGSf3rIFGdiCCt',
    duration: '15:47',
    category: YT_CATEGORY.events,
    blurbTa: '2009–10 மற்றும் 2010–11 ஆம் ஆண்டுகளுக்கான செம்மொழித் தமிழ் குடியரசுத்தலைவர் விருதுகள் (தொல்காப்பியர் விருது, குறள்பீடம் விருது மற்றும் இளம் அறிஞர் விருதுகள்) வழங்கும் விழா ஆவணம்.',
    blurb: 'Official archival footage of the Presidential Awards Ceremony for Classical Tamil (2009–10 & 2010–11), honoring eminent scholars with the Tolkappiyar Award, Kural Peedam Award, and Young Scholar Awards.',
  },
  {
    id: 'yt-mutthollayiram-1',
    titleTa: 'முத்தொள்ளாயிரம் – பகுதி 1',
    titleEn: 'Mutthollayiram — Part 1',
    url: 'https://youtu.be/Fr4A2Py0X_s?si=gCADhtjoJdO0VJ44',
    duration: '14:10',
    category: YT_CATEGORY.literature,
    blurbTa: "சேர, சோழ, பாண்டிய மன்னர்களின் வீரம், கொடை மற்றும் கைக்கிளைப் பாடல்களைக் கொண்ட 'முத்தொள்ளாயிரம்' இலக்கியத்தின் காட்சி வடிவம் (பகுதி 1) – பரதநாட்டியம், இசை மற்றும் நாடகக் காட்சிகளுடன்.",
    blurb: 'Visual adaptation of the classical Tamil anthology Mutthollayiram (Part 1), portraying the valor, generosity, and Kaikkilai (love) verses of the Chera, Chola, and Pandya dynasties through classical dance and music.',
  },
  {
    id: 'yt-mutthollayiram-2',
    titleTa: 'முத்தொள்ளாயிரம் – பகுதி 2',
    titleEn: 'Mutthollayiram — Part 2',
    url: 'https://youtu.be/bw0FmHnq0Lw?si=TkLPvzNpE64YSO74',
    duration: '11:29',
    category: YT_CATEGORY.literature,
    blurbTa: "'முத்தொள்ளாயிரம்' இலக்கியக் காட்சித் தொடரின் இரண்டாம் பகுதி – மாந்தை நகரத்துச் சேர மன்னன் கோதை மீதான தலைவியின் காதல் ஏக்கம், தாயின் காவல் மற்றும் வெறியாட்டு நிகழ்வுகளை நாட்டிய நாடகமாகச் சித்தரிக்கிறது.",
    blurb: 'Second part of the Mutthollayiram visual episode series, dramatizing Kaikkilai verses dedicated to Chera King Kothai of Manthai through expressive classical dance and storytelling.',
  },
  {
    id: 'yt-gemstones',
    titleTa: 'மரபுவழித் தொழில் நுட்பம் – மணிக் கற்கள்',
    titleEn: 'Traditional Technology — Gemstones',
    url: 'https://youtu.be/0LmX0qv-nPw?si=Qj_OYuPL7peKZkTo',
    duration: '16:32',
    category: YT_CATEGORY.technology,
    blurbTa: 'சங்க காலப் பெருங்கற்காலச் சின்னங்கள், கொடுமணல் பளிங்குக் கற்கள் சுரங்கங்கள் (பொ.ஆ.மு. 500) மற்றும் காங்கேயத்தில் 2,000 ஆண்டுகளாகத் தொடரும் மரபுவழி மணிக்கற்கள் செதுக்கும் தொழில்நுட்பம் குறித்த ஆவணப்படம்.',
    blurb: 'Documentary exploring ancient Tamil lapidary and gemstone bead-making technology, tracing Sangam-era quartz mining at Kodumanal (~500 BCE) to living traditional artisans in Kangayam.',
  },
  {
    id: 'yt-pearl-diving',
    titleTa: 'மரபுவழித் தொழில் நுட்பம் – முத்துக் குளித்தல்',
    titleEn: 'Traditional Technology — Pearl Diving',
    url: 'https://youtu.be/jjQOEPv3gbc?si=REtvDAB9Xlm_rR2U',
    duration: '16:03',
    category: YT_CATEGORY.technology,
    blurbTa: 'சங்க இலக்கியங்களில் (புறநானூறு, மதுரைக்காஞ்சி, அகநானூறு, சிலப்பதிகாரம்) பதிவாகியுள்ள கொற்கை முத்து வணிகம் மற்றும் மன்னார் வளைகுடா பரதவர்களின் மரபுவழி முத்துக்குளித்தல் தொழில்நுட்பம் குறித்த ஆவணப்படம்.',
    blurb: 'Documentary on ancient Tamil pearl diving and maritime heritage, detailing Sangam-era Pandyan pearl trade at Korkai and traditional Parathavar diving practices in the Gulf of Mannar.',
  },
  {
    id: 'yt-visual-episodes-2',
    titleTa: 'பாரம்பரிய தமிழ் விஷுவல் பாகங்கள் – பாகம் 2',
    titleEn: 'Classical Tamil Visual Episodes — Part 2',
    url: 'https://youtu.be/N6s8vtH3IRA?si=DiIQcFzjXSA82Dnj',
    duration: '02:28',
    category: YT_CATEGORY.episodes,
    blurbTa: 'சங்க இலக்கிய மருதத்திணைப் பாடலின் காட்சி வடிவம் – பாணன் மற்றும் கணையன் ஆகியோரின் மற்போர் வரலாற்று உவமையுடன் தலைவியின் தோழிக்கும் பரத்தைக்கும் இடையிலான உரையாடலைச் சித்தரிக்கிறது.',
    blurb: "Visual episode dramatizing a classical Sangam Marutham verse, depicting a nuanced exchange between the heroine's confidante (Thozhi) and the courtesan using the historical wrestling simile of Panan and Kanaiyan.",
  },
  {
    id: 'yt-visual-episodes-2-3',
    titleTa: 'பாரம்பரிய தமிழ் விஷுவல் பாகங்கள் – பாகம் 2 (3)',
    titleEn: 'Classical Tamil Visual Episodes — Part 2 (3)',
    url: 'https://youtu.be/Zv125enllRI?si=Y4HSPEZfqB6eBto4',
    duration: '04:41',
    category: YT_CATEGORY.episodes,
    blurbTa: 'செம்மொழித் தமிழ் இலக்கியக் காட்சித் தொடர் (பாகம் 2 – பகுதி 3) – சங்க அகத்திணைப் பாடலின் உணர்வுகளையும் இலக்கிய நயத்தையும் வெளிப்படுத்தும் காட்சி ஆக்கம்.',
    blurb: 'Installment from the Classical Tamil Visual Episodes series (Part 2, Segment 3), bringing classical Sangam Agam poetry to life through dramatic enactment and recitation.',
  },
  {
    id: 'yt-akananuru-mullai',
    titleTa: 'அகநானூற்றுக் காட்சிகள் – பகுதி 2 (முல்லைத் திணை)',
    titleEn: 'Akananuru Scenes — Part 2 (Mullai Thinai)',
    url: 'https://youtu.be/PSN94R0UwSY?si=uq8cA_wj3AfFpXR3',
    duration: '14:36',
    category: YT_CATEGORY.akananuru,
    blurbTa: 'அகநானூற்றின் முல்லைத்திணைப் பாடல்களின் காட்சி வடிவம் – கார்கால வருகை, தலைவியின் ஆற்றியிருத்தல் மற்றும் போர் முடிந்து தேரில் விரைந்து திரும்பும் தலைவனின் அன்பைச் சித்தரிக்கிறது.',
    blurb: "Visual exploration of Mullai Thinai (forest landscape) poems from Akananuru, illustrating Sangam poetic conventions (Mudhal, Karu, Uripporul) and themes of monsoon longing and the hero's return.",
  },
  {
    id: 'yt-visual-episodes-2-5',
    titleTa: 'பாரம்பரிய தமிழ் விஷுவல் பாகங்கள் – பாகம் 2 (5)',
    titleEn: 'Classical Tamil Visual Episodes — Part 2 (5)',
    url: 'https://youtu.be/5OY-3SA7yhI?si=LLqdK784epYs65Sp',
    duration: '03:53',
    category: YT_CATEGORY.episodes,
    blurbTa: 'செம்மொழித் தமிழ் இலக்கியக் காட்சித் தொடர் (பாகம் 2 – பகுதி 5) – சங்க இலக்கியப் பாடலின் குடும்ப நலன் மற்றும் காதல் உணர்வுகளைச் சித்தரிக்கும் காட்சி வடிவம்.',
    blurb: 'Installment from the Classical Tamil Visual Episodes series (Part 2, Segment 5), dramatizing classical Tamil Agam verses highlighting domestic harmony and poetic imagery.',
  },
  {
    id: 'yt-akananuru-marutham',
    titleTa: 'அகநானூற்றுக் காட்சிகள் – பகுதி 3 (மருதத் திணை)',
    titleEn: 'Akananuru Scenes — Part 3 (Marutham Thinai)',
    url: 'https://youtu.be/l-Tobl_usiY?si=NAW0emS2Q4Ap_ov5',
    duration: '14:36',
    category: YT_CATEGORY.akananuru,
    blurbTa: 'அகநானூற்றின் மருதத்திணைப் பாடல்களின் காட்சி வடிவம் – வயலும் வயல் சார்ந்த நிலத்தின் முதல், கரு, உரிப்பொருள்களுடன் ஊடலும் ஊடல் நிமித்தமும் சார்ந்த சங்கப் பாடல்களின் நாடக ஆக்கம்.',
    blurb: "Visual exploration of Marutham Thinai (agricultural landscape) poems from Akananuru, illustrating Sangam poetic elements and dramatizing Oodhal (lovers' tiff and reconciliation) verses.",
  },
].map((v, i) => ({ ...v, number: String(VIDEOS.length + i + 1).padStart(2, '0') }))

// the film's id in a youtu.be/<id>, youtube.com/watch?v=<id>, /embed/<id> or /shorts/<id> link
export function youtubeId(url) {
  try {
    const u = new URL(url)
    if (u.hostname.endsWith('youtu.be')) return u.pathname.slice(1).split('/')[0] || null
    return u.searchParams.get('v') ?? /\/(?:embed|shorts|live)\/([\w-]{11})/.exec(u.pathname)?.[1] ?? null
  } catch {
    return null
  }
}

// YouTube's picture for the film (hqdefault), from both of its hosts: some networks
// block one (img.youtube.com is blocked on the institute's), so the card tries the next
export const youtubeThumbnails = (url) => {
  const id = youtubeId(url)
  return id ? [`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, `https://img.youtube.com/vi/${id}/hqdefault.jpg`] : []
}
