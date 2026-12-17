// The live visitor counter (src/components/VisitorBadge.jsx): one visitor per IP
// address, however many tabs, devices on that network, or returns.
//
//   POST /api/visitors/beat   { sid, leaving? }  the page's heartbeat (every 30 s while
//                             it is open; `leaving` when the tab closes)
//   GET  /api/visitors        { live, total, updated }
//   GET  /api/visitors?detail=1  … plus the live and all-time breakdowns by country,
//                             state and city (counts only, never addresses)
//
// Privacy: an address is never stored. It is turned at once into an HMAC-SHA256 hash
// under a secret salt (VISITOR_SALT, or one made and kept in the data file), which
// still tells the same address apart exactly. The address itself is used only for a
// single location lookup, the first time it is seen.
//
// "Live": an address with a tab that has beaten within LIVE_TTL. "Total": every
// address ever seen. Kept in data/visitors.json (outside public/, never served).
//
// Location, in order:
//   1. the hosting proxy's headers, when it adds them: Cloudflare (cf-ipcountry,
//      cf-region, cf-ipcity with "Add visitor location headers" on), Vercel
//      (x-vercel-ip-country / -country-region / -city), Google App Engine (x-appengine-*)
//   2. a lookup service, VISITOR_GEO_URL with {ip} (default https://ipwho.is/{ip}, no
//      key), once per address, cached, at most one call every GEO_GAP ms
//      (VISITOR_GEO_URL=off to never call one)
//   3. private and local addresses: "Local network"
//
// Behind a reverse proxy, set VISITOR_TRUST_PROXY=1 so the visitor's own address is
// read from X-Forwarded-For (or CF-Connecting-IP); otherwise it is the connection's.

import { createHmac, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const LIVE_TTL = 90_000
const SAVE_EVERY = 10_000
const GEO_GAP = 1500
const GEO_RETRY = 30 * 60_000
const MAX_BODY = 512
const COUNTRY_NAMES = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null

const isPrivate = (ip) =>
  !ip ||
  ip === '::1' ||
  ip === '127.0.0.1' ||
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.|169\.254\.|0\.)/.test(ip) ||
  /^(fc|fd|fe80)/i.test(ip)

const countryName = (code) => {
  if (!code || code.length !== 2) return code || null
  try {
    return COUNTRY_NAMES?.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

export function createVisitorTracker({ dataFile, env = process.env }) {
  const trustProxy = env.VISITOR_TRUST_PROXY === '1' || env.VISITOR_TRUST_PROXY === 'true'
  const geoUrl = env.VISITOR_GEO_URL === 'off' ? null : env.VISITOR_GEO_URL || 'https://ipwho.is/{ip}'

  let store = { salt: null, visitors: {} } // visitors: hash -> { first, last, city, state, country, geo, retry }
  try {
    if (existsSync(dataFile)) store = { ...store, ...JSON.parse(readFileSync(dataFile, 'utf8')) }
  } catch (error) {
    console.error('[visitors] could not read', dataFile, error.message)
  }
  const salt = env.VISITOR_SALT || (store.salt ??= randomBytes(32).toString('hex'))
  const sessions = new Map() // hash -> Map(sid -> last beat)
  let dirty = !existsSync(dataFile)

  const hashOf = (ip) => createHmac('sha256', salt).update(ip).digest('hex').slice(0, 32)

  function addressOf(req) {
    if (trustProxy) {
      const cf = req.headers['cf-connecting-ip']
      if (cf) return String(cf).trim()
      const fwd = req.headers['x-forwarded-for']
      if (fwd) return String(fwd).split(',')[0].trim()
      const real = req.headers['x-real-ip']
      if (real) return String(real).trim()
    }
    return (req.socket?.remoteAddress ?? '').replace(/^::ffff:/, '')
  }

  function headerLocation(req) {
    const h = req.headers
    const decode = (v) => {
      try {
        return v ? decodeURIComponent(String(v)) : null
      } catch {
        return String(v)
      }
    }
    const country = h['cf-ipcountry'] || h['x-vercel-ip-country'] || h['x-appengine-country']
    if (!country || country === 'XX' || country === 'T1') return null
    return {
      country: countryName(String(country)),
      state: decode(h['cf-region'] || h['x-vercel-ip-country-region'] || h['x-appengine-region']),
      city: decode(h['cf-ipcity'] || h['x-vercel-ip-city'] || h['x-appengine-city']),
    }
  }

  /* ---------- location lookups: one per address, one at a time ---------- */
  const queue = [] // [hash, ip]
  let lookingUp = false
  async function drain() {
    if (lookingUp) return
    lookingUp = true
    while (queue.length) {
      const [hash, ip] = queue.shift()
      const v = store.visitors[hash]
      if (!v || v.geo === 'ok') continue
      try {
        const res = await fetch(geoUrl.replace('{ip}', encodeURIComponent(ip)), { signal: AbortSignal.timeout(6000), headers: { Accept: 'application/json' } })
        const d = await res.json()
        // ipwho.is: { success, city, region, country }; ip-api.com: { status, city, regionName, country }
        if (res.ok && d && d.success !== false && d.status !== 'fail') {
          Object.assign(v, { city: d.city || null, state: d.region || d.regionName || d.state || null, country: d.country || d.country_name || countryName(d.country_code || d.countryCode) || null, geo: 'ok' })
        } else Object.assign(v, { geo: 'failed', retry: Date.now() + GEO_RETRY })
      } catch {
        Object.assign(v, { geo: 'failed', retry: Date.now() + GEO_RETRY })
      }
      dirty = true
      await new Promise((r) => setTimeout(r, GEO_GAP))
    }
    lookingUp = false
  }

  function locate(hash, ip, req) {
    const v = store.visitors[hash]
    if (v.geo === 'ok' || (v.geo === 'failed' && v.retry > Date.now()) || v.geo === 'queued') return
    if (isPrivate(ip)) return Object.assign(v, { city: null, state: null, country: 'Local network', geo: 'ok' })
    const fromHeaders = headerLocation(req)
    if (fromHeaders) return Object.assign(v, fromHeaders, { geo: 'ok' })
    if (!geoUrl) return Object.assign(v, { geo: 'off' })
    v.geo = 'queued'
    queue.push([hash, ip])
    drain()
  }

  /* ---------- counting ---------- */
  function liveHashes(now = Date.now()) {
    const live = []
    for (const [hash, tabs] of sessions) {
      for (const [sid, t] of tabs) if (now - t > LIVE_TTL) tabs.delete(sid)
      if (tabs.size) live.push(hash)
      else sessions.delete(hash)
    }
    return live
  }

  function breakdown(hashes) {
    const tally = (keyOf) => {
      const m = new Map()
      for (const h of hashes) {
        const v = store.visitors[h] ?? {}
        const key = keyOf(v)
        m.set(key, (m.get(key) ?? 0) + 1)
      }
      return [...m].map(([k, count]) => ({ ...JSON.parse(k), count })).sort((a, b) => b.count - a.count)
    }
    // a missing state or city is left out ("Chennai, India"); a missing country reads Unknown
    const country = (v) => v.country || (v.geo === 'queued' ? 'Locating…' : 'Unknown')
    return {
      countries: tally((v) => JSON.stringify({ country: country(v) })),
      states: tally((v) => JSON.stringify({ state: v.state || null, country: country(v) })),
      cities: tally((v) => JSON.stringify({ city: v.city || null, state: v.state || null, country: country(v) })),
    }
  }

  function save() {
    if (!dirty) return
    dirty = false
    try {
      mkdirSync(path.dirname(dataFile), { recursive: true })
      const tmp = `${dataFile}.${process.pid}.tmp`
      writeFileSync(tmp, JSON.stringify({ salt: env.VISITOR_SALT ? undefined : salt, visitors: store.visitors }))
      renameSync(tmp, dataFile)
    } catch (error) {
      console.error('[visitors] could not save', error.message)
      dirty = true
    }
  }
  setInterval(save, SAVE_EVERY).unref?.()
  process.once?.('beforeExit', save)

  const send = (res, status, body) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify(body))
  }
  const readBody = (req) =>
    new Promise((resolve) => {
      let size = 0
      const chunks = []
      req.on('data', (c) => {
        size += c.length
        if (size <= MAX_BODY) chunks.push(c)
      })
      req.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}'))
        } catch {
          resolve({})
        }
      })
      req.on('error', () => resolve({}))
    })

  return async function visitorsMiddleware(req, res, next) {
    const url = req.url ?? ''
    if (!url.startsWith('/api/visitors')) return next()
    const now = Date.now()

    if (url.startsWith('/api/visitors/beat') && req.method === 'POST') {
      const body = await readBody(req)
      const sid = typeof body.sid === 'string' && /^[\w-]{6,64}$/.test(body.sid) ? body.sid : null
      if (!sid) return send(res, 400, { error: 'bad heartbeat' })
      const ip = addressOf(req)
      const hash = hashOf(ip || 'unknown')
      if (body.leaving) {
        sessions.get(hash)?.delete(sid)
      } else {
        if (!store.visitors[hash]) {
          store.visitors[hash] = { first: now, last: now, city: null, state: null, country: null, geo: null }
          dirty = true
        }
        const v = store.visitors[hash]
        if (now - v.last > 60_000) dirty = true
        v.last = now
        if (!sessions.has(hash)) sessions.set(hash, new Map())
        sessions.get(hash).set(sid, now)
        locate(hash, ip, req)
      }
      return send(res, 200, { live: liveHashes(now).length, total: Object.keys(store.visitors).length })
    }

    if (req.method === 'GET') {
      const live = liveHashes(now)
      const out = { live: live.length, total: Object.keys(store.visitors).length, updated: new Date(now).toISOString() }
      if (/[?&]detail=1/.test(url)) {
        out.liveBreakdown = breakdown(live)
        out.totalBreakdown = breakdown(Object.keys(store.visitors))
      }
      return send(res, 200, out)
    }
    return send(res, 405, { error: 'method not allowed' })
  }
}
