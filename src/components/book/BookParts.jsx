import { memo } from 'react'
import { ROOMS } from '../../data/rooms'
import { useLanguage } from '../../context/LanguageContext'
import { PAGE_CLIP, pageOutline } from './bookLayout'

/* ---------- gold and ink ornaments ---------- */

// The shared gradients, drawn once at the top of the reader.
export function OrnamentDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="bk-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe6a8" />
          <stop offset="0.3" stopColor="#c9963f" />
          <stop offset="0.55" stopColor="#f3d27f" />
          <stop offset="0.8" stopColor="#8d6220" />
          <stop offset="1" stopColor="#e6bf68" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// A lotus seen from the side; petals from a shared curve.
export function Lotus({ className, stroke = 'currentColor' }) {
  return (
    <svg className={className} viewBox="0 0 48 30" fill="none" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 3C29 9 29 18 24 25C19 18 19 9 24 3Z" />
      <path d="M24 25C29 21 34 14 35 8C30 10 26 14 25 17M24 25C19 21 14 14 13 8C18 10 22 14 23 17" />
      <path d="M24 26C31 26 40 21 45 14C40 13 36 15 33 18M24 26C17 26 8 21 3 14C8 13 12 15 15 18" />
      <path d="M12 28H36" />
    </svg>
  )
}

function Rule() {
  return (
    <svg className="bk-rule-art" viewBox="0 0 320 22" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M6 11H122M198 11H314" strokeWidth=".9" />
      <path d="M160 3C166 7 166 15 160 19C154 15 154 7 160 3Z" strokeWidth="1.1" />
      <path d="M160 19C168 18 176 13 178 7C173 7 168 10 166 13M160 19C152 18 144 13 142 7C147 7 152 10 154 13" strokeWidth="1" />
      <path d="M122 11C128 6 136 7 137 11C136 15 128 16 122 11ZM198 11C192 6 184 7 183 11C184 15 192 16 198 11Z" strokeWidth=".9" />
    </svg>
  )
}

// A scroll of leaves for a page's corner, its stem along both edges.
function Flourish({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path d="M2 98V8Q2 2 8 2H98" strokeWidth="1.1" />
      <path d="M8 76V14Q8 8 14 8H76" strokeWidth=".6" />
      <path d="M14 14C34 18 44 30 46 48C36 48 28 42 26 34C34 34 38 40 37 44" strokeWidth="1.2" />
      <path d="M14 14C18 34 30 44 48 46" strokeWidth=".9" />
      <path d="M46 48C54 52 58 60 58 68C52 66 48 60 46 48ZM48 46C52 54 60 58 68 58C66 52 60 48 48 46Z" strokeWidth="1" />
      <path d="M30 14C40 10 52 12 60 20C52 24 40 22 30 14ZM14 30C10 40 12 52 20 60C24 52 22 40 14 30Z" strokeWidth="1" />
      <path d="M60 20C68 18 76 20 82 26M20 60C18 68 20 76 26 82" strokeWidth=".8" />
    </svg>
  )
}

function BrassCorner({ className }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
      <path d="M2 78V10Q2 2 10 2H78C78 12 70 16 62 15C60 26 50 28 42 25C44 34 36 44 26 42C28 50 26 60 15 62C16 70 12 78 2 78Z" fill="url(#bk-brass)" stroke="#5e3f12" strokeWidth="1.5" />
      <path d="M10 56V14Q10 10 14 10H56" fill="none" stroke="#6d4a16" strokeWidth="1.4" />
      <path d="M18 18C26 20 30 24 32 32C24 30 20 26 18 18Z" fill="#7a5219" />
      <circle cx="12" cy="12" r="2.6" fill="#fff0c4" stroke="#6d4a16" />
    </svg>
  )
}

function Clasp({ className }) {
  return (
    <svg className={className} viewBox="0 0 70 130" aria-hidden="true">
      <path d="M8 18Q8 6 22 10L38 16Q44 20 44 34L46 48C60 52 68 58 68 65C68 72 60 78 46 82L44 96Q44 110 38 114L22 120Q8 124 8 112Z" fill="url(#bk-brass)" stroke="#5e3f12" strokeWidth="1.5" />
      <path d="M16 24V106M26 22V108" stroke="#6d4a16" strokeWidth="1.3" fill="none" />
      <circle cx="46" cy="65" r="8" fill="#8d6220" stroke="#fbe6a8" strokeWidth="1.5" />
      <path d="M46 57C50 60 50 70 46 73C42 70 42 60 46 57Z" fill="#fbe6a8" />
      <circle cx="16" cy="16" r="2.4" fill="#fff0c4" />
      <circle cx="16" cy="114" r="2.4" fill="#fff0c4" />
    </svg>
  )
}

/* ---------- the book's body ---------- */

const LAYERS = 12

// The stack of pages under the top sheet, each sheet's edge showing beyond the last.
const PageStack = memo(function PageStack({ side }) {
  return (
    <svg className="bk-stack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: LAYERS }, (_, i) => {
        const depth = LAYERS - i
        const points = pageOutline(side, depth * 0.2, depth * 0.2)
          .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
          .join(' ')
        return <polygon key={i} points={points} fill={i % 2 ? '#e7d4a6' : '#c9ae78'} stroke="#8d6f3f" strokeWidth=".6" vectorEffect="non-scaling-stroke" />
      })}
    </svg>
  )
})

// The board under one half of the book, with its brass fittings and its stack of pages.
export const BookBoard = memo(function BookBoard({ side, stack = true }) {
  return (
    <>
      <div className={`bk-board is-${side}`}>
        <span className="bk-board-line" />
        <BrassCorner className="bk-corner is-top" />
        <BrassCorner className="bk-corner is-bottom" />
        <Clasp className="bk-clasp" />
      </div>
      {stack && <PageStack side={side} />}
    </>
  )
})

// The closed book's front.
export const CoverFront = memo(function CoverFront() {
  return (
    <div className="bk-cover-front">
      <span className="bk-board-line" />
      <span className="bk-board-line is-inner" />
      <BrassCorner className="bk-corner is-top is-spine" />
      <BrassCorner className="bk-corner is-bottom is-spine" />
      <BrassCorner className="bk-corner is-top" />
      <BrassCorner className="bk-corner is-bottom" />
      <div className="bk-cover-title">
        <img src="/cict-logo.png" alt="" width="96" height="96" />
        <Rule />
        <CoverNames />
        <Lotus className="bk-cover-lotus" />
      </div>
    </div>
  )
})

// the institute's name on the cover: English and Tamil, or the site's language and Tamil
function CoverNames() {
  const { t, bilingual } = useLanguage()
  return (
    <>
      <p>{bilingual ? 'Central Institute of Classical Tamil' : t('brand.institute')}</p>
      <p lang="ta">செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்</p>
    </>
  )
}

/* ---------- a page's content ---------- */

function Block({ block, lang, onNavigate }) {
  const { t, tr } = useLanguage()
  switch (block.type) {
    case 'crest':
      return <img className="bk-crest" src="/cict-logo.png" alt={t('book.emblem')} />
    case 'title':
      return <h2 className="bk-title">{block.text}</h2>
    case 'tagline':
      return <p className="bk-tagline">{block.text}</p>
    case 'rule':
      return <Rule />
    case 'ribbon':
      return (
        <h3 className="bk-ribbon">
          <span>{block.text}</span>
        </h3>
      )
    case 'heading':
      return <h4 className="bk-heading">{block.text}</h4>
    case 'text':
      return <p className="bk-text">{block.text}</p>
    case 'event':
      return (
        <p className="bk-event">
          <strong>{block.date}</strong>
          <span>{block.text}</span>
        </p>
      )
    case 'rooms':
      return (
        <div className="bk-rooms">
          {ROOMS.filter((r) => r.id !== 'about').map((r) => (
            <button key={r.id} type="button" onClick={() => onNavigate(r.id)}>
              {lang === 'ta' ? r.ta : tr(r)}
            </button>
          ))}
        </div>
      )
    default:
      return null
  }
}

export function BlockShell({ block, lang, onNavigate }) {
  if (block.type === 'figure') {
    return (
      <div className="bk-figure">
        <img src={block.src} alt="" />
      </div>
    )
  }
  return (
    <div className="bk-block">
      <Block block={block} lang={lang} onNavigate={onNavigate} />
    </div>
  )
}

// One printed page. `page` is { lang, blocks }; without one it's a blank leaf,
// with a small lotus unless it's the back of a page turning (`plain`).
export const BookPage = memo(function BookPage({ page, side, plain, onNavigate }) {
  return (
    <div className={`bk-page is-${side}`} style={{ clipPath: PAGE_CLIP[side] }}>
      <Flourish className="bk-flourish is-a" />
      <Flourish className="bk-flourish is-b" />
      <Flourish className="bk-flourish is-c" />
      <Flourish className="bk-flourish is-d" />
      {page ? (
        <div className="bk-body" lang={page.lang}>
          {page.blocks.map((block, i) => (
            <BlockShell key={i} block={block} lang={page.lang} onNavigate={onNavigate} />
          ))}
        </div>
      ) : (
        !plain && <Lotus className="bk-tailpiece" />
      )}
      <span className="bk-page-shade" />
    </div>
  )
})
