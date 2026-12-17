import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Expand, Images, MapPin, Users, X } from 'lucide-react'
import { monthCells } from '../data/newsEvents'
import { CAL_CATEGORIES, CAL_MONTHS, CAL_RANGE, CAL_SOURCE, CAL_WEEKDAYS, EVENTS_BY_DATE, calCategory, calendarEventById, eventDaysIn, eventStart, formatLength, formatWhen } from '../data/calendar2024'
import { selectCalendarEvent } from '../utils/calendarSelection'
import { useLanguage } from '../context/LanguageContext'

// The Events Calendar, lifted off the News & Events room's lectern. It opens on
// every important date in order (step 1); choosing one turns to that month, with
// the event's days in gold, beside the event's full record — photographs, when,
// where, the people, and an overview (step 2). The lectern in the room follows the
// choice. Text in English and Tamil together, or either alone; in any other site
// language, 'x': that language (translated, with month and day names from Intl).

const RINGS = Array.from({ length: 15 }, (_, i) => i)
const LANGS = [
  ['bi', 'EN + தமிழ்'],
  ['en', 'English'],
  ['ta', 'தமிழ்'],
]

// the calendar's labels: the interface strings calendar.<name>
const UI = Object.fromEntries(['title', 'index', 'all', 'back', 'when', 'where', 'people', 'overview', 'events', 'photos', 'source', 'chosen', 'others'].map((k) => [k, { key: `calendar.${k}` }]))

// a month's or a weekday's name in the site's language
const siteLocale = () => document.documentElement.lang || 'en'
function intl(date, opts) {
  try {
    return date.toLocaleDateString(siteLocale(), opts)
  } catch {
    return date.toLocaleDateString('en', opts)
  }
}
const WEEK_OF_SUNDAY = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + i)) // Sun 7 Jan 2024 …

const monthKey = ({ year, month }) => year * 12 + month
const fromKey = (key) => ({ year: Math.floor(key / 12), month: key % 12 })
const FIRST = monthKey(CAL_RANGE.first)
const LAST = monthKey(CAL_RANGE.last)

/** `v` ({ en, ta }, or { key } for a label) in the chosen language: both, the
 * English, the Tamil, or ('x') the site's language. */
function Text({ v: given, lang, className = '' }) {
  const { t, tTa, tr } = useLanguage()
  const v = given.key ? { en: t(given.key), ta: tTa(given.key) } : given
  if (lang === 'x') return <span className={className}>{given.key ? v.en : (v.x ?? tr(v))}</span>
  if (lang === 'en' || !v.ta) return <span className={className}>{v.en}</span>
  if (lang === 'ta')
    return (
      <span className={className} lang="ta">
        {v.ta}
      </span>
    )
  return (
    <span className={`${className} cl-bi`}>
      <span>{v.en}</span>
      <span className="cl-ta" lang="ta">
        {v.ta}
      </span>
    </span>
  )
}

const one = (lang) => (lang === 'bi' ? 'en' : lang) // for labels too small for both
const monthName = (year, month, lang) => (lang === 'x' ? intl(new Date(year, month, 1), { month: 'long', year: 'numeric' }) : `${CAL_MONTHS[lang === 'ta' ? 'ta' : 'en'][month]} ${year}`)
const both = (fn) => ({ en: fn('en'), ta: fn('ta'), x: fn('x') })

/* ---------- step 1: the index ---------- */

// A photo that quietly disappears if its file can't be loaded.
function Photo({ src, alt = '', className, ...rest }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setFailed(true)} {...rest} />
}

function Row({ event, lang, onOpen, rowRef }) {
  const { tr } = useLanguage()
  const thumb = event.photos[0]?.thumb
  return (
    <button ref={rowRef} type="button" className={`cl-row${thumb ? '' : ' no-thumb'}`} onClick={() => onOpen(event)}>
      <span className="cl-thumb" aria-hidden="true">
        <Photo src={thumb} />
        {event.photos.length > 1 && (
          <span className="cl-thumb-count">
            <Images size={11} /> {event.photos.length}
          </span>
        )}
      </span>
      <span className="cl-row-text">
        <span className="cl-row-top">
          <span className="cl-date">
            <CalendarDays size={13} aria-hidden="true" />
            {formatWhen(event, lang === 'ta' ? 'ta' : 'en', { short: lang !== 'ta' })}
          </span>
          <span className="cl-tag">
            <Text v={calCategory(event.category)} lang={one(lang)} />
          </span>
        </span>
        <Text v={event.title} lang={lang} className="cl-row-title" />
        <span className="cl-where">
          <MapPin size={12} aria-hidden="true" />
          <Text v={event.venue} lang={one(lang)} />
        </span>
        <span className="cl-preview">
          {lang !== 'ta' && <span className="cl-clamp">{lang === 'x' ? tr(event.overview.en[0]) : event.overview.en[0]}</span>}
          {(lang === 'ta' || lang === 'bi') && (
            <span className="cl-clamp" lang="ta">
              {event.overview.ta[0]}
            </span>
          )}
        </span>
      </span>
      <ChevronRight className="cl-row-go" size={18} aria-hidden="true" />
    </button>
  )
}

function Index({ lang, category, onCategory, onOpen, onOpenBook, rowRefs }) {
  const { t } = useLanguage()
  const shown = EVENTS_BY_DATE.filter((e) => category === 'all' || e.category === category)
  // a month heading above the first event of each month
  const monthOf = (e) => eventStart(e).y * 12 + eventStart(e).m
  const opensMonth = shown.map((e, i) => i === 0 || monthOf(e) !== monthOf(shown[i - 1]))
  return (
    <>
      <div className="cl-pills" role="group" aria-label={t('news.filter')}>
        {[{ id: 'all', ...UI.all }, ...CAL_CATEGORIES].map((c) => {
          const count = c.id === 'all' ? EVENTS_BY_DATE.length : EVENTS_BY_DATE.filter((e) => e.category === c.id).length
          return (
            <button key={c.id} type="button" className={category === c.id ? 'is-active' : undefined} aria-pressed={category === c.id} onClick={() => onCategory(c.id)}>
              <Text v={c} lang={lang} />
              <span className="cl-count">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="cl-scroll" tabIndex={0} aria-label={t('calendar.index')}>
        {category === 'all' && (
          <button type="button" className="cl-badge" onClick={() => onOpenBook(0)}>
            <BookOpen size={17} aria-hidden="true" />
            <strong>{t('calendar.hackathon')}</strong>
            <span>{t('calendar.hackathonWhen')}</span>
          </button>
        )}
        <ol className="cl-list">
          {shown.map((event, i) => {
            const start = eventStart(event)
            return (
              <Fragment key={event.id}>
                {opensMonth[i] && (
                  <li className="cl-month" aria-hidden="true">
                    <Text v={both((l) => monthName(start.y, start.m, l))} lang={lang} />
                  </li>
                )}
                <li>
                  <Row
                    event={event}
                    lang={lang}
                    onOpen={onOpen}
                    rowRef={(el) => {
                      if (el) rowRefs.current.set(event.id, el)
                      else rowRefs.current.delete(event.id)
                    }}
                  />
                </li>
              </Fragment>
            )
          })}
        </ol>
      </div>
    </>
  )
}

/* ---------- step 2: the chosen date ---------- */

function MonthGrid({ shown, onShown, event, lang, onPickDay, picked }) {
  const { t, tr } = useLanguage()
  const key = monthKey(shown)
  const cells = monthCells(shown.year, shown.month)
  const chosen = new Set(eventDaysIn(event, shown.year, shown.month))
  // every other event this month, so its days can be chosen too
  const busy = useMemo(() => {
    const map = new Map()
    for (const e of EVENTS_BY_DATE) for (const d of eventDaysIn(e, shown.year, shown.month)) map.set(d, [...(map.get(d) ?? []), e])
    return map
  }, [shown.year, shown.month])
  const weekdays = lang === 'x' ? WEEK_OF_SUNDAY.map((d) => intl(d, { weekday: 'short' })) : CAL_WEEKDAYS[lang === 'ta' ? 'ta' : 'en']
  return (
    <div className="cl-sheet">
      <header className="cl-sheet-head">
        <button type="button" onClick={() => onShown(fromKey(key - 1))} disabled={key <= FIRST} aria-label={t('calendar.prevMonth')}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h3 aria-live="polite">
          <Text v={both((l) => monthName(shown.year, shown.month, l))} lang={lang} />
        </h3>
        <button type="button" onClick={() => onShown(fromKey(key + 1))} disabled={key >= LAST} aria-label={t('calendar.nextMonth')}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="cl-grid" role="grid" aria-label={monthName(shown.year, shown.month, lang === 'x' ? 'x' : 'en')}>
        {weekdays.map((d) => (
          <span key={d} className="cl-weekday" role="columnheader" lang={lang === 'ta' ? 'ta' : undefined}>
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={`blank-${i}`} className="cl-day is-blank" />
          const here = busy.get(day)
          const isChosen = chosen.has(day)
          if (!here) {
            return (
              <span key={day} className="cl-day">
                {day}
              </span>
            )
          }
          return (
            <button
              key={day}
              type="button"
              className={`cl-day${isChosen ? ' is-chosen' : ' has-event'}${picked === day ? ' is-picked' : ''}`}
              aria-pressed={isChosen}
              aria-label={`${day} ${monthName(shown.year, shown.month, lang === 'x' ? 'x' : 'en')}: ${here.map((e) => tr(e.title)).join('; ')}`}
              onClick={() => onPickDay(day, here)}
            >
              {day}
              {here.length > 1 && <small>{here.length}</small>}
            </button>
          )
        })}
      </div>
      <p className="cl-legend">
        <span className="cl-key is-chosen" /> <Text v={UI.chosen} lang={one(lang)} />
        <span className="cl-key has-event" /> <Text v={UI.others} lang={one(lang)} />
      </p>
    </div>
  )
}

// a section of the detail card, with its heading in the chosen language
function Section({ icon: Icon, label, lang, children, className = '' }) {
  return (
    <section className={`cl-sec ${className}`}>
      <h4>
        {Icon && <Icon size={15} aria-hidden="true" />}
        <Text v={label} lang={lang} />
      </h4>
      {children}
    </section>
  )
}

function Gallery({ photos, lang, onOpen }) {
  const { t, tr } = useLanguage()
  const [shown, setShown] = useState(0)
  const [broken, setBroken] = useState(() => new Set())
  const ok = photos.map((p, i) => ({ ...p, i })).filter((p) => !broken.has(p.i))
  if (!ok.length) return null
  const hero = ok.find((p) => p.i === shown) ?? ok[0]
  const caption = { en: hero.captionEn, ta: hero.captionTa }
  return (
    <figure className="cl-gallery">
      <button type="button" className="cl-hero" onClick={() => onOpen(hero.i)} aria-label={t('calendar.enlarge', { caption: tr(caption) })}>
        <img src={hero.src} alt={tr(caption)} decoding="async" onError={() => setBroken((b) => new Set(b).add(hero.i))} />
        <span className="cl-hero-zoom" aria-hidden="true">
          <Expand size={16} />
        </span>
      </button>
      <figcaption>
        <Text v={caption} lang={lang} />
      </figcaption>
      {ok.length > 1 && (
        <ul className="cl-strip" aria-label={t('timeline.photos')}>
          {ok.map((p) => (
            <li key={p.src}>
              <button type="button" className={p.i === hero.i ? 'is-active' : undefined} aria-pressed={p.i === hero.i} aria-label={tr({ en: p.captionEn, ta: p.captionTa })} onClick={() => setShown(p.i)}>
                <img src={p.thumb} alt="" loading="lazy" decoding="async" onError={() => setBroken((b) => new Set(b).add(p.i))} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}

function Lightbox({ photos, index, lang, onIndex, onClose }) {
  const { t, tr } = useLanguage()
  const p = photos[index]
  const step = (d) => onIndex((index + d + photos.length) % photos.length)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div className="cl-lightbox" role="dialog" aria-modal="true" aria-label={t('calendar.photo')} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <figure>
        <img src={p.src} alt={tr({ en: p.captionEn, ta: p.captionTa })} />
        <figcaption>
          <Text v={{ en: p.captionEn, ta: p.captionTa }} lang={lang} />
          {photos.length > 1 && (
            <span className="cl-lightbox-count">
              {index + 1} / {photos.length}
            </span>
          )}
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <>
          <button type="button" className="cl-lightbox-nav is-prev" onClick={() => step(-1)} aria-label={t('timeline.prevPhoto')}>
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <button type="button" className="cl-lightbox-nav is-next" onClick={() => step(1)} aria-label={t('timeline.nextPhoto')}>
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </>
      )}
      <button type="button" className="cl-lightbox-close" onClick={onClose} aria-label={t('news.closePhoto')} autoFocus>
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  )
}

function DetailCard({ event, lang, onEnlarge }) {
  const { tr, textLang } = useLanguage()
  const cat = calCategory(event.category)
  return (
    <article className="cl-detail" aria-labelledby="cl-detail-title" tabIndex={0}>
      <p className="cl-pill">
        <Text v={cat} lang={lang} />
      </p>
      <h3 id="cl-detail-title">
        <Text v={event.title} lang={lang} />
      </h3>

      {event.photos.length > 0 && <Gallery photos={event.photos} lang={lang} onOpen={onEnlarge} />}

      <div className="cl-facts">
        <Section icon={CalendarDays} label={UI.when} lang={lang}>
          <p>
            <Text v={both((l) => `${formatWhen(event, l)} · ${formatLength(event, l)}`)} lang={lang} />
          </p>
        </Section>
        <Section icon={MapPin} label={UI.where} lang={lang}>
          <p>
            <Text v={event.venue} lang={lang} />
          </p>
        </Section>
      </div>

      {event.people.length > 0 && (
        <Section icon={Users} label={UI.people} lang={lang}>
          <dl className="cl-people">
            {event.people.map((row) => (
              <div key={row.role.en}>
                <dt>
                  <Text v={row.role} lang={lang} />
                </dt>
                <dd>
                  <ul>
                    {row.names.map((n) => (
                      <li key={n.en}>
                        <Text v={n} lang={lang} />
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section label={UI.overview} lang={lang} className="cl-overview">
        <div className={`cl-columns${lang === 'bi' ? ' is-bi' : ''}`}>
          {lang !== 'ta' && (
            <div className="cl-col" lang={lang === 'x' ? textLang : 'en'}>
              {event.overview.en.map((para) => (
                <p key={para.slice(0, 40)}>{lang === 'x' ? tr(para) : para}</p>
              ))}
            </div>
          )}
          {(lang === 'ta' || lang === 'bi') && (
            <div className="cl-col" lang="ta">
              {event.overview.ta.map((para) => (
                <p key={para.slice(0, 40)}>{para}</p>
              ))}
            </div>
          )}
        </div>
      </Section>

      <p className="cl-source">
        <Text v={UI.source} lang={one(lang)} />: <Text v={CAL_SOURCE} lang={one(lang)} />
      </p>
    </article>
  )
}

/** The ring-bound calendar on the right-hand stand, lifted off for reading. */
export default function CalendarModal({ onClose, onOpenBook, reducedMotion }) {
  const site = useLanguage()
  const still = useReducedMotion() || reducedMotion
  const [chosenLang, setLang] = useState('bi')
  // the calendar's own switch serves Tamil & English; otherwise it follows the site
  const lang = site.bilingual ? chosenLang : site.lang === 'ta' ? 'ta' : 'x'
  const [category, setCategory] = useState('all')
  const [selectedId, setSelectedId] = useState(null) // step 2 while set
  const [shown, setShown] = useState(null) // the month on the sheet in step 2
  const [picked, setPicked] = useState(null) // { day, events }: a date with several events
  const [enlarged, setEnlarged] = useState(null) // the photograph open in the lightbox
  const closeRef = useRef(null)
  const backRef = useRef(null)
  const rowRefs = useRef(new Map())
  const event = selectedId ? calendarEventById(selectedId) : null

  const choose = (e, { keepMonth = false } = {}) => {
    setSelectedId(e.id)
    setPicked(null)
    setEnlarged(null)
    if (!keepMonth) {
      const s = eventStart(e)
      setShown({ year: s.y, month: s.m })
    }
    selectCalendarEvent(e.id)
  }
  const back = () => {
    const id = selectedId
    setSelectedId(null)
    setPicked(null)
    setEnlarged(null)
    // back to the row the visitor came from
    requestAnimationFrame(() => rowRefs.current.get(id)?.focus({ preventScroll: false }))
  }
  const pickDay = (day, events) => {
    if (events.length === 1) return choose(events[0], { keepMonth: true })
    setPicked({ day, events })
  }

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (event) backRef.current?.focus({ preventScroll: true })
  }, [event])
  // Escape steps back: the photograph, then from a date to the index, then closes
  const stepBack = useRef(onClose)
  useEffect(() => {
    stepBack.current = enlarged !== null ? () => setEnlarged(null) : event ? back : onClose
  })
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        stepBack.current()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  return (
    <motion.div className="nx-layer" onClick={(e) => e.target === e.currentTarget && onClose()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: still ? 0 : 0.25 }}>
      <motion.section
        className="cl-calendar"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cl-title"
        initial={still ? false : { opacity: 0, scale: 0.4, x: 180, y: 90, rotateX: 22 }}
        animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 170, damping: 22 }}
      >
        <div className="cl-rings" aria-hidden="true">
          {RINGS.map((i) => (
            <span key={i} />
          ))}
        </div>
        <div className="cl-page">
          <header className="cl-head">
            <div className="cl-head-title">
              <h2 id="cl-title">
                <Text v={UI.title} lang={lang} />
              </h2>
              <p>
                <Text v={UI.index} lang={one(lang)} /> · 2024 · {EVENTS_BY_DATE.length} <Text v={UI.events} lang={one(lang)} />
              </p>
            </div>
            {site.bilingual && (
              <div className="cl-langs" role="radiogroup" aria-label={site.t('language.choose')}>
                {LANGS.map(([id, label]) => (
                  <button key={id} type="button" role="radio" aria-checked={lang === id} className={lang === id ? 'is-active' : undefined} onClick={() => setLang(id)} lang={id === 'ta' ? 'ta' : undefined}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* the index stays in place behind a chosen date, so its scroll is kept */}
          <div className="cl-step" hidden={!!event}>
            <Index lang={lang} category={category} onCategory={setCategory} onOpen={(e) => choose(e)} onOpenBook={onOpenBook} rowRefs={rowRefs} />
          </div>

          {event && shown && (
            <div className="cl-step cl-step-date">
              <button ref={backRef} type="button" className="cl-back" onClick={back}>
                <ArrowLeft size={16} aria-hidden="true" />
                <Text v={UI.back} lang={lang} />
              </button>
              <div className="cl-focus">
                <div className="cl-side">
                  <MonthGrid shown={shown} onShown={setShown} event={event} lang={lang} onPickDay={pickDay} picked={picked?.day} />
                  {picked && (
                    <div className="cl-choose">
                      <p>
                        <Text v={both((l) => `${picked.day} ${CAL_MONTHS[l][shown.month]} ${shown.year}`)} lang={lang} />
                      </p>
                      <ul>
                        {picked.events.map((e) => (
                          <li key={e.id}>
                            <button type="button" className={e.id === event.id ? 'is-active' : undefined} aria-pressed={e.id === event.id} onClick={() => choose(e, { keepMonth: true })}>
                              <Text v={e.title} lang={lang} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <DetailCard key={event.id} event={event} lang={lang} onEnlarge={setEnlarged} />
              </div>
            </div>
          )}
        </div>
      </motion.section>
      <button ref={closeRef} type="button" className="nx-close" onClick={onClose} aria-label={site.t('calendar.close')}>
        <X size={20} aria-hidden="true" />
      </button>
      {event && enlarged !== null && <Lightbox photos={event.photos} index={enlarged} lang={lang} onIndex={setEnlarged} onClose={() => setEnlarged(null)} />}
    </motion.div>
  )
}
