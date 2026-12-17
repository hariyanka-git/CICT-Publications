import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ExternalLink, X } from 'lucide-react'
import {
  ACHIEVEMENTS_HEADER as HEADER,
  ACHIEVEMENT_GROUPS,
  ACHIEVEMENT_ITEMS,
  OVERVIEW_ID,
  OVERVIEW_TITLE,
  SHOWN_ACHIEVEMENTS,
  achievementsIn,
  isOverview,
  overviewGroup,
  plainTitle,
} from '../data/achievementsData'
import { useLanguage } from '../context/LanguageContext'
import ListenButtons from './ListenButtons'
import './AchievementModal.css'

const CLOSE_MS = 240

// Thiruvalluvar seated with palm leaf and stylus, in outline, as a faint glow
// at the figures banner's right edge.
function Valluvar() {
  return (
    <svg className="am-stats-valluvar" viewBox="0 0 200 240" aria-hidden="true">
      <ellipse cx="100" cy="30" rx="10" ry="9" />
      <ellipse cx="100" cy="60" rx="19" ry="22" />
      <path d="M82 66c2 22 10 40 18 48 8-8 16-26 18-48" />
      <path d="M88 92c-18 2-32 10-36 28l-6 50M112 92c18 2 32 10 36 28l6 50M88 92l40 64" />
      <path d="M50 140c8 18 24 26 44 26M148 122l4 28-22-24M130 126l-12-26" />
      <path d="M68 168h72l-5 7H73Z" />
      <path d="M34 182c20-14 44-18 66-18s46 4 66 18c-16 14-42 20-66 20s-50-6-66-20Z" />
      <path d="M26 214h148" />
    </svg>
  )
}

// A UI string's heading, with its Tamil beneath in the bilingual layout.
function Heading({ id, k, className }) {
  const { t, tTa, bilingual } = useLanguage()
  const ta = bilingual ? tTa(k) : null
  return (
    <h3 id={id} className={className}>
      {t(k)}
      {ta && ta !== t(k) && (
        <span className="am-heading-ta" lang="ta">
          {ta}
        </span>
      )}
    </h3>
  )
}

// An achievement's counts, as the gold-on-ink banner.
function Figures({ figures }) {
  const { bilingual, tr, textLang } = useLanguage()
  return (
    <section className="am-stats" aria-labelledby="am-figures-title">
      <Valluvar />
      <Heading id="am-figures-title" k="achievements.figures" className="am-stats-title" />
      <ul className="am-stats-grid">
        {figures.map(({ count, en, ta }) => (
          <li key={`${count}-${en}`}>
            <strong className="am-stat-count">{count}</strong>
            {bilingual ? (
              <>
                <span className="am-stat-ta" lang="ta">
                  {ta}
                </span>
                {en !== ta && <span className="am-stat-en">{en}</span>}
              </>
            ) : (
              <span className="am-stat-ta" lang={textLang}>
                {tr({ en, ta })}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

// An achievement's key facts: one per line, the Tamil under the English in the
// bilingual layout.
function Details({ details }) {
  const { bilingual, tr, textLang } = useLanguage()
  return (
    <section className="am-details" aria-labelledby="am-details-title">
      <Heading id="am-details-title" k="achievements.details" />
      <ul>
        {details.map(({ en, ta }) => (
          <li key={en}>
            {bilingual ? (
              <>
                <span>{en}</span>
                <span lang="ta">{ta}</span>
              </>
            ) : (
              <span lang={textLang}>{tr({ en, ta })}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

// The institute's own exhibition panel for the achievement, opening full size.
function Panel({ src, alt }) {
  const { t } = useLanguage()
  return (
    <figure className="am-panel">
      <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${t('achievements.openPanel')}: ${alt}`}>
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      </a>
      <figcaption>
        {t('achievements.panel')} ·{' '}
        <a href={src} target="_blank" rel="noopener noreferrer">
          {t('achievements.openPanel')} <ExternalLink size={13} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
}

function Paragraph({ text }) {
  const { bilingual, tr, textLang } = useLanguage()
  return bilingual ? (
    <div className="am-columns">
      <section aria-label="English">
        <h3>English</h3>
        <p>{text.en}</p>
      </section>
      <section aria-label="தமிழ்" lang="ta">
        <h3>தமிழ்</h3>
        <p>{text.ta}</p>
      </section>
    </div>
  ) : (
    <p className="am-single" lang={textLang}>
      {tr(text)}
    </p>
  )
}

function IndexList({ items, onSelect }) {
  const { pair } = useLanguage()
  return (
    <ul className="am-index">
      {items.map((a) => {
        const [en, ta] = pair(plainTitle(a.title))
        return (
          <li key={a.id}>
            <button type="button" onClick={() => onSelect(a.id)}>
              <strong>{en}</strong>
              {ta && <span lang="ta">{ta}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// The kiosk's "Explore Achievements" (OVERVIEW_ID): the institute's introduction and
// every achievement, by area. A tile's own area (`group:<id>`): its lead and its
// achievements, with a way back to all of them.
function Overview({ id, onSelect }) {
  const { t, pair } = useLanguage()
  const group = overviewGroup(id)
  const [title, titleTa] = pair(group ? group.label : OVERVIEW_TITLE)
  return (
    <>
      <h2 id="am-title">{title}</h2>
      {titleTa && (
        <p className="am-title-ta" lang="ta">
          {titleTa}
        </p>
      )}
      <Paragraph text={group ? group.lead : HEADER.introduction} />
      {group ? (
        <>
          <IndexList items={achievementsIn(group.id)} onSelect={onSelect} />
          <button type="button" className="am-back" onClick={() => onSelect(OVERVIEW_ID)}>
            <ArrowLeft size={16} aria-hidden="true" /> {t('achievements.all')}
          </button>
        </>
      ) : (
        ACHIEVEMENT_GROUPS.map((g) => {
          const [label, labelTa] = pair(g.label)
          const items = achievementsIn(g.id)
          return (
            <section key={g.id} className="am-group" aria-label={label}>
              <h3>
                {label}
                {labelTa && (
                  <span className="am-heading-ta" lang="ta">
                    {labelTa}
                  </span>
                )}
                <small>{t('achievements.count', { n: items.length })}</small>
              </h3>
              <IndexList items={items} onSelect={onSelect} />
            </section>
          )
        })
      )}
    </>
  )
}

function AchievementModal({ item, onClose, onSelect }) {
  const { t, tr, pair } = useLanguage()
  const [bannerTitle, bannerTitleTa] = pair(HEADER.title)
  const [tagline, taglineTa] = pair(HEADER.tagline)
  const overview = isOverview(item.id)
  const [title, titleTa] = overview ? [] : pair(plainTitle(item.title))
  const [achievement, achievementTa] = pair(item.achievement)
  const group = !overview && ACHIEVEMENT_GROUPS.find((g) => g.id === item.group)
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const closing = useRef(null)

  const close = useCallback(() => {
    if (closing.current) return
    setOpen(false)
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    closing.current = setTimeout(onClose, still ? 0 : CLOSE_MS)
  }, [onClose])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true))
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      } else if (e.key === 'Tab') {
        // keep the keyboard inside the dialog
        const stops = panelRef.current?.querySelectorAll('button, a[href], summary, [tabindex="0"]')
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
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(closing.current)
      window.removeEventListener('keydown', onKey, true)
      opener?.focus?.({ preventScroll: true })
    }
  }, [close])

  return (
    <div className={`am-layer${open ? ' is-open' : ''}`} onClick={(e) => e.target === e.currentTarget && close()}>
      <section ref={panelRef} className="am-card" role="dialog" aria-modal="true" aria-labelledby="am-title">
        <button ref={closeRef} type="button" className="am-close" onClick={close} aria-label={t('common.close')}>
          <X size={20} aria-hidden="true" />
        </button>
        <header className="am-banner">
          <img src="/cict-logo.png" alt="" width="68" height="68" />
          <div>
            <p className="am-banner-title">{bannerTitle}</p>
            {bannerTitleTa && (
              <p className="am-banner-ta" lang="ta">
                {bannerTitleTa}
              </p>
            )}
            <p className="am-tagline">{tagline}</p>
            {taglineTa && (
              <p className="am-tagline" lang="ta">
                {taglineTa}
              </p>
            )}
          </div>
        </header>

        <div className="am-body" tabIndex={0}>
          <div className="am-content">
            {overview ? (
              <Overview id={item.id} onSelect={onSelect} />
            ) : (
              <>
                {group && (
                  <button type="button" className="am-crumb" onClick={() => onSelect(`group:${group.id}`)}>
                    <ArrowLeft size={14} aria-hidden="true" /> {tr(group.label)}
                  </button>
                )}
                <h2 id="am-title">{title}</h2>
                {titleTa && (
                  <p className="am-title-ta" lang="ta">
                    {titleTa}
                  </p>
                )}
                <ListenButtons kind="achievements" id={item.id} />
                {item.achievement && (
                  <div className="am-achievement">
                    <p>{achievement}</p>
                    {achievementTa && <p lang="ta">{achievementTa}</p>}
                  </div>
                )}

                {item.figures?.length > 0 && <Figures figures={item.figures} />}

                {item.description ? (
                  <Paragraph text={item.description} />
                ) : (
                  !item.figures && <p className="am-pending">{t('achievements.pending')}</p>
                )}

                {item.details?.length > 0 && <Details details={item.details} />}

                {item.link && (
                  <a className="am-link" href={item.link.href} target="_blank" rel="noopener noreferrer">
                    {tr(item.link.label)} <ExternalLink size={15} aria-hidden="true" />
                  </a>
                )}

                {item.slide && <Panel src={item.slide} alt={tr(plainTitle(item.title))} />}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

// The popup for an id: an achievement, the overview, or an area's overview.
function itemFor(id) {
  if (isOverview(id)) return { id }
  return ACHIEVEMENT_ITEMS.find((a) => a.id === id)
}

/**
 * The Achievements room's page side: the selected achievement's popup, and a list of
 * the achievements as real buttons. Over the 3D room the list stays out of sight, there
 * for keyboards and screen readers (the scene is hidden from them), and each button
 * shows when it has focus. Without WebGL the list is the room.
 */
export default function AchievementsRoomView({ flat, selectedId, onSelect, onClose }) {
  const { tr, pair } = useLanguage()
  const item = itemFor(selectedId)
  return (
    <>
      <nav className={flat ? 'am-page' : 'am-hidden'} aria-label={tr(HEADER.title)}>
        <ul>
          {SHOWN_ACHIEVEMENTS.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => onSelect(a.id)}>
                <strong>{pair(plainTitle(a.title))[0]}</strong>
                {pair(plainTitle(a.title))[1] && <span lang="ta">{pair(plainTitle(a.title))[1]}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {item && <AchievementModal key={item.id} item={item} onClose={onClose} onSelect={onSelect} />}
    </>
  )
}
