// Uploads the built site (dist/) to cPanel / shared hosting over FTP (FTPS where the
// server offers it): `npm run build && npm run deploy`.
//
// The connection details are read from .env.deploy in the project folder (never
// committed, never printed):
//   FTP_HOST=ftp.example.com
//   FTP_USER=username
//   FTP_PASSWORD=password
//   FTP_DIR=/public_html        the folder the site's address serves
//   FTP_PORT=21                 (optional)
//   FTP_SECURE=true             (optional: true = explicit FTPS, false = plain FTP)
//   SITE_URL=https://example.com (optional, for the final check)
//
//   npm run deploy -- --check   connect and list what is already in FTP_DIR; upload nothing
//   npm run deploy -- --dry     count what would be uploaded; upload nothing
//   npm run deploy              upload
//
// Files already on the server at the same size are skipped (except the page, the data
// files and .htaccess, which are always sent), so an interrupted upload can simply be
// run again. Nothing on the server is ever deleted.

import { Client } from 'basic-ftp'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const ENV_FILE = path.join(ROOT, '.env.deploy')
const args = new Set(process.argv.slice(2))
const CHECK = args.has('--check')
const DRY = args.has('--dry')

function readEnv() {
  if (!existsSync(ENV_FILE)) {
    console.error('No .env.deploy found in the project folder. Fill in the template first.')
    process.exit(1)
  }
  const env = {}
  for (const line of readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  for (const key of ['FTP_HOST', 'FTP_USER', 'FTP_PASSWORD', 'FTP_DIR']) {
    if (!env[key]) {
      console.error(`.env.deploy has no ${key}.`)
      process.exit(1)
    }
  }
  return env
}

// every file under dist/, as [relative posix path, size]
function localFiles(dir = DIST, rel = '') {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    const r = rel ? `${rel}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...localFiles(full, r))
    else out.push([r, statSync(full).size])
  }
  return out
}

const ALWAYS = /(^|\/)(index\.html|\.htaccess)$|\.json$/
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`

async function connect(env) {
  const client = new Client(120000)
  const secure = env.FTP_SECURE == null ? true : env.FTP_SECURE === 'true'
  const options = { host: env.FTP_HOST, user: env.FTP_USER, password: env.FTP_PASSWORD, port: Number(env.FTP_PORT || 21), secure, secureOptions: { rejectUnauthorized: false } }
  try {
    await client.access(options)
  } catch (error) {
    if (!secure || env.FTP_SECURE != null) throw error
    // the server offers no FTPS: fall back to plain FTP
    console.warn('FTPS was refused; connecting with plain FTP.')
    client.close()
    await client.access({ ...options, secure: false })
  }
  return client
}

async function main() {
  const env = readEnv()
  if (!CHECK && !existsSync(path.join(DIST, 'index.html'))) {
    console.error('No build found: run `npm run build` first.')
    process.exit(1)
  }
  let client = await connect(env)
  console.log(`Connected to ${env.FTP_HOST} as ${env.FTP_USER}${client.ftp.socket.encrypted ? ' (FTPS)' : ' (plain FTP)'}.`)

  if (CHECK) {
    await client.cd(env.FTP_DIR)
    console.log(`Contents of ${await client.pwd()}:`)
    for (const f of await client.list()) console.log(`  ${f.isDirectory ? '[dir] ' : '      '}${f.name}${f.isDirectory ? '' : `  (${mb(f.size)})`}`)
    client.close()
    return
  }

  const files = localFiles()
  const total = files.reduce((s, [, n]) => s + n, 0)
  console.log(`${files.length} files, ${mb(total)} to check against ${env.FTP_DIR}.`)

  // what is on the server already, one listing per folder
  const remote = new Map()
  async function remoteSizes(dir) {
    if (remote.has(dir)) return remote.get(dir)
    const sizes = new Map()
    try {
      for (const f of await client.list(`${env.FTP_DIR}/${dir}`.replace(/\/+$/, ''))) if (f.isFile) sizes.set(f.name, f.size)
    } catch {
      // the folder isn't there yet
    }
    remote.set(dir, sizes)
    return sizes
  }

  const todo = []
  for (const [rel, size] of files) {
    const dir = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel)
    const have = (await remoteSizes(dir)).get(path.posix.basename(rel))
    if (ALWAYS.test(rel) || have !== size) todo.push([rel, size])
  }
  const bytes = todo.reduce((s, [, n]) => s + n, 0)
  console.log(`${todo.length} files (${mb(bytes)}) to upload; ${files.length - todo.length} already there.`)
  if (DRY) {
    client.close()
    return
  }

  // the page itself last, so visitors never get a page whose files aren't there yet
  todo.sort(([a], [b]) => (a === 'index.html') - (b === 'index.html'))
  let done = 0
  let sent = 0
  const started = Date.now()
  let currentDir = null
  for (const [rel, size] of todo) {
    const dir = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel)
    for (let attempt = 1; ; attempt++) {
      try {
        if (dir !== currentDir) {
          await client.cd('/')
          await client.ensureDir(`${env.FTP_DIR}/${dir}`.replace(/\/+$/, ''))
          currentDir = dir
        }
        await client.uploadFrom(path.join(DIST, ...rel.split('/')), path.posix.basename(rel))
        break
      } catch (error) {
        if (attempt >= 4) throw new Error(`${rel}: ${error.message}`, { cause: error })
        console.warn(`  retrying ${rel} (${error.message})`)
        client.close()
        await new Promise((r) => setTimeout(r, 3000 * attempt))
        client = await connect(env)
        currentDir = null
      }
    }
    done++
    sent += size
    if (done % 25 === 0 || size > 20 * 1048576 || done === todo.length) {
      const secs = (Date.now() - started) / 1000
      console.log(`  ${done}/${todo.length}  ${mb(sent)} of ${mb(bytes)}  (${(sent / 1048576 / Math.max(secs, 1)).toFixed(2)} MB/s)  ${rel}`)
    }
  }
  client.close()
  console.log(`Done: ${todo.length} files uploaded.${env.SITE_URL ? ` Open ${env.SITE_URL}` : ''}`)
}

main().catch((error) => {
  console.error(`Deploy failed: ${error.message}`)
  process.exit(1)
})
