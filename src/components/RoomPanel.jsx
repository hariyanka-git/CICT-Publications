import { useState } from 'react'
import { ChevronDown, ChevronUp, DoorOpen, Maximize2, Minimize2 } from 'lucide-react'
import BooksPanel from './BooksPanel'
import InfoPanel from './InfoPanel'
import RecordSections from './RecordSections'
import { roomById } from '../data/rooms'
import { BOOKS_RECORD } from '../data/chemmozhi2024'
import { TIMELINE, TIMELINE_INTRO, TIMELINE_LEGACY, yearOf } from '../data/timeline'
import { useLanguage } from '../context/LanguageContext'

// The panel's views, as a row of tabs
function Tabs({ label, views, view, onView }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {views.map(([id, text]) => (
        <button key={id} type="button" role="tab" aria-selected={view === id} className={view === id ? 'active' : undefined} onClick={() => onView(id)}>
          {text}
        </button>
      ))}
    </div>
  )
}

// each room's introduction: the interface strings panel.intro.<room>
const INTRO = { timeline: true, books: true, braille: true }

// The Timeline, "CICT — A Journey Through Time": its heading, every milestone in order
// (choosing one opens it as the wall's cards do) and "Continuing the Legacy"
function TimelineBody({ focusId, onFocus }) {
  const { pair, tr } = useLanguage()
  const [title, titleTa] = pair(TIMELINE_INTRO.title)
  const [tagline, taglineTa] = pair(TIMELINE_INTRO.tagline)
  const [legacy, legacyTa] = pair(TIMELINE_LEGACY.title)
  const [legacyText, legacyTextTa] = pair(TIMELINE_LEGACY.text)
  return (
    <div className="tl-scroll">
      <header className="tl-intro">
        <h3>{title}</h3>
        {titleTa && <p lang="ta" className="tl-intro-ta">{titleTa}</p>}
        <p className="tl-tagline">{tagline}</p>
        {taglineTa && <p lang="ta" className="tl-tagline">{taglineTa}</p>}
      </header>
      <ol className="tl-list">
        {TIMELINE.map((m) => (
          <li key={m.id}>
            <button type="button" className={`tl-list-item${focusId === m.id ? ' is-current' : ''}`} onClick={() => onFocus(m.id)} aria-current={focusId === m.id ? 'true' : undefined}>
              <span className="tl-list-year">{yearOf(m)}</span>
              <span className="tl-list-text">
                <span>{pair(m.label)[0]}</span>
                {pair(m.label)[1] && <span lang="ta">{pair(m.label)[1]}</span>}
              </span>
              <span className="tl-list-period">{tr(m.date)}</span>
            </button>
          </li>
        ))}
      </ol>
      <section className="tl-legacy" aria-label={legacy}>
        <h3>{legacy}</h3>
        {legacyTa && <p lang="ta" className="tl-legacy-title-ta">{legacyTa}</p>}
        <p>{legacyText}</p>
        {legacyTextTa && <p lang="ta">{legacyTextTa}</p>}
      </section>
    </div>
  )
}

// The Books room: the catalogue, and 2024's releases and apps
function BooksBody({ bookQuery, focusId, onFocus, onRead }) {
  const { t } = useLanguage()
  const [view, setView] = useState('catalogue')
  // a book picked on the shelf shows in the catalogue
  const shown = focusId ? 'catalogue' : view
  return (
    <>
      <Tabs
        label={t('panel.booksViews')}
        views={[
          ['catalogue', t('books.catalogue')],
          ['record', t('panel.booksRecord')],
        ]}
        view={shown}
        onView={setView}
      />
      {shown === 'catalogue' ? (
        <BooksPanel tabs={['catalogue']} initialQuery={bookQuery} selectedId={focusId} onSelect={onFocus} onRead={onRead} bookDetails />
      ) : (
        <RecordSections sections={BOOKS_RECORD} />
      )}
    </>
  )
}

// The Braille room: the titles on the shelf, and the collection's record
// The Braille room: the list of Braille editions; each opens with its name, a short
// summary and its details. (The "Collection & outreach" record tab was removed at the
// user's request, 2026-11-20.)
function BrailleBody({ focusId, onFocus, onRead }) {
  const { t } = useLanguage()
  return <BooksPanel tabs={['braille']} selectedId={focusId} onSelect={onFocus} onRead={onRead} searchLabel={t('books.searchBraille')} />
}

/**
 * The reading panel for the room the visitor is standing in. `focusId` is the
 * item picked in the room (or in the panel); it is shared with the 3D scene.
 */
export default function RoomPanel({ room, focusId, onFocus, onRead, onHallway, bookQuery }) {
  const { t, pair, textLang } = useLanguage()
  const [wide, setWide] = useState(false)
  // the Timeline's gallery wall and the Books and Braille rooms' shelves fill
  // the whole back wall, so their panels start folded down to the title bar;
  // one click opens the list
  const [foldedByVisitor, setCollapsed] = useState(room === 'timeline' || room === 'books' || room === 'braille' || room === 'achievements' || room === 'news')
  // picking a Braille volume or an achievement opens the panel for its details
  const showingPick = (room === 'braille' || room === 'achievements') && !!focusId
  const collapsed = foldedByVisitor && !showingPick
  const [name, nameTa] = pair(roomById(room))
  const canWiden = room === 'books' || room === 'braille'
  return (
    <aside className={`room-panel glass${wide ? ' is-wide' : ''}${collapsed ? ' is-collapsed' : ''}`} aria-labelledby="room-title">
      <header className="room-head">
        <div>
          <h2 id="room-title" lang={textLang}>{name}</h2>
          {nameTa && (
            <p className="room-tamil" lang="ta">
              {nameTa}
            </p>
          )}
        </div>
        <div className="room-head-tools">
          {canWiden && !collapsed && (
            <button type="button" className="tool sm wide-btn" onClick={() => setWide((w) => !w)} aria-pressed={wide} aria-label={wide ? t('panel.narrow') : t('panel.widen')}>
              {wide ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
            </button>
          )}
          <button type="button" className="tool sm" onClick={() => {
              if (showingPick) onFocus(null)
              setCollapsed(!collapsed)
            }} aria-expanded={!collapsed} aria-label={collapsed ? t('panel.show') : t('panel.hide')}>
            {collapsed ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>
      </header>
      {!collapsed && (
        <>
          {INTRO[room] && <p className="room-intro">{t(`panel.intro.${room}`)}</p>}
          <div className="room-body">
            {room === 'timeline' && <TimelineBody focusId={focusId} onFocus={onFocus} />}
            {room === 'books' && <BooksBody key={bookQuery} bookQuery={bookQuery} focusId={focusId} onFocus={onFocus} onRead={onRead} />}
            {room === 'braille' && <BrailleBody focusId={focusId} onFocus={onFocus} onRead={onRead} />}
            {(room === 'achievements' || room === 'news' || room === 'about') && <InfoPanel room={room} focusId={focusId} onFocus={onFocus} />}
          </div>
          <footer className="room-foot">
            <button type="button" className="pill-btn" onClick={onHallway}>
              <DoorOpen size={16} aria-hidden="true" /> {t('panel.toHallway')}
            </button>
          </footer>
        </>
      )}
    </aside>
  )
}
