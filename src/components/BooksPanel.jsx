import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Download, ExternalLink, Headphones, Mail, Search } from 'lucide-react'
import { formatPrice, matches, pdfUrl, usePublications } from '../data/publications'
import { useAudiobooks } from '../data/audiobooks'
import { brailleSummary } from '../data/brailleSummaries'
import { CATALOGUE_CATEGORIES, buildShelf } from '../data/catalogueBooks'
import HeritageCover from './HeritageCover'
import { useLanguage } from '../context/LanguageContext'

// the interface strings books.<tab>, and the price list's terms books.terms.1–4
const TAB_KEYS = { catalogue: 'books.catalogue', prices: 'books.prices', braille: 'books.braille' }
const ORDER_TERMS = ['books.terms.1', 'books.terms.2', 'books.terms.3', 'books.terms.4']

const brailleId =(entry) => `braille-${entry.no}`

// `catalogue`: the list the catalogue tab shows (in the Books room, its whole shelf).
// A search matches English and Tamil titles, people, subject, language, ISBN,
// category and catalogue number ("12", "#12").
function filterData(data, catalogue, query) {
  if (!data) return { catalogue: [], prices: [], braille: [] }
  return {
    catalogue: catalogue.filter((b) => matches(query, b.title, b.titleTa, b.contributors, b.subject, b.language, b.isbn, b.categoryEn, b.categoryTa, b.no && `#${b.no} ${b.no}`)),
    prices: data.priceList.filter((e) => matches(query, e.title, e.author, e.language, e.category, String(e.no))),
    braille: data.braille.filter((e) => matches(query, e.title, String(e.no))),
  }
}

// options: values, or [value, label] pairs
function Select({ label, value, options, onChange }) {
  const { t } = useLanguage()
  return (
    <label className="bp-select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">{t('books.all')}</option>
        {options.map((o) => {
          const [v, text] = Array.isArray(o) ? o : [o, o]
          return (
            <option key={v} value={v}>
              {text}
            </option>
          )
        })}
      </select>
    </label>
  )
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

function CatalogueGrid({ books, onOpen }) {
  const { t, tr } = useLanguage()
  if (!books.length) return <p className="bp-empty">{t('books.noCatalogueMatch')}</p>
  return (
    <ul className="bp-grid">
      {books.map((b) => (
        <li key={b.id}>
          <button type="button" className="book-card" onClick={() => onOpen(b.id)}>
            <span className="book-cover">
              {b.cover ? <img src={`/data/${b.cover}`} alt="" loading="lazy" decoding="async" /> : b.no ? <HeritageCover book={b} /> : <span className="cover-fallback">CICT</span>}
            </span>
            <span className="book-title">
              {b.no && <span className="book-no">#{b.no} </span>}
              {b.title ?? b.titleTa ?? b.subject}
            </span>
            {b.contributors && <span className="book-by">{b.contributors}</span>}
            <span className="book-meta">
              <span>{[tr(b.language), b.year].filter(Boolean).join(' · ')}</span>
              <strong>{b.price ? formatPrice(b.price) : (b.priceText ?? '—')}</strong>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function BookDetail({ book, onBack, onRead, bookDetails }) {
  const { t, tr } = useLanguage()
  const facts = [
    [t('books.fact.language'), tr(book.language)],
    [t('books.fact.edition'), tr(book.edition)],
    [t('books.fact.published'), book.year],
    [t('books.fact.pages'), book.pages],
    [t('books.fact.series'), book.series && t('books.publicationNo', { no: book.series })],
    ['ISBN', book.isbn && `${book.isbn}${book.binding ? ` (${tr(book.binding)})` : ''}`],
    [t('books.fact.set'), book.set],
    [t('books.fact.price'), formatPrice(book.price)],
  ].filter(([, v]) => v)
  const title = book.title ?? t('books.titleInTamil')
  return (
    <article className="book-detail" aria-labelledby="book-detail-title">
      <button type="button" className="bp-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> {t('books.backToShelf')}
      </button>
      <div className="book-detail-grid">
        <div className="book-detail-cover">
          {book.cover ? <img src={`/data/${book.cover}`} alt={t('books.coverOf', { title })} /> : <span className="cover-fallback">CICT</span>}
        </div>
        <div>
          <p className="eyebrow">{tr(book.subject)}</p>
          <h3 id="book-detail-title">{title}</h3>
          {book.contributors && <p className="book-detail-by">{book.contributors}</p>}
          {book.description && <p className="book-detail-desc">{tr(book.description)}</p>}
          <dl className="book-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {book.partial && !bookDetails && (
            <p className="bp-note">{t('books.partialNote')}</p>
          )}
          <div className="bp-actions">
            {bookDetails ? (
              <button type="button" className="btn-gold" onClick={() => onRead({ bookId: book.id })}>
                <BookOpen size={17} aria-hidden="true" /> {t('books.viewDetails')}
              </button>
            ) : (
              <button type="button" className="btn-gold" onClick={() => onRead({ docId: 'catalogue', page: book.page, title })}>
                <BookOpen size={17} aria-hidden="true" /> {t('books.viewCataloguePage', { page: book.page })}
              </button>
            )}
            <a className="btn-ghost" href={`mailto:books@cict.in?subject=${encodeURIComponent(`Book order: ${title}`)}`}>
              <Mail size={16} aria-hidden="true" /> {t('books.orderByEmail')}
            </a>
          </div>
          {!bookDetails && <p className="bp-fineprint">{t('books.notOnline')}</p>}
        </div>
      </div>
    </article>
  )
}

function PriceTable({ entries, file, updated }) {
  const { t, tr } = useLanguage()
  return (
    <>
      {entries.length ? (
        <table className="bp-table">
          <thead>
            <tr>
              <th scope="col">{t('books.col.no')}</th>
              <th scope="col">{t('books.col.title')}</th>
              <th scope="col">{t('books.col.author')}</th>
              <th scope="col">{t('books.fact.language')}</th>
              <th scope="col" className="num">
                {t('books.fact.price')}
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.no}>
                <td className="muted">{e.no}</td>
                <td>
                  {e.title ?? (
                    <a href={pdfUrl(file, e.page)} target="_blank" rel="noreferrer" className="pdf-link">
                      {t('books.tamilTitleSeePrice', { page: e.page })} <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                  {e.category && <span className="row-tag">{tr(e.category)}</span>}
                </td>
                <td className="muted">{e.author ?? '—'}</td>
                <td className="muted">{tr(e.language) ?? '—'}</td>
                <td className="num">{formatPrice(e.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="bp-empty">{t('books.noPriceMatch')}</p>
      )}
      <aside className="order-box">
        <h3>{t('books.howToOrder')}</h3>
        <ul>
          {ORDER_TERMS.map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
        <p>
          {t('books.payBy')} <a href="mailto:books@cict.in">books@cict.in</a> · WhatsApp{' '}
          <a href="https://wa.me/917845874314">+91 78458 74314</a>
        </p>
        <a className="btn-ghost" href={pdfUrl(file)} target="_blank" rel="noreferrer">
          <ExternalLink size={15} aria-hidden="true" /> {updated ? t('books.openPriceListUpdated', { date: updated }) : t('books.openPriceList')}
        </a>
      </aside>
    </>
  )
}

function BrailleDetail({ entry, file, onBack, onRead }) {
  const { t, tr, pair } = useLanguage()
  // the work in two or three lines (data/brailleSummaries.js), in the site's language
  const summary = brailleSummary(entry.no)
  const [summaryText, summaryTa] = summary ? pair(summary) : []
  const { tracks } = useAudiobooks()
  // a recitation of the same work, if the Audio Books room has one
  // (match the work's name without "- பகுதி N")
  const recording = entry.title ? tracks?.find((t) => entry.title.includes(t.titleTa.split(' - ')[0].trim())) : null
  const facts = [
    [t('braille.fact.listNo'), entry.noTo ? `${entry.no}–${entry.noTo}` : entry.no],
    [t('braille.fact.format'), t('braille.format')],
    [t('braille.fact.volumes'), entry.volumes],
    [t('books.fact.language'), t('braille.tamil')],
    [t('braille.fact.availability'), t('braille.free')],
  ].filter(([, v]) => v)
  return (
    <article className="book-detail" aria-labelledby="braille-title">
      <button type="button" className="bp-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> {t('braille.all')}
      </button>
      <p className="eyebrow">{t('braille.edition')}</p>
      <h3 id="braille-title" lang="ta" className="braille-title">
        {entry.title ?? t('braille.titleNo', { no: entry.no })}
      </h3>
      {summaryText && <p className="braille-summary">{summaryText}</p>}
      {summaryTa && (
        <p className="braille-summary" lang="ta">
          {summaryTa}
        </p>
      )}
      {/* the Braille list's PDF, under the title rather than at the foot */}
      <a className="btn-ghost bp-download-top" href={pdfUrl(file)} download="CICT Braille Books.pdf">
        <Download size={15} aria-hidden="true" /> {t('braille.download')}
      </a>
      <dl className="book-facts">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h4 className="bp-subhead">{t('braille.otherWays')}</h4>
      <ul className="bp-alts">
        {recording && (
          <li>
            <Headphones size={16} aria-hidden="true" /> {t('braille.recitation', { title: tr({ en: recording.titleEn, ta: recording.titleTa }).replace(/^\d+\. /, '') })}
          </li>
        )}
        <li>
          <BookOpen size={16} aria-hidden="true" />
          <span>
            {t('braille.listPdf', { page: entry.page })}{' '}
            <button type="button" className="link-btn" onClick={() => onRead({ docId: 'braille', page: entry.page, title: t('braille.listTitle') })}>
              {t('braille.openList')}
            </button>
          </span>
        </li>
        <li>
          <Mail size={16} aria-hidden="true" />
          <span>
            {t('braille.request')} <a href="mailto:books@cict.in">books@cict.in</a> · WhatsApp <a href="https://wa.me/917845874314">+91 78458 74314</a>
          </span>
        </li>
      </ul>
      <p className="bp-fineprint">{t('braille.noDigital')}</p>
    </article>
  )
}

function BrailleList({ entries, onOpen }) {
  const { t } = useLanguage()
  return (
    <>
      <p className="bp-intro">{t('braille.intro')}</p>
      {entries.length ? (
        <ul className="braille-list">
          {entries.map((e) => (
            <li key={e.no}>
              <button type="button" onClick={() => onOpen(brailleId(e))}>
                <span className="braille-no">{e.noTo ? `${e.no}–${e.noTo}` : e.no}</span>
                <span lang="ta" className="braille-name">
                  {e.title ?? t('braille.titleNoSee', { no: e.no, page: e.page })}
                </span>
                <span className="braille-vol">{e.volumes ? t('braille.vol', { n: e.volumes }) : ''}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bp-empty">{t('braille.noMatch')}</p>
      )}
    </>
  )
}

/**
 * Searchable catalogue, price list and Braille list. `tabs` picks which lists
 * a room shows; `selectedId` / `onSelect` are shared with the 3D room so
 * picking a book on the shelf and in the list are the same action.
 */
export default function BooksPanel({ tabs = ['catalogue', 'prices', 'braille'], initialQuery = '', selectedId, onSelect, onRead, searchLabel: searchLabelProp, bookDetails = false }) {
  const { t, tr } = useLanguage()
  const searchLabel = searchLabelProp ?? t('header.searchBooks')
  const { data, error } = usePublications()
  const [tab, setTab] = useState(tabs[0])
  const [query, setQuery] = useState(initialQuery)
  const [language, setLanguage] = useState('all')
  const [category, setCategory] = useState('all')
  const bodyRef = useRef(null)

  // the Books room shows its whole shelf: every catalogue title once, with the room's own books
  const catalogue = useMemo(() => (data ? (bookDetails ? buildShelf(data.catalogue) : data.catalogue) : []), [data, bookDetails])
  const results = useMemo(() => filterData(data, catalogue, query), [data, catalogue, query])
  const activeTab = tabs.includes(tab) ? tab : tabs[0]

  const languages = useMemo(
    () => uniqueSorted(activeTab === 'catalogue' ? catalogue.map((b) => b.language) : (data?.priceList.map((e) => e.language) ?? [])),
    [data, catalogue, activeTab],
  )
  // the price list's categories; on the shelf, the catalogue's seven, in its order
  const categories = useMemo(
    () => (activeTab === 'catalogue' ? CATALOGUE_CATEGORIES.map((c) => [c.en, tr(c)]) : uniqueSorted(data?.priceList.map((e) => e.category) ?? []).map((c) => [c, tr(c)])),
    [data, activeTab, tr],
  )

  const shown = {
    catalogue: results.catalogue.filter((b) => (language === 'all' || b.language === language) && (category === 'all' || b.categoryEn === category)),
    prices: results.prices.filter((e) => (language === 'all' || e.language === language) && (category === 'all' || e.category === category)),
    braille: results.braille,
  }[activeTab]

  const selectedBook = activeTab === 'catalogue' ? catalogue.find((b) => b.id === selectedId) : null
  const selectedBraille = activeTab === 'braille' ? data?.braille.find((e) => brailleId(e) === selectedId) : null
  const detailOpen = !!(selectedBook || selectedBraille)

  // a selection made in the 3D room scrolls the detail into view
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [selectedId])

  // in the Books Room, a book in the list opens the same details panel as one on the shelf
  const openBook = (id) => {
    onSelect(id)
    if (bookDetails) onRead({ bookId: id })
  }

  const switchTab = (id) => {
    setTab(id)
    onSelect(null)
    setLanguage('all')
    setCategory('all')
    bodyRef.current?.scrollTo({ top: 0 })
  }

  return (
    <section className="books-panel" aria-label={t('books.publications')}>
      <div className="bp-head">
        <label className="bp-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder={`${searchLabel}…`} aria-label={searchLabel} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <div className="bp-tabs" role={tabs.length > 1 ? 'tablist' : undefined} aria-label={t('books.lists')}>
        {tabs.length > 1 &&
          tabs.map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'active' : undefined} onClick={() => switchTab(tab)}>
              {t(TAB_KEYS[tab])}
              {data && <span className="tab-count">{results[tab].length}</span>}
            </button>
          ))}
        {tabs.length === 1 && data && <span className="bp-count">{t('books.titlesCount', { n: shown.length })}</span>}
        {activeTab !== 'braille' && !detailOpen && data && (
          <div className="bp-filters">
            <Select label={t('books.fact.language')} value={language} options={languages.map((l) => [l, tr(l)])} onChange={setLanguage} />
            {(activeTab === 'prices' || (activeTab === 'catalogue' && bookDetails)) && <Select label={t('books.category')} value={category} options={categories} onChange={setCategory} />}
          </div>
        )}
      </div>

      <div className="bp-body" ref={bodyRef} role={tabs.length > 1 ? 'tabpanel' : undefined}>
        {error && <p className="bp-empty">{t('books.loadFailed')}</p>}
        {!data && !error && <p className="bp-empty">{t('books.loading')}</p>}
        {data &&
          activeTab === 'catalogue' &&
          (selectedBook ? <BookDetail book={selectedBook} onBack={() => onSelect(null)} onRead={onRead} bookDetails={bookDetails} /> : <CatalogueGrid books={shown} onOpen={openBook} />)}
        {data && activeTab === 'prices' && <PriceTable entries={shown} file={data.sources.priceList.file} updated={data.sources.priceList.updated} />}
        {data &&
          activeTab === 'braille' &&
          (selectedBraille ? (
            <BrailleDetail entry={selectedBraille} file={data.sources.braille.file} onBack={() => onSelect(null)} onRead={onRead} />
          ) : (
            <BrailleList entries={shown} onOpen={onSelect} />
          ))}
      </div>
    </section>
  )
}
