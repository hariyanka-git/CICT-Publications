import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AUREX_BOOK } from '../data/newsEvents'
import { playSFX } from '../utils/AudioManager'
import { useLanguage } from '../context/LanguageContext'

const TURN_S = 0.85
const COILS = Array.from({ length: 22 }, (_, i) => i)

function BookPage({ page, number, onPhoto }) {
  const { t, tr } = useLanguage()
  if (page.cover) {
    return (
      <div className="sb-page is-cover">
        <img className="sb-cover-photo" src={page.photos[0]} alt={t('news.buildingPhoto')} />
        <div className="sb-cover-plate">
          <h2>{tr(page.title)}</h2>
          <p className="sb-when">{tr(page.when)}</p>
          <p>{tr(page.text[0])}</p>
        </div>
      </div>
    )
  }
  const count = page.photos.length
  return (
    <div className={`sb-page${count ? '' : ' is-text'}`}>
      <div className="sb-copy">
        <p className="sb-kicker">{tr(page.kicker)}</p>
        {page.dayTag && <p className="sb-day">{tr(page.dayTag)}</p>}
        <h2>{tr(page.title)}</h2>
        {page.text?.map((line) => (
          <p key={line}>{tr(line)}</p>
        ))}
        {page.chips && (
          <p className="sb-chips">
            {page.chips.map((c) => (
              <span key={c}>{tr(c)}</span>
            ))}
          </p>
        )}
        {page.motto && <p className="sb-motto">{tr(page.motto)}</p>}
        {page.tracks && (
          <ol className="sb-tracks">
            {page.tracks.map(([name, about]) => (
              <li key={name}>
                <strong>{tr(name)}</strong>
                <span>{tr(about)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {count > 0 && (
        <div className={`sb-gallery is-${count}`}>
          {page.photos.map((src, i) => (
            <button key={src} type="button" onClick={() => onPhoto?.(src)} aria-label={t('news.enlargePhoto', { n: i + 1, total: count })}>
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
      <span className="sb-number">{number}</span>
    </div>
  )
}

/** The AUREX’26 record as a spiral-bound book, opened from the calendar. */
export default function SpiralBookModal({ startPage = 0, onClose, reducedMotion }) {
  const { t } = useLanguage()
  const [at, setAt] = useState(startPage)
  const [turn, setTurn] = useState(null) // { to, dir }
  const [photo, setPhoto] = useState(null)
  const closeRef = useRef(null)
  const still = useReducedMotion() || reducedMotion
  const last = AUREX_BOOK.length - 1

  const go = useCallback(
    (dir) => {
      if (turn) return
      const to = at + dir
      if (to < 0 || to > last) return
      playSFX('book-flip')
      if (still) setAt(to)
      else setTurn({ to, dir })
    },
    [at, last, still, turn],
  )

  useEffect(() => {
    playSFX('book-flip')
    closeRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        if (photo) setPhoto(null)
        else onClose()
      } else if (!photo && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.stopPropagation()
        e.preventDefault()
        go(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [go, onClose, photo])

  const forward = turn?.dir > 0
  const under = turn ? (forward ? turn.to : at) : at
  const number = (n) => n + 1

  return (
    <motion.div className="nx-layer" onClick={(e) => e.target === e.currentTarget && onClose()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: still ? 0 : 0.25 }}>
      <motion.section
        className="sb-book"
        role="dialog"
        aria-modal="true"
        aria-label={t('news.eventBook')}
        initial={still ? false : { opacity: 0, scale: 0.55, y: 70, rotateY: -24 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 21 }}
      >
        <span className="sb-stack is-3" />
        <span className="sb-stack is-2" />
        <span className="sb-stack is-1" />
        <div className="sb-sheet">
          <BookPage page={AUREX_BOOK[under]} number={number(under)} onPhoto={setPhoto} />
        </div>
        {turn && (
          <motion.div className="sb-leaf" initial={{ rotateY: forward ? 0 : -168 }} animate={{ rotateY: forward ? -168 : 0 }} transition={{ duration: TURN_S, ease: 'easeInOut' }} onAnimationComplete={() => {
            setAt(turn.to)
            setTurn(null)
          }}>
            <div className="sb-face">
              <BookPage page={AUREX_BOOK[forward ? at : turn.to]} number={number(forward ? at : turn.to)} />
            </div>
            <div className="sb-face is-back" />
          </motion.div>
        )}
        {/* the coil never moves: the pages turn around it */}
        <div className="sb-coil" aria-hidden="true">
          {COILS.map((i) => (
            <span key={i} />
          ))}
        </div>
      </motion.section>

      <button ref={closeRef} type="button" className="nx-close" onClick={onClose} aria-label={t('news.closeBook')}>
        <X size={20} aria-hidden="true" />
      </button>
      <nav className="nx-nav" aria-label={t('book.pages')}>
        <button type="button" onClick={() => go(-1)} disabled={at === 0 || !!turn} aria-label={t('book.prev')}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <p aria-live="polite">
          {at + 1} / {AUREX_BOOK.length}
        </p>
        <button type="button" onClick={() => go(1)} disabled={at === last || !!turn} aria-label={t('book.next')}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </nav>

      {photo && (
        <button type="button" className="sb-lightbox" onClick={() => setPhoto(null)} aria-label={t('news.closePhoto')}>
          <img src={photo} alt="" />
        </button>
      )}
    </motion.div>
  )
}
