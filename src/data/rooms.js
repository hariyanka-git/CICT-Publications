// The rooms of the virtual institution. All nine open off the Hall of
// Knowledge, the corridor that leads out of the main atrium: four doors on each
// side, and Achievements behind the lotus shrine at the far end. Door positions live
// in components/scene/geometry.js; this file holds what visitors read.

export const ROOMS = [
  { id: 'timeline', en: 'CICT’s Timeline', ta: 'காலவரிசை', blurb: 'The institute’s journey from the classical-language declaration of 2004 to today, milestone by milestone.' },
  { id: 'books', en: 'Books', ta: 'நூல்கள்', blurb: 'Browse the illustrated catalogue on glass shelves and read each entry.' },
  { id: 'audio', en: 'Audio Books', ta: 'ஒலிப் புத்தகங்கள்', blurb: 'Listen to recitations of Tolkāppiyam and the Caṅkam classics.' },
  { id: 'braille', en: 'Braille Books', ta: 'பிரெய்லி நூல்கள்', blurb: 'Braille editions of classical Tamil works for visually-challenged readers.' },
  { id: 'achievements', en: 'Achievements', ta: 'சாதனைகள்', blurb: 'Milestones in the institute’s history, drawn from its publications.' },
  { id: 'news', en: 'News & Events', ta: 'செய்திகள் & நிகழ்வுகள்', blurb: 'Announcements, publication releases and events.' },
  { id: 'newsletter', en: 'Newsletter', ta: 'செய்திமடல்', blurb: 'All eighteen volumes of the Chemmozhi Newsletter, on an illuminated bookcase.' },
  { id: 'videos', en: 'Video Archive', ta: 'வீடியோக்கள்', blurb: 'Films about the institute and classical Tamil, in the auditorium.' },
  { id: 'about', en: 'About Us', ta: 'எங்களைப் பற்றி', blurb: 'The Central Institute of Classical Tamil, its work and how to reach it.' },
]

export const roomById = (id) => ROOMS.find((r) => r.id === id) ?? null

// Places a visitor can be: the atrium, the hallway, or one of the rooms.
export const PLACES = { atrium: { en: 'Main Atrium', ta: 'முதன்மை அரங்கம்' }, hallway: { en: 'Hall of Knowledge', ta: 'அறிவுக் கூடம்' } }

export const placeLabel = (id) => PLACES[id] ?? roomById(id)
