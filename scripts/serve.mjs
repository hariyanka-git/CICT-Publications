// Serves the built site (dist/) with the admin API, for hosting it on a server
// of your own: `npm run build && npm run serve` (PORT, default 8080).
//
// Pages: every path without a file of its own gets index.html, so /admin works.
// Admin changes are written to public/ (when this checkout has one, so the next
// build keeps them) and mirrored into dist/, which is what visitors are served.
// Put it behind HTTPS (a reverse proxy such as nginx or Caddy) in production:
// the session cookie is marked Secure when the proxy says the request was https.

import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAdminApi } from '../server/adminApi.mjs'
import { createVisitorTracker } from '../server/visitors.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PUBLIC = path.join(ROOT, 'public')
const PORT = Number(process.env.PORT ?? 8080)

// .env, as Vite reads it (only the ADMIN_* settings matter here)
for (const line of existsSync(path.join(ROOT, '.env')) ? readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/) : []) {
  const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
}

if (!existsSync(path.join(DIST, 'index.html'))) {
  console.error('No build found: run `npm run build` first.')
  process.exit(1)
}

const hasPublic = existsSync(PUBLIC)
const admin = createAdminApi({ publicDir: hasPublic ? PUBLIC : DIST, mirrorDirs: hasPublic ? [DIST] : [] })
const visitors = createVisitorTracker({ dataFile: path.join(ROOT, 'data', 'visitors.json') })

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  m4v: 'video/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  pdf: 'application/pdf',
  woff2: 'font/woff2',
  glb: 'model/gltf-binary',
  ktx2: 'image/ktx2',
  hdr: 'application/octet-stream',
  wasm: 'application/wasm',
}

function sendStatic(req, res, file) {
  const stat = statSync(file)
  const ext = path.extname(file).slice(1).toLowerCase()
  res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream')
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Cache-Control', file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache')
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
  if (range) {
    const start = range[1] ? Number(range[1]) : stat.size - Number(range[2])
    const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
    if (start < 0 || start > end || start >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` })
      return res.end()
    }
    res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 })
    return req.method === 'HEAD' ? res.end() : createReadStream(file, { start, end }).pipe(res)
  }
  res.writeHead(200, { 'Content-Length': stat.size })
  return req.method === 'HEAD' ? res.end() : createReadStream(file).pipe(res)
}

createServer((req, res) => {
  visitors(req, res, () => admin(req, res, () => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405)
      return res.end()
    }
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname)
    } catch {
      res.writeHead(400)
      return res.end()
    }
    const file = path.join(DIST, pathname)
    if (file.startsWith(DIST) && existsSync(file) && statSync(file).isFile()) return sendStatic(req, res, file)
    // a page path (/admin, /…): the app; a missing file: 404
    if (path.extname(pathname)) {
      res.writeHead(404)
      return res.end('Not found')
    }
    sendStatic(req, res, path.join(DIST, 'index.html'))
  }))
}).listen(PORT, () => console.log(`CICT Publications on http://localhost:${PORT} (admin: /admin)`))
