// Prepares the Hall of Knowledge's art from the user's pictures in
// public/ui/hall-design/ ("reference.png" is the whole corridor; the others are its
// pieces, copied from public/ui/ under plain names), into public/ui/hall-design/cut/:
//
//   door-frame.webp     the pointed archway (cream marble, gold rim, teal lotus lunette,
//                       crimson band) with its white backdrop cut away and its doorway
//                       left open
//   door-left.webp, door-right.webp   the two walnut leaves filling that doorway, split
//                       down the middle, so they can swing open
//   shrine-frame.webp   the far end's focal wall (jali screens, plants, teal and crimson
//                       arch) with its crimson inner arch left open
//   shrine-inner.webp   that inner arch (the glowing lotus and the lotus bowl), which
//                       fades away when the Achievements room opens behind it
//   medallion.webp      the lotus floor medallion, its ellipse stretched to a circle
//   lotus.webp          one glowing gold lotus from the ceiling, on transparency, its
//                       foreshortening undone
//
// Each cut-out is trimmed to what is opaque; the doorway's and the inner arch's places
// in it (fractions of its width and height) are printed, for HallDoor.jsx.
//
//   npm run extract:hall

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'ui', 'hall-design')
const OUT = path.join(DIR, 'cut')
mkdirSync(OUT, { recursive: true })

async function pixels(file) {
  const im = await loadImage(readFileSync(path.join(DIR, file)))
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  return { img: ctx.getImageData(0, 0, im.width, im.height), W: im.width, H: im.height }
}

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/hall-design/cut/${name}  ${canvas.width}×${canvas.height}`)
}

const lum = (d, i) => 0.3 * d[i * 4] + 0.55 * d[i * 4 + 1] + 0.15 * d[i * 4 + 2]

// flood from `seeds` through pixels passing `pass`; returns the reached mask
function flood(W, H, seeds, pass) {
  const m = new Uint8Array(W * H)
  const stack = []
  for (const i of seeds) if (pass(i) && !m[i]) (m[i] = 1), stack.push(i)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (n < 0 || n >= W * H || m[n] || !pass(n)) continue
      m[n] = 1
      stack.push(n)
    }
  }
  return m
}

// the white backdrop, flooded in from the border
function backdrop(img, W, H) {
  const d = img.data
  const white = (i) => d[i * 4] > 236 && d[i * 4 + 1] > 236 && d[i * 4 + 2] > 236
  const seeds = []
  for (let x = 0; x < W; x++) seeds.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) seeds.push(y * W, y * W + W - 1)
  return flood(W, H, seeds, white)
}

// every row of a mask filled between its leftmost and rightmost pixels
function fillRows(m, W, H) {
  for (let y = 0; y < H; y++) {
    let [a, b] = [-1, -1]
    for (let x = 0; x < W; x++) if (m[y * W + x]) (a < 0 && (a = x), (b = x))
    for (let x = a; a >= 0 && x <= b; x++) m[y * W + x] = 1
  }
  return m
}

// and every column between its top and bottom pixels
function fillCols(m, W, H) {
  for (let x = 0; x < W; x++) {
    let [a, b] = [-1, -1]
    for (let y = 0; y < H; y++) if (m[y * W + x]) (a < 0 && (a = y), (b = y))
    for (let y = a; a >= 0 && y <= b; y++) m[y * W + x] = 1
  }
  return m
}

function bbox(m, W, H) {
  let [x0, y0, x1, y1] = [W, H, -1, -1]
  for (let i = 0; i < W * H; i++)
    if (m[i]) {
      const x = i % W
      const y = (i - x) / W
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
  return [x0, y0, x1, y1]
}

// a copy of `img` with alpha from `keep(i)` (0…1), cropped to [x0, y0, x1, y1]
function piece(img, W, keep, [x0, y0, x1, y1]) {
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const out = createCanvas(w, h)
  const ctx = out.getContext('2d')
  const o = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y + y0) * W + (x + x0)
      const k = (y * w + x) * 4
      o.data[k] = img.data[i * 4]
      o.data[k + 1] = img.data[i * 4 + 1]
      o.data[k + 2] = img.data[i * 4 + 2]
      o.data[k + 3] = Math.round(255 * keep(i))
    }
  ctx.putImageData(o, 0, 0)
  return out
}

// soft edge: the share of a mask's pixels in the 3 × 3 round each pixel
const soft = (m, W, H) => (i) => {
  const x = i % W
  const y = (i - x) / W
  let n = 0
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += m[Math.min(H - 1, Math.max(0, y + dy)) * W + Math.min(W - 1, Math.max(0, x + dx))]
  return n / 9
}

// An archway picture split into its frame and its opening. `opening` marks the
// opening's own pixels from `seeds`; each of its rows is filled across.
async function split(file, { seeds, pass, names, halves }) {
  const { img, W, H } = await pixels(file)
  const d = img.data
  const back = backdrop(img, W, H)
  // (filled across its rows and down its columns: the openings are convex, and this
  // takes in the shadowed edge pixels the colour test misses)
  const open = fillRows(fillCols(fillRows(flood(W, H, seeds(W), (i) => pass(d, i)), W, H), W, H), W, H)
  const solid = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) solid[i] = !back[i] && !open[i] ? 1 : 0
  const frameBox = bbox(solid, W, H)
  const openBox = bbox(open, W, H)
  const [fx0, fy0, fx1, fy1] = frameBox
  const fw = fx1 - fx0 + 1
  const fh = fy1 - fy0 + 1
  await save(piece(img, W, soft(solid, W, H), frameBox), names.frame)
  const [ox0, oy0, ox1, oy1] = openBox
  const insideOpen = soft(open, W, H)
  if (halves) {
    const mid = Math.round((ox0 + ox1) / 2)
    await save(piece(img, W, insideOpen, [ox0, oy0, mid - 1, oy1]), names.left)
    await save(piece(img, W, insideOpen, [mid, oy0, ox1, oy1]), names.right)
  } else await save(piece(img, W, insideOpen, openBox), names.inner)
  const f = (v) => +v.toFixed(4)
  console.log(`  ${file}: frame ${fw}×${fh} px; opening x ${f((ox0 - fx0) / fw)}–${f((ox1 + 1 - fx0) / fw)}, y from the top ${f((oy0 - fy0) / fh)}–${f((oy1 + 1 - fy0) / fh)}`)
}

// door.png (1024 × 1536): the walnut leaves are dark brown; they are flooded from
// their outer margins (just inside the gold rim on row 900), so the thin gold inlay
// lines, the handles and the lotuses on them are taken in by the row fill
await split('door.png', {
  seeds: (W) => {
    const row = 900
    const s = []
    for (let x = 200; x < 520; x++) s.push(row * W + x)
    for (let x = 520; x < 840; x++) s.push(row * W + x)
    return s
  },
  pass: (d, i) => lum(d, i) < 118 && d[i * 4] >= d[i * 4 + 1],
  names: { frame: 'door-frame.webp', left: 'door-left.webp', right: 'door-right.webp' },
  halves: true,
})

// shrine.png (1448 × 1086): the inner arch is crimson; flooded from beside the lotus
// on row 560, so the lotus, its glow and the bowl are taken in by the row fill
await split('shrine.png', {
  seeds: (W) => [560 * W + 520, 560 * W + 930, 800 * W + 500, 800 * W + 950, 380 * W + 720],
  pass: (d, i) => {
    const [r, g, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]
    // the crimson (about 100–170, 20–60, 10–30); not the gold rim round it, whose
    // darker shades are as red but greener and with almost no blue
    return r > 90 && r < 190 && g < 72 && b >= 9 && b > g * 0.28 && r > g * 2.2
  },
  names: { frame: 'shrine-frame.webp', inner: 'shrine-inner.webp' },
})

// medallion.png (1448 × 1086): the outer edge spans x 213–1228 (widest row 532) and
// y 22–1059 down the middle
{
  const { img, W } = await pixels('medallion.png')
  const d = img.data
  const [cx, cy, a, b] = [720.5, 540.5, 507.5, 518.5]
  const size = 1400
  const out = createCanvas(size, size)
  const ctx = out.getContext('2d')
  const o = ctx.createImageData(size, size)
  for (let py = 0; py < size; py++)
    for (let px = 0; px < size; px++) {
      const u = ((px + 0.5) / size) * 2 - 1
      const v = ((py + 0.5) / size) * 2 - 1
      const r = Math.hypot(u, v)
      if (r > 1) continue
      const i = Math.round(cy + v * b * 0.995) * W + Math.round(cx + u * a * 0.995)
      o.data.set([d[i * 4], d[i * 4 + 1], d[i * 4 + 2], Math.round(255 * Math.min(1, (1 - r) / 0.004))], (py * size + px) * 4)
    }
  ctx.putImageData(o, 0, 0)
  await save(out, 'medallion.webp', 92)
}

// ceiling.png (1448 × 1086): the nearest lotus, x 485–965 and y 120–355, glowing gold
// on crimson; kept by brightness, and stretched 1.5× upright (the picture sees it
// from far below, foreshortened)
{
  const { img, W } = await pixels('ceiling.png')
  const d = img.data
  const [x0, y0, w, h, stretch] = [485, 120, 480, 236, 1.5]
  const out = createCanvas(w, Math.round(h * stretch))
  const ctx = out.getContext('2d')
  const o = ctx.createImageData(out.width, out.height)
  for (let py = 0; py < out.height; py++)
    for (let px = 0; px < w; px++) {
      const i = (y0 + Math.floor(py / stretch)) * W + x0 + px
      const l = lum(d, i)
      o.data.set([d[i * 4], d[i * 4 + 1], d[i * 4 + 2], Math.round(255 * Math.max(0, Math.min(1, (l - 100) / 70)))], (py * w + px) * 4)
    }
  ctx.putImageData(o, 0, 0)
  await save(out, 'lotus.webp', 92)
}
