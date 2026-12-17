import { useEffect, useRef, useState } from 'react'
import { Calendar, ExternalLink, FileText, X } from 'lucide-react'
import { ABOUT_RECORD, AUDIO_RECORD, RECORD_SOURCE } from '../data/chemmozhi2024'
import { useLanguage } from '../context/LanguageContext'
import ListenButtons from './ListenButtons'
import './RecordSections.css'

// A room's record: its sections, or tabs of them ({ id, label, sections, source }).
const ROOM_RECORDS = { about: ABOUT_RECORD, audio: AUDIO_RECORD }
const ROOM_GROUPS = {}

// The institute's record (data/chemmozhi2024.js) as
// bilingual sections: cards, numbered lists or people, each with Tamil beneath the
// English wherever the source gives it. It scrolls on its own, so it can sit in a
// room panel, the gallery or a modal.

const Ta = ({ children, className = '' }) =>
  children ? (
    <span className={`rec-ta ${className}`} lang="ta">
      {children}
    </span>
  ) : null

// a short bilingual label: "English · தமிழ்"; in one language, just that
function Label({ v }) {
  const { pair } = useLanguage()
  const [main, ta] = pair(v)
  return (
    <>
      {main}
      {ta && <span lang="ta"> · {ta}</span>}
    </>
  )
}

function Chips({ chips }) {
  return (
    <ul className="rec-chips">
      {chips.map((c) => (
        <li key={c.en}>
          <Label v={c} />
        </li>
      ))}
    </ul>
  )
}

// A PDF named in the record but not yet copied into public/ is not offered: the
// file is asked for once, and the dev server's page in its place doesn't count.
const pdfChecks = new Map()
function usePdfAvailable(src) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (!src) return
    let alive = true
    if (!pdfChecks.has(src)) {
      pdfChecks.set(
        src,
        fetch(encodeURI(src), { method: 'HEAD' })
          .then((res) => res.ok && (res.headers.get('content-type') ?? '').includes('pdf'))
          .catch(() => false),
      )
    }
    pdfChecks.get(src).then((found) => alive && setOk(found))
    return () => {
      alive = false
    }
  }, [src])
  return ok
}

function Item({ item, index, layout }) {
  const { t, tr, pair } = useLanguage()
  const hasPdf = usePdfAvailable(item.pdf)
  const [title, titleTa] = pair(item.title)
  const [text, textTa] = pair(item.text)
  return (
    <li className="rec-item">
      {layout === 'list' && (
        <span className="rec-index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      )}
      <div className="rec-item-body">
        {item.tag && (
          <p className="rec-tag">
            <Label v={item.tag} />
          </p>
        )}
        <h4 className="rec-title">
          {item.count && <strong className="rec-count">{item.count}</strong>}
          <span>{title}</span>
        </h4>
        <Ta className="rec-title-ta">{titleTa}</Ta>
        {item.meta && (
          <p className="rec-meta">
            <Calendar size={12} aria-hidden="true" /> {tr(item.meta)}
          </p>
        )}
        {item.facts && (
          <dl className="rec-facts">
            {item.facts.map(({ label, value }) => (
              <div key={label.en}>
                <dt>
                  <Label v={label} />
                </dt>
                <dd>
                  {pair(value)[0]}
                  <Ta>{pair(value)[1]}</Ta>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {text && <p className="rec-text">{text}</p>}
        {textTa && (
          <p className="rec-text" lang="ta">
            {textTa}
          </p>
        )}
        {item.chips && <Chips chips={item.chips} />}
        {item.people && (
          <ol className="rec-people">
            {item.people.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ol>
        )}
        {(item.links || hasPdf) && (
          <p className="rec-links">
            {hasPdf && (
              <a href={encodeURI(item.pdf)} target="_blank" rel="noopener noreferrer">
                <FileText size={14} aria-hidden="true" /> {t('record.readNewsletter')}
              </a>
            )}
            {item.links?.map((link) => {
              const external = link.href.startsWith('http')
              return (
                <a key={link.href} href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': t('common.opensNewTab', { label: tr(link.label) }) } : {})}>
                  {tr(link.label)}
                  {external && <ExternalLink size={13} aria-hidden="true" />}
                </a>
              )
            })}
          </p>
        )}
      </div>
    </li>
  )
}

function Section({ section }) {
  const { pair } = useLanguage()
  const [title, titleTa] = pair(section.title)
  const [lead, leadTa] = pair(section.lead)
  const [listTitle, listTitleTa] = pair(section.listTitle)
  const layout = section.layout ?? 'cards'
  const titleId = `rec-${section.id}`
  return (
    <section className="rec-section" aria-labelledby={titleId}>
      <header className="rec-head">
        <h3 id={titleId}>{title}</h3>
        <Ta>{titleTa}</Ta>
        <ListenButtons kind="records" id={section.id} />
        {lead && <p className="rec-lead">{lead}</p>}
        {leadTa && (
          <p className="rec-lead" lang="ta">
            {leadTa}
          </p>
        )}
      </header>
      {section.stats && (
        <ul className="rec-stats">
          {section.stats.map((s) => (
            <li key={s.en}>
              <strong>{s.count}</strong>
              <span>{pair(s)[0]}</span>
              <Ta>{pair(s)[1]}</Ta>
            </li>
          ))}
        </ul>
      )}
      {section.chips && <Chips chips={section.chips} />}
      {section.listTitle && section.items?.length > 0 && (
        <h4 className="rec-list-title">
          {listTitle}
          <Ta>{listTitleTa}</Ta>
        </h4>
      )}
      {section.items?.length > 0 && (
        <ol className={`rec-items is-${layout}`}>
          {section.items.map((item, i) => (
            <Item key={item.id} item={item} index={i} layout={layout} />
          ))}
        </ol>
      )}
    </section>
  )
}

/** `scroll`: give the list its own scrollbar (false when its container scrolls). */
export default function RecordSections({ sections, scroll = true, className = '', source = RECORD_SOURCE, ...rest }) {
  const { t, tr } = useLanguage()
  return (
    <div className={`rec${scroll ? ' rec-scroll' : ''} ${className}`} tabIndex={scroll ? 0 : undefined} {...rest}>
      {sections.map((s) => (
        <Section key={s.id} section={s} />
      ))}
      <p className="rec-source">{t('record.source', { source: tr(source) })}</p>
    </div>
  )
}

// The record's tabs, each naming its part in both languages. Arrow keys, Home
// and End move between them, as in any tab list.
function RecordTabs({ groups, current, onChoose }) {
  const { t, pair } = useLanguage()
  const refs = useRef([])
  const onKeyDown = (e) => {
    const i = groups.findIndex((g) => g.id === current)
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: groups.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const j = (next + groups.length) % groups.length
    onChoose(groups[j].id)
    refs.current[j]?.focus()
  }
  return (
    <div className="rec-tabs" role="tablist" aria-label={t('record.parts')} onKeyDown={onKeyDown}>
      {groups.map((g, i) => {
        const selected = g.id === current
        return (
          <button
            key={g.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`rec-tab-${g.id}`}
            aria-selected={selected}
            aria-controls={`rec-panel-${g.id}`}
            tabIndex={selected ? 0 : -1}
            className={selected ? 'active' : undefined}
            onClick={() => onChoose(g.id)}
          >
            <span>{pair(g.label)[0]}</span>
            {pair(g.label)[1] && <span lang="ta">{pair(g.label)[1]}</span>}
          </button>
        )
      })}
    </div>
  )
}

/**
 * The record in a dialog, for the rooms without a side panel: `room`'s sections, or its
 * tabs (ROOM_GROUPS), opening on `initialTab` when given.
 */
export function RecordModal({ room, eyebrow, title, onClose, initialTab = null }) {
  const { t } = useLanguage()
  const groups = ROOM_GROUPS[room]
  const [tab, setTab] = useState(groups?.some((g) => g.id === initialTab) ? initialTab : groups?.[0].id)
  const group = groups?.find((g) => g.id === tab)
  const sections = group?.sections ?? ROOM_RECORDS[room] ?? []
  const closeRef = useRef(null)
  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      opener?.focus?.({ preventScroll: true })
    }
  }, [onClose])
  return (
    <div className="modal-layer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="pdf-modal rec-modal glass" role="dialog" aria-modal="true" aria-labelledby="rec-modal-title">
        <header className="pdf-modal-head">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="rec-modal-title">
              {title.en} <Ta>{title.ta}</Ta>
            </h2>
          </div>
          <button ref={closeRef} type="button" className="tool" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {groups && <RecordTabs groups={groups} current={tab} onChoose={setTab} />}
        {/* keyed by tab, so each opens at its top */}
        <RecordSections
          key={tab ?? room}
          sections={sections}
          source={group?.source}
          {...(groups ? { role: 'tabpanel', id: `rec-panel-${tab}`, 'aria-labelledby': `rec-tab-${tab}` } : {})}
        />
      </section>
    </div>
  )
}
