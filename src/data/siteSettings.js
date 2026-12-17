// The interface settings an administrator can change from /admin (UI & display),
// stored in public/data/admin/settings.json and read once at start-up
// (siteOverrides.js). Anything not set there keeps the value below, so removing a
// setting (or the whole file) returns the site to these defaults.

export const DEFAULT_SETTINGS = {
  // the shared colour tokens in index.css (elements drawn with fixed colours keep them)
  theme: {
    gold: '#e6b47a',
    goldHi: '#f6d7a8',
    cream: '#f3e9d8',
    text: '#fbf6ee',
  },
  language: {
    // the language a first-time visitor sees (a visitor's own choice wins)
    default: 'ta-en',
  },
  display: {
    listenButtons: true, // "Listen in English / Tamil" on cards and panels
    roomGuide: true, // the Room Guide buttons in the top bar
    guidedTour: true, // the guided-tour button in the top bar
    youtubeSection: true, // the Video Archive's YouTube films
    comingSoonFilms: true, // films whose files aren't in place yet, marked Coming Soon
    roomWelcome: true, // a room's recorded welcome, spoken on arriving
    reducedMotion: 'system', // 'system' (the visitor's device setting) | 'on' | 'off'
  },
}

// the CSS custom property each theme token sets
export const THEME_VARS = { gold: '--gold', goldHi: '--gold-hi', cream: '--cream', text: '--text' }

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v)
export function mergeSettings(base, over) {
  const out = { ...base }
  for (const [k, v] of Object.entries(over ?? {})) {
    if (!(k in base) || k.startsWith('_')) continue // only settings the site knows
    out[k] = isObject(base[k]) ? mergeSettings(base[k], v) : v
  }
  return out
}

let settings = DEFAULT_SETTINGS

export const getSettings = () => settings

/** Applies stored settings (siteOverrides.js): the merged values, and the theme as CSS variables. */
export function applySettings(stored) {
  settings = mergeSettings(DEFAULT_SETTINGS, stored)
  if (typeof document === 'undefined') return settings
  const root = document.documentElement
  for (const [key, cssVar] of Object.entries(THEME_VARS)) {
    const value = settings.theme[key]
    if (value && value !== DEFAULT_SETTINGS.theme[key]) root.style.setProperty(cssVar, value)
    else root.style.removeProperty(cssVar)
  }
  return settings
}

/** Whether the site starts with reduced motion: the admin's choice, or the visitor's device. */
export function startsWithReducedMotion() {
  const choice = settings.display.reducedMotion
  if (choice === 'on') return true
  if (choice === 'off') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}
