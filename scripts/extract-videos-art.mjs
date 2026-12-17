// Prepares the Video Archive auditorium's art (public/ui/videos/):
//   sconce-src.png  → sconce-cut.png   bronze wall lamp, cut from black
//   arch-src.png    → arch-cut.png     carved teak stage arch and pillars, cut from black
//   frieze-src.png  → frieze.jpg       gold-on-teak frieze band, cropped to the band
//   ceiling-src.png → ceiling.jpg      coffered lotus ceiling, unwarped from its
//                                      perspective view to a flat, square panel
//   reference.png   → relief-dancer.png, relief-drum.png
//                                      the two carved wall panels of the design
//                                      reference, unwarped and given their ogee outline
// Prints each image's size and aspect ratio; VideosRoom.jsx uses them.
// Run: npm run extract:videos
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
import { BLACK_BACKDROP, cutOut } from './cutout.mjs'

const DIR = 'public/ui/videos'

async function pixels(file) {
  const im = await loadImage(file)
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  return { W: im.width, H: im.height, data: ctx.getImageData(0, 0, im.width, im.height).data, canvas: c }
}

// The homography taking the output rectangle's corners to the source quad
// [TL, TR, BR, BL], for sampling the source at each output pixel.
function homography(quad, W, H) {
  const dst = [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ]
  const A = []
  const b = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = dst[i]
    const [u, v] = quad[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }
  // Gaussian elimination
  for (let col = 0; col < 8; col++) {
    let pivot = col
    for (let r = col + 1; r < 8; r++) if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r
    ;[A[col], A[pivot]] = [A[pivot], A[col]]
    ;[b[col], b[pivot]] = [b[pivot], b[col]]
    for (let r = 0; r < 8; r++) {
      if (r === col) continue
      const f = A[r][col] / A[col][col]
      for (let k = col; k < 8; k++) A[r][k] -= f * A[col][k]
      b[r] -= f * b[col]
    }
  }
  const h = b.map((v, i) => v / A[i][i])
  return (x, y) => {
    const w = h[6] * x + h[7] * y + 1
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]
  }
}

function unwarp({ W, H, data }, quad, outW, outH) {
  const map = homography(quad, outW, outH)
  const c = createCanvas(outW, outH)
  const ctx = c.getContext('2d')
  const out = ctx.createImageData(outW, outH)
  const at = (x, y, k) => data[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4 + k]
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const [u, v] = map(x + 0.5, y + 0.5)
      const x0 = Math.floor(u - 0.5)
      const y0 = Math.floor(v - 0.5)
      const tx = u - 0.5 - x0
      const ty = v - 0.5 - y0
      const i = (y * outW + x) * 4
      for (let k = 0; k < 3; k++) {
        const top = at(x0, y0, k) * (1 - tx) + at(x0 + 1, y0, k) * tx
        const bottom = at(x0, y0 + 1, k) * (1 - tx) + at(x0 + 1, y0 + 1, k) * tx
        out.data[i + k] = Math.round(top * (1 - ty) + bottom * ty)
      }
      out.data[i + 3] = 255
    }
  }
  ctx.putImageData(out, 0, 0)
  return c
}

const report = (out, w, h) => console.log(`${out}  ${w}×${h}  aspect ${(w / h).toFixed(4)}`)

await cutOut(`${DIR}/sconce-src.png`, `${DIR}/sconce-cut.png`, BLACK_BACKDROP)
await cutOut(`${DIR}/arch-src.png`, `${DIR}/arch-cut.png`, BLACK_BACKDROP)

// the frieze: the rows and columns where the band is not black
{
  const { W, H, canvas, data } = await pixels(`${DIR}/frieze-src.png`)
  const lit = (x, y) => Math.max(data[(y * W + x) * 4], data[(y * W + x) * 4 + 1], data[(y * W + x) * 4 + 2]) > 60
  const rowLit = (y) => {
    let n = 0
    for (let x = 0; x < W; x += 4) n += lit(x, y)
    return n > W / 8
  }
  const colLit = (x, y0, y1) => {
    let n = 0
    for (let y = y0; y < y1; y += 2) n += lit(x, y)
    return n > (y1 - y0) / 6
  }
  let y0 = 0
  while (y0 < H && !rowLit(y0)) y0++
  let y1 = H - 1
  while (y1 > y0 && !rowLit(y1)) y1--
  let x0 = 0
  while (x0 < W && !colLit(x0, y0, y1)) x0++
  let x1 = W - 1
  while (x1 > x0 && !colLit(x1, y0, y1)) x1--
  // a few pixels in, clear of the soft outer edge
  ;[x0, x1, y0, y1] = [x0 + 3, x1 - 3, y0 + 2, y1 - 2]
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const out = createCanvas(w, h)
  out.getContext('2d').drawImage(canvas, x0, y0, w, h, 0, 0, w, h)
  writeFileSync(`${DIR}/frieze.jpg`, out.toBuffer('image/jpeg', 90))
  report(`${DIR}/frieze.jpg`, w, h)
}

// the ceiling: its outer frame's corners against the pale backdrop, then flattened
{
  const src = await pixels(`${DIR}/ceiling-src.png`)
  const { W, H, data } = src
  const bg = [data[0], data[1], data[2]]
  const solid = (x, y) => {
    const i = (y * W + x) * 4
    return Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 60
  }
  const span = (y) => {
    let a = -1
    let b = -1
    for (let x = 0; x < W; x++) if (solid(x, y)) (a = a < 0 ? x : a), (b = x)
    return [a, b, a < 0 ? 0 : b - a]
  }
  let top = 0
  while (top < H && span(top)[2] < W * 0.5) top++
  let bottom = H - 1
  while (bottom > top && span(bottom)[2] < W * 0.3) bottom--
  const [tl, tr] = span(top + 3)
  const [bl, br] = span(bottom - 3)
  const quad = [
    [tl, top + 3],
    [tr, top + 3],
    [br, bottom - 3],
    [bl, bottom - 3],
  ]
  console.log('ceiling frame', JSON.stringify(quad))
  const out = unwarp(src, quad, 1600, 1600)
  writeFileSync(`${DIR}/ceiling.jpg`, out.toBuffer('image/jpeg', 90))
  report(`${DIR}/ceiling.jpg`, 1600, 1600)
}

// the carved panels: unwarped from the reference, with their ogee arch outline
// cut as transparency (the wall showing above the arch's shoulders)
async function relief(quad, out) {
  const src = await pixels(`${DIR}/reference.png`)
  const w = 300
  const h = 900
  const flat = unwarp(src, quad, w, h)
  const c = createCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.beginPath()
  const shoulder = h * 0.17
  ctx.moveTo(0, h)
  ctx.lineTo(0, shoulder)
  // the ogee: out from each shoulder in a lobe, up to the point at the top
  ctx.bezierCurveTo(0, shoulder * 0.5, w * 0.18, shoulder * 0.45, w * 0.3, shoulder * 0.42)
  ctx.bezierCurveTo(w * 0.36, shoulder * 0.15, w * 0.46, h * 0.02, w * 0.5, 0)
  ctx.bezierCurveTo(w * 0.54, h * 0.02, w * 0.64, shoulder * 0.15, w * 0.7, shoulder * 0.42)
  ctx.bezierCurveTo(w * 0.82, shoulder * 0.45, w, shoulder * 0.5, w, shoulder)
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(flat, 0, 0)
  writeFileSync(out, c.toBuffer('image/png'))
  report(out, w, h)
}

await relief(
  [
    [85, 150],
    [160, 160],
    [160, 376],
    [85, 381],
  ],
  `${DIR}/relief-dancer.png`,
)
await relief(
  [
    [862, 158],
    [940, 150],
    [940, 378],
    [862, 373],
  ],
  `${DIR}/relief-drum.png`,
)
