// A complete check of the site's data, audio and build, in one run:
//
//   npm run debug              the checks below (a minute or so)
//   npm run debug -- --full    … and ESLint and the production build too
//
//   1. audio files      every MP3 in public/audio is a real MP3 over 2 KB; the
//                       ElevenLabs narrations are 44.1 kHz / 128 kbps
//   2. manifest         every narration audioManifest.js lists exists, and every
//                       narration file on disk is listed
//   3. paths in src/    every MP3 path written in src/ exists
//   4. narration text   each narration was made from its item's current text
//                       (scripts/audio-state.json), none is missing
//   5. Hindi            the Hindi narrations are exactly the floating book's chapters
//                       and the room welcomes, each beside its English and Tamil, read
//                       in Hindi (Devanagari) text
//   6. exclusions       nothing narrated for News & Events or the About Us record
//   7. data             every editable collection's entries (contentRegistry.js) are
//                       valid, with unique ids; record sections have unique ids
//   8. admin stores     public/data/admin/*.json are JSON objects
//   9. languages        every locale file parses, all 141 are listed, and the
//                       interface strings are all there
//
// Exits with 1 if anything FAILs; WARN lines are worth a look but not errors.

import { createHash } from 'node:crypto'
import { execSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const FULL = process.argv.includes('--full')
const results = { pass: 0, warn: 0, fail: 0 }
const report = (level, name, detail = '') => {
  results[level]++
  const mark = { pass: 'PASS', warn: 'WARN', fail: 'FAIL' }[level]
  console.log(`${mark}  ${name}${detail ? `\n      ${String(detail).split('\n').join('\n      ')}` : ''}`)
}
const check = (ok, name, detail, level = 'fail') => report(ok ? 'pass' : level, name, ok ? '' : detail)
const list = (items, n = 8) => items.slice(0, n).join('\n') + (items.length > n ? `\n… and ${items.length - n} more` : '')
const section = (title) => console.log(`\n── ${title}`)

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context)
    } catch (error) {
      if (specifier.startsWith('.') && !/\.[cm]?js$/.test(specifier)) return next(`${specifier}.js`, context)
      throw error
    }
  },
})
const data = (file) => import(new URL(`../src/data/${file}`, import.meta.url))
const walk = (dir, filter, out = []) => {
  if (!existsSync(dir)) return out
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, filter, out)
    else if (filter(e.name)) out.push(p)
  }
  return out
}
const rel = (p) => '/' + path.relative(PUBLIC, p).split(path.sep).join('/')

// The first MPEG frame's format (after any ID3 tag), or null if it isn't an MP3.
function mp3Format(buf) {
  let i = 0
  if (buf.subarray(0, 3).toString() === 'ID3') i = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9])
  for (const end = Math.min(buf.length - 4, i + 64 * 1024); i < end; i++) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xe0) !== 0xe0) continue
    const version = (buf[i + 1] >> 3) & 3
    const layer = (buf[i + 1] >> 1) & 3
    const bitrateIdx = buf[i + 2] >> 4
    const rateIdx = (buf[i + 2] >> 2) & 3
    if (version !== 3 || layer !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || rateIdx === 3) continue
    return { hz: [44100, 48000, 32000][rateIdx], kbps: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][bitrateIdx] }
  }
  return null
}

/* 1. audio files */
section('1. Audio files')
const NARRATION_DIRS = ['rooms', 'welcomes', 'videos', 'timeline', 'achievements', 'records', 'newsletters', 'about', 'instruments', 'audiobooks', 'books']
{
  const files = walk(path.join(PUBLIC, 'audio'), (n) => n.endsWith('.mp3'))
  const bad = []
  const offFormat = []
  for (const f of files) {
    const size = statSync(f).size
    if (size <= 2048) {
      bad.push(`${rel(f)}: only ${size} bytes`)
      continue
    }
    const fd = readFileSync(f).subarray(0, 96 * 1024)
    const fmt = mp3Format(fd)
    if (!fmt) bad.push(`${rel(f)}: not an MP3`)
    else if (NARRATION_DIRS.includes(path.relative(path.join(PUBLIC, 'audio'), f).split(path.sep)[0]) && (fmt.hz !== 44100 || fmt.kbps !== 128)) offFormat.push(`${rel(f)}: ${fmt.hz} Hz, ${fmt.kbps} kbps`)
  }
  check(!bad.length, `${files.length} MP3 files in public/audio are real MP3s over 2 KB`, list(bad))
  check(!offFormat.length, 'narrations are 44.1 kHz / 128 kbps (as generated)', list(offFormat), 'warn')
  const tmp = walk(path.join(PUBLIC, 'audio'), (n) => n.endsWith('.tmp'))
  check(!tmp.length, 'no half-written .tmp files left by an interrupted run', list(tmp.map(rel)))
}

/* 2. manifest */
section('2. Audio manifest')
const manifest = await data('audioManifest.js')
{
  const listed = new Set()
  const missing = []
  for (const [kind, items] of Object.entries(manifest.NARRATIONS)) {
    for (const [id, langs] of Object.entries(items)) {
      for (const [lang, url] of Object.entries(langs)) {
        listed.add(decodeURI(url))
        if (!existsSync(path.join(PUBLIC, decodeURI(url)))) missing.push(`${kind}:${id}:${lang} → ${url}`)
      }
    }
  }
  for (const url of Object.values(manifest.AUDIO_MANIFEST.audiobooks ?? {})) {
    listed.add(decodeURI(url))
    if (!existsSync(path.join(PUBLIC, decodeURI(url)))) missing.push(`audiobooks → ${url}`)
  }
  check(!missing.length, `every one of ${listed.size} listed narrations exists`, list(missing))
  const onDisk = NARRATION_DIRS.flatMap((d) => walk(path.join(PUBLIC, 'audio', d), (n) => n.endsWith('.mp3')).map(rel))
  const orphans = onDisk.filter((f) => !listed.has(f))
  check(!orphans.length, `every narration file on disk (${onDisk.length}) is listed — run \`node scripts/generate-audio.mjs --manifest\` if not`, list(orphans))
}

/* 3. paths in src/ */
section('3. MP3 paths written in src/')
{
  const refs = new Map()
  for (const f of walk(path.join(ROOT, 'src'), (n) => /\.(jsx?|json)$/.test(n))) {
    const text = readFileSync(f, 'utf8')
    for (const m of text.matchAll(/["'`](\/[^"'`\n]*?\.mp3)["'`]/g)) if (!m[1].includes('${')) refs.set(m[1], path.relative(ROOT, f))
  }
  const missing = [...refs].filter(([ref]) => !existsSync(path.join(PUBLIC, decodeURI(ref)))).map(([ref, from]) => `${ref} (${from})`)
  check(!missing.length, `all ${refs.size} MP3 paths in src/ exist`, list(missing))
}

/* 4. narration text */
section('4. Narrations against their current text')
let jobs = []
{
  const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'generate-audio.mjs'), '--dry-run'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
  if (run.status !== 0) report('fail', 'the narration texts could be built', run.stderr.slice(-800))
  else {
    jobs = JSON.parse(run.stdout)
    const state = JSON.parse(readFileSync(path.join(ROOT, 'scripts', 'audio-state.json'), 'utf8'))
    const hash = (t) => createHash('sha1').update(t).digest('hex').slice(0, 16)
    const exists = (f) => existsSync(path.join(PUBLIC, 'audio', f)) && statSync(path.join(PUBLIC, 'audio', f)).size > 2048
    const missing = jobs.filter((j) => !exists(j.file)).map((j) => j.file)
    const outdated = jobs.filter((j) => exists(j.file) && state[j.file] && state[j.file] !== hash(j.text)).map((j) => j.file)
    check(!missing.length, `all ${jobs.length} narrations exist`, `${missing.length} to make (node scripts/generate-audio.mjs):\n${list(missing)}`)
    check(!outdated.length, 'every narration was made from its item’s current text', `${outdated.length} made from an older text (remake with --refresh):\n${list(outdated)}`, 'warn')
  }
}

/* 5. Hindi */
section('5. Hindi narrations')
{
  const { BOOK_CHAPTERS } = await data('aboutBook.js')
  const { ROOM_ENTER_AUDIO, NO_NARRATION } = await data('roomAudio.js')
  const hiFiles = walk(path.join(PUBLIC, 'audio'), (n) => /-hi\.mp3$/.test(n)).map(rel)
  const expected = [...BOOK_CHAPTERS.map((c) => `/audio/about/chapter-${c.id}-hi.mp3`), ...Object.keys(ROOM_ENTER_AUDIO).filter((r) => !NO_NARRATION.has(r)).map((r) => `/audio/welcomes/${r}-hi.mp3`)]
  const absent = expected.filter((f) => !hiFiles.includes(f))
  const stray = hiFiles.filter((f) => !expected.includes(f))
  check(!absent.length, `all ${expected.length} Hindi narrations in place: the floating book’s ${BOOK_CHAPTERS.length} chapters and ${expected.length - BOOK_CHAPTERS.length} room welcomes`, list(absent))
  check(!stray.length, 'no Hindi narration outside that scope', list(stray))
  const unpaired = expected.filter((f) => ['en', 'ta'].some((l) => !existsSync(path.join(PUBLIC, f.replace(/-hi\.mp3$/, `-${l}.mp3`)))))
  check(!unpaired.length, 'each Hindi narration has its English and Tamil beside it', list(unpaired))
  const listedHi = expected.filter((f) => {
    const [, kind, name] = f.match(/^\/audio\/([^/]+)\/(.+)-hi\.mp3$/)
    return manifest.NARRATIONS[kind]?.[name]?.hi === f
  })
  check(listedHi.length === expected.length, 'the manifest gives each item its Hindi file (what the Listen in Hindi buttons and the welcomes play)', list(expected.filter((f) => !listedHi.includes(f))))
  const hiJobs = jobs.filter((j) => j.file.endsWith('-hi.mp3'))
  const notHindi = hiJobs.filter((j) => (j.text.match(/[ऀ-ॿ]/g) ?? []).length < (j.text.match(/\p{L}/gu) ?? []).length * 0.8).map((j) => `${j.file}: not mostly Devanagari`)
  check(hiJobs.length > 0 && !notHindi.length, `the ${hiJobs.length} Hindi narration texts are in Hindi`, list(notHindi))
  const chapterOk = BOOK_CHAPTERS.every((c) => manifest.NARRATIONS.about?.[`chapter-${c.id}`]?.hi?.includes(`chapter-${c.id}-hi`))
  const welcomeOk = Object.keys(ROOM_ENTER_AUDIO).filter((r) => !NO_NARRATION.has(r)).every((r) => manifest.NARRATIONS.welcomes?.[r]?.hi === `/audio/welcomes/${r}-hi.mp3`)
  check(chapterOk && welcomeOk, 'each Hindi file belongs to its own content (chapter id ↔ file, room ↔ welcome)')
}

/* 6. exclusions */
section('6. Exclusions')
{
  const { ABOUT_RECORD } = await data('chemmozhi2024.js')
  const forbidden = [...walk(path.join(PUBLIC, 'audio', 'news'), () => true).map(rel), ...['rooms', 'welcomes'].flatMap((d) => walk(path.join(PUBLIC, 'audio', d), (n) => n.startsWith('news-')).map(rel)), ...ABOUT_RECORD.flatMap((s) => ['en', 'ta', 'hi'].map((l) => `/audio/records/${s.id}-${l}.mp3`)).filter((f) => existsSync(path.join(PUBLIC, f)))]
  check(!forbidden.length, 'no narration for News & Events or the About Us record', list(forbidden))
  const listedForbidden = Object.keys(manifest.NARRATIONS.records ?? {}).filter((id) => ABOUT_RECORD.some((s) => s.id === id))
  check(!listedForbidden.length && !manifest.NARRATIONS.news, 'the manifest lists none for them either', list(listedForbidden))
}

/* 7. data */
section('7. Editable content')
{
  const { COLLECTIONS, idOf, validateItem } = await data('contentRegistry.js')
  for (const c of COLLECTIONS) {
    if (c.mode === 'overlay') continue
    const items = c.items()
    const ids = items.map((item, i) => idOf(c, item, i))
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
    const invalid = items.map((item, i) => [ids[i], validateItem(c, item)]).filter(([, p]) => p).map(([id, p]) => `${id}: ${p}`)
    check(!dupes.length && !invalid.length, `${c.group} · ${c.label}: ${items.length} entries valid, ids unique`, list([...dupes.map((d) => `duplicate id ${d}`), ...invalid]), invalid.length && !dupes.length ? 'warn' : 'fail')
  }
}

/* 8. admin stores */
section('8. Admin stores')
for (const name of ['content', 'settings', 'audio']) {
  const file = path.join(PUBLIC, 'data', 'admin', `${name}.json`)
  let ok = false
  let detail
  try {
    const v = JSON.parse(readFileSync(file, 'utf8'))
    ok = v && typeof v === 'object' && !Array.isArray(v)
    detail = ok ? '' : 'not a JSON object'
  } catch (error) {
    detail = existsSync(file) ? error.message : 'missing'
  }
  check(ok, `public/data/admin/${name}.json`, detail)
}

/* 9. languages */
section('9. Languages')
{
  const { LANGUAGES } = await data('languages.js')
  const index = JSON.parse(readFileSync(path.join(PUBLIC, 'locales', 'index.json'), 'utf8'))
  const indexed = Array.isArray(index) ? index : (index.languages ?? Object.keys(index))
  // (the menu also offers Tamil & English together, the default: 141 languages and that)
  const real = LANGUAGES.filter((l) => l.code !== 'ta-en')
  check(real.length === 141, `${real.length} languages in the menu, and Tamil & English together`, 'expected 141', 'warn')
  const enUiStrings = JSON.parse(readFileSync(path.join(ROOT, 'src', 'locales', 'en.json'), 'utf8')).ui
  const enUi = Object.keys(enUiStrings)
  const broken = []
  const short = []
  const byDesign = []
  for (const l of real) {
    if (l.code === 'en' || l.code === 'ta') continue
    const file = path.join(PUBLIC, 'locales', `${l.code}.json`)
    try {
      const d = JSON.parse(readFileSync(file, 'utf8'))
      // Google has no Bodo or Kashmiri: those show English throughout, by design
      if (d._meta?.supported === false) {
        byDesign.push(`${l.code}: no machine translation (shown in English)`)
        continue
      }
      const missing = enUi.filter((k) => !(k in (d.ui ?? {})))
      // a translation that lost a {placeholder} is dropped, so that string stays English
      const lostPlaceholder = missing.filter((k) => /\{\w+\}/.test(enUiStrings[k]))
      const other = missing.filter((k) => !lostPlaceholder.includes(k))
      if (lostPlaceholder.length) byDesign.push(`${l.code}: ${lostPlaceholder.length} string(s) with placeholders kept in English (${lostPlaceholder.join(', ')})`)
      if (other.length) short.push(`${l.code}: ${other.length} interface strings missing (${other.slice(0, 3).join(', ')}…)`)
    } catch (error) {
      broken.push(`${l.code}: ${existsSync(file) ? error.message : 'no file'}`)
    }
  }
  check(!broken.length, `every language file parses (${real.length - 2} machine-translated)`, list(broken))
  check(!short.length, `every language has all ${enUi.length} interface strings — run npm run i18n:translate if not`, list(short), 'warn')
  if (byDesign.length) console.log(`INFO  shown in English on purpose:\n      ${list(byDesign, 20).split('\n').join('\n      ')}`)
  check(indexed.length >= 138, `public/locales/index.json lists the languages (${indexed.length})`, 'too few', 'warn')
}

/* lint and build */
if (FULL) {
  section('10. ESLint and the production build')
  for (const [name, cmd] of [
    ['ESLint: no problems', 'npx eslint .'],
    ['npm run build', 'npm run build'],
  ]) {
    try {
      execSync(cmd, { cwd: ROOT, stdio: 'pipe', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
      report('pass', name)
    } catch (error) {
      report('fail', name, `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n'))
    }
  }
}

console.log(`\n${results.pass} passed, ${results.warn} warnings, ${results.fail} failed`)
process.exit(results.fail ? 1 : 0)
