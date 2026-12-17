// Prepares the Main Atrium's art from the design in public/ui/atrium-design/v2/
// ("reference.png" is the whole atrium, the reference; the others are its pieces),
// into public/ui/atrium-design/v2/cut/ under plain names:
//
//   pillar.webp    the mahogany pillar with its gold frame, lines and knot, cut out of
//                  its white backdrop (it flanks the cream wall either side)
//   arch.webp      the carved cream Hall of Knowledge arch with its lotus crown and
//                  plaque, cut out (its opening is open to the bottom edge, so the
//                  flood clears it too); the doorway into the hallway
//   niche.webp     the cream arched niche with its gold lotus, lit recess and fluted
//                  mahogany base, cut out (on the side walls, by the window)
//   floor.webp     the lotus medallion seen from straight above. The picture shows it
//                  at a shallow angle, but squarely and with almost no perspective (its
//                  outer gold ring is an ellipse whose widest row is its middle row), so
//                  the ellipse is simply stretched back to a circle. The disc ends at the
//                  ring's outer edge.
//   ceiling.webp   the ringed ceiling with the gold lotus, seen from straight below, in
//                  the same way, out into the cream band round its outer mahogany ring
//                  (that band fades out, into the ceiling's own cream)
//
//   npm run extract:atrium-design

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'ui', 'atrium-design', 'v2')
const OUT = path.join(DIR, 'cut')
mkdirSync(OUT, { recursive: true })

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/atrium-design/v2/cut/${name}  ${canvas.width}×${canvas.height}  aspect ${(canvas.width / canvas.height).toFixed(4)}`)
}

// a picture cut out of its white backdrop and trimmed to what is left, scaled to at
// most `max` px on its longer side
async function cut(file, name, max, backdrop = WHITE_BACKDROP, trim = true) {
  const b = path.join(tmpdir(), `cict-atrium-${name}.png`)
  await cutOut(path.join(DIR, file), b, backdrop)
  const im = await loadImage(b)
  rmSync(b, { force: true })
  // trim to the opaque pixels
  const probe = createCanvas(im.width, im.height)
  const pctx = probe.getContext('2d')
  pctx.drawImage(im, 0, 0)
  const a = pctx.getImageData(0, 0, im.width, im.height).data
  let [x0, y0, x1, y1] = [im.width, im.height, -1, -1]
  for (let y = 0; y < im.height; y++)
    for (let x = 0; x < im.width; x++)
      if (!trim || a[(y * im.width + x) * 4 + 3] > 24) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const s = Math.min(1, max / Math.max(w, h))
  const out = createCanvas(Math.round(w * s), Math.round(h * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(im, x0, y0, w, h, 0, 0, out.width, out.height)
  console.log(`  ${file}: kept x ${x0}–${x1}, y ${y0}–${y1} of ${im.width}×${im.height}`)
  await save(out, name)
}

// An ellipse in a picture (centre, semi-axes in px, measured on its outer gold edge)
// stretched back to the circle it is: the output disc's radius 1 is that edge, and it
// runs out to `reach`, fading out from `fade` (both in the same units). `inner`, if
// given, is a smaller ring of the same design that the picture draws a little off that
// centre and less squashed ({ rho: its radius as a fraction of the outer, cy, ratio
// of its semi-axes}); between the two the centre and squash are blended, and inside
// it they are its own, so every ring comes out round about one centre.
async function disc(file, name, { cx, cy, a, b, inner }, { size, reach = 1.012, fade = 1 }) {
  const im = await loadImage(path.join(DIR, file))
  const src = createCanvas(im.width, im.height)
  const sctx = src.getContext('2d')
  sctx.drawImage(im, 0, 0)
  const s = sctx.getImageData(0, 0, im.width, im.height).data
  const sample = (x, y) => {
    // bilinear, clamped to the picture
    const xc = Math.max(0, Math.min(im.width - 1.001, x))
    const yc = Math.max(0, Math.min(im.height - 1.001, y))
    const x0 = Math.floor(xc)
    const y0 = Math.floor(yc)
    const fx = xc - x0
    const fy = yc - y0
    const out = [0, 0, 0]
    for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const k = ((y0 + dy) * im.width + x0 + dx) * 4
      out[0] += s[k] * w
      out[1] += s[k + 1] * w
      out[2] += s[k + 2] * w
    }
    return out
  }
  const out = createCanvas(size, size)
  const octx = out.getContext('2d')
  const img = octx.createImageData(size, size)
  const d = img.data
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      // (u, v) in −reach…reach across the output
      const u = (((px + 0.5) / size) * 2 - 1) * reach
      const v = (((py + 0.5) / size) * 2 - 1) * reach
      const r = Math.hypot(u, v)
      const k = (py * size + px) * 4
      if (r > reach) continue
      let [y0, bb] = [cy, b]
      if (inner) {
        const t = Math.max(0, Math.min(1, (1 - r) / (1 - inner.rho)))
        y0 = cy + (inner.cy - cy) * t
        bb = b + (a * inner.ratio - b) * t
      }
      const c = sample(cx + u * a, y0 + v * bb)
      d[k] = c[0]
      d[k + 1] = c[1]
      d[k + 2] = c[2]
      const t = r <= fade ? 1 : 1 - (r - fade) / (reach - fade)
      d[k + 3] = Math.round(255 * Math.max(0, Math.min(1, t)) ** 1.5)
    }
  }
  octx.putImageData(img, 0, 0)
  await save(out, name, 92)
}

await cut('pillar.png', 'pillar.webp', 1600)
// the carved Hall of Knowledge arch (the user's earlier picture), the doorway into the
// hallway: kept at its cut-out size, which the plaque's and opening's measurements in
// atriumArt.js / Atrium.jsx are taken on
await cut('arch.png', 'arch.webp', 1600, WHITE_BACKDROP, false)
// the niche's frame is a pale cream that fades towards white at its edge, so only the
// purest white is backdrop (the usual test floods the frame away)
await cut('niche.png', 'niche.webp', 1400, { is: (r, g, b) => r > 246 && g > 246 && b > 246, edge: (r, g, b) => b > 240 })
// floor.png (2172 × 724): the outer gold ring's outer edge spans x 394–1769 on its
// widest row (y ≈ 359) and y ≈ 1.5–717.5 down the middle
await disc('floor.png', 'floor.webp', { cx: 1081.5, cy: 359.5, a: 687.5, b: 358 }, { size: 1600, reach: 1.012, fade: 1.002 })
// ceiling.png (2172 × 724): the outer mahogany ring's gold edge spans x 213–1955 on
// its widest row (y ≈ 355) and y ≈ 19–691 down the middle; the mahogany medallion in
// the middle spans x 737–1429 and y 228–530
await disc('ceiling.png', 'ceiling.webp', { cx: 1084, cy: 355, a: 871, b: 336, inner: { rho: 346 / 871, cy: 379, ratio: 151 / 346 } }, { size: 2048, reach: 1.08, fade: 1.025 })
