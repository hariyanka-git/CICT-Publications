// The key a piece of room content is translated under: a 53-bit hash (cyrb53) of
// its source text, English where the site has it, else Tamil. The extractor
// (scripts/extract-locales.mjs) and the page (LanguageContext) both key with this,
// so the data files stay the one place their text is written.

export function textKey(str) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

// Tamil script, for telling a Tamil-only string from an English one
export const TAMIL = /[஀-௿]/
