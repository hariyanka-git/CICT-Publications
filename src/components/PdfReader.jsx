import { useEffect, useRef, useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Download, ExternalLink, Loader2, Maximize2, Minimize2, PanelLeft, Printer, Rows3, Search, X, ZoomIn, ZoomOut } from 'lucide-react'
import { NEWSLETTERS } from '../data/newsletters'
import { SOURCE_FILES, matches, pdfUrl } from '../data/publications'
import { playSFX } from '../utils/AudioManager'
import { useLanguage } from '../context/LanguageContext'

// pdf.js (and its worker) are only downloaded the first time a PDF is opened.
let pdfjs
function loadPdfjs() {
  pdfjs ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default
    return lib
  })
  return pdfjs
}

// The documents the reader opens. `download: false` hides the download button
// for a document that may only be read on the site; `downloadName` is the file
// name a download is saved under; `group` gathers documents the reader can
// switch between without closing (the newsletter's issues).
// `label` names the downloaded file; what the reader shows is docLabel(), in the
// site's language. `note` is an interface string's key.
const LARGE = 'pdf.large'
const READER_DOCS = [
  { id: 'catalogue', label: 'Catalogue', labelKey: 'books.catalogue', file: SOURCE_FILES.catalogue, note: LARGE, download: true },
  { id: 'prices', label: 'Price list', labelKey: 'books.prices', file: SOURCE_FILES.priceList, download: true },
  { id: 'braille', label: 'Braille books list', labelKey: 'braille.listTitle', file: SOURCE_FILES.braille, download: true },
  // the Newsletter room's 18 issues (public/News Letters 1-18/), not tabs in the Publications room
  ...NEWSLETTERS.filter((v) => v.pdf).map((v) => ({
    id: v.pdf.docId,
    label: `Chemmozhi Newsletter ${v.number}`,
    number: v.number,
    short: v.label,
    titleTa: v.title.ta,
    period: v.period ?? null,
    pages: v.pages ?? null,
    file: v.pdf.url.replace(/^\//, ''),
    downloadName: v.pdf.downloadName,
    note: LARGE,
    download: true,
    tab: false,
    group: 'newsletter',
  })),
]

const readerDoc = (id) => READER_DOCS.find((d) => d.id === id) ?? READER_DOCS[0]
const docLabel = (doc, t) => (doc.group === 'newsletter' ? t('pdf.newsletter', { n: doc.number }) : t(doc.labelKey))

const ZOOM_MIN = 0.5
const ZOOM_MAX = 2.5
const ZOOM_STEP = 0.25
const typing = (e) => e.target.closest?.('input, textarea, select')

// Walks the pages after `from` (wrapping round) looking for the query in each
// page's text layer. Pages are fetched one at a time, so this works on the
// large catalogue too; `isStale()` stops it.
async function findInPdf(pdf, query, from, isStale, onProgress) {
  const total = pdf.numPages
  for (let k = 1; k <= total; k++) {
    if (isStale()) return null
    const n = ((from - 1 + k) % total) + 1
    onProgress(k, total)
    const page = await pdf.getPage(n)
    const content = await page.getTextContent()
    if (matches(query, content.items.map((i) => i.str).join(' '))) return n
  }
  return 0
}

// Renders page `n` into a canvas `cssWidth` pixels wide (or fitted into
// `fit` = { w, h }), but only while `active`; an inactive canvas is emptied so
// a long document keeps only the pages near the view in memory.
function PageCanvas({ pdf, n, cssWidth, fit, active = true, className = 'reader-canvas', aspect, onError }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (!active) {
      canvas.width = 0
      canvas.height = 0
      return
    }
    let cancelled = false
    let task
    canvas.classList.add('is-rendering')
    pdf
      .getPage(n)
      .then((p) => {
        if (cancelled) return
        const base = p.getViewport({ scale: 1 })
        const scale = fit ? Math.min(fit.w / base.width, fit.h / base.height) : cssWidth / base.width
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        const viewport = p.getViewport({ scale: scale * ratio })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        canvas.style.width = `${Math.floor(viewport.width / ratio)}px`
        canvas.style.height = `${Math.floor(viewport.height / ratio)}px`
        task = p.render({ canvasContext: canvas.getContext('2d'), viewport })
        return task.promise
      })
      .then(() => !cancelled && canvas.classList.remove('is-rendering'))
      .catch((err) => {
        if (!cancelled && err?.name !== 'RenderingCancelledException') onError?.(err?.message || 'page')
      })
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [pdf, n, cssWidth, fit?.w, fit?.h, active, onError]) // eslint-disable-line react-hooks/exhaustive-deps
  // before it renders, an inactive page keeps its place in the scroll
  const placeholder = !active && aspect ? { width: `${cssWidth}px`, height: `${Math.round(cssWidth * aspect)}px` } : undefined
  return <canvas ref={ref} className={className} style={placeholder} />
}

// Which of `count` children of `root` are near the view (`margin` px around it).
function useNearView(root, count, margin) {
  const [near, setNear] = useState(() => new Set([1]))
  useEffect(() => {
    const el = root.current
    if (!el || !count) return
    const io = new IntersectionObserver(
      (entries) =>
        setNear((prev) => {
          const next = new Set(prev)
          for (const e of entries) {
            const n = Number(e.target.dataset.page)
            if (e.isIntersecting) next.add(n)
            else next.delete(n)
          }
          return next
        }),
      { root: el, rootMargin: `${margin}px 0px` },
    )
    el.querySelectorAll('[data-page]').forEach((child) => io.observe(child))
    return () => io.disconnect()
  }, [root, count, margin])
  return near
}

// The thumbnails pane: every page small, drawn as it scrolls into view.
function Thumbnails({ pdf, page, onPick }) {
  const { t } = useLanguage()
  const root = useRef(null)
  const near = useNearView(root, pdf.numPages, 400)
  useEffect(() => {
    root.current?.querySelector(`[data-page="${page}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [page])
  return (
    <nav ref={root} className="reader-thumbs" aria-label={t('book.pages')}>
      {Array.from({ length: pdf.numPages }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" data-page={n} className={n === page ? 'is-current' : undefined} onClick={() => onPick(n)} aria-label={t('pdf.pageN', { n })} aria-current={n === page ? 'page' : undefined}>
          <PageCanvas pdf={pdf} n={n} cssWidth={96} active={near.has(n)} className="reader-thumb" aspect={1.41} />
          <span>{n}</span>
        </button>
      ))}
    </nav>
  )
}

// Continuous scroll: every page at the reader's width, drawn near the view;
// the page most in view is reported as the current one.
function ScrollPages({ pdf, cssWidth, aspect, wrapRef, jump, onPage, onError }) {
  const near = useNearView(wrapRef, pdf.numPages, 900)
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const onScroll = () => {
      const top = el.getBoundingClientRect().top + el.clientHeight * 0.3
      const pages = [...el.querySelectorAll('[data-page]')]
      const at = pages.find((p) => p.getBoundingClientRect().bottom > top)
      if (at) onPage(Number(at.dataset.page))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [wrapRef, onPage])
  // a page chosen by number, thumbnail or search scrolls into view
  useEffect(() => {
    if (jump) wrapRef.current?.querySelector(`[data-page="${jump.n}"]`)?.scrollIntoView({ block: 'start' })
  }, [jump, wrapRef])
  return (
    <div className="reader-scroll">
      {Array.from({ length: pdf.numPages }, (_, i) => i + 1).map((n) => (
        <div key={n} data-page={n} className="reader-scroll-page">
          <PageCanvas pdf={pdf} n={n} cssWidth={cssWidth} active={near.has(n)} aspect={aspect} onError={onError} />
        </div>
      ))}
    </div>
  )
}

// Saves the PDF under its own file name (fetched as a file, so the browser
// downloads it rather than opening it).
async function downloadPdf(doc) {
  const url = pdfUrl(doc.file)
  const name = doc.downloadName ?? `${doc.label}.pdf`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    const href = URL.createObjectURL(await res.blob())
    const a = Object.assign(document.createElement('a'), { href, download: name })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(href), 10_000)
  } catch {
    // the plain link still downloads, without the chosen name in some browsers
    const a = Object.assign(document.createElement('a'), { href: url, download: name })
    a.click()
  }
}

// Prints the whole PDF through the browser's own viewer, in a hidden frame.
function printPdf(doc) {
  const frame = Object.assign(document.createElement('iframe'), { src: pdfUrl(doc.file), title: `Print ${doc.label}` })
  Object.assign(frame.style, { position: 'fixed', right: 0, bottom: 0, width: '1px', height: '1px', border: 0, opacity: 0 })
  frame.onload = () => {
    try {
      frame.contentWindow.focus()
      frame.contentWindow.print()
    } catch {
      window.open(pdfUrl(doc.file), '_blank', 'noopener')
    }
    setTimeout(() => frame.remove(), 60_000)
  }
  document.body.append(frame)
}

/**
 * The reader: one page fitted to the view, or the whole document as a
 * continuous scroll; a thumbnails pane; page, zoom (50–250%), find, full screen
 * (also the F key), print, new tab and download. `onLoaded(total)` reports the
 * page count once the document is open.
 */
export function Viewer({ doc, initialPage = 1, onLoaded }) {
  const { t } = useLanguage()
  const label = docLabel(doc, t)
  const [pdf, setPdf] = useState(null)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(0)
  const [page, setPage] = useState(initialPage)
  const [pageInput, setPageInput] = useState(String(initialPage))
  const [jump, setJump] = useState(null) // { n } — a page to scroll to in continuous mode
  const [zoom, setZoom] = useState(1)
  const [mode, setMode] = useState('page') // 'page' (fit page) | 'scroll' (continuous)
  const [thumbs, setThumbs] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [aspect, setAspect] = useState(1.41)
  const [full, setFull] = useState(false)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(null) // { status: 'running' | 'found' | 'none', page?, k?, total? }
  const shellRef = useRef(null)
  const wrapRef = useRef(null)
  // bumping `id` cancels the running search
  const searchRun = useRef({ id: 0 })

  // fit pages to the reading area
  useEffect(() => {
    const el = wrapRef.current
    const ro = new ResizeObserver(([entry]) => setSize({ w: Math.floor(entry.contentRect.width), h: Math.floor(entry.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    let cancelled = false
    let task
    loadPdfjs()
      .then((lib) => {
        // range requests + no auto-fetch: only the pages being viewed are downloaded
        task = lib.getDocument({ url: pdfUrl(doc.file), disableAutoFetch: true, rangeChunkSize: 262144 })
        task.onProgress = ({ loaded, total }) => total && !cancelled && setProgress(Math.min(1, loaded / total))
        return task.promise
      })
      .then(async (loaded) => {
        if (cancelled) return
        const first = (await loaded.getPage(1)).getViewport({ scale: 1 })
        if (cancelled) return
        setAspect(first.height / first.width)
        setPdf(loaded)
        onLoaded?.(loaded.numPages)
      })
      .catch((err) => !cancelled && setError(err?.message || 'document'))
    const run = searchRun.current
    return () => {
      cancelled = true
      run.id++
      task?.destroy()
    }
  }, [doc.file]) // eslint-disable-line react-hooks/exhaustive-deps

  const total = pdf?.numPages ?? 0
  const go = (n) => {
    const next = Math.max(1, Math.min(total || 1, n))
    setPage(next)
    setPageInput(String(next))
    if (mode === 'scroll') setJump({ n: next })
    else wrapRef.current?.scrollTo({ top: 0 })
  }
  // continuous scroll tells us which page is in view
  const onScrollPage = (n) => {
    setPage(n)
    setPageInput(String(n))
  }

  const toggleFull = () => {
    const el = shellRef.current
    if (document.fullscreenElement) document.exitFullscreen()
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => setFull((f) => !f))
    else setFull((f) => !f) // no Fullscreen API (iOS Safari): fill the window instead
  }
  const switchMode = () => {
    const next = mode === 'page' ? 'scroll' : 'page'
    setMode(next)
    if (next === 'scroll') setJump({ n: page })
  }
  const zoomBy = (step) => setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(z + step).toFixed(2))))
  const save = async () => {
    setSaving(true)
    await downloadPdf(doc)
    setSaving(false)
  }

  const runSearch = (e) => {
    e.preventDefault()
    if (!pdf || !query.trim()) return
    const run = searchRun.current
    const id = ++run.id
    const isStale = () => run.id !== id
    setSearch({ status: 'running', k: 0, total })
    findInPdf(pdf, query.trim(), page, isStale, (k, t) => setSearch({ status: 'running', k, total: t }))
      .then((found) => {
        if (isStale() || found === null) return
        if (found) {
          go(found)
          setSearch({ status: 'found', page: found })
        } else setSearch({ status: 'none' })
      })
      .catch(() => !isStale() && setSearch({ status: 'none' }))
  }

  // the reading area, less its padding (16/24 px), sized by the zoom
  const innerW = Math.max(0, size.w - 2)
  const fitPage = { w: innerW * zoom, h: Math.max(0, size.h - 2) * zoom }
  const downloadLabel = doc.downloadName ?? `${doc.label}.pdf`

  return (
    <div
      ref={shellRef}
      className={`reader${full ? ' is-full' : ''}`}
      onKeyDown={(e) => {
        if ((e.key === 'f' || e.key === 'F') && !typing(e) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault()
          toggleFull()
        }
      }}
    >
      <div className="reader-bar">
        <button type="button" className={`tool sm${thumbs ? ' is-on' : ''}`} onClick={() => setThumbs((t) => !t)} aria-pressed={thumbs} aria-label={t('pdf.thumbs')} title={t('pdf.thumbs')} disabled={!pdf}>
          <PanelLeft size={17} aria-hidden="true" />
        </button>
        <button type="button" className="tool sm reader-mode" onClick={switchMode} aria-pressed={mode === 'scroll'} title={mode === 'scroll' ? t('pdf.fitPageHint') : t('pdf.scrollHint')} disabled={!pdf}>
          {mode === 'scroll' ? <BookOpen size={16} aria-hidden="true" /> : <Rows3 size={16} aria-hidden="true" />}
          <span>{mode === 'scroll' ? t('pdf.fitPage') : t('pdf.scroll')}</span>
        </button>
        <span className="reader-sep" />
        <button type="button" className="tool sm" onClick={() => go(page - 1)} disabled={page <= 1} aria-label={t('book.prev')}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <form
          className="reader-page"
          onSubmit={(e) => {
            e.preventDefault()
            go(Number(pageInput) || 1)
          }}
        >
          <span>{t('pdf.page')}</span>
          <input value={pageInput} onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))} aria-label={t('pdf.pageNumber')} inputMode="numeric" />
          <span>/ {total || '…'}</span>
        </form>
        <button type="button" className="tool sm" onClick={() => go(page + 1)} disabled={!total || page >= total} aria-label={t('book.next')}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <span className="reader-sep" />
        <button type="button" className="tool sm" onClick={() => zoomBy(-ZOOM_STEP)} disabled={zoom <= ZOOM_MIN} aria-label={t('pdf.zoomOut')}>
          <ZoomOut size={17} aria-hidden="true" />
        </button>
        <span className="reader-zoom" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" className="tool sm" onClick={() => zoomBy(ZOOM_STEP)} disabled={zoom >= ZOOM_MAX} aria-label={t('pdf.zoomIn')}>
          <ZoomIn size={17} aria-hidden="true" />
        </button>
        <form className="reader-search" role="search" onSubmit={runSearch}>
          <input type="search" placeholder={t('pdf.find')} aria-label={t('pdf.find')} value={query} onChange={(e) => setQuery(e.target.value)} disabled={!pdf} />
          <button type="submit" className="tool sm" aria-label={t('pdf.findNext')} disabled={!pdf || !query.trim()}>
            <Search size={16} aria-hidden="true" />
          </button>
        </form>
        <span className="reader-spacer" />
        <button type="button" className="tool sm" onClick={toggleFull} aria-pressed={full} aria-label={full ? t('pdf.exitFull') : t('pdf.full')} title={full ? t('pdf.exitFull') : t('pdf.full')}>
          {full ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
        </button>
        <button type="button" className="tool sm" onClick={() => printPdf(doc)} aria-label={t('pdf.print')} title={t('pdf.print')}>
          <Printer size={16} aria-hidden="true" />
        </button>
        <a className="tool sm" href={pdfUrl(doc.file, page)} target="_blank" rel="noreferrer" aria-label={t('pdf.newTab')} title={t('pdf.newTab')}>
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        {doc.download && (
          <button type="button" className="reader-download" onClick={save} disabled={saving} title={t('newsletter.downloadFile', { file: downloadLabel })}>
            {saving ? <Loader2 size={16} className="reader-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            <span>
              {t('newsletter.downloadShort')} <span className="reader-download-name">({downloadLabel})</span>
            </span>
          </button>
        )}
      </div>
      {search && (
        <p className="reader-status" role="status">
          {search.status === 'running' && t('pdf.searching', { k: search.k, total: search.total })}
          {search.status === 'found' && t('pdf.found', { query, page: search.page })}
          {search.status === 'none' && t('pdf.notFound', { query })}
        </p>
      )}
      <div className="reader-body">
        {thumbs && pdf && <Thumbnails pdf={pdf} page={page} onPick={go} />}
        <div
          ref={wrapRef}
          className={`reader-page-wrap${mode === 'scroll' ? ' is-scroll' : ''}`}
          tabIndex={0}
          aria-label={t('pdf.where', { label, page, total })}
          onKeyDown={(e) => {
            if (mode === 'page' && (e.key === 'ArrowRight' || e.key === 'PageDown')) go(page + 1)
            if (mode === 'page' && (e.key === 'ArrowLeft' || e.key === 'PageUp')) go(page - 1)
          }}
        >
          {error ? (
            <p className="reader-msg">{error === 'page' ? t('pdf.pageFailed') : error === 'document' ? t('pdf.docFailed') : error}</p>
          ) : !pdf ? (
            <p className="reader-msg">
              {t('pdf.opening', { label })} {progress > 0 && `${Math.round(progress * 100)}%`}
              {doc.note && <span className="reader-note">{t(doc.note)}</span>}
            </p>
          ) : !size.w ? null : mode === 'scroll' ? (
            <ScrollPages pdf={pdf} cssWidth={Math.floor(innerW * zoom)} aspect={aspect} wrapRef={wrapRef} jump={jump} onPage={onScrollPage} onError={setError} />
          ) : (
            <PageCanvas pdf={pdf} n={Math.min(page, total)} fit={fitPage} onError={setError} />
          )}
        </div>
      </div>
    </div>
  )
}

// Document tabs + viewer, for the Publications room.
export default function PdfReader({ initialDoc = 'catalogue' }) {
  const { t } = useLanguage()
  const [docId, setDocId] = useState(initialDoc)
  const doc = readerDoc(docId)
  return (
    <div className="reader-shell">
      <div className="bp-tabs reader-tabs" role="tablist" aria-label={t('pdf.documents')}>
        {READER_DOCS.filter((d) => d.tab !== false).map((d) => (
          <button key={d.id} type="button" role="tab" aria-selected={d.id === doc.id} className={d.id === doc.id ? 'active' : undefined} onClick={() => setDocId(d.id)}>
            {docLabel(d, t)}
          </button>
        ))}
      </div>
      {/* a fresh viewer per document resets page, zoom and loading state */}
      <Viewer key={doc.id} doc={doc} />
    </div>
  )
}

// A full-window reading view over the 3D world, e.g. a book's catalogue page or
// a newsletter issue. A document in a group (the newsletter's issues) gets tabs
// to move between its siblings without closing.
export function PdfModal({ docId, page, title, onClose }) {
  const { t, tr, bilingual } = useLanguage()
  const closeRef = useRef(null)
  const [currentId, setCurrentId] = useState(docId)
  const [loadedPages, setLoadedPages] = useState({})
  useEffect(() => {
    playSFX('book-flip')
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])
  const doc = readerDoc(currentId)
  const siblings = doc.group ? READER_DOCS.filter((d) => d.group === doc.group) : []
  const pages = doc.pages ?? loadedPages[doc.id]
  const label = docLabel(doc, t)
  const heading = currentId === docId && title ? title : label
  return (
    <div className="modal-layer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="pdf-modal glass" role="dialog" aria-modal="true" aria-labelledby="pdf-modal-title">
        <header className="pdf-modal-head">
          <div>
            <p className="eyebrow">{label}</p>
            <h2 id="pdf-modal-title">
              {heading}
              {bilingual && doc.titleTa && heading === label && (
                <span className="pdf-modal-ta" lang="ta">
                  {' '}
                  · {doc.titleTa}
                </span>
              )}
            </h2>
            {(doc.period || pages) && <p className="pdf-modal-meta">{[doc.period && tr(doc.period), pages && t('newsletter.pages', { n: pages })].filter(Boolean).join(' · ')}</p>}
          </div>
          <button ref={closeRef} type="button" className="tool" onClick={onClose} aria-label={t('pdf.close')} title={t('timeline.closeShort')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {siblings.length > 1 && (
          <div className="bp-tabs reader-tabs reader-issues" role="tablist" aria-label={t('pdf.issues')}>
            {siblings.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={d.id === doc.id}
                className={d.id === doc.id ? 'active' : undefined}
                onClick={() => {
                  playSFX('book-flip')
                  setCurrentId(d.id)
                }}
              >
                {d.short ? tr(d.short) : docLabel(d, t)}
              </button>
            ))}
          </div>
        )}
        {/* a fresh viewer per document resets page, zoom and loading state */}
        <Viewer key={doc.id} doc={doc} initialPage={doc.id === docId ? page : 1} onLoaded={(n) => setLoadedPages((p) => ({ ...p, [doc.id]: n }))} />
      </section>
    </div>
  )
}
