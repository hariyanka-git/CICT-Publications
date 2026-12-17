import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BookOpen, ChevronLeft, ChevronRight, Download, X } from 'lucide-react'
import { getNewsletterAudioUrl } from '../data/audioManifest'
import { downloadIssue } from '../data/newsletters'
import { playSFX } from '../utils/AudioManager'
import HeritageAudioPlayer from './HeritageAudioPlayer'
import { useLanguage } from '../context/LanguageContext'

/*
 * One newsletter issue, open over the Newsletter room: its cover, titles in
 * both languages, period and editors, summary, figures, highlights and
 * contents, with the next and previous issues a click away. "Read Full PDF"
 * opens the issue in the site's PDF reader (`onRead`) when its file is in
 * place; issues still being added to the archive say so.
 */

// Whether a PDF is really there: the dev server and most hosts answer a missing
// file with the site's own page, so the type is checked too. Remembered.
const pdfChecks = new Map()
function checkPdf(url) {
  if (!pdfChecks.has(url)) {
    pdfChecks.set(
      url,
      fetch(encodeURI(url), { method: 'HEAD' })
        .then((r) => r.ok && (r.headers.get('content-type') ?? '').includes('pdf'))
        .catch(() => false),
    )
  }
  return pdfChecks.get(url)
}

function usePdf(pdf) {
  const [state, setState] = useState({ url: null, ok: false })
  useEffect(() => {
    if (!pdf) return
    let live = true
    checkPdf(pdf.url).then((ok) => live && setState({ url: pdf.url, ok }))
    return () => {
      live = false
    }
  }, [pdf])
  if (!pdf) return 'none'
  if (state.url !== pdf.url) return 'checking'
  return state.ok ? 'ready' : 'missing'
}

// The issue is read in one language at a time. In English, Tamil, or Tamil & English, a
// switch chooses English or Tamil: the issue's text in that language and its narration
// with it. In any other site language there is no switch and no narration (the
// narrations are English and Tamil only): the text is shown in the site's language.
const NARRATED = { 'ta-en': 'ta', ta: 'ta', en: 'en' } // site language → the switch's first choice

export default function NewsletterReader({ issues, id, onChange, onClose, onRead }) {
  const { t, tTa, tEn, tr, lang, textLang } = useLanguage()
  const [choice, setChoice] = useState({ lang, view: NARRATED[lang] })
  // a new site language starts from its own first choice
  const view = NARRATED[lang] ? (choice.lang === lang ? choice.view : NARRATED[lang]) : null
  const chooseView = (v) => {
    if (v === view) return
    playSFX('click')
    setChoice({ lang, view: v })
  }
  // a field in the chosen language; in other site languages, translated
  const show = (v) => {
    if (v == null) return null
    if (typeof v === 'string') return view ? v : tr(v)
    return view ? v[view] || v.en || v.ta : tr(v)
  }
  // an interface string in the chosen language
  const head = (key, vars) => (view === 'ta' ? (tTa(key, vars) ?? t(key, vars)) : view === 'en' ? tEn(key, vars) : t(key, vars))
  const contentLang = view ?? textLang
  const index = issues.findIndex((v) => v.id === id)
  const issue = issues[index]
  const prev = issues[index - 1]
  const next = issues[index + 1]
  const pdf = usePdf(issue.pdf)
  const closeRef = useRef(null)
  // the issue's spoken overview in English and Tamil; turning the issue from the
  // player (‹ ›) plays the next one, turning it any other way waits for Play
  const [playOnTurn, setPlayOnTurn] = useState(false)
  const audio = { en: getNewsletterAudioUrl(issue.id, 'en'), ta: getNewsletterAudioUrl(issue.id, 'ta') }
  const turnFromPlayer = (to) => (to ? () => go(to, true) : undefined)

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    return () => opener?.focus?.({ preventScroll: true })
  }, [])

  // Escape closes the issue (not the room), unless the PDF reader is open over it;
  // the arrow keys turn to the previous or next issue
  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.pdf-modal')) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (!e.target.closest?.('input, select, textarea')) {
        // (a turn by keyboard waits for Play)
        if (e.key === 'ArrowLeft' && prev) {
          setPlayOnTurn(false)
          onChange(prev.id)
        }
        if (e.key === 'ArrowRight' && next) {
          setPlayOnTurn(false)
          onChange(next.id)
        }
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose, onChange, prev, next])

  // `play`: the turn came from the player, so the next issue's narration plays on
  function go(to, play = false) {
    playSFX('book-flip')
    setPlayOnTurn(play)
    onChange(to.id)
  }
  const read = () => {
    playSFX('click')
    onRead({ docId: issue.pdf.docId, title: show(issue.title) })
  }

  return createPortal(
    <div className="nlr-layer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="nlr" role="dialog" aria-modal="true" aria-labelledby="nlr-title">
        <button ref={closeRef} type="button" className="nlr-close" onClick={onClose} aria-label={t('newsletter.closeIssue')}>
          <X size={20} aria-hidden="true" />
        </button>

        <div className="nlr-cover">
          <img key={issue.id} src={issue.cover} alt={t('books.coverOf', { title: tr(issue.label) })} />
          <div className="nlr-turn">
            <button type="button" onClick={() => go(prev)} disabled={!prev} aria-label={prev ? t('newsletter.prevIssue', { label: tr(prev.label) }) : t('newsletter.noEarlier')}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <span>
              {tr(issue.label)} <span className="nlr-of">/ {issues.length}</span>
            </span>
            <button type="button" onClick={() => go(next)} disabled={!next} aria-label={next ? t('newsletter.nextIssue', { label: tr(next.label) }) : t('newsletter.noLater')}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="nlr-body" lang={contentLang}>
          {/* English or Tamil: the issue's text and its narration together */}
          {view && (
            <div className="nlr-lang" role="radiogroup" aria-label={head('player.narrationLanguage')}>
              {[
                ['en', 'English'],
                ['ta', 'தமிழ்'],
              ].map(([v, name]) => (
                <button key={v} type="button" role="radio" lang={v} aria-checked={view === v} className={view === v ? 'is-on' : undefined} onClick={() => chooseView(v)}>
                  {name}
                </button>
              ))}
            </div>
          )}
          <p className="nlr-kicker">
            {show(issue.label)} · {head('newsletter.name')}
          </p>
          <h2 id="nlr-title">{show(issue.title)}</h2>
          {issue.period && (
            <p className="nlr-period">
              {show(issue.period)}
              {issue.published && <span className="nlr-published">{show(issue.published)}</span>}
              {issue.pages && <span className="nlr-published">{head('newsletter.pages', { n: issue.pages })}</span>}
            </p>
          )}
          {/* the full issue, near the title so it needs no scrolling (only where its PDF is in place) */}
          {pdf === 'ready' && (
            <div className="nlr-actions is-top">
              <button type="button" className="nlr-read" onClick={read}>
                <BookOpen size={18} aria-hidden="true" />
                <span>{head('newsletter.read')}</span>
              </button>
              <button
                type="button"
                className="nlr-download"
                onClick={() => {
                  playSFX('click')
                  downloadIssue(issue.pdf)
                }}
                title={t('newsletter.downloadFile', { file: issue.pdf.downloadName })}
              >
                <Download size={17} aria-hidden="true" />
                <span>{head('newsletter.downloadShort')}</span>
              </button>
            </div>
          )}
          {issue.editors.length > 0 && (
            <ul className="nlr-editors">
              {issue.editors.map((e) => (
                <li key={e.role.en}>
                  <span className="nlr-role">{show(e.role)}</span> {show(e.name)}
                </li>
              ))}
            </ul>
          )}

          {/* the narration in the chosen language, with play and pause (none in other
              site languages); keyed by issue, so each volume's player starts afresh */}
          {view && (
            <HeritageAudioPlayer
              key={issue.id}
              sources={audio}
              tabLang={view}
              langs={[view]}
              autoPlay={playOnTurn}
              onPrev={turnFromPlayer(prev)}
              onNext={turnFromPlayer(next)}
              itemLabel="issue"
              label={t('newsletter.player', { label: show(issue.label) })}
            />
          )}

          <div className={`nlr-summary${issue.pending ? ' is-pending' : ''}`}>
            <p>{show(issue.summary)}</p>
          </div>

          {issue.stats.length > 0 && (
            <ul className="nlr-stats">
              {issue.stats.map((s) => (
                <li key={s.en}>
                  <strong>{s.value}</strong>
                  <span>{show(s)}</span>
                </li>
              ))}
            </ul>
          )}

          {issue.highlights.length > 0 && (
            <section className="nlr-section">
              <h3>{head('newsletter.highlights')}</h3>
              <ul className="nlr-highlights">
                {issue.highlights.map((h) => (
                  <li key={h.en}>
                    <p>{show(h)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {issue.contents.length > 0 && (
            <section className="nlr-section">
              <h3>{head('newsletter.contents')}</h3>
              <ul className="nlr-contents">
                {issue.contents.map((c) => (
                  <li key={c.en}>{show(c)}</li>
                ))}
              </ul>
            </section>
          )}

          <p className="nlr-art">
            {head('newsletter.coverArt')}: {show(issue.coverArt)}
          </p>

        </div>
      </article>
    </div>,
    // inside the app, so the PDF reader (also there, one layer up) opens over it
    document.querySelector('.app') ?? document.body,
  )
}
