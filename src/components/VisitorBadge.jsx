import { useCallback, useEffect, useRef, useState } from 'react'
import { Users, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import './VisitorBadge.css'

// The live visitor count, a small pill in the bottom-right corner (server/visitors.mjs:
// one visitor per IP address). The page beats every BEAT ms while it is open and says
// goodbye when the tab closes; a click opens the breakdown by country, state and city.
// Where the site runs without its server (a static host), the pill never appears.

const BEAT = 30_000
const sid = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`).replace(/[^\w-]/g, '')

const beat = (leaving = false) => {
  const body = JSON.stringify({ sid, leaving })
  if (leaving && navigator.sendBeacon) return navigator.sendBeacon('/api/visitors/beat', new Blob([body], { type: 'application/json' }))
  return fetch('/api/visitors/beat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: leaving })
    .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
    .catch(() => null)
}

function Breakdown({ rows, label }) {
  if (!rows?.length) return null
  return (
    <table className="vb-table">
      <thead>
        <tr>
          <th scope="col">{label}</th>
          <th scope="col" className="vb-num">
            #
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.city ?? ''}|${r.state ?? ''}|${r.country}`}>
            <td>{[r.city, r.state, r.country].filter(Boolean).join(', ')}</td>
            <td className="vb-num">{r.count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function VisitorBadge() {
  const { t } = useLanguage()
  const [count, setCount] = useState(null) // { live, total } once the server has answered
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [view, setView] = useState('live')
  const [by, setBy] = useState('cities')
  const root = useRef(null)
  const button = useRef(null)

  // the heartbeat, while the page is open (paused while it is hidden)
  useEffect(() => {
    let timer = null
    const send = () => beat().then((d) => d && setCount({ live: d.live, total: d.total }))
    const start = () => {
      clearInterval(timer)
      send()
      timer = setInterval(send, BEAT)
    }
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : (clearInterval(timer), beat(true)))
    const onHide = () => beat(true)
    start()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onHide)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onHide)
    }
  }, [])

  const load = useCallback(() => {
    fetch('/api/visitors?detail=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        setDetail(d)
        setCount({ live: d.live, total: d.total })
      })
      .catch(() => {})
  }, [])

  // the breakdown, fresh while it is open; Esc and a click outside close it
  useEffect(() => {
    if (!open) return
    load()
    const timer = setInterval(load, 15_000)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
        button.current?.focus()
      }
    }
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onDown)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, load])

  if (!count) return null
  const data = detail?.[view === 'live' ? 'liveBreakdown' : 'totalBreakdown']
  const LABEL = { countries: t('visitors.country'), states: t('visitors.state'), cities: t('visitors.city') }
  return (
    <div ref={root} className={`vb${open ? ' is-open' : ''}`}>
      {open && (
        <section className="vb-pop" role="dialog" aria-labelledby="vb-title">
          <header className="vb-head">
            <h2 id="vb-title">{t('visitors.title')}</h2>
            <button type="button" className="vb-close" onClick={() => setOpen(false)} aria-label={t('common.close')}>
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          <div className="vb-totals">
            <p>
              <strong>{count.live}</strong>
              <span>{t('visitors.liveNow')}</span>
            </p>
            <p>
              <strong>{count.total}</strong>
              <span>{t('visitors.allTime')}</span>
            </p>
          </div>
          <div className="vb-tabs" role="group" aria-label={t('visitors.show')}>
            {[
              ['live', t('visitors.liveNow')],
              ['total', t('visitors.allTime')],
            ].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={view === id} className={view === id ? 'is-on' : undefined} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
            <span className="vb-sep" aria-hidden="true" />
            {Object.entries(LABEL).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={by === id} className={by === id ? 'is-on' : undefined} onClick={() => setBy(id)}>
                {label}
              </button>
            ))}
          </div>
          <div className="vb-body">{data ? data[by].length ? <Breakdown rows={data[by]} label={LABEL[by]} /> : <p className="vb-note">{t('visitors.none')}</p> : <p className="vb-note">…</p>}</div>
          <p className="vb-note">{t('visitors.note')}</p>
        </section>
      )}
      <button
        ref={button}
        type="button"
        className="vb-pill"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={t('visitors.badge', { n: count.live })}
        title={t('visitors.badge', { n: count.live })}
      >
        <span className="vb-dot" aria-hidden="true" />
        <Users size={13} aria-hidden="true" />
        <span>{count.live}</span>
      </button>
    </div>
  )
}
