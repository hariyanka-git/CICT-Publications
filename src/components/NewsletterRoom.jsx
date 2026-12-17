import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpenText, ChevronDown, Download, Search, X } from 'lucide-react'
import { LATEST, NEWSLETTERS, SORTS, downloadIssue, findNewsletters } from '../data/newsletters'
import { playSFX } from '../utils/AudioManager'
import NewsletterReader from './NewsletterReader'
import { roomById } from '../data/rooms'
import { useLanguage } from '../context/LanguageContext'
import './NewsletterRoom.css'

/*
 * The Newsletter room (செய்திமடல்): the institute's newsletters on an
 * illuminated mahogany bookcase, built on its design reference
 * (public/ui/CICT Newsletter Gallery_ 18 Heritage Volumes.png, 1671 × 941):
 *
 *   1. the stage: the reference with its live parts erased: the carved gateway
 *      and pillars, the parchment wall with the Kallanai and gopuram drawings,
 *      the hanging lamps, the two banners, the bookcase with its spotlit empty
 *      slots, the marble floor, the vase, the still life and the lectern
 *      (public/ui/newsletter/backdrop.jpg, by npm run extract:newsletter)
 *   2. the lamps' flames, flickering
 *   3. the header, set live in type
 *   4. the shelf: its toolbar (count, search, sort) and the 18 covers, each cut
 *      from the reference, standing in the slots in the order chosen
 *   5. the lectern's open book: the latest issue
 *
 * The stage is a box the size of the reference, fitted to the room's height
 * (cropping a little of the pillars on narrower screens), measured in the
 * reference's pixels. On a narrow screen the room becomes a scrolling page.
 * A cover, or the lectern, opens the issue in the reader.
 */

// the shelf slots, from the build script: [x0, y0, x1, y1] in reference px
const SLOTS = [
  [351, 382, 449, 530], [464, 382, 561, 530], [576, 382, 674, 530], [689, 382, 785, 530], [799, 382, 895, 530], [912, 382, 1006, 530], [1020, 382, 1116, 530], [1131, 382, 1226, 530], [1244, 382, 1341, 530],
  [352, 556, 449, 707], [466, 556, 559, 707], [578, 556, 672, 707], [689, 556, 785, 707], [800, 556, 896, 707], [911, 556, 1007, 707], [1022, 556, 1118, 707], [1136, 556, 1229, 707], [1246, 556, 1342, 707],
]
const FLAMES = [[278, 193], [321, 194], [357, 194], [1313, 194], [1351, 194], [1393, 194]]
const COMPACT_BELOW = 760 // px of room width

const px = (n) => `calc(var(--u) * ${n})`
const box = ([x0, y0, x1, y1]) => ({ left: px(x0), top: px(y0), width: px(x1 - x0), height: px(y1 - y0) })

// the room's width, to choose between the stage and the scrolling page
function useCompact(ref) {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return compact
}

// An open book in maroon line art, tilted, its pages ruled (the title's emblem)
function TitleBook() {
  return (
    <svg className="nl-title-book" viewBox="0 0 110 100" aria-hidden="true">
      <g transform="rotate(-8 55 50)">
        <path className="cover" d="M8 26L52 22L55 92L12 96Z M58 22L102 18L98 88L55 92Z" />
        <path className="leaf" d="M12 22C26 15 42 15 54 21L55 86C43 80 27 80 15 86Z M98 15C84 9 68 11 56 21L55 86C67 79 83 78 95 82Z" />
        <path className="lines" d="M21 33C30 29 40 29 47 33M21 42C30 38 40 38 47 42M21 51C30 47 40 47 47 51M21 60C30 56 40 56 47 60M21 69C30 65 40 65 47 69M63 30C71 26 80 25 88 27M63 39C71 35 80 34 88 36M63 48C71 44 80 43 88 45M63 57C71 53 80 52 88 54M63 66C71 62 80 61 88 63" />
      </g>
    </svg>
  )
}

function Header() {
  const { t, tr, bilingual, textLang } = useLanguage()
  return (
    <header className="nl-head">
      <p className="nl-row nl-org-ta" style={{ '--y': 87 }} lang="ta">
        செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்
      </p>
      <p className="nl-row nl-org-en" style={{ '--y': 113 }} lang={textLang}>
        {bilingual ? 'Central Institute of Classical Tamil' : t('brand.institute')}
      </p>
      <p className="nl-row nl-ruled nl-kicker" style={{ '--y': 156 }}>
        <span className="nl-rule" aria-hidden="true" />
        {t('landing.subtitle')}
        <span className="nl-rule" aria-hidden="true" />
      </p>
      <h2 className="nl-row nl-title" style={{ '--y': 214 }}>
        <TitleBook />
        <span lang="ta">செய்திமடல்</span>
        <span className="nl-sr"> · {tr(roomById('newsletter'))}</span>
      </h2>
      <p className="nl-row nl-ruled nl-sub" style={{ '--y': 261 }} aria-hidden="true">
        <span className="nl-rule is-short" />
        <span className="nl-diamond" />
        {tr(roomById('newsletter'))}
        <span className="nl-diamond" />
        <span className="nl-rule is-short" />
      </p>
    </header>
  )
}

// count · search · sort: the bar across the top of the bookcase
function Toolbar({ count, query, onQuery, sort, onSort }) {
  const { t, tr, bilingual } = useLanguage()
  const sortLabel = tr(SORTS.find((s) => s.id === sort))
  return (
    <div className="nl-toolbar">
      <p className="nl-count">
        <BookOpenText className="nl-count-icon" strokeWidth={1.4} aria-hidden="true" />
        <span role="status">
          {t('newsletter.all', { count })}
        </span>
      </p>
      <label className="nl-search">
        <Search className="nl-search-icon" strokeWidth={2} aria-hidden="true" />
        <span className="nl-sr">{t('newsletter.search')}</span>
        <input type="search" value={query} placeholder={t('newsletter.searchPlaceholder')} onChange={(e) => onQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && query && (e.stopPropagation(), onQuery(''))} />
        {query && (
          <button type="button" className="nl-search-clear" onClick={() => onQuery('')} aria-label={t('newsletter.clear')}>
            <X strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </label>
      <label className="nl-sort">
        <span className="nl-sort-text" aria-hidden="true">
          {t('newsletter.sortBy')} <span>{sortLabel}</span>
        </span>
        <span className="nl-sr">{t('newsletter.sort')}</span>
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {bilingual ? `${s.en} · ${s.ta}` : tr(s)}
            </option>
          ))}
        </select>
        <ChevronDown className="nl-sort-chevron" strokeWidth={1.8} aria-hidden="true" />
      </label>
    </div>
  )
}

function Cover({ issue, style, onOpen }) {
  const { tr, bilingual } = useLanguage()
  return (
    <button type="button" className="nl-cover" style={style} onClick={() => onOpen(issue.id)} aria-label={`${tr(issue.label)} — ${tr(issue.title)}`} title={`${tr(issue.label)} · ${bilingual ? issue.title.ta : tr(issue.title)}`}>
      <img src={issue.cover} alt="" draggable="false" />
    </button>
  )
}

function Empty({ query, onClear }) {
  const { t, bilingual } = useLanguage()
  return (
    <div className="nl-empty">
      <p>
        {t('newsletter.noMatch', { query })}
        {bilingual && <span lang="ta">பொருந்தும் இதழ் இல்லை</span>}
      </p>
      <button type="button" className="nl-empty-btn" onClick={onClear}>
        {t('newsletter.showAll')}
      </button>
    </div>
  )
}

export default function NewsletterRoom({ onRead }) {
  const { t, tr, pair } = useLanguage()
  const [latestTitle, latestTitleTa] = pair(LATEST.title)
  // "Latest issue · Vol. 18 — title": the Tamil title in Tamil & English, else the title translated
  const latest = (
    <>
      {t('newsletter.latest')} · {tr(LATEST.label)} — {latestTitleTa ? <span lang="ta">{latestTitleTa}</span> : latestTitle}
    </>
  )
  const rootRef = useRef(null)
  const compact = useCompact(rootRef)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('volume')
  const [openId, setOpenId] = useState(null)
  const shown = useMemo(() => findNewsletters(query, sort), [query, sort])
  const open = (id) => {
    playSFX('click')
    setOpenId(id)
  }
  const toolbar = <Toolbar count={shown.length} query={query} onQuery={setQuery} sort={sort} onSort={setSort} />
  const empty = shown.length === 0 && <Empty query={query} onClear={() => setQuery('')} />

  return (
    <section ref={rootRef} className={`nl${compact ? ' is-compact' : ''}`} aria-label={t('newsletter.room')}>
      {compact ? (
        <div className="nl-page">
          <Header />
          {toolbar}
          {empty}
          <ul className="nl-grid">
            {shown.map((v) => (
              <li key={v.id} className="nl-grid-item">
                <Cover issue={v} onOpen={open} />
                {/* straight to the file, without opening the issue */}
                <button
                  type="button"
                  className="nl-cover-download"
                  onClick={(e) => {
                    e.stopPropagation()
                    playSFX('click')
                    downloadIssue(v.pdf)
                  }}
                  aria-label={t('newsletter.download', { label: tr(v.label), file: v.pdf.downloadName })}
                >
                  <Download size={13} aria-hidden="true" /> PDF
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="nl-featured" onClick={() => open(LATEST.id)}>
            <img src="/ui/newsletter/newsletter-lectern.png" alt="" />
            <span>{latest}</span>
          </button>
        </div>
      ) : (
        <div className="nl-stage">
          <img className="nl-backdrop" src="/ui/newsletter/backdrop.jpg" alt="" draggable="false" />
          {FLAMES.map(([x, y], i) => (
            <span key={i} className="nl-flame" style={{ left: px(x), top: px(y), animationDelay: `${-i * 0.43}s` }} aria-hidden="true" />
          ))}
          <Header />
          {toolbar}
          {shown.map((v, i) => (
            <Cover key={v.id} issue={v} style={box(SLOTS[i])} onOpen={open} />
          ))}
          {empty}
          <button type="button" className="nl-lectern" onClick={() => open(LATEST.id)} aria-label={t('newsletter.openLatest', { label: tr(LATEST.label), title: tr(LATEST.title) })}>
            <span className="nl-lectern-tag">{latest}</span>
          </button>
        </div>
      )}

      {openId && <NewsletterReader issues={NEWSLETTERS} id={openId} onChange={setOpenId} onClose={() => setOpenId(null)} onRead={onRead} />}
    </section>
  )
}
