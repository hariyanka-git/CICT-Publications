// Cuts the artwork for the 3D opening page out of the design reference
// (design/opening-reference.png, 1870 × 841) into flat, front-on textures in
// public/ui/opening/. Panels seen at an angle are un-skewed with a
// perspective (homography) warp from the four corners measured on the
// reference. Run: npm run extract:opening
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'

const SRC = 'design/opening-reference.png'
const OUT = 'public/ui/opening'

// [name, corners TL TR BR BL in reference pixels, output size, feather px]
// feather > 0 marks a relief laid over the 3D marble: its colours are divided
// by the marble around it, so the marble becomes white and only the carving
// keeps its tone, and the edges fade to white. Drawn with multiply blending,
// it then tints whatever marble lies beneath.
const PIECES = [
  ['mural-left', [[247, 68], [381, 108], [381, 598], [247, 600]], [300, 1100], 0],
  ['mural-right', [[1488, 108], [1623, 68], [1623, 600], [1488, 598]], [300, 1100], 0],
  ['strip-left', [[421, 150], [461, 150], [461, 600], [421, 600]], [120, 1350], 0],
  ['strip-right', [[1409, 150], [1449, 150], [1449, 600], [1409, 600]], [120, 1350], 0],
  // stopped above the planter ferns at their foot
  ['spray-left', [[576, 360], [634, 360], [634, 556], [576, 556]], [174, 588], 26],
  ['spray-right', [[1224, 360], [1282, 360], [1282, 556], [1224, 556]], [174, 588], 26],
  ['inscription-left', [[0, 0], [114, 22], [114, 264], [0, 262]], [360, 760], 0],
  ['inscription-right', [[1757, 22], [1870, 0], [1870, 262], [1757, 264]], [360, 760], 0],
  // the atrium dome's central lotus medallion, from public/ui/dome.png: its
  // ellipse (seen from below at an angle) stretched back into a circle and
  // masked round
  ['../dome-medallion', [[734, 59], [1140, 59], [1140, 321], [734, 321]], [1024, 1024], 0, { src: 'public/ui/dome.png', circle: true }],
]

// Solves the 3 × 3 homography mapping the unit square's corners onto `quad`.
function squareToQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2
  const dx2 = x3 - x2
  const dy1 = y1 - y2
  const dy2 = y3 - y2
  const sx = x0 - x1 + x2 - x3
  const sy = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / den
  const h = (dx1 * sy - sx * dy1) / den
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h]
}

const sources = new Map()
async function useSource(path) {
  if (!sources.has(path)) {
    const im = await loadImage(path)
    const c = createCanvas(im.width, im.height)
    const cx = c.getContext('2d')
    cx.drawImage(im, 0, 0)
    sources.set(path, { img: im, data: cx.getImageData(0, 0, im.width, im.height).data })
  }
  ;({ img, data: sdata } = sources.get(path))
}
let img
let sdata

// bilinear sample of the current source at a fractional pixel position
function sample(x, y, out) {
  const x0 = Math.max(0, Math.min(img.width - 2, Math.floor(x)))
  const y0 = Math.max(0, Math.min(img.height - 2, Math.floor(y)))
  const fx = Math.min(1, Math.max(0, x - x0))
  const fy = Math.min(1, Math.max(0, y - y0))
  for (let c = 0; c < 3; c++) {
    const i = (y0 * img.width + x0) * 4 + c
    const top = sdata[i] * (1 - fx) + sdata[i + 4] * fx
    const bot = sdata[i + img.width * 4] * (1 - fx) + sdata[i + img.width * 4 + 4] * fx
    out[c] = top * (1 - fy) + bot * fy
  }
}

mkdirSync(OUT, { recursive: true })
const px = [0, 0, 0]
for (const [name, quad, [w, h], feather, opts = {}] of PIECES) {
  await useSource(opts.src ?? SRC)
  const [a, b, c, d, e, f, g, hh] = squareToQuad(quad)
  const out = createCanvas(w, h)
  const octx = out.getContext('2d')
  const od = octx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w
      const v = (y + 0.5) / h
      const z = g * u + hh * v + 1
      sample((a * u + b * v + c) / z, (d * u + e * v + f) / z, px)
      const i = (y * w + x) * 4
      od.data[i] = px[0]
      od.data[i + 1] = px[1]
      od.data[i + 2] = px[2]
      // `circle`: transparent outside the inscribed circle, with a 1.5 % soft edge
      const r = Math.hypot((x + 0.5) / w - 0.5, (y + 0.5) / h - 0.5) * 2
      od.data[i + 3] = opts.circle ? Math.round(255 * Math.min(1, Math.max(0, (1 - r) / 0.015))) : 255
    }
  }
  if (feather) {
    // the marble's colour: the brightest quarter of the border pixels (the
    // carving is darker than the stone around it)
    const border = []
    for (let x = 0; x < w; x++) for (const y of [2, h - 3]) border.push((y * w + x) * 4)
    for (let y = 0; y < h; y++) for (const x of [2, w - 3]) border.push((y * w + x) * 4)
    const lum = (i) => od.data[i] * 0.3 + od.data[i + 1] * 0.59 + od.data[i + 2] * 0.11
    border.sort((p, q) => lum(q) - lum(p))
    const top = border.slice(0, Math.max(1, border.length >> 2))
    const bg = [0, 1, 2].map((ch) => top.reduce((sum, i) => sum + od.data[i + ch], 0) / top.length)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const fade = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / feather) ** 1.5
        for (let ch = 0; ch < 3; ch++) {
          const rel = Math.min(1, od.data[i + ch] / bg[ch])
          od.data[i + ch] = Math.round(255 * (1 - fade * (1 - rel)))
        }
      }
    }
  }
  octx.putImageData(od, 0, 0)
  writeFileSync(`${OUT}/${name}.png`, out.toBuffer('image/png'))
  console.log(`${name}.png  ${w}×${h}`)
}
