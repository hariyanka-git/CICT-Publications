import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { ABOUT_CONTENT, ABOUT_TAGLINE, ABOUT_TITLE } from '../data/about'
import { ROOMS } from '../data/rooms'

/**
 * The institute's "About Us", opened from the floating book in the atrium.
 * Render it inside <AnimatePresence> so it can animate out. `onNavigate`
 * takes a room id, for the shortcuts under "CICT Publications".
 */
export default function AboutModal({ onClose, onNavigate, reducedMotion }) {
  const [lang, setLang] = useState('en')
  const closeRef = useRef(null)
  const bodyRef = useRef(null)
  const still = useReducedMotion() || reducedMotion
  const c = ABOUT_CONTENT[lang]

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    // capture phase, so Escape closes the modal before it can leave a room
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const switchLang = (next) => {
    setLang(next)
    bodyRef.current?.scrollTo({ top: 0 })
  }

  return (
    <motion.div
      className="about-layer"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: still ? 0 : 0.3 }}
    >
      <motion.section
        className="about-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        initial={still ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={still ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <header className="about-head">
          <img src="/cict-logo.png" alt="Emblem of the Central Institute of Classical Tamil" width="64" height="64" />
          <div className="about-titles">
            <h2 id="about-title">{ABOUT_TITLE.en}</h2>
            <p className="about-title-ta" lang="ta">
              {ABOUT_TITLE.ta}
            </p>
            <p className="about-tagline">{ABOUT_TAGLINE}</p>
          </div>
          <div className="about-controls">
            <div className="lang-toggle" role="group" aria-label="Language">
              <span className={`lang-thumb${lang === 'ta' ? ' is-ta' : ''}`} aria-hidden="true" />
              <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLang('en')}>
                ENG
              </button>
              <button type="button" aria-pressed={lang === 'ta'} onClick={() => switchLang('ta')} lang="ta">
                தமிழ்
              </button>
            </div>
            <button ref={closeRef} type="button" className="about-close" onClick={onClose} aria-label="Close About Us">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <motion.div
          key={lang}
          ref={bodyRef}
          className="about-body"
          lang={lang}
          initial={still ? false : { opacity: 0, x: lang === 'ta' ? 18 : -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28 }}
        >
          <p className="eyebrow">{c.heading}</p>
          <section className="about-section">
            <h3>{c.overview.title}</h3>
            <p>{c.overview.text}</p>
          </section>

          <section className="about-section">
            <h3>{c.history.title}</h3>
            <ol className="about-timeline">
              {c.history.items.map(([date, text]) => (
                <li key={date}>
                  <span className="about-date">{date}</span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="about-grid">
            {c.sections.map((s) => (
              <section key={s.title} className="about-card">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </section>
            ))}
          </div>

          {c.publications && (
            <section className="about-section">
              <h3>{c.publications.title}</h3>
              <p>{c.publications.text}</p>
              <div className="about-rooms">
                {ROOMS.filter((r) => r.id !== 'about').map((r) => (
                  <button key={r.id} type="button" className="chip" onClick={() => onNavigate(r.id)}>
                    {r.en}
                  </button>
                ))}
              </div>
            </section>
          )}
          {lang === 'ta' && (
            <p className="about-note" lang="en">
              Vision, mission and the publications overview are available in English.{' '}
              <button type="button" className="link-btn" onClick={() => switchLang('en')}>
                Read in English
              </button>
            </p>
          )}
        </motion.div>
      </motion.section>
    </motion.div>
  )
}
