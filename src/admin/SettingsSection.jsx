import { useState } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import { DEFAULT_SETTINGS, mergeSettings } from '../data/siteSettings'
import { LANGUAGES } from '../data/languages'
import { Confirm, Toggle } from './ui'
import { useToast } from './toast'

// UI & display: the settings in siteSettings.js, saved to public/data/admin/settings.json.

const THEME_FIELDS = [
  ['gold', 'Gold accent', 'Buttons, borders and highlights that use the shared gold.'],
  ['goldHi', 'Gold highlight', 'Headings and hover states.'],
  ['cream', 'Cream', 'Soft text on dark panels.'],
  ['text', 'Text', 'The main text colour on dark surfaces.'],
]
const DISPLAY_FIELDS = [
  ['listenButtons', '“Listen in English / Tamil” buttons', 'On cards and panels across the rooms.'],
  ['roomGuide', 'Room Guide buttons', 'The spoken guide in the top bar.'],
  ['roomWelcome', 'Spoken room welcomes', 'The recorded greeting on arriving in a room.'],
  ['guidedTour', 'Guided tour button', 'In the top bar of the 3D museum.'],
  ['youtubeSection', 'YouTube films', 'The YouTube section of the Video Archive.'],
  ['comingSoonFilms', '“Coming soon” films', 'Films listed before their video file is in place.'],
]

export default function SettingsSection({ store }) {
  const toast = useToast()
  const [draft, setDraft] = useState(() => mergeSettings(DEFAULT_SETTINGS, store.data))
  const [confirm, setConfirm] = useState(false)
  const set = (group, key, value) => setDraft((d) => ({ ...d, [group]: { ...d[group], [key]: value } }))
  const dirty = JSON.stringify(draft) !== JSON.stringify(mergeSettings(DEFAULT_SETTINGS, store.data))

  // only what differs from the defaults is stored, so new defaults reach the site
  const diff = (value, base) =>
    Object.fromEntries(
      Object.entries(value)
        .map(([k, v]) => [k, v && typeof v === 'object' ? diff(v, base[k]) : v !== base[k] ? v : undefined])
        .filter(([, v]) => v !== undefined && !(typeof v === 'object' && !Object.keys(v).length)),
    )
  const save = async (next) => {
    try {
      await store.save(diff(next, DEFAULT_SETTINGS))
      toast('Settings saved. Visitors see them on their next visit.')
    } catch (error) {
      toast(error.message, 'error')
    }
  }

  return (
    <div className="ad-stack">
      <section className="ad-panel" aria-labelledby="ad-theme">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-theme">Theme colours</h2>
            <p className="ad-muted">The shared colour tokens of the site’s 2D panels (index.css). Parts drawn with their own fixed colours, and the 3D rooms, keep theirs.</p>
          </div>
        </header>
        <div className="ad-grid-2">
          {THEME_FIELDS.map(([key, label, help]) => (
            <div key={key} className="ad-color">
              <input type="color" value={draft.theme[key]} onChange={(e) => set('theme', key, e.target.value)} aria-label={label} />
              <div>
                <strong>{label}</strong>
                <small>{help}</small>
                <code>{draft.theme[key]}</code>
              </div>
              {draft.theme[key] !== DEFAULT_SETTINGS.theme[key] && (
                <button type="button" className="ad-icon-btn" onClick={() => set('theme', key, DEFAULT_SETTINGS.theme[key])} aria-label={`Reset ${label}`} title="Reset to default">
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="ad-theme-preview" style={{ '--p-gold': draft.theme.gold, '--p-gold-hi': draft.theme.goldHi, '--p-cream': draft.theme.cream, '--p-text': draft.theme.text }} aria-hidden="true">
          <p className="ad-kicker">Preview</p>
          <h3>Central Institute of Classical Tamil</h3>
          <p>செம்மொழித் தமிழாய்வு மத்திய நிறுவனம் · Panels, labels and buttons</p>
          <span className="ad-preview-pill">Listen in English</span>
        </div>
      </section>

      <section className="ad-panel" aria-labelledby="ad-lang">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-lang">Language</h2>
            <p className="ad-muted">What a first-time visitor sees. A visitor’s own choice in the language menu always wins.</p>
          </div>
        </header>
        <label className="ad-label" htmlFor="ad-default-lang">
          Default language
        </label>
        <select id="ad-default-lang" className="ad-input" value={draft.language.default} onChange={(e) => set('language', 'default', e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
              {l.nativeName && l.nativeName !== l.name ? ` · ${l.nativeName}` : ''}
            </option>
          ))}
        </select>
      </section>

      <section className="ad-panel" aria-labelledby="ad-display">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-display">Display & behaviour</h2>
            <p className="ad-muted">What the site shows and does.</p>
          </div>
        </header>
        <div className="ad-grid-2">
          {DISPLAY_FIELDS.map(([key, label, help]) => (
            <Toggle key={key} checked={draft.display[key]} onChange={(v) => set('display', key, v)} label={label} help={help} />
          ))}
        </div>
        <label className="ad-label" htmlFor="ad-motion">
          Reduced motion at start
        </label>
        <select id="ad-motion" className="ad-input is-short" value={draft.display.reducedMotion} onChange={(e) => set('display', 'reducedMotion', e.target.value)}>
          <option value="system">Follow the visitor’s device</option>
          <option value="on">On (gentler camera, fewer animations)</option>
          <option value="off">Off</option>
        </select>
      </section>

      <div className="ad-savebar">
        <button type="button" className="ad-btn" onClick={() => setConfirm(true)}>
          <RotateCcw size={16} aria-hidden="true" /> Reset all to defaults
        </button>
        <button type="button" className="ad-btn is-primary" disabled={!dirty || store.saving} onClick={() => save(draft)}>
          <Save size={16} aria-hidden="true" /> {store.saving ? 'Saving…' : dirty ? 'Save settings' : 'Saved'}
        </button>
      </div>

      {confirm && (
        <Confirm
          title="Reset every setting?"
          message="Colours, the default language and the display options all return to the site’s defaults."
          confirmLabel="Reset"
          onCancel={() => setConfirm(false)}
          onConfirm={async () => {
            setConfirm(false)
            setDraft(DEFAULT_SETTINGS)
            await save(DEFAULT_SETTINGS)
          }}
        />
      )}
    </div>
  )
}
