import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { NEWS_PAGES, formatNewsDate } from '../data/newsEvents'
import { playSFX } from '../utils/AudioManager'
import { useLanguage } from '../context/LanguageContext'

const TURN_S = 0.8

function Story({ story, lead }) {
  const { t, tr } = useLanguage()
  return (
    <article className={`nw-story${lead ? ' is-lead' : ''}`}>
      <p className="nw-date">{formatNewsDate(story.date)}{story.type ? ` · ${tr(story.type)}` : ''}</p>
      <h3>{tr(story.title)}</h3>
      {story.photo && <img src={story.photo} alt="" />}
      <p className="nw-body">{tr(story.text)}</p>
      {story.source && <p className="nw-source">{t('record.source', { source: tr(story.source) })}</p>}
    </article>
  )
}

function Page({ page, number }) {
  const { t, tr, bilingual } = useLanguage()
  if (!page) return <div className="nw-page is-blank" />
  return (
    <div className="nw-page">
      {page.masthead ? (
        <header className="nw-masthead">
          <p lang="ta">செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்</p>
          <h2>{t('news.paper')}</h2>
          <p>{bilingual ? 'Central Institute of Classical Tamil' : t('brand.institute')}</p>
        </header>
      ) : (
        <header className="nw-running">
          <span>{t('news.paper')}</span>
          <span>{tr(page.label)}</span>
        </header>
      )}
      <div className={`nw-stories${page.stories.length === 1 ? ' is-feature' : ''}`}>
        {page.stories.map((story, i) => (
          <Story key={story.id} story={story} lead={i === 0} />
        ))}
      </div>
      <p className="nw-folio">{number}</p>
    </div>
  )
}

const singlePage = () => window.innerWidth < 860
const subscribe = () => singlePage()

/** The newspaper on the left-hand stand, opened out as a reader. */
export default function NewsModal({ onClose, reducedMotion }) {
  const { t } = useLanguage()
  const [single, setSingle] = useState(subscribe)
  const [at, setAt] = useState(0) // the left-hand page of the spread (the only page on a phone)
  const [turn, setTurn] = useState(null) // { to, dir }
  const closeRef = useRef(null)
  const still = useReducedMotion() || reducedMotion
  const step = single ? 1 : 2
  const last = single ? NEWS_PAGES.length - 1 : Math.floor((NEWS_PAGES.length - 1) / 2) * 2

  useEffect(() => {
    const onResize = () => setSingle(subscribe())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const go = useCallback(
    (dir) => {
      if (turn) return
      const to = at + dir * step
      if (to < 0 || to > last) return
      playSFX('book-flip')
      if (still) setAt(to)
      else setTurn({ to, dir })
    },
    [at, last, step, still, turn],
  )

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.stopPropagation()
        e.preventDefault()
        go(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [go, onClose])

  const page = (n) => <Page page={NEWS_PAGES[n]} number={n + 1} />
  const finish = () => {
    setAt(turn.to)
    setTurn(null)
  }
  const forward = turn?.dir > 0
  // what lies flat under the turning sheet
  const leftAt = turn && !forward ? turn.to : at
  const rightAt = turn && forward ? turn.to + 1 : at + 1

  return (
    <motion.div className="nx-layer" onClick={(e) => e.target === e.currentTarget && onClose()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: still ? 0 : 0.3 }}>
      <motion.section
        className={`nw-paper${single ? ' is-single' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={t('news.paper')}
        initial={still ? false : { opacity: 0, scale: 0.45, y: 90, rotateX: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 170, damping: 23 }}
      >
        {single ? (
          <div className="nw-half is-full">{page(turn && forward ? turn.to : at)}</div>
        ) : (
          <>
            <div className="nw-half is-left">{page(leftAt)}</div>
            <div className="nw-half is-right">{page(rightAt)}</div>
          </>
        )}
        {!single && <span className="nw-fold" />}
        {turn &&
          (single ? (
            <motion.div className="nw-leaf is-full" initial={{ rotateY: forward ? 0 : -160, opacity: forward ? 1 : 0 }} animate={{ rotateY: forward ? -160 : 0, opacity: forward ? 0 : 1 }} transition={{ duration: TURN_S, ease: 'easeInOut' }} onAnimationComplete={finish}>
              <div className="nw-face">{page(forward ? at : turn.to)}</div>
              <div className="nw-face is-back">
                <div className="nw-page is-blank" />
              </div>
            </motion.div>
          ) : (
            <motion.div className="nw-leaf" initial={{ rotateY: forward ? 0 : -180 }} animate={{ rotateY: forward ? -180 : 0 }} transition={{ duration: TURN_S, ease: 'easeInOut' }} onAnimationComplete={finish}>
              <div className="nw-face">{page(forward ? at + 1 : turn.to + 1)}</div>
              <div className="nw-face is-back">{page(forward ? turn.to : at)}</div>
            </motion.div>
          ))}
      </motion.section>

      <button ref={closeRef} type="button" className="nx-close" onClick={onClose} aria-label={t('news.closePaper')}>
        <X size={20} aria-hidden="true" />
      </button>
      <nav className="nx-nav" aria-label={t('book.pages')}>
        <button type="button" onClick={() => go(-1)} disabled={at === 0 || !!turn} aria-label={t('book.prev')}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <p aria-live="polite">{single ? `${at + 1} / ${NEWS_PAGES.length}` : t('news.pagesOf', { from: at + 1, to: Math.min(at + 2, NEWS_PAGES.length), total: NEWS_PAGES.length })}</p>
        <button type="button" onClick={() => go(1)} disabled={at >= last || !!turn} aria-label={t('book.next')}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </nav>
    </motion.div>
  )
}
