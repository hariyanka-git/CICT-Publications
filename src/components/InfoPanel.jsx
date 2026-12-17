import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronDown, ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone, Search } from 'lucide-react'
import { ABOUT, ACHIEVEMENTS, CONTACT, NEWS } from '../data/content'
import { NEWS_2024, NEWS_CATEGORIES, newsCategory } from '../data/chemmozhi2024'
import { matches } from '../data/publications'
import { useLanguage } from '../context/LanguageContext'

// this year's news first, then the institute's 2024 record
const ALL_NEWS = [...NEWS, ...NEWS_2024]

const formatDate = (d, { t, textLang }) => {
  if (!d) return t('news.tba')
  // full ISO dates read better spelled out, in the site's language; years and ranges stay as written
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const date = new Date(`${d}T00:00:00`)
    const opts = { day: 'numeric', month: 'long', year: 'numeric' }
    try {
      return date.toLocaleDateString(textLang === 'en' ? 'en-IN' : textLang, opts)
    } catch {
      return date.toLocaleDateString('en-IN', opts)
    }
  }
  return d
}

function Entry({ item, open, onToggle, showDate = true }) {
  const language = useLanguage()
  const { t, tr, pair } = language
  const [type, typeTa] = pair({ en: item.type, ta: item.typeTa })
  const [title, titleTa] = pair({ en: item.title, ta: item.titleTa })
  const [text, textTa] = pair({ en: item.text, ta: item.textTa })
  const ref = useRef(null)
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])
  const panelId = `entry-${item.id}`
  return (
    <li ref={ref} className={`entry${open ? ' is-open' : ''}${item.placeholder ? ' is-placeholder' : ''}`}>
      <button type="button" className="entry-head" onClick={onToggle} aria-expanded={open} aria-controls={panelId}>
        <span className="entry-meta">
          {showDate && (
            <span className="entry-date">
              <Calendar size={13} aria-hidden="true" /> {formatDate(item.date, language)}
            </span>
          )}
          {item.type && (
            <span className="entry-type">
              {type}
              {typeTa && <span lang="ta"> · {typeTa}</span>}
            </span>
          )}
          {item.placeholder && <span className="entry-flag">{t('news.placeholder')}</span>}
        </span>
        <span className="entry-title">
          {title}
          {titleTa && (
            <span className="entry-title-ta" lang="ta">
              {titleTa}
            </span>
          )}
        </span>
        <ChevronDown className="entry-chevron" size={18} aria-hidden="true" />
      </button>
      <div id={panelId} className="entry-body" hidden={!open}>
        {item.venue && (
          <p className="entry-venue">
            <MapPin size={13} aria-hidden="true" /> {tr(item.venue)}
          </p>
        )}
        <p>{text}</p>
        {textTa && (
          <p className="entry-text-ta" lang="ta">
            {textTa}
          </p>
        )}
        {item.source && <p className="entry-source">{t('record.source', { source: tr(item.source) })}</p>}
        {item.placeholder && <p className="entry-source">{t('news.placeholderNote')}</p>}
      </div>
    </li>
  )
}

function EntryList({ items, focusId, onFocus, showDate }) {
  return (
    <ul className="entries">
      {items.map((item) => (
        <Entry key={item.id} item={item} showDate={showDate} open={focusId === item.id} onToggle={() => onFocus(focusId === item.id ? null : item.id)} />
      ))}
    </ul>
  )
}

function Achievements({ focusId, onFocus }) {
  const { t } = useLanguage()
  return (
    <div className="info">
      <p className="info-lead">{t('achievements.lead')}</p>
      <div className="timeline">
        <EntryList items={ACHIEVEMENTS} focusId={focusId} onFocus={onFocus} />
      </div>
    </div>
  )
}

function News({ focusId, onFocus }) {
  const { t, tr } = useLanguage()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const counts = useMemo(() => Object.fromEntries(NEWS_CATEGORIES.map((c) => [c.id, ALL_NEWS.filter((n) => newsCategory(n) === c.id).length])), [])
  const shown = ALL_NEWS.filter((n) => (category === 'all' || newsCategory(n) === category) && matches(query, n.title, n.titleTa, n.text, n.textTa, n.type, n.typeTa, n.venue, n.date))
  return (
    <div className="info">
      <div className="info-filter">
        <label className="bp-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder={t('news.searchPlaceholder')} aria-label={t('news.search')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="chips" role="group" aria-label={t('news.filter')}>
          {[{ id: 'all', en: t('books.all') }, ...NEWS_CATEGORIES].map((c) => (
            <button key={c.id} type="button" className={`chip${category === c.id ? ' active' : ''}`} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
              {c.id === 'all' ? c.en : tr(c)}
              <span className="chip-count">{c.id === 'all' ? ALL_NEWS.length : counts[c.id]}</span>
            </button>
          ))}
        </div>
      </div>
      {shown.length ? <EntryList items={shown} focusId={focusId} onFocus={onFocus} /> : <p className="bp-empty">{t('news.noMatch')}</p>}
      <p className="info-note">{t('news.note')}</p>
    </div>
  )
}

function About({ focusId, onFocus }) {
  const { t, tr, bilingual } = useLanguage()
  return (
    <div className="info">
      <EntryList items={ABOUT} focusId={focusId} onFocus={onFocus} showDate={false} />
      <a className="library-link" href="https://library.cict.in/" target="_blank" rel="noopener noreferrer" aria-label={t('common.opensNewTab', { label: t('about.library') })}>
        <span className="library-link-names">
          <strong>{t('about.library')}</strong>
          {bilingual && <span lang="ta">செம்மொழித் தமிழாய்வு மத்திய நிறுவன மின்னூலகம்</span>}
        </span>
        <ExternalLink size={16} aria-hidden="true" />
      </a>
      <section className="contact" aria-labelledby="contact-title">
        <h3 id="contact-title">{t('about.contact')}</h3>
        <ul>
          <li>
            <MapPin size={16} aria-hidden="true" /> {tr(CONTACT.address)}
          </li>
          <li>
            <Phone size={16} aria-hidden="true" /> <a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}>{CONTACT.phone}</a>
          </li>
          <li>
            <MessageCircle size={16} aria-hidden="true" /> WhatsApp <a href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}`}>{CONTACT.whatsapp}</a>
          </li>
          <li>
            <Mail size={16} aria-hidden="true" /> {t('about.booksEmail')}: <a href={`mailto:${CONTACT.books}`}>{CONTACT.books}</a>
          </li>
          <li>
            <Mail size={16} aria-hidden="true" /> {tr(CONTACT.director)}: <a href={`mailto:${CONTACT.director_email}`}>{CONTACT.director_email}</a>
          </li>
          <li>
            <Globe size={16} aria-hidden="true" />{' '}
            <a href={CONTACT.website} target="_blank" rel="noreferrer">
              {CONTACT.website.replace('https://', '')}
            </a>
          </li>
        </ul>
        <p className="entry-source">{t('record.source', { source: tr(CONTACT.source) })}</p>
      </section>
    </div>
  )
}

const PANELS = { achievements: Achievements, news: News, about: About }

export default function InfoPanel({ room, focusId, onFocus }) {
  const Panel = PANELS[room]
  return <Panel focusId={focusId} onFocus={onFocus} />
}
