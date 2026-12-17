import './LanguageToggle.css'

// The gold pill switch for bilingual cards: Bilingual | English | தமிழ்.
// `mode` is 'bilingual' | 'english' | 'tamil'.

const MODES = [
  ['bilingual', 'Bilingual'],
  ['english', 'English'],
  ['tamil', 'தமிழ்'],
]

export default function LanguageToggle({ mode, onChange, className = '' }) {
  return (
    <div className={`lang-toggle ${className}`} role="radiogroup" aria-label="Language">
      {MODES.map(([id, label]) => (
        <button key={id} type="button" role="radio" aria-checked={mode === id} className={mode === id ? 'active' : undefined} lang={id === 'tamil' ? 'ta' : 'en'} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}
