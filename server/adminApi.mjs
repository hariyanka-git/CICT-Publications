// The admin dashboard's server side (/admin in the browser): sign-in, the three
// JSON stores the site reads at start-up, and uploads of audio and images.
//
//   POST /api/admin/login        { username, password }  → session cookie
//   POST /api/admin/logout
//   GET  /api/admin/session      → { user } or 401
//   GET  /api/admin/store/:name  → the store (content | settings | audio)
//   PUT  /api/admin/store/:name  ← the whole store, JSON (a dated backup of the old one is kept)
//   POST /api/admin/upload?kind=audio|image&name=file.mp3   ← the file's bytes
//   GET  /api/admin/files?kind=audio|image                  → paths already in public/
//
// The stores are public/data/admin/{content,settings,audio}.json, which the site
// fetches as /data/admin/*.json; uploads go to public/audio/library/ and
// public/media/uploads/. Every write is mirrored into dist/ when it exists, so a
// built site being served (vite preview, scripts/serve.mjs) shows it at once.
//
// One middleware (connect-style: (req, res, next)) serves all of it, in the Vite
// dev and preview servers (vite.config.js) and in scripts/serve.mjs.
//
// Sign-in: ADMIN_USERNAME and ADMIN_PASSWORD_HASH (scrypt, made by `npm run
// admin:password`) from .env, never sent to the browser. A session is an HMAC-signed
// cookie (HttpOnly, SameSite=Strict, 8 hours) under ADMIN_SESSION_SECRET. Repeated
// failures from one address are locked out for a while; every change must carry the
// X-CICT-Admin header, which a cross-site form can't send.

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const STORES = ['content', 'settings', 'audio']
const COOKIE = 'cict_admin'
const SESSION_HOURS = 8
const MAX_STORE_BYTES = 5 * 1024 * 1024
const MAX_UPLOAD_BYTES = { audio: 60 * 1024 * 1024, image: 12 * 1024 * 1024 }
const UPLOAD_TYPES = {
  audio: { dir: 'audio/library', ext: ['mp3', 'm4a', 'aac', 'ogg', 'oga', 'wav', 'webm', 'flac'] },
  image: { dir: 'media/uploads', ext: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'] },
}
const KEEP_BACKUPS = 30
const LOCKOUT = { failures: 5, windowMs: 10 * 60_000, lockMs: 5 * 60_000 }
const MIME = {
  json: 'application/json; charset=utf-8',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'audio/webm',
  flac: 'audio/flac',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
}

/** A password hash for ADMIN_PASSWORD_HASH: scrypt:<salt>:<hash>, hex. */
export function hashPassword(password) {
  const salt = randomBytes(16)
  return `scrypt:${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`
}

function passwordMatches(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored ?? '').split(':')
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const actual = scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length)
  return timingSafeEqual(actual, expected)
}

function sameText(a, b) {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && timingSafeEqual(x, y)
}

/**
 * `env`: ADMIN_USERNAME, ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET.
 * `publicDir`: where the stores and uploads live (public/, or dist/ on a server
 * holding only the build). `mirrorDirs`: other copies to keep in step (dist/).
 */
export function createAdminApi({ env = process.env, publicDir, mirrorDirs = [] }) {
  const username = env.ADMIN_USERNAME
  const passwordHash = env.ADMIN_PASSWORD_HASH
  const configured = !!(username && passwordHash)
  // without a configured secret, sessions last until the server restarts
  const secret = env.ADMIN_SESSION_SECRET || randomBytes(32).toString('hex')
  const failures = new Map() // address -> { count, first, lockedUntil }

  const storeFile = (name) => path.join(publicDir, 'data', 'admin', `${name}.json`)

  /* ---------- sessions ---------- */

  const sign = (payload) => createHmac('sha256', secret).update(payload).digest('base64url')
  function issue(user) {
    const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + SESSION_HOURS * 3600_000 })).toString('base64url')
    return `${payload}.${sign(payload)}`
  }
  function verify(token) {
    const [payload, mac] = String(token ?? '').split('.')
    if (!payload || !mac || !sameText(mac, sign(payload))) return null
    try {
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
      return data.exp > Date.now() ? data.u : null
    } catch {
      return null
    }
  }
  const cookies = (req) => Object.fromEntries((req.headers.cookie ?? '').split(';').map((c) => c.trim().split('=').map(decodeURIComponent)).filter(([k]) => k))
  const secure = (req) => req.socket?.encrypted || req.headers['x-forwarded-proto'] === 'https'
  const setCookie = (req, res, value, maxAge) =>
    res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`)
  const sessionUser = (req) => verify(cookies(req)[COOKIE])

  /* ---------- helpers ---------- */

  function send(res, status, body, headers = {}) {
    res.statusCode = status
    res.setHeader('Content-Type', MIME.json)
    res.setHeader('Cache-Control', 'no-store')
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
    res.end(JSON.stringify(body))
  }

  function readBody(req, limit) {
    return new Promise((resolve, reject) => {
      const chunks = []
      let size = 0
      req.on('data', (c) => {
        size += c.length
        if (size > limit) {
          reject(Object.assign(new Error('too large'), { status: 413 }))
          req.destroy()
        } else chunks.push(c)
      })
      req.on('end', () => resolve(Buffer.concat(chunks)))
      req.on('error', reject)
    })
  }

  // written whole or not at all, then copied to each mirror that exists
  function writeAndMirror(rel, data) {
    const target = path.join(publicDir, rel)
    mkdirSync(path.dirname(target), { recursive: true })
    const tmp = `${target}.${process.pid}.tmp`
    writeFileSync(tmp, data)
    renameSync(tmp, target)
    for (const dir of mirrorDirs) {
      if (!existsSync(dir)) continue
      const copy = path.join(dir, rel)
      mkdirSync(path.dirname(copy), { recursive: true })
      copyFileSync(target, copy)
    }
  }

  function backup(name) {
    const file = storeFile(name)
    if (!existsSync(file)) return
    const dir = path.join(publicDir, 'data', 'admin', '.history')
    mkdirSync(dir, { recursive: true })
    copyFileSync(file, path.join(dir, `${name}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`))
    const old = readdirSync(dir)
      .filter((f) => f.startsWith(`${name}-`))
      .sort()
    for (const f of old.slice(0, Math.max(0, old.length - KEEP_BACKUPS))) unlinkSync(path.join(dir, f))
  }

  // a file from public/ (stores and uploads, which the dev server may not know of
  // yet), with byte ranges so audio can be sought
  function serveFile(req, res, file) {
    const stat = statSync(file)
    const ext = path.extname(file).slice(1).toLowerCase()
    res.setHeader('Content-Type', MIME[ext] ?? 'application/octet-stream')
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Cache-Control', ext === 'json' ? 'no-cache' : 'public, max-age=3600')
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
    if (range) {
      const start = range[1] ? Number(range[1]) : stat.size - Number(range[2])
      const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
      if (start >= stat.size || start < 0 || start > end) {
        res.statusCode = 416
        res.setHeader('Content-Range', `bytes */${stat.size}`)
        return res.end()
      }
      res.statusCode = 206
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`)
      res.setHeader('Content-Length', end - start + 1)
      if (req.method === 'HEAD') return res.end()
      return createReadStream(file, { start, end }).pipe(res)
    }
    res.statusCode = 200
    res.setHeader('Content-Length', stat.size)
    if (req.method === 'HEAD') return res.end()
    createReadStream(file).pipe(res)
  }

  function listFiles(kind) {
    const roots = kind === 'image' ? ['media', 'ui', 'images'] : ['audio', 'Audio files']
    const ext = new Set(UPLOAD_TYPES[kind].ext)
    const out = []
    const walk = (dir, rel) => {
      if (!existsSync(dir) || out.length > 3000) return
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.name.startsWith('.')) continue
        if (e.isDirectory()) walk(path.join(dir, e.name), `${rel}/${e.name}`)
        else if (ext.has(path.extname(e.name).slice(1).toLowerCase())) out.push(`${rel}/${e.name}`)
      }
    }
    for (const r of roots) walk(path.join(publicDir, r), `/${r}`)
    return out.sort()
  }

  /* ---------- the routes ---------- */

  async function handle(req, res, url) {
    const route = url.pathname.slice('/api/admin/'.length)
    const address = req.socket?.remoteAddress ?? 'unknown'

    if (route === 'login' && req.method === 'POST') {
      if (!configured) return send(res, 503, { error: 'Admin sign-in is not configured on this server (ADMIN_USERNAME / ADMIN_PASSWORD_HASH in .env).' })
      const f = failures.get(address)
      if (f?.lockedUntil > Date.now()) {
        const wait = Math.ceil((f.lockedUntil - Date.now()) / 1000)
        return send(res, 429, { error: `Too many attempts. Try again in ${Math.ceil(wait / 60)} minute(s).` }, { 'Retry-After': String(wait) })
      }
      let body
      try {
        body = JSON.parse((await readBody(req, 4096)).toString() || '{}')
      } catch {
        return send(res, 400, { error: 'Bad request.' })
      }
      // both checked every time, so the answer takes as long whichever is wrong
      const userOk = sameText(body.username ?? '', username)
      const passwordOk = passwordMatches(body.password ?? '', passwordHash)
      if (!(userOk && passwordOk)) {
        const now = Date.now()
        const entry = f && now - f.first < LOCKOUT.windowMs ? f : { count: 0, first: now }
        entry.count++
        if (entry.count >= LOCKOUT.failures) entry.lockedUntil = now + LOCKOUT.lockMs
        failures.set(address, entry)
        const left = LOCKOUT.failures - entry.count
        return send(res, 401, { error: left > 0 ? `Incorrect username or password. ${left} attempt(s) left before a short lock-out.` : 'Incorrect username or password. Sign-in is locked for 5 minutes.' })
      }
      failures.delete(address)
      setCookie(req, res, issue(username), SESSION_HOURS * 3600)
      return send(res, 200, { user: username })
    }

    if (route === 'session' && req.method === 'GET') {
      const user = sessionUser(req)
      return user ? send(res, 200, { user, configured }) : send(res, 401, { error: 'Not signed in.', configured })
    }

    // everything else needs a session; changes also need the header
    const user = sessionUser(req)
    if (!user) return send(res, 401, { error: 'Your session has ended. Please sign in again.' })
    if (req.method !== 'GET' && req.headers['x-cict-admin'] !== '1') return send(res, 403, { error: 'Missing request header.' })

    if (route === 'logout' && req.method === 'POST') {
      setCookie(req, res, '', 0)
      return send(res, 200, { ok: true })
    }

    const store = /^store\/([a-z]+)$/.exec(route)
    if (store && STORES.includes(store[1])) {
      const name = store[1]
      if (req.method === 'GET') {
        const file = storeFile(name)
        return send(res, 200, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8') || '{}') : {})
      }
      if (req.method === 'PUT') {
        let data
        try {
          data = JSON.parse((await readBody(req, MAX_STORE_BYTES)).toString())
        } catch (error) {
          return send(res, error.status ?? 400, { error: error.status === 413 ? 'That is too much data to save at once.' : 'The data was not valid JSON.' })
        }
        if (!data || typeof data !== 'object' || Array.isArray(data)) return send(res, 400, { error: 'A store must be a JSON object.' })
        data._meta = { updated: new Date().toISOString(), by: user }
        backup(name)
        writeAndMirror(path.join('data', 'admin', `${name}.json`), `${JSON.stringify(data, null, 1)}\n`)
        return send(res, 200, data)
      }
    }

    if (route === 'upload' && req.method === 'POST') {
      const kind = url.searchParams.get('kind')
      const type = UPLOAD_TYPES[kind]
      if (!type) return send(res, 400, { error: 'Unknown kind of file.' })
      const original = path.basename(url.searchParams.get('name') ?? '')
      const ext = path.extname(original).slice(1).toLowerCase()
      if (!type.ext.includes(ext)) return send(res, 415, { error: `Only ${type.ext.join(', ')} files can be uploaded here.` })
      let bytes
      try {
        bytes = await readBody(req, MAX_UPLOAD_BYTES[kind])
      } catch (error) {
        return send(res, error.status ?? 400, { error: error.status === 413 ? `The file is larger than ${MAX_UPLOAD_BYTES[kind] / 1024 / 1024} MB.` : 'The upload failed.' })
      }
      if (bytes.length < 64) return send(res, 400, { error: 'The file is empty.' })
      const stem = original
        .slice(0, -ext.length - 1)
        .normalize('NFKD')
        .replace(/[^\w.-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'file'
      const name = `${stem}-${randomBytes(3).toString('hex')}.${ext}`
      writeAndMirror(path.join(type.dir, name), bytes)
      return send(res, 200, { src: `/${type.dir}/${name}`, bytes: bytes.length })
    }

    if (route === 'files' && req.method === 'GET') {
      const kind = url.searchParams.get('kind') === 'image' ? 'image' : 'audio'
      return send(res, 200, { files: listFiles(kind) })
    }

    return send(res, 404, { error: 'Not found.' })
  }

  return function adminMiddleware(req, res, next) {
    let url
    try {
      url = new URL(req.url, 'http://local')
    } catch {
      return next()
    }
    if (url.pathname.startsWith('/api/admin/')) {
      handle(req, res, url).catch((error) => {
        console.error('[admin]', error)
        if (!res.headersSent) send(res, 500, { error: 'The server could not do that.' })
      })
      return
    }
    // the stores and uploads straight from public/ (see serveFile)
    if ((req.method === 'GET' || req.method === 'HEAD') && /^\/(data\/admin\/[a-z]+\.json|audio\/library\/[^/]+|media\/uploads\/[^/]+)$/.test(url.pathname)) {
      const file = path.join(publicDir, decodeURIComponent(url.pathname))
      if (file.startsWith(publicDir) && existsSync(file) && statSync(file).isFile()) return serveFile(req, res, file)
    }
    next()
  }
}
