import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { BOOK_CHAPTERS } from '../../data/aboutBook'
import { playSFX } from '../../utils/AudioManager'
import { BlockShell, BookBoard, BookPage, CoverFront, Lotus, OrnamentDefs } from './BookParts'
import { bookSize, layoutBook } from './bookLayout'
import { useLanguage } from '../../context/LanguageContext'
import ListenButtons from '../ListenButtons'
import './AboutBook.css'

const OPEN_MS = 1300
const CLOSE_MS = 950
const TURN_MS = 850
const STRIPS = 6 // a turning page is cut into strips, which bend one against the next
const BEND = 34 // degrees across a page at the middle of its turn
const SWIPE = 40
const MODES = [
  { id: 'both', label: 'Bilingual' },
  { id: 'en', label: 'English' },
  { id: 'ta', label: 'தமிழ்', lang: 'ta' },
]

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smooth = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const paper = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

// Runs fn(t) with t from 0 to 1, then done(). Returns a cancel function.
function tween(ms, fn, done) {
  let id
  const start = performance.now()
  const tick = (now) => {
    const t = clamp01((now - start) / ms)
    fn(t)
    if (t < 1) id = requestAnimationFrame(tick)
    else done?.()
  }
  id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}

const subscribeViewport = (fn) => {
  window.addEventListener('resize', fn)
  return () => window.removeEventListener('resize', fn)
}
const viewport = () => `${window.innerWidth}x${window.innerHeight}`

// A page turning about the spine. Each strip hangs from the one before it, so a
// small rotation at every joint curves the whole sheet.
function TurningLeaf({ front, back, size, single, leafRef }) {
  const sw = size.pw / STRIPS
  const face = (page, side, offset, className) => (
    <div className={`bk-face ${className}`}>
      <div className="bk-face-page" style={{ left: offset, width: size.pw }}>
        <BookPage page={page} side={side} plain />
      </div>
      <span className="bk-face-shade" />
    </div>
  )
  let strips = null
  for (let i = STRIPS - 1; i >= 0; i--) {
    strips = (
      <div className="bk-strip" style={{ left: i ? sw : 0, width: sw + 1 }} data-joint={i || undefined}>
        {face(front, 'right', -i * sw, 'is-front')}
        {face(single ? null : back, 'left', -(STRIPS - 1 - i) * sw, 'is-back')}
        {strips}
      </div>
    )
  }
  return (
    <div ref={leafRef} className="bk-leaf" aria-hidden="true" inert>
      {strips}
    </div>
  )
}

/**
 * The institute's "About Us" as a heritage book, opened from the floating book in
 * the atrium. `origin` is the click's position on screen, where the book grows
 * from; `onSettled(true)` means the opening has finished and nothing behind it
 * needs drawing; `onNavigate` takes a room id.
 */
export default function AboutBook({ origin, onClose, onNavigate, onSettled, reducedMotion }) {
  const { t, tr, bilingual, lang } = useLanguage()
  const [phase, setPhase] = useState('opening') // 'opening' | 'open' | 'closing'
  const [chosenMode, setMode] = useState('both')
  // In Tamil & English the visitor picks the book's language here. In Tamil the book
  // shows its Tamil pages; in any other language, its English pages translated.
  const mode = bilingual ? chosenMode : lang === 'ta' ? 'ta' : 'en'
  const chapters = useMemo(() => {
    if (bilingual || lang === 'ta') return BOOK_CHAPTERS
    const block = (b) => ({ ...b, text: typeof b.text === 'string' ? tr(b.text) : b.text, date: typeof b.date === 'string' ? tr(b.date) : b.date })
    return BOOK_CHAPTERS.map((ch) => ({ ...ch, title: { ...ch.title, en: tr(ch.title) }, en: ch.en.map(block) }))
  }, [bilingual, lang, tr])
  const [heights, setHeights] = useState(null)
  const [pos, setPos] = useState({ chapter: 0, part: 0 })
  const [turn, setTurn] = useState(null) // { from, to, dir }
  const still = reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const vp = useSyncExternalStore(subscribeViewport, viewport)
  const size = useMemo(() => {
    const [w, h] = vp.split('x').map(Number)
    return bookSize(w, h)
  }, [vp])

  const layerRef = useRef(null)
  const backdropRef = useRef(null)
  const bookRef = useRef(null)
  const coverRef = useRef(null)
  const leafRef = useRef(null)
  const castRef = useRef(null)
  const closeRef = useRef(null)
  const measureRef = useRef(null)
  const progress = useRef(0)
  const swipe = useRef(null)

  // Measures every block at the page's real width, once the fonts have arrived.
  useEffect(() => {
    let alive = true
    const measure = () => {
      if (!alive || !measureRef.current) return
      const next = new Map()
      measureRef.current.querySelectorAll('[data-block]').forEach((el) => next.set(el.dataset.block, el.getBoundingClientRect().height))
      setHeights(next)
    }
    const id = requestAnimationFrame(measure)
    Promise.all(['400 18px "EB Garamond"', '600 18px "EB Garamond"', 'italic 400 18px "EB Garamond"'].map((f) => document.fonts.load(f)).concat(['400 18px "Noto Serif Tamil"', '700 18px "Noto Serif Tamil"'].map((f) => document.fonts.load(f, 'அ'))))
      .catch(() => {})
      .then(measure)
    return () => {
      alive = false
      cancelAnimationFrame(id)
    }
  }, [size.bodyW, size.font, chapters])

  const views = useMemo(() => (heights ? layoutBook(chapters, { mode, single: size.single, bodyH: size.bodyH, heights }) : []), [heights, chapters, mode, size.single, size.bodyH])

  // The visitor's place is a chapter and a part of it, so it survives a change of layout.
  const index = useMemo(() => {
    const first = views.findIndex((v) => v.chapter === pos.chapter)
    if (first < 0) return 0
    const count = views.filter((v) => v.chapter === pos.chapter).length
    return first + Math.min(pos.part, count - 1)
  }, [views, pos])
  const current = views[index]

  const commitTurn = useCallback(() => {
    setTurn((t) => {
      if (t) setPos({ chapter: t.to.chapter, part: t.to.part })
      return null
    })
  }, [])

  const go = useCallback(
    (delta) => {
      if (phase !== 'open' || turn) return
      const to = views[index + delta]
      if (!to) return
      playSFX('book-flip')
      if (still) setPos({ chapter: to.chapter, part: to.part })
      else setTurn({ from: views[index], to, dir: delta })
    },
    [phase, turn, views, index, still],
  )

  const close = useCallback(() => {
    commitTurn()
    setPhase('closing')
  }, [commitTurn])

  const changeMode = (next) => {
    commitTurn()
    setMode(next)
  }

  /* opening and closing: one progress value, so closing can interrupt opening */

  const applyProgress = useCallback(
    (p) => {
      progress.current = p
      const rise = smooth(clamp01(p / 0.4))
      const lift = smooth(clamp01((p - 0.25) / 0.75))
      const book = bookRef.current
      if (book) {
        const scale = 0.26 + 0.74 * rise
        const fromX = origin ? origin.x - window.innerWidth / 2 : 0
        const fromY = origin ? origin.y - window.innerHeight / 2 : 0
        const x = fromX * (1 - rise) - (size.single ? 0 : (size.pw / 2) * scale * (1 - lift))
        book.style.transform = p >= 1 ? 'none' : `translate3d(${x}px, ${fromY * (1 - rise)}px, 0) scale(${scale})`
        book.style.opacity = clamp01(p / 0.1)
      }
      if (coverRef.current) {
        coverRef.current.style.transform = `rotateY(${-180 * lift}deg)`
        // on a phone the cover swings away off the page's left edge
        if (size.single) coverRef.current.style.opacity = clamp01((1 - lift) / 0.35)
      }
      if (castRef.current && phase !== 'open') castRef.current.style.opacity = Math.sin(Math.PI * lift) * 0.5
      if (backdropRef.current) backdropRef.current.style.opacity = clamp01(p / 0.5)
    },
    [origin, phase, size.pw, size.single],
  )

  useLayoutEffect(() => {
    applyProgress(progress.current)
  }, [applyProgress, size])

  const ready = views.length > 0
  useEffect(() => {
    if (!ready) return undefined
    if (phase === 'opening') {
      const from = progress.current
      const finish = () => {
        setPhase('open')
        onSettled?.(true)
      }
      if (still) {
        applyProgress(1)
        finish()
        return undefined
      }
      return tween(OPEN_MS * (1 - from), (t) => applyProgress(from + (1 - from) * t), finish)
    }
    if (phase === 'closing') {
      onSettled?.(false)
      if (still) {
        onClose()
        return undefined
      }
      const from = progress.current
      return tween(CLOSE_MS * Math.max(0.2, from), (t) => applyProgress(from * (1 - t)), onClose)
    }
    return undefined
  }, [phase, ready, still, applyProgress, onSettled, onClose])

  /* turning a page */

  const applyTurn = useCallback(
    (t) => {
      const leaf = leafRef.current
      if (!leaf || !turn) return
      const forward = turn.dir > 0
      const eased = paper(forward ? t : 1 - t)
      const lift = Math.sin(Math.PI * eased)
      leaf.style.transform = `translateZ(1px) rotateY(${-180 * eased}deg)`
      // the free edge trails behind the direction of travel
      const joint = (((forward ? 1 : -1) * BEND * lift) / (STRIPS - 1)).toFixed(2)
      leaf.querySelectorAll('[data-joint]').forEach((strip) => {
        strip.style.transform = `rotateY(${joint}deg)`
      })
      leaf.style.setProperty('--shade', (lift * 0.42).toFixed(3))
      if (size.single) leaf.style.opacity = clamp01((1 - eased) / 0.3)
      if (castRef.current) castRef.current.style.opacity = lift * 0.6
    },
    [turn, size.single],
  )

  useLayoutEffect(() => {
    if (turn) applyTurn(0)
  }, [turn, applyTurn])

  useEffect(() => {
    if (!turn) return undefined
    const cast = castRef.current
    const cancel = tween(TURN_MS, applyTurn, commitTurn)
    return () => {
      cancel()
      if (cast) cast.style.opacity = 0
    }
  }, [turn, applyTurn, commitTurn])

  /* keyboard and focus */

  useEffect(() => {
    const previous = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    return () => previous?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.stopPropagation()
        e.preventDefault()
        go(e.key === 'ArrowRight' ? 1 : -1)
      } else if (e.key === 'Tab') {
        const items = [...layerRef.current.querySelectorAll('button:not(:disabled)')].filter((b) => !b.closest('[inert], .bk-measure'))
        const at = items.indexOf(document.activeElement)
        e.preventDefault()
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus()
      }
    }
    // capture phase, so these keys go no further while the book is open
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [close, go])

  /* what lies flat under the turning page */

  const under = turn ? (turn.dir > 0 ? { left: turn.from.left, right: turn.to.right } : { left: turn.to.left, right: turn.from.right }) : current
  const leaf = turn && (turn.dir > 0 ? { front: turn.from.right, back: turn.to.left } : { front: turn.to.right, back: turn.from.left })
  const chapter = current && chapters[current.chapter]?.title
  const atStart = index === 0
  const atEnd = index >= views.length - 1
  const opened = phase === 'open'

  return (
    <div
      ref={layerRef}
      className={`bk-layer${size.single ? ' is-single' : ''}${opened ? ' is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('book.label')}
      style={{ '--pw': `${size.pw}px`, '--ph': `${size.ph}px`, '--fs': `${size.font}px` }}
      onClick={(e) => e.target.dataset.backdrop && close()}
    >
      <OrnamentDefs />
      <div ref={backdropRef} className="bk-backdrop" style={{ opacity: 0 }} />

      <div className="bk-stage" data-backdrop="1">
        {ready && (
          <div
            ref={bookRef}
            className="bk-book"
            style={{ opacity: 0 }}
            onPointerDown={(e) => {
              swipe.current = e.clientX
            }}
            onPointerUp={(e) => {
              if (swipe.current == null) return
              const dx = e.clientX - swipe.current
              swipe.current = null
              if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1)
            }}
          >
            <div className="bk-spine" />

            {!size.single && opened && (
              <div className="bk-half is-left">
                <BookBoard side="left" />
                <BookPage page={under.left} side="left" onNavigate={onNavigate} />
                <button type="button" className="bk-edge is-prev" aria-label={t('book.prev')} tabIndex={-1} disabled={atStart || !!turn} onClick={() => go(-1)} />
              </div>
            )}

            <div className="bk-half is-right">
              <BookBoard side="right" />
              <BookPage page={under.right} side="right" onNavigate={onNavigate} />
              {size.single && opened && <button type="button" className="bk-edge is-prev" aria-label={t('book.prev')} tabIndex={-1} disabled={atStart || !!turn} onClick={() => go(-1)} />}
              <button type="button" className="bk-edge is-next" aria-label={t('book.next')} tabIndex={-1} disabled={!opened || atEnd || !!turn} onClick={() => go(1)} />
            </div>

            <span ref={castRef} className={`bk-cast${turn ? ` is-${turn.dir > 0 ? 'forward' : 'back'}` : ''}`} style={{ opacity: 0 }} />

            {!opened && (
              <div ref={coverRef} className="bk-cover">
                <div className="bk-cover-side is-outside">
                  <CoverFront />
                </div>
                <div className="bk-cover-side is-inside">
                  {size.single ? (
                    <BookBoard side="left" stack={false} />
                  ) : (
                    <>
                      <BookBoard side="left" />
                      <BookPage page={under.left} side="left" />
                    </>
                  )}
                </div>
              </div>
            )}

            {leaf && <TurningLeaf front={leaf.front} back={leaf.back} size={size} single={size.single} leafRef={leafRef} />}
          </div>
        )}
      </div>

      <div className="bk-top">
        {bilingual ? (
          <div className="bk-modes" role="group" aria-label={t('language.choose')}>
            {MODES.map((m) => (
              <button key={m.id} type="button" lang={m.lang} aria-pressed={mode === m.id} onClick={() => changeMode(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <button ref={closeRef} type="button" className="bk-close" onClick={close} aria-label={t('book.close')}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="bk-nav" aria-label={t('book.pages')}>
        <span className="bk-nav-line">
          <Lotus className="bk-nav-lotus" />
        </span>
        <button type="button" onClick={() => go(-1)} disabled={atStart || !!turn} aria-label={t('book.prev')}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <p className="bk-count" aria-live="polite">
          <span>
            {index + 1} / {views.length || 1}
          </span>
          {chapter && <small lang={mode === 'ta' ? 'ta' : 'en'}>{mode === 'ta' ? chapter.ta : chapter.en}</small>}
        </p>
        {/* the chapter open at the moment, read aloud (outside the pages, which are measured to fit) */}
        {current && opened && <ListenButtons compact kind="about" id={`chapter-${chapters[current.chapter].id}`} className="bk-listen" />}
        <button type="button" onClick={() => go(1)} disabled={atEnd || !!turn} aria-label={t('book.next')}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
        <span className="bk-nav-line is-right">
          <Lotus className="bk-nav-lotus" />
        </span>
      </nav>

      {/* every block at the page's width, for the page layout to measure */}
      <div ref={measureRef} className="bk-measure" aria-hidden="true" inert style={{ width: size.bodyW }}>
        {chapters.flatMap((ch, c) =>
          ['en', 'ta'].flatMap((lang) =>
            ch[lang].map((block, i) =>
              block.type === 'break' ? null : (
                <div key={`${c}/${lang}/${i}`} data-block={`${c}/${lang}/${i}`} lang={lang}>
                  <BlockShell block={block} lang={lang} onNavigate={() => {}} />
                </div>
              ),
            ),
          ),
        )}
      </div>
    </div>
  )
}
