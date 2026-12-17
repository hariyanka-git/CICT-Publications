// Prepares the Main Atrium's art from the third design, in public/ui/atrium-design/v3/
// ("reference.png" is the whole atrium; the others are its pieces), into
// public/ui/atrium-design/v3/cut/:
//
//   pillar.webp    the round column (lotus capital, glowing gold lattice between
//                  mahogany and cream marble, carved base with peacocks), cut out of its
//                  white backdrop. A round column looks the same from every side, so the
//                  scene stands it up as a picture that turns to face the visitor.
//   banner.webp    the maroon CICT banner with its gold border, cut out
//   ceiling.webp   the ringed ceiling seen from straight below. The picture shows it at
//                  an angle, its stepped rings each a little lower and flatter than the
//                  one outside it, and the chandelier hanging in front of its near half.
//                  So the far half of every ring is used (mirrored for the near half),
//                  each ring's own centre and squash interpolated between the measured
//                  rings; inside the lotus medallion the picture is used as it is.
//   plaque.webp    the half-round maroon plaque with the gold lotus, from the front of
//                  the book stand
//   lotus.webp     one small gold lotus from the stand's friezes, on transparency
//
//   npm run extract:atrium-v3

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'ui', 'atrium-design', 'v3')
const OUT = path.join(DIR, 'cut')
mkdirSync(OUT, { recursive: true })

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/atrium-design/v3/cut/${name}  ${canvas.width}×${canvas.height}  aspect ${(canvas.width / canvas.height).toFixed(4)}`)
}

async function pixels(file) {
  const im = await loadImage(path.join(DIR, file))
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  return { im, data: ctx.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height }
}

// a picture cut out of its white backdrop (cutOut trims it), at most `max` px tall
async function cut(file, name, max) {
  const b = path.join(tmpdir(), `cict-atrium-v3-${name}.png`)
  await cutOut(path.join(DIR, file), b, WHITE_BACKDROP)
  const im = await loadImage(b)
  rmSync(b, { force: true })
  const s = Math.min(1, max / im.height)
  const out = createCanvas(Math.round(im.width * s), Math.round(im.height * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(im, 0, 0, out.width, out.height)
  await save(out, name)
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

// ceiling.png (1672 × 941). The outer gold edge spans x 67–1597 on its widest row
// (y 464) and y 62–866 down the middle; ρ = 1 there, x = 832 + ρ·765·u. Measured on
// the far side of each stepped ring (ρ from its half-width), the top of its edge:
// the gopuram frieze tier ρ 0.64 at y 245, the vine tier ρ 0.49 at y 365, the lotus
// medallion ρ 0.32 at y 500, whose middle row is y 585 (the outer ring's is 464).
async function ceiling() {
  const src = await pixels('ceiling.png')
  const sample = sampler(src)
  const CX = 832
  const A = 765
  const top = lerpTable([[1, 62], [0.64, 245], [0.49, 365], [0.32, 500], [0, 585]])
  const mid = lerpTable([[1, 464], [0.32, 585], [0, 585]])
  const MEDALLION = 0.3 // inside this, the picture as it is (its near half is clear)
  const size = 2048
  const reach = 1.012
  const out = createCanvas(size, size)
  const octx = out.getContext('2d')
  const img = octx.createImageData(size, size)
  const d = img.data
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (((px + 0.5) / size) * 2 - 1) * reach
      const v = (((py + 0.5) / size) * 2 - 1) * reach // −1 is the far side (the picture's top)
      const r = Math.hypot(u, v)
      if (r > reach) continue
      const ring = Math.max(r, 1e-4)
      const vv = r < MEDALLION ? v : -Math.abs(v)
      const b = mid(ring) - top(ring) // this ring's vertical semi-axis
      const c = sample(CX + u * A, mid(ring) + (vv / ring) * b)
      const k = (py * size + px) * 4
      d[k] = c[0]
      d[k + 1] = c[1]
      d[k + 2] = c[2]
      const t = r <= 1 ? 1 : 1 - (r - 1) / (reach - 1)
      d[k + 3] = Math.round(255 * Math.max(0, Math.min(1, t)))
    }
  }
  octx.putImageData(img, 0, 0)
  await save(out, 'ceiling.webp', 92)
}

// stand.png (1448 × 1086): the half-round plaque's base runs across y 713, centred at
// x 726, 147 px either side and 150 px high
async function plaque() {
  const im = await loadImage(path.join(DIR, 'stand.png'))
  const [cx, base, rx, ry] = [726, 713, 147, 150]
  const s = 2
  const out = createCanvas(Math.round(rx * 2 * s), Math.round(ry * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.beginPath()
  ctx.ellipse(out.width / 2, out.height, rx * s, ry * s, 0, Math.PI, 0)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(im, cx - rx, base - ry, rx * 2, ry, 0, 0, out.width, out.height)
  await save(out, 'plaque.webp', 92)
}

// one lotus of the lower frieze, at x 445–490, y 658–702, its gold kept by brightness
async function lotus() {
  const src = await pixels('stand.png')
  const [x0, y0, w, h] = [445, 658, 46, 44]
  const s = 4
  const sample = sampler(src)
  const out = createCanvas(w * s, h * s)
  const ctx = out.getContext('2d')
  const img = ctx.createImageData(out.width, out.height)
  for (let y = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++) {
      const [r, g, b] = sample(x0 + x / s, y0 + y / s)
      const k = (y * out.width + x) * 4
      const lum = 0.3 * r + 0.55 * g + 0.15 * b
      img.data[k] = r
      img.data[k + 1] = g
      img.data[k + 2] = b
      img.data[k + 3] = Math.round(255 * Math.max(0, Math.min(1, (lum - 105) / 45)))
    }
  ctx.putImageData(img, 0, 0)
  await save(out, 'lotus.webp', 92)
}

// decor.png (1293 × 1216, already on transparency): the gold medallion with its vines,
// three rods and lotus on a marble block, for the walnut slat panels round the hall.
// Trimmed to what is opaque; the red fringe the picture has round its edges cleared.
async function decor() {
  const src = await pixels('decor.png')
  const { data, w, h } = src
  let [x0, y0, x1, y1] = [w, h, -1, -1]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4
      const [r, g, b, a] = [data[k], data[k + 1], data[k + 2], data[k + 3]]
      if (a < 200 && r > 120 && g < 0.55 * r && b < 0.45 * r) data[k + 3] = 0
      if (data[k + 3] > 40) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
    }
  const full = createCanvas(w, h)
  const fctx = full.getContext('2d')
  const img = fctx.createImageData(w, h)
  img.data.set(data)
  fctx.putImageData(img, 0, 0)
  const cw = x1 - x0 + 1
  const ch = y1 - y0 + 1
  const s = Math.min(1, 1024 / ch)
  const out = createCanvas(Math.round(cw * s), Math.round(ch * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(full, x0, y0, cw, ch, 0, 0, out.width, out.height)
  await save(out, 'decor.webp', 92)
}

// stand2.png (1254 × 1254), the book's stand: a maroon drum with a gold lotus and
// scrolls on its front, under a gold-banded top tier.
//   band.webp    the top tier's gold vine band, a straight stretch at the front (x
//                517–737, y 611–652), centred on its leaf; repeated mirrored round it
//   motif.webp   the drum's lotus with its scrolls (x 330–925, y 680–805), the maroon
//                round it cleared by brightness
async function standPieces() {
  const src = await pixels('stand2.png')
  const sample = sampler(src)
  const piece = async (name, [x0, y0, w, h], s, alpha) => {
    const out = createCanvas(Math.round(w * s), Math.round(h * s))
    const ctx = out.getContext('2d')
    const img = ctx.createImageData(out.width, out.height)
    for (let y = 0; y < out.height; y++)
      for (let x = 0; x < out.width; x++) {
        const [r, g, b] = sample(x0 + x / s, y0 + y / s)
        const k = (y * out.width + x) * 4
        img.data[k] = r
        img.data[k + 1] = g
        img.data[k + 2] = b
        img.data[k + 3] = alpha ? alpha(r, g, b) : 255
      }
    ctx.putImageData(img, 0, 0)
    await save(out, name, 92)
  }
  await piece('band.webp', [517, 611, 220, 41], 3)
  await piece('motif.webp', [330, 680, 595, 125], 2, (r, g, b) => Math.round(255 * Math.max(0, Math.min(1, (0.3 * r + 0.55 * g + 0.15 * b - 75) / 55))))
}

// v4/niche.png (1024 × 1536): the cream marble niche with its cusped arch, gold lotus,
// lit shelf and recess, for the yazh and the veena. Its frame is a pale cream, so only
// the purest white is backdrop.
await cut('../v4/niche.png', 'niche.webp', 1400, { is: (r, g, b) => r > 246 && g > 246 && b > 246, edge: (r, g, b) => b > 240 })
// v4/wall.png (1536 × 1024): the warm sand marble for the atrium's walls. The part
// below the spotlight at its top (rows 330 on) is kept, to be tiled mirrored.
async function wall() {
  const im = await loadImage(path.join(DIR, '..', 'v4', 'wall.png'))
  const [y0, h] = [330, im.height - 330]
  const out = createCanvas(1024, Math.round((1024 * h) / im.width))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(im, 0, y0, im.width, h, 0, 0, out.width, out.height)
  await save(out, 'wall.webp', 90)
}

await wall()
await standPieces()
await decor()
await cut('pillar.png', 'pillar.webp', 1600)
await cut('banner.png', 'banner.webp', 1200)
await ceiling()
await plaque()
await lotus()
