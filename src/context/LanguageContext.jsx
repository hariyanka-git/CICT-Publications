import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
// only the interface strings are bundled (named imports let the room content in
// these files be left out); every other language is fetched when chosen
import { ui as UI_EN } from '../locales/en.json'
import { ui as UI_TA } from '../locales/ta.json'
import { DEFAULT_LANGUAGE, LANGUAGES, languageByCode } from '../data/languages'
import { getSettings } from '../data/siteSettings'
import { textKey } from '../i18n/textKey'

// The language the site is read in. 'ta-en' (the default) shows Tamil and English
// together, as the site was written; any other code shows that one language, from
// public/locales/<code>.json (scripts/generate_translations.py), falling back to
// English for anything not translated.
//
//   const { t, tr, pair, bilingual } = useLanguage()
//   t('header.roomGuide')          an interface string ({name} placeholders: t(key, { name }))
//   tr({ en, ta }) or tr('text')   a piece of room content, in the chosen language
//   pair({ en, ta })               [main, tamil]: tamil is set only in 'ta-en', for the
//                                  line the bilingual layout shows under the English

const STORAGE_KEY = 'cict-language'
const files = new Map() // code -> Promise of its locale file
const keys = new Map() // text -> textKey, as the same strings are looked up on every render

function localeFile(code) {
  if (!files.has(code)) {
    const p = fetch(`/locales/${code}.json`).then((res) => {
      if (!res.ok) throw new Error(`The ${code} translation could not be loaded (${res.status})`)
      return res.json()
    })
    p.catch(() => files.delete(code)) // try again next time
    files.set(code, p)
  }
  return files.get(code)
}

const keyOf = (text) => {
  let k = keys.get(text)
  if (k === undefined) {
    k = textKey(text)
    if (keys.size > 20000) keys.clear()
    keys.set(text, k)
  }
  return k
}

const SPACED_SCRIPT = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{P}\p{Z}\p{N}]+$/u

const fill = (s, vars) => (vars && s ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : s)

function storedLanguage() {
  try {
    const code = localStorage.getItem(STORAGE_KEY)
    if (code && languageByCode(code)) return code
  } catch {
    // storage blocked: the default it is
  }
  // the admin dashboard's default for first-time visitors (siteSettings.js), else the site's
  const chosen = getSettings().language.default
  return chosen && languageByCode(chosen) ? chosen : DEFAULT_LANGUAGE
}

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(storedLanguage)
  // the loaded file for `lang`: { code, data } (or { code, error })
  const [loaded, setLoaded] = useState(null)
  const info = languageByCode(lang) ?? languageByCode(DEFAULT_LANGUAGE)
  const bilingual = lang === DEFAULT_LANGUAGE

  useEffect(() => {
    if (bilingual) return
    let alive = true
    localeFile(lang).then(
      (data) => alive && setLoaded({ code: lang, data }),
      (error) => alive && setLoaded({ code: lang, error }),
    )
    return () => {
      alive = false
    }
  }, [lang, bilingual])

  const dict = !bilingual && loaded?.code === lang ? loaded.data : null
  const status = bilingual ? 'ready' : loaded?.code !== lang ? 'loading' : loaded.error ? 'error' : 'ready'
  // a language with no translation yet (or whose file could not be loaded) reads
  // in English, left to right
  const untranslated = !bilingual && (status === 'error' || dict?._meta?.supported === false)
  const dir = untranslated ? 'ltr' : info.dir
  const htmlLang = bilingual || untranslated ? 'en' : lang
  // letter-spacing pulls apart scripts whose letters join or stack (Devanagari,
  // Arabic, Thai…): it is kept only for Latin, Cyrillic and Greek
  const spaced = bilingual || untranslated || SPACED_SCRIPT.test(info.nativeName)

  useEffect(() => {
    const html = document.documentElement
    html.lang = htmlLang
    html.dir = dir
    html.dataset.language = lang
    html.dataset.script = spaced ? 'spaced' : 'joined'
  }, [htmlLang, dir, lang, spaced])

  const setLang = useCallback((code) => {
    if (!languageByCode(code)) return
    setLangState(code)
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      // not remembered, but still applied
    }
  }, [])

  const value = useMemo(() => {
    const ui = dict?.ui
    const content = dict?.content
    const t = (key, vars) => {
      const s = lang === 'ta' ? (UI_TA[key] ?? ui?.[key]) : bilingual ? UI_EN[key] : ui?.[key]
      return fill(s ?? UI_EN[key] ?? key, vars)
    }
    // the Tamil of an interface string, for the bilingual layout's second line
    const tTa = (key, vars) => fill(UI_TA[key] ?? null, vars)
    // the English of an interface string, whatever the site's language (a reader's English view)
    const tEn = (key, vars) => fill(UI_EN[key] ?? key, vars)

    const tr = (v) => {
      if (v == null) return null
      if (typeof v === 'string') {
        if (bilingual) return v
        return content?.[keyOf(v)] ?? v
      }
      const en = v.en ?? null
      const ta = v.ta ?? null
      if (bilingual) return en ?? ta
      if (lang === 'ta' && ta) return ta
      if (lang === 'en' && en) return en
      const source = en ?? ta
      return (source && content?.[keyOf(source)]) ?? en ?? ta
    }
    const pair = (v) => {
      if (v == null) return [null, null]
      if (typeof v === 'string') return [tr(v), null]
      if (bilingual) return v.en ? [v.en, v.ta ?? null] : [v.ta ?? null, null]
      return [tr(v), null]
    }
    // the interface string in the bilingual layout: [English, Tamil], or [the one language, null]
    const tPair = (key, vars) => (bilingual ? [t(key, vars), tTa(key, vars)] : [t(key, vars), null])

    return { lang, info, bilingual, dir, status, setLang, t, tTa, tEn, tPair, tr, pair, textLang: bilingual ? 'en' : htmlLang, languages: LANGUAGES }
  }, [lang, info, bilingual, dir, status, setLang, dict, htmlLang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// outside the provider (it should not happen): the site as written, in Tamil & English
const FALLBACK = {
  lang: DEFAULT_LANGUAGE,
  info: languageByCode(DEFAULT_LANGUAGE),
  bilingual: true,
  dir: 'ltr',
  status: 'ready',
  setLang: () => {},
  t: (key, vars) => fill(UI_EN[key] ?? key, vars),
  tTa: (key, vars) => fill(UI_TA[key] ?? null, vars),
  tEn: (key, vars) => fill(UI_EN[key] ?? key, vars),
  tPair: (key, vars) => [fill(UI_EN[key] ?? key, vars), fill(UI_TA[key] ?? null, vars)],
  tr: (v) => (v == null ? null : typeof v === 'string' ? v : (v.en ?? v.ta ?? null)),
  pair: (v) => (v == null ? [null, null] : typeof v === 'string' ? [v, null] : v.en ? [v.en, v.ta ?? null] : [v.ta ?? null, null]),
  textLang: 'en',
  languages: LANGUAGES,
}

// (the hook lives beside its provider)
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  return useContext(LanguageContext) ?? FALLBACK
}
