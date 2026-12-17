// Glyphs in the catalogue PDF that have no character mapping, identified by eye
// from their outlines. Keys are `<font>#<hash of the rendered glyph>`, as computed
// by glyphKey() in extract-book-details.mjs. Each was checked against the words
// it appears in on the rendered catalogue pages.

const I_SIGN = 'ி'

export const GLYPHS = {
  // the vowel sign ி: Noto Sans Tamil draws a different hook per consonant
  'NotoSansTamil-Bold#9426137ef6c3': I_SIGN,
  'NotoSansTamil-Medium#6c5bb5fc7f24': I_SIGN,
  'NotoSansTamil-Medium#2c0926da5a9f': I_SIGN,
  'NotoSansTamil-Medium#20bb94b7d07a': I_SIGN,
  'NotoSansTamil-Regular#6f6c39b4ce36': I_SIGN,
  'NotoSansTamil-Regular#5a82090ca5d4': I_SIGN,
  'NotoSansTamil-Regular#d63f7b08b389': I_SIGN,
  'NotoSansTamilExtraCondensed-Medium#4a39e5709b08': I_SIGN,
  'NotoSansTamilExtraCondensed-Medium#644884e01f38': I_SIGN,
  'NotoSansTamilExtraCondensed-Medium#813add1f9f88': I_SIGN,
  'NotoSansTamilExtraCondensed-Regular#f66520bdf6a0': I_SIGN,
  'NotoSansTamilExtraCondensed-Regular#1b863b4b630f': I_SIGN,
  'NotoSansTamilExtraCondensed-Regular#55ea11a9c3cb': I_SIGN,

  // Anek Tamil, used for headings and for all of page 36
  'AnekTamil-Bold#5860dc00fe45': '்',
  'AnekTamil-Bold#5be7194c6b2b': 'ே',
  'AnekTamil-Bold#9906fed7abaa': 'ர',
  'AnekTamil-Bold#4428e9c88bf5': 'ட',
  'AnekTamil-SemiBold#2759f5782b25': 'ே',
  'AnekTamilCondensed-Medium#95753fd5ae90': 'ா',
  'AnekTamilCondensed-Medium#258d459a4cb2': 'ெ',
  'AnekTamilCondensed-Medium#94cf38c86371': 'ந',
  'AnekTamilCondensed-Medium#2e01055e7de1': 'ங',
  'AnekTamilCondensed-Medium#adc4300414e9': 'ஞ',

  // Devanagari (the Hindi Tolkāppiyam on page 55). A reph is written where it is
  // drawn, after its consonant; fixDevanagari() moves it to the front.
  'NotoSansDevanagari-Bold#b2fdda74fdd6': 'ि',
  'NotoSansDevanagari-Bold#5ecf4634b41e': 'ि',
  'NotoSansDevanagari-Bold#7b6c23a2404c': 'प्',
  'NotoSansDevanagari-Regular#c49e9d281cc7': 'िं',
  'NotoSansDevanagari-Regular#2622f54aa5df': '',
  'NotoSansDevanagari-Regular#4b4b3d2abb79': 'ी',
  'NotoSansDevanagari-Regular#525d274b42cd': 'प्र',
  'NotoSansDevanagari-Regular#3b973d705643': 'ि',
  'NotoSansDevanagari-Regular#988085da9c5c': 'च्च',
  'NotoSansDevanagari-Regular#c3b68e7ca516': 'त्त',
  'NotoSerifDevanagari#2ee595c8cf94': 'ि',
  'NotoSerifDevanagari#89ef9df69570': 'ि',
  'NotoSerifDevanagari#47e89c0903a9': '',
  'NotoSerifDevanagari#d712639410b0': 'ें',
  'NotoSerifDevanagari#f8eab4243693': 'ी',
  'NotoSerifDevanagari#17a15ee0e14e': 'िं',
  'NotoSerifDevanagari#79b90ece108e': '',
  'NotoSerifDevanagari#dc11d621a1c9': 'ि',
  'NotoSerifDevanagari#03b29d9a7212': 'ों',
  'NotoSerifDevanagari#7d0cef4bfdfe': 'व्य',
  'NotoSerifDevanagari#b7b84a84ed2d': 'ि',
  'NotoSerifDevanagari#07a670138ef0': 'ऴ',
  'NotoSerifDevanagari#3148763a8a22': 'द्व',
  'NotoSerifDevanagari#7efaf7d4c6c6': 'ि',
  'NotoSerifDevanagari#d230838669b2': 'ैं',
  'NotoSerifDevanagari#f6692e8c4f22': 'च्',
  'NotoSerifDevanagari#f1203484c5dd': 'क्ष',
  'NotoSerifDevanagari#3a32c265ff2e': 'ळ',
  'NotoSerifDevanagari#2d962bff2716': 'ीं',
  'NotoSerifDevanagari#91bc22766214': '्र',
  'NotoSerifDevanagari#2b69a04a9ebf': 'ी',
  'NotoSerifDevanagari#f283c9984137': 'ि',
  'NotoSerifDevanagari-Bold#7d7ef897465c': 'ि',
  'NotoSerifDevanagari-Bold#292ad0aff19c': 'ऴ',
}
