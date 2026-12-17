import { useState } from 'react'

// Visitors: the live counter's figures (server/visitors.mjs), by country, state and city.

function Table({ rows, label }) {
  if (!rows?.length) return <p className="ad-muted">No visitors yet.</p>
  return (
    <table className="ad-table">
      <thead>
        <tr>
          <th scope="col">{label}</th>
          <th scope="col" className="ad-num">
            Visitors
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.city ?? ''}|${r.state ?? ''}|${r.country}`}>
            <td>{[r.city, r.state, r.country].filter(Boolean).join(', ')}</td>
            <td className="ad-num">{r.count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function VisitorsSection({ visitors }) {
  const [view, setView] = useState('liveBreakdown')
  if (!visitors) return <p className="ad-muted">The visitor counter is not answering (it runs with the site’s server).</p>
  const data = visitors[view]
  return (
    <div className="ad-stack">
      <div className="ad-cards">
        <div className="ad-card is-static">
          <strong>{visitors.live}</strong>
          <span>online now</span>
          <small>Tabs that checked in during the last 90 seconds, one per network address</small>
        </div>
        <div className="ad-card is-static">
          <strong>{visitors.total}</strong>
          <span>unique visitors in all</span>
          <small>Every network address seen, counted once</small>
        </div>
      </div>
      <div className="ad-row">
        {[
          ['liveBreakdown', 'Online now'],
          ['totalBreakdown', 'All visitors'],
        ].map(([id, label]) => (
          <button key={id} type="button" className={`ad-btn is-small${view === id ? ' is-primary' : ''}`} aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
        <span className="ad-muted">Updated {new Date(visitors.updated).toLocaleTimeString()} · refreshes every 20 s</span>
      </div>
      <div className="ad-grid-3 is-top">
        <section className="ad-panel">
          <h2>By country</h2>
          <Table rows={data?.countries} label="Country" />
        </section>
        <section className="ad-panel">
          <h2>By state</h2>
          <Table rows={data?.states} label="State" />
        </section>
        <section className="ad-panel">
          <h2>By city</h2>
          <Table rows={data?.cities} label="City" />
        </section>
      </div>
      <p className="ad-help">Addresses are never stored: each is kept only as a salted hash, and looked up for its location once. Settings: VISITOR_TRUST_PROXY, VISITOR_GEO_URL, VISITOR_SALT in .env.</p>
    </div>
  )
}
