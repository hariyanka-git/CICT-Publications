// The Audio Books room holds one series: classical Tamil verse read, articulated
// and sung in the traditional manner. Each track is { id, number, category,
// titleEn, titleTa, src, intro }; `src` is the URL of its recording, `intro`
// that of its spoken introduction (public/audio/audiobooks/, made by
// npm run generate:audio), or null until it has been generated.

import { narrationFor } from './audioManifest'

const DIR = '/Audio files/pazhanthamizh paakkal marabuvazhip padithalum paaduthalum - THOLKAPPIYAM'

export const AUDIO_SERIES = {
  titleTa: 'பழந்தமிழ்ப் பாக்கள் — மரபுவழிப் படித்தலும் பாடுதலும்',
  titleEn: 'Traditional Rendering of Classical Tamil Verses',
  titleNote: 'Reading, Articulating and Musical Rendering',
  subtitleEn: 'Tolkappiyam, Pattuppattu, Ettuttokai',
  subtitleTa: 'தொல்காப்பியம், பத்துப்பாட்டு, எட்டுத்தொகை',
}

// the filter tabs; the introduction is listed under All only
export const AUDIO_CATEGORIES = [
  { id: 'all', en: 'All', ta: 'அனைத்தும்' },
  { id: 'tolkappiyam', en: 'Tolkappiyam', ta: 'தொல்காப்பியம்' },
  { id: 'pattuppattu', en: 'Pattuppattu', ta: 'பத்துப்பாட்டு' },
  { id: 'ettuttokai', en: 'Ettuttokai', ta: 'எட்டுத்தொகை' },
]

// [file, category, English title, Tamil title]; the file names are as on disk
const TRACKS = [
  ['00 Introdction.mp3', 'intro', 'Introduction', 'அறிமுகம்'],
  ['001 TolElutu.mp3', 'tolkappiyam', 'Tolkappiyam - Eluttatikaram', 'தொல்காப்பியம் - எழுத்ததிகாரம்'],
  ['002 TolSol.mp3', 'tolkappiyam', 'Tolkappiyam - Sollatikaram', 'தொல்காப்பியம் - சொல்லதிகாரம்'],
  ['003 TolPorul.mp3', 'tolkappiyam', 'Tolkappiyam - Porulatikaram', 'தொல்காப்பியம் - பொருளதிகாரம்'],
  ['004 PathuMuruku.mp3', 'pattuppattu', 'Tirumurukarruppadai', 'திருமுருகாற்றுப்படை'],
  ['005 PathuPoruna.mp3', 'pattuppattu', 'Porunararruppadai', 'பொருநராற்றுப்படை'],
  ['006 PathuCirupan.mp3', 'pattuppattu', 'Cirupanarruppadai', 'சிறுபாணாற்றுப்படை'],
  ['007 PathuPerumpan.mp3', 'pattuppattu', 'Perumpanarruppadai', 'பெரும்பாணாற்றுப்படை'],
  ['008 PathuMullai.mp3', 'pattuppattu', 'Mullaippattu', 'முல்லைப்பாட்டு'],
  ['009 PathuMadurai.mp3', 'pattuppattu', 'Maduraikkanci', 'மதுரைக்காஞ்சி'],
  ['010 PathuNedunal.mp3', 'pattuppattu', 'Nedunalvadai', 'நெடுநல்வாடை'],
  ['011 PathuKurinji.mp3', 'pattuppattu', 'Kurinjippattu', 'குறிஞ்சிப்பாட்டு'],
  ['012 PathuPatina.mp3', 'pattuppattu', 'Pattinappalai', 'பட்டினப்பாலை'],
  ['013 PathuMalaipadu.mp3', 'pattuppattu', 'Malaipadukatam', 'மலைபடுகடாம்'],
  ['014 EttuNatri1.mp3', 'ettuttokai', 'Nattrinai - Part 1', 'நற்றிணை - பகுதி 1'],
  ['015 EttuNatri2.mp3', 'ettuttokai', 'Nattrinai - Part 2', 'நற்றிணை - பகுதி 2'],
  ['016 EttuKuru1.mp3', 'ettuttokai', 'Kuruntokai - Part 1', 'குறுந்தொகை - பகுதி 1'],
  ['017 EttuKuru2.mp3', 'ettuttokai', 'Kuruntokai - Part 2', 'குறுந்தொகை - பகுதி 2'],
  ['018 EttuKuru3.mp3', 'ettuttokai', 'Kuruntokai - Part 3', 'குறுந்தொகை - பகுதி 3'],
  ['019 EttuInguru.mp3', 'ettuttokai', 'Ainkurunuru - Part 1', 'ஐங்குறுநூறு - பகுதி 1'],
  ['020 EttuIngru2.mp3', 'ettuttokai', 'Ainkurunuru - Part 2', 'ஐங்குறுநூறு - பகுதி 2'],
  ['021 EttuIngru3.mp3', 'ettuttokai', 'Ainkurunuru - Part 3', 'ஐங்குறுநூறு - பகுதி 3'],
  ['022 EttuPathi.mp3', 'ettuttokai', 'Patirruppattu', 'பதிற்றுப்பத்து'],
  ['023 EttuPari1.mp3', 'ettuttokai', 'Paripatal - Part 1', 'பரிபாடல் - பகுதி 1'],
  ['024 EttuPari2.mp3', 'ettuttokai', 'Paripatal - Part 2', 'பரிபாடல் - பகுதி 2'],
  ['025 EttuPari3.mp3', 'ettuttokai', 'Paripatal - Part 3', 'பரிபாடல் - பகுதி 3'],
  ['026 EttuKali1.mp3', 'ettuttokai', 'Kalittokai - Part 1', 'கலித்தொகை - பகுதி 1'],
  ['027 EttuKali2.mp3', 'ettuttokai', 'Kalittokai - Part 2', 'கலித்தொகை - பகுதி 2'],
  ['028 EttuAham1.mp3', 'ettuttokai', 'Akananuru - Part 1', 'அகநானூறு - பகுதி 1'],
  ['029 EttuAham2.mp3', 'ettuttokai', 'Akananuru - Part 2', 'அகநானூறு - பகுதி 2'],
]

export const AUDIO_BOOKS = TRACKS.map(([file, category, en, ta], i) => {
  const number = String(i).padStart(2, '0')
  const id = `verse-${number}`
  return {
    id,
    number,
    category,
    titleEn: `${number}. ${en}`,
    titleTa: ta,
    src: encodeURI(`${DIR}/${file}`),
    intro: narrationFor('audiobooks', id),
  }
})

export const inCategory = (category) => (category === 'all' ? AUDIO_BOOKS : AUDIO_BOOKS.filter((t) => t.category === category))

export function useAudiobooks() {
  return { tracks: AUDIO_BOOKS, error: null }
}
