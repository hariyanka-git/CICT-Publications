import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { TIMELINE, TIMELINE_LEGACY, milestoneIndex, yearOf } from '../data/timeline'
import { playSFX } from '../utils/AudioManager'
import { roomById } from '../data/rooms'
import { useLanguage } from '../context/LanguageContext'
import ListenButtons from './ListenButtons'
import './TimelineShowcase.css'

/**
 * The Milestone Showcase: the Timeline room's milestone (`milestoneId`, from
 * data/timeline.js) beside its card on the wall, which the camera has flown
 * to. A photo carousel with captions and thumbnails, the year and date, the
 * English and Tamil titles, the history and the key events, and Previous /
 * Next (or the ← → keys) through every milestone in order; the camera follows.
 * Close (or Esc, handled by App) draws the camera back to the whole wall.
 */

const typing = (e) => e.target.closest?.('input, textarea, select, [contenteditable="true"]')

function Gallery({ photos, reducedMotion }) {
  const { t, tr, pair, bilingual } = useLanguage()
  const [state, setState] = useState({ index: 0, dir: 1 })
  const { index, dir } = state
  const photo = photos[index]
  const go = (to) => {
    const next = (to + photos.length) % photos.length
    if (next === index) return
    playSFX('click', { soft: true })
    setState({ index: next, dir: to > index ? 1 : -1 })
  }
  const slide = reducedMotion ? 0 : 36
  return (
    <figure className="tls-gallery">
      <div className="tls-frame">
        <AnimatePresence initial={false} custom={dir}>
          <motion.img
            key={photo.src}
            src={photo.src}
            alt={tr(photo.caption)}
            className={`tls-photo${photo.fit === 'contain' ? ' is-contain' : ''}${photo.ground === 'parchment' ? ' is-emblem' : ''}`}
            custom={dir}
            initial={{ opacity: 0, x: dir * slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -dir * slide }}
            transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            draggable={false}
          />
        </AnimatePresence>
        {/* an emblem stands whole on parchment; another uncropped picture over its own blur */}
        {photo.ground === 'parchment' ? <div className="tls-photo-parchment" aria-hidden="true" /> : photo.fit === 'contain' && <img className="tls-photo-bg" src={photo.src} alt="" aria-hidden="true" />}
        {photos.length > 1 && (
          <>
            <button type="button" className="tls-nav is-prev" onClick={() => go(index - 1)} aria-label={t('timeline.prevPhoto')}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="tls-nav is-next" onClick={() => go(index + 1)} aria-label={t('timeline.nextPhoto')}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className="tls-counter" aria-live="polite">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>
      <figcaption className="tls-caption">
        <span>{pair(photo.caption)[0]}</span>
        {pair(photo.caption)[1] && <span lang="ta">{pair(photo.caption)[1]}</span>}
        <span className="tls-source">
          {bilingual ? (
            <>Source · மூலம்: {photo.source.en === photo.source.ta ? photo.source.en : `${photo.source.en} · ${photo.source.ta}`}</>
          ) : (
            t('record.source', { source: tr(photo.source) })
          )}
        </span>
      </figcaption>
      {photos.length > 1 && (
        <div className="tls-thumbs" role="tablist" aria-label={t('timeline.photos')}>
          {photos.map((p, i) => (
            <button key={p.src} type="button" role="tab" aria-selected={i === index} className={`tls-thumb${i === index ? ' is-current' : ''}`} onClick={() => go(i)} aria-label={t('timeline.photoN', { n: i + 1, caption: tr(p.caption) })}>
              <img src={p.src} alt="" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      )}
    </figure>
  )
}

export default function TimelineShowcase({ milestoneId, onSelect, onClose, reducedMotion = false }) {
  const index = milestoneIndex(milestoneId)
  const m = TIMELINE[index]
  const prev = TIMELINE[index - 1]
  const next = TIMELINE[index + 1]
  const { t, tTa, tr, pair, bilingual, textLang } = useLanguage()
  const [lang, setLang] = useState('en')
  // the history: in Tamil & English, the language picked here; else the site's language
  const show = (v) => (bilingual ? v[lang] : tr(v))
  const storyLang = bilingual ? lang : textLang
  const heading = (key) => (bilingual && lang === 'ta' ? tTa(key) : t(key))
  const [roomName, roomNameTa] = pair(roomById('timeline'))
  const [dir, setDir] = useState(1)
  const panel = useRef(null)
  const body = useRef(null)

  const step = (to, d) => {
    if (!to) return
    playSFX('click')
    setDir(d)
    onSelect(to.id)
  }

  // ← → step through the milestones (Esc is App's: it lets the milestone go)
  const latest = useRef({})
  useLayoutEffect(() => {
    latest.current = { prev, next, step }
  })
  useEffect(() => {
    const onKey = (e) => {
      if (typing(e) || e.altKey || e.ctrlKey || e.metaKey) return
      const { prev: p, next: n, step: go } = latest.current
      if (e.key === 'ArrowLeft' && p) {
        e.preventDefault()
        go(p, -1)
      } else if (e.key === 'ArrowRight' && n) {
        e.preventDefault()
        go(n, 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // a new milestone starts at the top of its story
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
  }, [milestoneId])
  useEffect(() => {
    panel.current?.focus({ preventScroll: true })
  }, [])

  if (!m) return null
  const shift = reducedMotion ? 0 : 22
  return (
    <motion.aside
      ref={panel}
      className="tls"
      role="dialog"
      aria-labelledby="tls-title"
      tabIndex={-1}
      initial={{ opacity: 0, x: reducedMotion ? 0 : 60, scale: reducedMotion ? 1 : 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: reducedMotion ? 0 : 60, scale: reducedMotion ? 1 : 0.95 }}
      transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="tls-head">
        <p className="tls-eyebrow">
          {roomName}
          {roomNameTa && <> · <span lang="ta">{roomNameTa}</span></>}
          <span className="tls-step">
            {index + 1} / {TIMELINE.length}
          </span>
        </p>
        <button type="button" className="tls-close" onClick={onClose} aria-label={t('timeline.closeLong')} title={t('timeline.closeShort')}>
          <X size={18} aria-hidden="true" />
          <span>{t('common.close')}</span>
        </button>
      </header>

      <div className="tls-body" ref={body}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={m.id}
            className="tls-content"
            initial={{ opacity: 0, x: dir * shift }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -dir * shift }}
            transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }}
          >
            <div className="tls-badges">
              <span className="tls-year">{yearOf(m)}</span>
              <span className="tls-date">
                {pair(m.date)[0]}
                {pair(m.date)[1] && <span lang="ta">{pair(m.date)[1]}</span>}
              </span>
              <span className="tls-period">{tr(m.period)}</span>
            </div>
            <h2 id="tls-title" className="tls-title">
              {pair(m.title)[0]}
            </h2>
            {pair(m.title)[1] && (
              <p className="tls-title-ta" lang="ta">
                {pair(m.title)[1]}
              </p>
            )}

            <Gallery key={m.id} photos={m.photos} reducedMotion={reducedMotion} />

            {bilingual && (
            <div className="tls-lang" role="tablist" aria-label={t('timeline.historyLanguage')}>
              {[
                ['en', 'English'],
                ['ta', 'தமிழ்'],
              ].map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={lang === id} className={lang === id ? 'is-current' : undefined} onClick={() => setLang(id)} lang={id}>
                  {label}
                </button>
              ))}
            </div>
            )}

            {/* the narration reads the summary, history and key events: its buttons sit on top of them */}
            <ListenButtons kind="timeline" id={m.id} className="tls-listen" />
            <p className="tls-summary" lang={storyLang}>
              {show(m.summary)}
            </p>
            {m.story?.length > 0 && (
              <section className="tls-section" aria-labelledby="tls-history">
                <h3 id="tls-history">{heading('timeline.history')}</h3>
                {m.story.map((p, i) => (
                  <p key={i} lang={storyLang}>
                    {show(p)}
                  </p>
                ))}
              </section>
            )}
            {m.highlights?.length > 0 && (
              <section className="tls-section" aria-labelledby="tls-events">
                <h3 id="tls-events">{heading('timeline.keyEvents')}</h3>
                <ol className="tls-events">
                  {m.highlights.map((h) => (
                    <li key={h.date + h.en}>
                      <span className="tls-event-date">{h.date}</span>
                      <span lang={storyLang}>{show(h)}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {/* after the last milestone, the journey goes on */}
            {!next && (
              <section className="tls-section tls-legacy" aria-labelledby="tls-legacy">
                <h3 id="tls-legacy" lang={storyLang}>
                  {show(TIMELINE_LEGACY.title)}
                </h3>
                <p lang={storyLang}>{show(TIMELINE_LEGACY.text)}</p>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="tls-foot">
        <button type="button" className="tls-step-btn" onClick={() => step(prev, -1)} disabled={!prev} aria-label={prev ? t('timeline.prevMilestone', { year: yearOf(prev), label: tr(prev.label) }) : t('timeline.noEarlier')}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t('common.previous')}</span>
          {prev && <span className="tls-step-year">{yearOf(prev)}</span>}
        </button>
        <ol className="tls-dots" aria-label={t('timeline.milestones')}>
          {TIMELINE.map((ms, i) => (
            <li key={ms.id}>
              <button type="button" className={i === index ? 'is-current' : undefined} aria-current={i === index ? 'step' : undefined} onClick={() => i !== index && step(ms, i > index ? 1 : -1)} title={`${yearOf(ms)} · ${tr(ms.label)}`} aria-label={`${yearOf(ms)}: ${tr(ms.label)}`} />
            </li>
          ))}
        </ol>
        <button type="button" className="tls-step-btn is-next" onClick={() => step(next, 1)} disabled={!next} aria-label={next ? t('timeline.nextMilestone', { year: yearOf(next), label: tr(next.label) }) : t('timeline.noLater')}>
          {next && <span className="tls-step-year">{yearOf(next)}</span>}
          <span>{t('common.next')}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </footer>
    </motion.aside>
  )
}
