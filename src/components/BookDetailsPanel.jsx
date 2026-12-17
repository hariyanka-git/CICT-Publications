import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { getBookAudioUrl } from '../data/audioManifest'
import { useBookDetails } from '../data/bookDetails'
import { bilingual, narrations } from '../data/booksData'
import { buildShelf } from '../data/catalogueBooks'
import { usePublications } from '../data/publications'
import HeritageAudioPlayer from './HeritageAudioPlayer'
import HeritageCover from './HeritageCover'
import LanguageToggle from './LanguageToggle'
import { playSFX } from '../utils/AudioManager'
import { useLanguage } from '../context/LanguageContext'
import './BookDetailsPanel.css'

const CLOSE_MS = 200

// the interface strings bookDetails.<status>

const SCRIPT_LANG = [
  [/[஀-௿]/, 'ta'],
  [/[ऀ-ॿ]/, 'hi'],
  [/[ఀ-౿]/, 'te'],
]
const langOf = (text, fallback) => SCRIPT_LANG.find(([re]) => re.test(text))?.[1] ?? fallback

const list = (names) => (names?.length ? names.join('; ') : null)

// the catalogue facts, labelled in the site's language (names stay as published)
function facts(book, { t, tr, bilingual }) {
  const imprint = [book.place, book.publisher].filter(Boolean).join(': ')
  const f = (k) => t(`bookDetails.fact.${k}`)
  return [
    [f('catalogueNo'), book.catalogueNo && `#${book.catalogueNo}`],
    [f('category'), book.categoryEn && (bilingual ? `${book.categoryEn} / ${book.categoryTa}` : tr({ en: book.categoryEn, ta: book.categoryTa }))],
    [f('author'), list(book.authors)],
    [f('editor'), list(book.editors)],
    [f('translator'), list(book.translators)],
    [f('credits'), list(book.credits)],
    [f('coordinator'), list(book.coordinators)],
    [f('foreword'), list(book.foreword)],
    [f('preface'), list(book.preface)],
    [f('introduction'), list(book.introduction)],
    [f('contributor'), list(book.contributors)],
    [f('edition'), tr(book.edition)],
    [f('language'), tr(book.language)],
    [f('publisher'), imprint],
    [f('year'), book.publicationYear],
    [f('printing'), list(book.printing)],
    [f('pages'), book.pages],
    [f('publicationNo'), book.publicationNumber && t('bookDetails.publicationNo', { no: book.publicationNumber })],
    [f('series'), book.series],
    [f('set'), book.set],
    ['ISBN', book.isbn && `${book.isbn}${book.binding ? ` (${tr(book.binding)})` : ''}`],
    [f('price'), book.priceText],
    [f('notes'), list(book.notes?.map(tr))],
  ].filter(([, value]) => value)
}

// A small lotus between the sections, drawn in the panel's gold.
function Divider() {
  return (
    <div className="bd-divider" aria-hidden="true">
      <svg viewBox="0 0 48 20" width="48" height="20">
        <path d="M24 2c3 4 3 9 0 14-3-5-3-10 0-14Z" />
        <path d="M24 16c-1-5-4-9-9-10 0 5 3 9 9 10ZM24 16c1-5 4-9 9-10 0 5-3 9-9 10Z" />
        <path d="M24 17c-4-4-10-5-16-3 4 3 10 4 16 3ZM24 17c4-4 10-5 16-3-4 3-10 4-16 3Z" />
      </svg>
    </div>
  )
}

const SCRIPT_NAME = [
  [/[ऀ-ॿ]/, 'Hindi', 'இந்தி'],
  [/[ఀ-౿]/, 'Telugu', 'தெலுங்கு'],
  [/[ಀ-೿]/, 'Kannada', 'கன்னடம்'],
  [/[ഀ-ൿ]/, 'Malayalam', 'மலையாளம்'],
]

// The paragraphs of one description.
function Paragraphs({ paragraphs }) {
  return paragraphs.map((paragraph, i) => (
    <p key={i} lang={langOf(paragraph, undefined)}>
      {paragraph}
    </p>
  ))
}

// One language's description. Every book has both (see scripts/audit-books.mjs);
// should a new one arrive with only one, the other language's text stands in.
function Description({ side, other, lang, fallbackLang }) {
  const { t } = useLanguage()
  const own = side.description.length > 0
  const text = own ? side.description : other.description
  if (!text.length) return null
  return (
    <section className="bd-description" aria-label={t('bookDetails.about')} lang={own ? lang : fallbackLang}>
      <Paragraphs paragraphs={text} />
    </section>
  )
}

function Details({ book, mode, nav }) {
  const language = useLanguage()
  const { t, tr, bilingual: siteBilingual, lang: siteLang } = language
  const raw = useMemo(() => bilingual(book), [book])
  // in one site language, that language's side: the book's own text where it has it,
  // else the other side's, translated (titles and subtitles stay as published)
  const { en, ta, original } = useMemo(() => {
    if (siteBilingual) return raw
    const isTa = siteLang === 'ta'
    const own = isTa ? raw.ta : raw.en
    const other = isTa ? raw.en : raw.ta
    const side = {
      title: own.title ?? other.title,
      gloss: isTa || !raw.en.gloss ? null : tr(raw.en.gloss),
      subtitle: own.subtitle ?? other.subtitle,
      subjects: own.subjects ? tr(own.subjects) : other.subjects ? tr(other.subjects) : null,
      description: (own.description.length ? own.description : other.description).map((p) => tr(p)),
    }
    return isTa ? { en: raw.en, ta: side, original: null } : { en: side, ta: raw.ta, original: null }
  }, [raw, siteBilingual, siteLang, tr])
  // the ElevenLabs narration in each language, else a hand-recorded one
  const sources = useMemo(() => {
    const recorded = Object.fromEntries(narrations(book.id).map((t) => [t.lang, t.src]))
    return { en: getBookAudioUrl(book.id, 'en') ?? recorded.en ?? null, ta: getBookAudioUrl(book.id, 'ta') ?? recorded.ta ?? null }
  }, [book])
  // the player shows in English, Tamil, and Tamil & English only
  const narrated = siteBilingual || siteLang === 'en' || siteLang === 'ta'
  const originalScript = original && SCRIPT_NAME.find(([re]) => original.some((p) => re.test(p)))
  // the hero speaks the chosen language; in bilingual mode it leads in English
  const [lead, leadLang, other] = mode === 'tamil' ? [ta, 'ta', en] : [en, 'en', ta]
  const main = lead.title ?? other.title
  const alt = t('books.coverOf', { title: book.title ?? book.tamilTitle })
  // bilingual: the Tamil text gets its own block under the English one; a Tamil
  // title with nothing else to go with it stays in the hero
  const tamilBlock = mode === 'bilingual' && (ta.description.length > 0 || ta.subtitle || ta.subjects)
  // under the title: what a Tamil-only title means in English, the Tamil title, the catalogue's other title
  const also = [mode !== 'tamil' ? en.gloss : null, mode === 'bilingual' && !tamilBlock ? ta.title : null, book.otherTitle].filter((t) => t && t !== main)
  return (
    <>
      <header className="bd-hero">
        <div className="bd-cover">
          {book.coverImage ? (
            <img src={`/data/${book.coverImage}`} alt={alt} decoding="async" />
          ) : (
            // no cover scan: the heritage cover the Publications room draws for this title
            <HeritageCover book={{ no: book.catalogueNo, categoryId: book.categoryId, categoryEn: book.categoryEn, title: en.title, titleTa: ta.title }} />
          )}
        </div>
        <div className="bd-titles">
          {(lead.subjects ?? other.subjects) && (
            <p className="bd-subject" lang={siteBilingual ? langOf(lead.subjects ?? other.subjects, undefined) : language.textLang}>
              {lead.subjects ?? other.subjects}
            </p>
          )}
          <h2 id="bd-title" lang={langOf(main, leadLang)}>
            {main}
          </h2>
          {also.map((t) => (
            <p key={t} className="bd-also" lang={langOf(t, undefined)}>
              {t}
            </p>
          ))}
          {(lead.subtitle ?? other.subtitle) && (
            <p className="bd-subtitle" lang={langOf(lead.subtitle ?? other.subtitle, undefined)}>
              {lead.subtitle ?? other.subtitle}
            </p>
          )}
        </div>
      </header>
      <div className="bd-content">
        {/* the narrations are in English and Tamil only: in any other site language
            (Hindi among them) the book has no player at all */}
        {narrated && (
          <HeritageAudioPlayer
            sources={sources}
            tabLang={mode === 'tamil' ? 'ta' : mode === 'english' ? 'en' : null}
            autoPlay={nav.autoPlay}
            onPrev={nav.prev}
            onNext={nav.next}
            onExpand={nav.toggleExpanded}
            expanded={nav.expanded}
          />
        )}
        {mode === 'tamil' ? <Description side={ta} other={en} lang="ta" fallbackLang="en" /> : <Description side={en} other={mode === 'english' ? ta : { description: [] }} lang="en" fallbackLang="ta" />}
        {tamilBlock && (
          <>
            <Divider />
            <section className="bd-tamil" lang="ta">
              {ta.title && <h3>{ta.title}</h3>}
              {ta.subtitle && <p className="bd-subtitle">{ta.subtitle}</p>}
              {ta.subjects && <p className="bd-subject">{ta.subjects}</p>}
              {ta.description.length > 0 && (
                <div className="bd-description">
                  <Paragraphs paragraphs={ta.description} />
                </div>
              )}
            </section>
          </>
        )}
        {mode === 'bilingual' && original && (
          <>
            <Divider />
            <section className="bd-original" aria-label={t('bookDetails.originalLabel')}>
              <h3>
                {t('bookDetails.original')}{originalScript ? ` · ${originalScript[1]}` : ''}
                {originalScript && <span lang="ta"> · {originalScript[2]}</span>}
              </h3>
              <div className="bd-description">
                {original.map((paragraph, i) => (
                  <p key={i} lang={langOf(paragraph, undefined)}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          </>
        )}
        <Divider />
        <dl className="bd-facts">
          {facts(book, { t, tr, bilingual: siteBilingual }).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  )
}

/**
 * One book's catalogue entry as a reading panel over the Books Room. `bookId` is
 * the book's id in publications.json; the record is looked up by that id alone.
 */
export default function BookDetailsPanel({ bookId, onClose, onNavigate, initial = {} }) {
  const { t, bilingual: siteBilingual, lang: siteLang } = useLanguage()
  const { status, book } = useBookDetails(bookId)
  const [closing, setClosing] = useState(false)
  // carried over when |◀ / ▶| move to another book
  const [langMode, setLangMode] = useState(initial.langMode ?? 'bilingual')
  const [expanded, setExpanded] = useState(!!initial.expanded)
  const closeRef = useRef(null)
  const panelRef = useRef(null)

  // the books in the room's shelf order (every catalogue title once), for |◀ and ▶|
  const { data } = usePublications()
  const nav = useMemo(() => {
    const ids = buildShelf(data?.catalogue).map((b) => b.id)
    const i = ids.indexOf(bookId)
    const go = (to) =>
      onNavigate && to
        ? ({ playing }) => {
            playSFX('book-flip')
            onNavigate(to, { langMode, expanded, autoPlay: playing })
          }
        : null
    return {
      prev: go(i > 0 ? ids[i - 1] : null),
      next: go(i >= 0 && i < ids.length - 1 ? ids[i + 1] : null),
      autoPlay: !!initial.autoPlay,
      expanded,
      toggleExpanded: () => setExpanded((x) => !x),
    }
  }, [data, bookId, onNavigate, langMode, expanded, initial.autoPlay])

  const close = useCallback(() => setClosing(true), [])
  useEffect(() => {
    if (!closing) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onClose, reduced ? 0 : CLOSE_MS)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  // (moving between books plays the page turn from the button instead)
  const navigated = !!initial.langMode
  useEffect(() => {
    if (!navigated) playSFX('book-flip')
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      // Escape in full screen only leaves full screen (the narration player)
      if (e.key === 'Escape' && !document.fullscreenElement) {
        e.stopPropagation()
        close()
      } else if (e.key === 'Tab') {
        // keep the keyboard inside the dialog
        const stops = panelRef.current?.querySelectorAll('button, [tabindex="0"]')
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
      window.removeEventListener('keydown', onKey, true)
      opener?.focus?.({ preventScroll: true })
    }
  }, [close, navigated])

  return (
    <div className={`modal-layer bd-layer${closing ? ' is-closing' : ''}`} onClick={(e) => e.target === e.currentTarget && close()}>
      <section ref={panelRef} className={`bd${expanded ? ' is-expanded' : ''}`} role="dialog" aria-modal="true" aria-labelledby={status === 'ready' ? 'bd-title' : 'bd-status'}>
        <div className="bd-tools">
          {status === 'ready' && siteBilingual && <LanguageToggle mode={langMode} onChange={setLangMode} />}
          <button ref={closeRef} type="button" className="bd-close" onClick={close} aria-label={t('bookDetails.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {status === 'ready' ? (
          // scrollable by keyboard as well as by pointer
          <div className="bd-scroll" tabIndex={0}>
            <Details book={book} mode={siteBilingual ? langMode : siteLang === 'ta' ? 'tamil' : 'english'} nav={nav} />
          </div>
        ) : (
          <div className="bd-message">
            <p id="bd-status" role="status">
              {t(`bookDetails.${status}`)}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
