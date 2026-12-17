// Helpers for the entry forms (FieldEditor.jsx), apart from its components.

export const asBi = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : typeof v === 'string' ? { en: v } : {})

// the files already in public/, per kind ('audio' | 'image'), loaded once for the path fields
export const fileLists = {}
export const addKnownFile = (kind, src) => fileLists[kind]?.value?.push(src)

/** Tidies an entry for saving: empty texts dropped, so the site falls back to its other language. */
export function cleanEntry(fields, item) {
  const out = { ...item }
  for (const f of fields) {
    const v = out[f.key]
    if (f.type === 'bi' || f.type === 'bitext') {
      const bi = asBi(v)
      const kept = Object.fromEntries(Object.entries(bi).filter(([, s]) => typeof s === 'string' && s.trim() !== '').map(([k, s]) => [k, s.trim()]))
      if (Object.keys(kept).length) out[f.key] = kept
      else delete out[f.key]
    } else if (f.type === 'bilist' && Array.isArray(v)) {
      out[f.key] = v.map((r) => cleanEntry([{ key: 'r', type: 'bi' }], { r }).r).filter(Boolean)
    } else if (f.type === 'list' && Array.isArray(v)) {
      out[f.key] = v.map((row) => cleanEntry(f.of, row ?? {}))
    } else if ((f.type === 'text' || f.type === 'textarea' || f.type === 'path') && typeof v === 'string') {
      out[f.key] = f.type === 'textarea' ? v.replace(/\s+$/, '') : v.trim()
    }
  }
  return out
}
