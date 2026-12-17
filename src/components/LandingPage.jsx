import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EnterArrow, EnterButton } from './EntryMotion'
import useEnterGesture from '../hooks/useEnterGesture'
import LanguageMenu from './LanguageMenu'
import { useLanguage } from '../context/LanguageContext'
import './LandingPage.css'

/*
 * The welcome and loading page, built on its design reference
 * (public/ui/CICT Publications_ Tamil Heritage Loading Screen.png, 1672 × 941),
 * in layers:
 *
 *   1. the stage: the reference with every live part erased: the parchment
 *      with its Kallanai and gopuram watermarks, the carved lotus arch and
 *      pillars, the teak floor and lotus plinth, the books and palm-leaf
 *      manuscript, the jasmine bowl, the horse statue, the silk drapes and the
 *      emblem (public/ui/loading/backdrop.jpg)
 *   2. the two hanging lamps, cut from the same reference so at rest they sit
 *      exactly where it paints them; they sway on their chains and their
 *      flames flicker
 *   3. the titles, set live in type
 *   4. the loading label and the gold-rimmed crimson bar, filling as the 3D
 *      hall loads; then the Enter button
 *
 * Built by npm run extract:loading-screen. The stage is a box the size of the
 * reference as `cover` fits it, measured in the reference's own pixels, so each
 * part sits where the reference has it at any screen size.
 *
 * Enter plays the welcome narration (the music falls silent meanwhile), then
 * the page fades away into the atrium.
 */

const ART = '/ui/loading/'
const SWAP = { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }

// where the lamps hang, from the build script: their boxes, the pivot where the
// chain leaves the arch, and the flames, in reference px within the box
const LAMPS = [
  { side: 'left', x: 152, y: 204, w: 138, h: 250, ox: 69, flames: [[25, 162], [111, 162]] },
  { side: 'right', x: 1390, y: 200, w: 134, h: 254, ox: 63, flames: [[21, 168], [106, 168]] },
]

// a box or point in the reference's pixels
const px = (n) => `calc(var(--u) * ${n})`

function Lamp({ side, x, y, w, h, ox, flames }) {
  return (
    <div className={`ls-lamp is-${side}`} style={{ left: px(x), top: px(y), width: px(w), height: px(h), transformOrigin: `${px(ox)} 0` }} aria-hidden="true">
      <img src={`${ART}lamp-${side}.png`} alt="" draggable="false" />
      {flames.map(([fx, fy], i) => (
        <span key={i} className="ls-flame" style={{ left: px(fx), top: px(fy), animationDelay: `${-i * 0.37 - (side === 'right' ? 0.8 : 0)}s` }} />
      ))}
    </div>
  )
}

// a line of type, centred at `y` in the reference's pixels
const at = (y) => ({ '--y': y })

// ◆ CICT ◆ between brown-gold rules
function CictDivider() {
  return (
    <p className="ls-row ls-cict" style={at(340)}>
      <span className="ls-rule" aria-hidden="true" />
      <span className="ls-diamond" aria-hidden="true" />
      <span className="ls-cict-word">CICT</span>
      <span className="ls-diamond" aria-hidden="true" />
      <span className="ls-rule" aria-hidden="true" />
    </p>
  )
}

// an open book in brown-gold line art, between rules
function OpenBookRule() {
  return (
    <div className="ls-row ls-bookrule" style={at(540)} aria-hidden="true">
      <span className="ls-rule" />
      <svg viewBox="0 0 100 40">
        <path className="cover" d="M50 35C38 30.5 20 29.5 3 31.5L3 35C20 33 38 34 50 39C62 34 80 33 97 35L97 31.5C80 29.5 62 30.5 50 35Z" />
        <path className="leaf" d="M50 34C40 28 24 27 7 29.5L11 5.5C27 3.5 41 6.5 50 13C59 6.5 73 3.5 89 5.5L93 29.5C76 27 60 28 50 34Z" />
        <path className="spine" d="M50 13V34" />
        <path className="lines" d="M10 26C24 24.5 38 25.5 46 29.5M90 26C76 24.5 62 25.5 54 29.5M17 11C28 10 38 12 45 16.5M83 11C72 10 62 12 55 16.5" />
      </svg>
      <span className="ls-rule" />
    </div>
  )
}

// a gold fleur on its side, its bud pointing outwards (to the right unflipped)
function Fleur({ flip }) {
  return (
    <svg className={`ls-fleur${flip ? ' is-flipped' : ''}`} viewBox="0 0 40 26" aria-hidden="true">
      <path d="M39 13C34 10.5 29.5 6.5 24.5 13C29.5 19.5 34 15.5 39 13Z" />
      <path d="M23 12C22 6 17 1.8 11.5 2.8C7.3 3.6 6.8 9.2 10.5 9.9C13.1 10.3 14.1 7.5 12.4 6.6C16 6.5 19.6 9 21.6 12.6Z" />
      <path d="M23 14C22 20 17 24.2 11.5 23.2C7.3 22.4 6.8 16.8 10.5 16.1C13.1 15.7 14.1 18.5 12.4 19.4C16 19.5 19.6 17 21.6 13.4Z" />
      <rect x="20.6" y="9" width="3.2" height="8" rx="1" />
      <path d="M20.6 13C17 11.6 13.4 11.8 10.5 13C13.4 14.2 17 14.4 20.6 13Z" />
    </svg>
  )
}

// The hall's loading progress (0–100): the label and the gold-rimmed crimson bar
function LoadProgress({ progress }) {
  const { t } = useLanguage()
  const p = Math.max(0, Math.min(100, progress))
  return (
    <div className="ls-progress" role="progressbar" aria-label={t('landing.preparing')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)}>
      <p className="ls-loading">
        <Fleur flip />
        <span className="ls-loading-text">{t('landing.loading', { percent: Math.round(p) })}</span>
        <Fleur />
      </p>
      <div className="ls-bar" style={{ '--p': p / 100 }}>
        <span className="ls-track">
          <span className="ls-fill" style={{ width: `${p}%` }} />
        </span>
        <span className="ls-flare" style={{ opacity: Math.min(1, p / 8) }} />
      </div>
    </div>
  )
}

// the titles are set once their fonts are in, so they never jump between faces
function useFontsReady() {
  const [ready, setReady] = useState(() => typeof document === 'undefined' || !document.fonts || document.fonts.status === 'loaded')
  useEffect(() => {
    if (ready) return
    let live = true
    const done = () => live && setReady(true)
    document.fonts.ready.then(done, done)
    const t = setTimeout(done, 2500)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [ready])
  return ready
}

export default function LandingPage({ leaving, progress, ready, onEnter, onExited, reducedMotion = false }) {
  // Enter goes straight in, silently (no welcome narration: sound waits for a Play or Listen)
  const { t, bilingual, lang } = useLanguage()
  const { enter, entering, handlers } = useEnterGesture(ready, onEnter)
  const typeset = useFontsReady()
  const swap = reducedMotion ? { duration: 0 } : SWAP
  return (
    <section
      className={`landing heritage${leaving ? ' is-leaving' : ''}${reducedMotion ? ' is-still' : ''}${typeset ? ' is-typeset' : ''}`}
      inert={leaving}
      {...handlers}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && leaving) onExited()
      }}
    >
      {/* the language can be chosen before entering (outside the stage, which can be wider than the screen) */}
      <LanguageMenu variant="full" className="ls-language" />
      <div className="ls-stage">
        <img className="ls-backdrop" src={`${ART}backdrop.jpg`} alt="" draggable="false" fetchPriority="high" />
        {LAMPS.map((lamp) => (
          <Lamp key={lamp.side} {...lamp} />
        ))}

        <div className="ls-copy">
          <p className="ls-sr">{t('landing.emblem')}</p>
          <p className="ls-row ls-org-ta" style={at(236)} lang="ta">
            செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்
          </p>
          <p className="ls-row ls-org-en" style={at(284)} lang={bilingual ? 'en' : lang}>
            {bilingual ? 'Central Institute of Classical Tamil' : t('brand.institute')}
          </p>
          <CictDivider />
          <h1 className="ls-row ls-title" style={at(426)}>
            <span lang="ta">செம்மொழி வெளியீடுகள்</span>
          </h1>
          <p className="ls-row ls-subtitle" style={at(491)}>
            {t('landing.subtitle')}
          </p>
          <OpenBookRule />
        </div>

        {/* the bar fills, then turns into the way in */}
        <div className="ls-slot">
          <AnimatePresence mode="wait" initial={false}>
            {ready ? (
              <motion.div key="enter" className="ls-cta" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={swap}>
                <EnterButton className="ls-enter" onClick={enter} entering={entering}>
                  <span className="ls-enter-label">{t('landing.enter')}</span>
                  <EnterArrow />
                </EnterButton>
              </motion.div>
            ) : (
              <motion.div key="progress" className="ls-slot-progress" exit={{ opacity: 0, scale: 1.04 }} transition={swap}>
                <LoadProgress progress={progress} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
