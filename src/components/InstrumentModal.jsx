import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { INSTRUMENTS, instrumentNarrations, instrumentTexts } from '../data/instruments'
import AudioPlayerWidget from './AudioPlayerWidget'
import LanguageToggle from './LanguageToggle'
import useAvailableTracks from '../hooks/useAvailableTracks'
import { useLanguage } from '../context/LanguageContext'

// A small lotus between the English and the Tamil, in the card's gold.
function Divider() {
  return (
    <div className="instrument-divider" aria-hidden="true">
      <svg viewBox="0 0 48 20" width="44" height="18">
        <path d="M24 2c3 4 3 9 0 14-3-5-3-10 0-14Z" />
        <path d="M24 16c-1-5-4-9-9-10 0 5 3 9 9 10ZM24 16c1-5 4-9 9-10 0 5-3 9-9 10Z" />
        <path d="M24 17c-4-4-10-5-16-3 4 3 10 4 16 3ZM24 17c4-4 10-5 16-3-4 3-10 4-16 3Z" />
      </svg>
    </div>
  )
}

// One language's title, subtitle and description. The first block's title is
// the dialog's heading.
function Block({ text, lang, heading }) {
  const Title = heading ? 'h2' : 'h3'
  return (
    <div className="instrument-block" lang={lang}>
      <Title id={heading ? 'instrument-title' : undefined} className="instrument-heading">
        {text.title}
      </Title>
      <p className="instrument-subtitle">{text.subtitle}</p>
      {text.description.map((p, i) => (
        <p key={i} className="instrument-para">
          {p}
        </p>
      ))}
    </div>
  )
}

/**
 * An instrument's card, opened from its glass case in the atrium. Render it
 * inside <AnimatePresence> so it can animate out. It is portalled to the body
 * because the 3D view it is opened from is hidden from assistive technology.
 */
export default function InstrumentModal({ artifact, onClose, reducedMotion }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const still = useReducedMotion() || reducedMotion
  const c = INSTRUMENTS[artifact]
  const { t, tr, bilingual, lang } = useLanguage()
  const [chosenMode, setLangMode] = useState('bilingual')
  // the card's own switch serves Tamil & English; otherwise it follows the site
  const langMode = bilingual ? chosenMode : lang === 'ta' ? 'tamil' : 'english'
  const own = useMemo(() => instrumentTexts(c), [c])
  // in another language, the English side translated (the description as a whole, then its paragraphs)
  const en = useMemo(() => {
    if (bilingual || lang === 'en' || lang === 'ta') return own.en
    const desc = tr({ en: c.descriptionEn, ta: c.descriptionTa }) ?? ''
    return {
      title: tr({ en: c.titleEn, ta: c.titleTa }),
      subtitle: tr({ en: c.subtitleEn, ta: c.subtitleTa }),
      description: desc.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    }
  }, [own, c, bilingual, lang, tr])
  const ta = own.ta
  const tracks = useAvailableTracks(useMemo(() => instrumentNarrations(c), [c]))
  const transcripts = useMemo(() => ({ en: own.en.description, ta: own.ta.description }), [own])

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Tab') {
        // keep the keyboard inside the card
        const stops = panelRef.current?.querySelectorAll('button:not(:disabled), input')
        if (!stops?.length) return
        const first = stops[0]
        const last = stops[stops.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
      // in full screen (the narration player), Escape only leaves full screen
      if (e.key !== 'Escape' || document.fullscreenElement) return
      e.stopPropagation()
      onClose()
    }
    // capture phase, so Escape closes the card before it can reach anything else
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return createPortal(
    <motion.div
      className="about-layer"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: still ? 0 : 0.3 }}
    >
      <motion.section
        ref={panelRef}
        className="instrument-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="instrument-title"
        initial={still ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={still ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <div className="instrument-tools">
          {bilingual ? <LanguageToggle mode={langMode} onChange={setLangMode} /> : <span />}
          <button ref={closeRef} type="button" className="about-close" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="instrument-photo">
          <img src={c.image} alt={tr(c.alt)} />
        </div>
        <div className="instrument-text">
          {langMode === 'tamil' ? (
            <Block text={ta} lang="ta" heading />
          ) : (
            <>
              <Block text={en} lang={bilingual || lang === 'en' ? 'en' : lang} heading />
              {langMode === 'bilingual' && (
                <>
                  <Divider />
                  <Block text={ta} lang="ta" />
                </>
              )}
            </>
          )}
        </div>
        {tracks.length > 0 && (
          <div className="instrument-audio">
            <AudioPlayerWidget tracks={tracks} lang={langMode === 'tamil' ? 'ta' : 'en'} transcripts={transcripts} />
          </div>
        )}
      </motion.section>
    </motion.div>,
    document.body,
  )
}
