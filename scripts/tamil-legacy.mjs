// Repairs Tamil text pulled out of the CICT price-list PDFs.
//
// Those PDFs were typeset with a legacy Tamil font whose ligature glyphs
// (கு, நூ, த், ம் …) are mapped to Greek code points, in a fixed order. The
// table below was worked out against dozens of known words in the documents
// ("செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்", "சென்னை", "நூல்கள்", …).
// Slots that could not be confirmed are deliberately left out: text that still
// contains one is reported as uncertain rather than shown with a guess.

const GLYPHS = {
  'ᾁ': 'கு', 'ᾂ': 'கூ', 'ᾆ': 'சு', 'ᾇ': 'சூ',
  'ᾊ': 'டி', 'ᾋ': 'டீ', 'ᾌ': 'டு', 'ᾍ': 'டூ',
  'ᾎ': 'ணு', 'ᾏ': 'ணூ', 'ᾐ': 'து', 'ᾑ': 'தூ',
  'ᾒ': 'நு', 'ᾓ': 'நூ', 'ᾔ': 'னு', 'ᾕ': 'னூ',
  'ᾗ': 'பு', 'ᾘ': 'பூ', 'ᾙ': 'மு', 'ᾚ': 'மூ',
  'ᾛ': 'யீ', 'ᾜ': 'யு', 'ᾝ': 'யூ', 'ᾞ': 'ரு', 'ᾟ': 'ரூ',
  'ᾠ': 'று', 'ᾡ': 'றூ', 'ᾢ': 'லி', 'ᾣ': 'லீ', 'ᾤ': 'லு', 'ᾥ': 'லூ',
  'ᾦ': 'ளு', 'ᾧ': 'ளூ', 'ᾨ': 'ழு', 'ᾩ': 'ழூ', 'ᾪ': 'வீ', 'ᾫ': 'வு',
  'ᾰ': 'க்', 'ᾱ': 'ங்', 'ᾲ': 'ச்', 'ᾳ': 'ஜ்', 'ᾴ': 'ஞ்', '᾵': 'ட்',
  'ᾶ': 'ண்', 'ᾷ': 'த்', 'Ᾰ': 'ந்', 'Ᾱ': 'ன்', 'Ὰ': 'ப்',
  'Ά': 'ம்', 'Ά': 'ம்', 'ᾼ': 'ய்', '᾽': 'ர்', 'ι': 'ற்', 'ι': 'ற்',
  '᾿': 'ல்', '῀': 'ள்', '῁': 'ழ்', 'ῂ': 'வ்', 'ῃ': 'ஷ்', 'ῄ': 'ஸ்',
}

const LEGACY = /[Ͱ-Ͽἀ-῿]/
const PREFIX_SIGN = /([ெேை])([க-ஹ])/g // ெ ே ை before their consonant

// Text drawn in visual order stores ெ/ே/ை *before* the consonant they belong to.
export function fixVisualOrder(text) {
  return text
    .replace(PREFIX_SIGN, '$2$1')
    .replace(/ொ/g, 'ொ') // ெ + ா → ொ
    .replace(/ோ/g, 'ோ') // ே + ா → ோ
}

// A Unicode Tamil word can never begin with a vowel sign, so one that does
// tells us the string is in visual order.
export function looksVisual(text) {
  return /(^|[\s(“"'\-/.,:;])[ெேை]/.test(text)
}

export function decodeLegacyTamil(text) {
  if (!LEGACY.test(text)) return { text, uncertain: false }
  let out = ''
  for (const ch of text) out += GLYPHS[ch] ?? ch
  // this font draws ர with the same shape as ா
  out = out.replace(/ாி/g, 'ரி').replace(/ாீ/g, 'ரீ')
  out = fixVisualOrder(out)
  return { text: out, uncertain: LEGACY.test(out) }
}

// Other legacy fonts in the price list map Tamil onto Latin-1 or obscure
// blocks; we can't decode those reliably.
export function hasForeignGlyphs(text) {
  const tamil = /[஀-௿]/.test(text)
  return (
    LEGACY.test(text) ||
    /[ᬀ-᭿ᰀ-᳿]/.test(text) ||
    (tamil && /[À-ÿ¢-¿]/.test(text))
  )
}
