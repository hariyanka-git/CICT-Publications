// Prepares the Main Atrium's art from the fifth design, in public/ui/atrium-design/v5/
// ("reference.png" is the whole atrium; the others are the user's pieces, copied from
// public/ui/ under plain names), into public/ui/atrium-design/v5/cut/:
//
//   ceiling.webp      the lotus skylight ceiling seen from straight below. The picture
//                     shows it at an angle, each ring a little lower and flatter than the
//                     one outside it, and the halo ring hanging over its near half: so the
//                     far half of every ring is used (mirrored for the near half), each
//                     ring's centre and squash interpolated between the measured ones.
//   medallion.webp    the lotus and kolam floor medallion, its ellipse stretched back to
//                     the circle it is
//   band.webp         the dais's relief band (lamp, tree, gopuram, palms, scrolls,
//                     peacock, between teal lotus panels), unrolled off its drum
//   mural-gopuram.webp, mural-nataraja.webp   the gold-framed mural panels, cut out
//   banner.webp       the teal silk banner with its rod and tassel, cut out
//   vase.webp, horse.webp, manuscripts.webp   the props, cut out
//   knot.webp         one gold kolam knot from the medallion, on transparency
//
//   npm run extract:atrium-v5

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'ui', 'atrium-design', 'v5')
const OUT = path.join(DIR, 'cut')
mkdirSync(OUT, { recursive: true })

const load = (file) => loadImage(readFileSync(path.join(DIR, file)))

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/atrium-design/v5/cut/${name}  ${canvas.width}×${canvas.height}  aspect ${(canvas.width / canvas.height).toFixed(4)}`)
}

async function pixels(file) {
  const im = await load(file)
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  return { data: ctx.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height }
}

// bilinear sample, clamped
function sampler({ data, w, h }) {
  return (x, y) => {
    const xc = Math.max(0, Math.min(w - 1.001, x))
    const yc = Math.max(0, Math.min(h - 1.001, y))
    const x0 = Math.floor(xc)
    const y0 = Math.floor(yc)
    const fx = xc - x0
    const fy = yc - y0
    const out = [0, 0, 0]
    for (const [dx, dy, wt] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const k = ((y0 + dy) * w + x0 + dx) * 4
      out[0] += data[k] * wt
      out[1] += data[k + 1] * wt
      out[2] += data[k + 2] * wt
    }
    return out
  }
}

// piecewise-linear in ρ through [ρ, value] pairs (ρ descending)
const lerpTable = (table) => (r) => {
  if (r >= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i++) {
    const [r1, v1] = table[i - 1]
    const [r0, v0] = table[i]
    if (r >= r0) return v0 + ((v1 - v0) * (r - r0)) / (r1 - r0)
  }
  return table[table.length - 1][1]
}

// a picture cut out of its white backdrop (cutOut trims it), at most `max` px on its
// longer side
async function cut(file, name, max) {
  const b = path.join(tmpdir(), `cict-atrium-v5-${name}.png`)
  await cutOut(path.join(DIR, file), b, WHITE_BACKDROP)
  const im = await loadImage(readFileSync(b))
  rmSync(b, { force: true })
  const s = Math.min(1, max / Math.max(im.width, im.height))
  const out = createCanvas(Math.round(im.width * s), Math.round(im.height * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(im, 0, 0, out.width, out.height)
  await save(out, name)
}

// ceiling.png (1774 × 887). Outer gold edge: x 0–1773 on its widest row, y 22 at the
// top of the middle column, its middle row y 451 (ρ = 1, a = 886, centre x 886). The
// crimson filigree band's outer edge ρ 0.665 at y 184; the skylight's edge (x 438–1331,
// ρ 0.504) at y 316, its middle row y 500.
async function ceiling() {
  const sample = sampler(await pixels('ceiling.png'))
  const [CX, A] = [886, 886]
  const top = lerpTable([[1, 22], [0.665, 184], [0.504, 316], [0, 500]])
  const mid = lerpTable([[1, 451], [0.504, 500], [0, 500]])
  const size = 2048
  const out = createCanvas(size, size)
  const octx = out.getContext('2d')
  const img = octx.createImageData(size, size)
  for (let py = 0; py < size; py++)
    for (let px = 0; px < size; px++) {
      const u = ((px + 0.5) / size) * 2 - 1
      const v = ((py + 0.5) / size) * 2 - 1 // −1: the far side (the picture's top)
      const r = Math.hypot(u, v)
      if (r > 1) continue
      const ring = Math.max(r, 1e-4)
      const c = sample(CX + u * A, mid(ring) + (-Math.abs(v) / ring) * (mid(ring) - top(ring)))
      const k = (py * size + px) * 4
      img.data.set([c[0], c[1], c[2], 255], k)
    }
  octx.putImageData(img, 0, 0)
  await save(out, 'ceiling.webp', 92)
}

// medallion.png (1536 × 1024): the outer edge spans x 203–1325 (widest row y 488) and
// y 10–1010 down the middle
async function medallion() {
  const sample = sampler(await pixels('medallion.png'))
  const [cx, cy, a, b] = [764, 510, 561, 500]
  const size = 1600
  const out = createCanvas(size, size)
  const octx = out.getContext('2d')
  const img = octx.createImageData(size, size)
  for (let py = 0; py < size; py++)
    for (let px = 0; px < size; px++) {
      const u = ((px + 0.5) / size) * 2 - 1
      const v = ((py + 0.5) / size) * 2 - 1
      const r = Math.hypot(u, v)
      if (r > 1) continue
      const c = sample(cx + u * a * 0.995, cy + v * b * 0.995)
      const k = (py * size + px) * 4
      img.data.set([c[0], c[1], c[2], Math.round(255 * Math.min(1, (1 - r) / 0.004))], k)
    }
  octx.putImageData(img, 0, 0)
  await save(out, 'medallion.webp', 92)
}

// dais.png (1536 × 1024): the relief band round the drum, centred on x 770 with the
// drum's radius 640 px; its top edge at y 539 and its bottom at 683 in the middle, both
// rising by 39 px (1 − cos θ) towards the sides. Unrolled over ±75°.
async function band() {
  const sample = sampler(await pixels('dais.png'))
  const [cx, R, top, bottom, rise, max] = [770, 640, 539, 683, 39, (75 * Math.PI) / 180]
  const H = 200
  const W = Math.round((H * (R * 2 * max)) / (bottom - top))
  const out = createCanvas(W, H)
  const octx = out.getContext('2d')
  const img = octx.createImageData(W, H)
  for (let py = 0; py < H; py++)
    for (let px = 0; px < W; px++) {
      const t = ((px + 0.5) / W) * 2 - 1
      const th = t * max
      const lift = rise * (1 - Math.cos(th))
      const c = sample(cx + R * Math.sin(th), top - lift + ((py + 0.5) / H) * (bottom - top))
      img.data.set([c[0], c[1], c[2], 255], (py * W + px) * 4)
    }
  octx.putImageData(img, 0, 0)
  await save(out, 'band.webp', 92)
}

// one kolam knot (the top one) from medallion.png, its gold kept by colour
async function knot() {
  const sample = sampler(await pixels('medallion.png'))
  const [x0, y0, w, h, s] = [668, 70, 200, 145, 2]
  const out = createCanvas(w * s, h * s)
  const octx = out.getContext('2d')
  const img = octx.createImageData(out.width, out.height)
  for (let py = 0; py < out.height; py++)
    for (let px = 0; px < out.width; px++) {
      const [r, g, b] = sample(x0 + px / s, y0 + py / s)
      // gold: warm and saturated (the cream marble round it is pale)
      const sat = (r - b) / Math.max(1, r)
      const a = Math.max(0, Math.min(1, (sat - 0.32) / 0.12))
      img.data.set([r, g, b, Math.round(255 * a)], (py * out.width + px) * 4)
    }
  octx.putImageData(img, 0, 0)
  await save(out, 'knot.webp', 92)
}

// book.png (1448 × 1086): the floating book, on a warm cream backdrop with gold light
// ribbons and sparkles round it. The backdrop (and the glow under the book) is flooded
// in from the border; the pages are the backdrop's own cream and meet it along their
// top edges, so the flood is kept off them by a barrier over the spread (its top edge
// just inside the pages' top edges). Then only the largest connected piece is kept:
// the book with its crest, bells and ribbon, without the stray ribbons and sparkles
// (the scene draws its own), and its edge feathered.
const PAGES = [[140, 152], [205, 144], [470, 162], [722, 188], [980, 160], [1244, 138], [1305, 150], [1305, 800], [135, 800]]
async function book() {
  const im = await load('book.png')
  const [W, H] = [im.width, im.height]
  const c = createCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  const img = ctx.getImageData(0, 0, W, H)
  const d = img.data
  // the barrier
  const bar = createCanvas(W, H)
  const bctx = bar.getContext('2d')
  bctx.fillStyle = '#fff'
  bctx.beginPath()
  PAGES.forEach(([x, y], i) => (i ? bctx.lineTo(x, y) : bctx.moveTo(x, y)))
  bctx.closePath()
  bctx.fill()
  const barrier = bctx.getImageData(0, 0, W, H).data
  const rgb = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]
  const isBack = (i) => {
    const [r, g, b] = rgb(i)
    return barrier[i * 4] < 128 && r > 236 && g > 218 && b > 175
  }
  const near = (i, j) => Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]) < 18
  const outside = new Uint8Array(W * H)
  const stack = []
  const seed = (i) => {
    if (!outside[i] && isBack(i)) {
      outside[i] = 1
      stack.push(i)
    }
  }
  for (let x = 0; x < W; x++) seed(x), seed((H - 1) * W + x)
  for (let y = 0; y < H; y++) seed(y * W), seed(y * W + W - 1)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (n < 0 || n >= W * H || outside[n] || barrier[n * 4] >= 128) continue
      const [r, g] = rgb(n)
      if (isBack(n) || (near(n, i) && r > 222 && g > 196)) {
        outside[n] = 1
        stack.push(n)
      }
    }
  }
  // the largest piece that is left
  const label = new Int32Array(W * H)
  let best = [0, 0]
  let next = 1
  for (let i = 0; i < W * H; i++) {
    if (label[i] || outside[i]) continue
    let n = 0
    const st = [i]
    label[i] = next
    while (st.length) {
      const j = st.pop()
      n++
      const x = j % W
      for (const k of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) {
        if (k < 0 || k >= W * H || label[k] || outside[k]) continue
        label[k] = next
        st.push(k)
      }
    }
    if (n > best[1]) best = [next, n]
    next++
  }
  const keep = (i) => label[i] === best[0]
  let [x0, y0, x1, y1] = [W, H, 0, 0]
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (!keep(i)) {
        d[i * 4 + 3] = 0
        continue
      }
      // feather: the share of kept pixels round it
      let k = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) k += keep(Math.min(H - 1, Math.max(0, y + dy)) * W + Math.min(W - 1, Math.max(0, x + dx))) ? 1 : 0
      d[i * 4 + 3] = Math.round((255 * k) / 9)
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
  ctx.putImageData(img, 0, 0)
  const out = createCanvas(x1 - x0 + 1, y1 - y0 + 1)
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height)
  await save(out, 'book.webp', 92)
}

// arch.png (1448 × 1086): the Hall of Knowledge arch, on an off-white backdrop (about
// 245, 241, 236) which also fills its opening; its cream marble is warmer (red well
// above blue), so the backdrop is told apart by being nearly neutral. The opening's
// place in the cut is printed (fractions of its width, and of its height from the top),
// for Atrium.jsx: its half-width at the floor and the top of its curve.
async function arch() {
  const neutral = (r, g, b) => r - b < 15 && g - b < 11
  const tmp = path.join(tmpdir(), 'cict-atrium-v5-arch.png')
  await cutOut(path.join(DIR, 'arch.png'), tmp, { is: (r, g, b) => r > 236 && neutral(r, g, b), edge: (r, g, b) => r > 220 && neutral(r, g, b) })
  const im = await loadImage(readFileSync(tmp))
  rmSync(tmp, { force: true })
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  const d = ctx.getImageData(0, 0, im.width, im.height).data
  const [W, H] = [im.width, im.height]
  const solid = (x, y) => d[(y * W + x) * 4 + 3] > 128
  // the opening along a row a little above the feet, and up the middle
  const row = Math.round(H * 0.8)
  let [l, r] = [-1, -1]
  for (let x = Math.round(W / 2); x > 0 && l < 0; x--) if (solid(x, row)) l = x + 1
  for (let x = Math.round(W / 2); x < W && r < 0; x++) if (solid(x, row)) r = x - 1
  let top = -1
  for (let y = H - 1; y > 0 && top < 0; y--) if (solid(Math.round(W / 2), y)) top = y + 1
  // the spring: the highest row at which the opening is still nearly its full width
  let spring = row
  for (let y = row; y > top; y--) {
    let a = Math.round(W / 2)
    while (a > 0 && !solid(a, y)) a--
    if (Math.round(W / 2) - a < ((r - l) / 2) * 0.97) break
    spring = y
  }
  const f = (v) => +v.toFixed(4)
  console.log(`  arch.png: ${W}×${H}; opening x ${f(l / W)}–${f((r + 1) / W)}, top ${f(top / H)}, spring ${f(spring / H)} from the top`)
  await save(c, 'arch.webp', 92)
}

await arch()
await book()
await ceiling()
await medallion()
await band()
await knot()
await cut('mural-gopuram.png', 'mural-gopuram.webp', 1400)
await cut('mural-nataraja.png', 'mural-nataraja.webp', 1400)
await cut('banner.png', 'banner.webp', 1400)
await cut('vase.png', 'vase.webp', 900)
await cut('horse.png', 'horse.webp', 900)
await cut('manuscripts.png', 'manuscripts.webp', 1000)
