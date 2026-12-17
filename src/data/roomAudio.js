// The welcome narration played as a visitor enters each room, keyed by the
// room ids in rooms.js, with the words shown as a caption while it plays.
// The files are in public/Audio files/room entering audio/.

import { ABOUT_RECORD } from './chemmozhi2024'

// The rooms with no ElevenLabs narration at all: no Room Guide and no Listen
// buttons, and scripts/generate-audio.mjs makes nothing for them. (News & Events'
// recorded welcome below still plays on entering it.)
export const NO_NARRATION = new Set(['news'])
// …and single items without narration: the About Us record (institutional profile,
// leadership and the rest of that view)
export const NO_NARRATION_ITEMS = new Set(ABOUT_RECORD.map((s) => `records:${s.id}`))

/** Whether item `id` of narration kind `kind` may have narration (buttons, files). */
export const isNarrated = (kind, id) => !NO_NARRATION.has(kind) && !(kind === 'rooms' && NO_NARRATION.has(id)) && !(kind === 'welcomes' && NO_NARRATION.has(id)) && !NO_NARRATION_ITEMS.has(`${kind}:${id}`)

// (CICT's Timeline has no recorded welcome: its Room Guide is the ElevenLabs
// guide, once generated: scripts/generate-audio.mjs --only=rooms)
export const ROOM_ENTER_AUDIO = {
  books: {
    src: '/Audio files/room entering audio/books room enter.mp3',
    titleEn: 'Welcome to the Books Room! Discover the richness of Tamil literature.',
    titleTa: 'நூல்கள் அரங்கிற்கு வரவேற்கிறோம்! தமிழ் இலக்கியத்தின் வளத்தை அறிந்து மகிழுங்கள்.',
    titleHi: 'पुस्तक कक्ष में आपका स्वागत है! तमिल साहित्य की समृद्धि को जानिए।',
  },
  audio: {
    src: '/Audio files/room entering audio/audio room enter.mp3',
    titleEn: 'Welcome to the Audio Books Room! Enjoy Tamil literature through sound.',
    titleTa: 'ஒலிப் புத்தகங்கள் அரங்கிற்கு வரவேற்கிறோம்! தமிழ் இலக்கியத்தைச் செவிவழி ரசித்து மகிழுங்கள்.',
    titleHi: 'ऑडियो पुस्तक कक्ष में आपका स्वागत है! ध्वनि के माध्यम से तमिल साहित्य का आनंद लीजिए।',
  },
  braille: {
    src: '/Audio files/room entering audio/braille books room enter.mp3',
    titleEn: 'Welcome to the Braille Books Room! Experience Tamil literature through touch.',
    titleTa: 'பிரெய்லி நூல்கள் அரங்கிற்கு வரவேற்கிறோம்! தொடு உணர்வின் வழியே தமிழ் இலக்கியத்தை அறியுங்கள்.',
    titleHi: 'ब्रेल पुस्तक कक्ष में आपका स्वागत है! स्पर्श के माध्यम से तमिल साहित्य का अनुभव कीजिए।',
  },
  achievements: {
    src: '/Audio files/room entering audio/achievements room enter.mp3',
    titleEn: 'Welcome to the Achievements Room! Discover our remarkable milestones.',
    titleTa: 'சாதனைகள் அரங்கிற்கு வரவேற்கிறோம்! எங்கள் சிறப்புமிக்க சாதனைகளை அறிந்து மகிழுங்கள்.',
    titleHi: 'उपलब्धियाँ कक्ष में आपका स्वागत है! हमारी उल्लेखनीय उपलब्धियों को जानिए।',
  },
  news: {
    src: '/Audio files/room entering audio/news n events enter.mp3',
    titleEn: 'Welcome to the News and Events Room! Stay connected with our latest updates.',
    titleTa: 'செய்திகள் மற்றும் நிகழ்வுகள் அரங்கிற்கு வரவேற்கிறோம்! எங்களின் அண்மை நிகழ்வுகளை அறிந்து கொள்ளுங்கள்.',
  },
  about: {
    src: '/Audio files/room entering audio/about us room enter.mp3',
    titleEn: 'Welcome to the About Us Room! Discover our mission and journey.',
    titleTa: 'எங்களைப் பற்றி அரங்கிற்கு வரவேற்கிறோம்! எங்கள் நோக்கத்தையும் பயணத்தையும் அறிந்து கொள்ளுங்கள்.',
    titleHi: 'हमारे बारे में कक्ष में आपका स्वागत है! हमारे लक्ष्य और हमारी यात्रा को जानिए।',
  },
}
