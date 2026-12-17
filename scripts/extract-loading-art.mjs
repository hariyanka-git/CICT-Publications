// Builds the loading screen's background from its design reference:
//   public/ui/loading/reference.png → public/ui/loading_bg.jpg
// The reference has the titles and a progress bar painted in; the page draws
// those live, so they are erased here: every text-coloured pixel in the
// painted rows is masked and filled from the cream glow around it (a
// push-pull fill: averaged down a pyramid of the known pixels, then brought
// back up into the holes), and the fill is softened so no outline remains.
// Run: npm run extract:loading
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const SRC = 'public/ui/loading/reference.png'
const OUT = 'public/ui/loading_bg.jpg'
// the painted rows to erase, each a box in source px [x0, y0, x1, y1], kept
// tight so the arch's gold rings either side survive untouched
const ROWS = [
  [474, 6, 552, 92], // emblem and सत्यमेव जयते
  [296, 86, 730, 120], // Tamil institute name
  [306, 122, 720, 151], // English institute name
  [326, 154, 708, 186], // ✦ CICT ✦ and its rules
  [228, 186, 796, 250], // the title
  [296, 250, 728, 282], // CICT PUBLICATIONS
  [312, 283, 712, 316], // open-book rule
  [410, 330, 616, 368], // Loading… 72%
  [214, 366, 808, 410], // the bar and its end caps
  [340, 414, 690, 432], // the lotus foot's rules
  [470, 402, 560, 446], // the lotus foot (its reflection on the floor stays)
]
const SCALE = 2 // written at twice the reference's size, smoothly enlarged

const im = await loadImage(SRC)
const W = im.width
const H = im.height
const src = createCanvas(W, H)
const sctx = src.getContext('2d')
sctx.drawImage(im, 0, 0)
const img = sctx.getImageData(0, 0, W, H)
const d = img.data

// text, gold and teak are darker or more saturated than the cream glow
const isInk = (i) => {
  const r = d[i * 4]
  const g = d[i * 4 + 1]
  const b = d[i * 4 + 2]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const sat = max ? (max - min) / max : 0
  const lum = 0.3 * r + 0.59 * g + 0.11 * b
  return sat > 0.24 || lum < 212
}
let mask = new Uint8Array(W * H)
for (const [x0, y0, x1, y1] of ROWS) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (isInk(y * W + x)) mask[y * W + x] = 1
// grow the mask past each stroke's anti-aliased edge and glow
for (let pass = 0; pass < 4; pass++) {
  const grown = mask.slice()
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (mask[i]) continue
      if (mask[i - 1] || mask[i + 1] || mask[i - W] || mask[i + W]) grown[i] = 1
    }
  }
  mask = grown
}

// push-pull fill of the masked pixels, channel by channel
function fill(values, known, w, h) {
  if (w <= 2 || h <= 2) {
    let sum = 0
    let n = 0
    for (let i = 0; i < w * h; i++) if (known[i]) (sum += values[i]), n++
    const avg = n ? sum / n : 0
    return values.map((v, i) => (known[i] ? v : avg))
  }
  const w2 = Math.ceil(w / 2)
  const h2 = Math.ceil(h / 2)
  const small = new Float32Array(w2 * h2)
  const smallKnown = new Uint8Array(w2 * h2)
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < w2; x++) {
      let sum = 0
      let n = 0
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const sx = x * 2 + dx
          const sy = y * 2 + dy
          if (sx < w && sy < h && known[sy * w + sx]) (sum += values[sy * w + sx]), n++
        }
      }
      if (n) (small[y * w2 + x] = sum / n), (smallKnown[y * w2 + x] = 1)
    }
  }
  const filled = fill(small, smallKnown, w2, h2)
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (known[i]) {
        out[i] = values[i]
        continue
      }
      // bilinear from the coarser level
      const fx = Math.min(w2 - 1, Math.max(0, (x - 0.5) / 2))
      const fy = Math.min(h2 - 1, Math.max(0, (y - 0.5) / 2))
      const x0 = Math.floor(fx)
      const y0 = Math.floor(fy)
      const x1 = Math.min(w2 - 1, x0 + 1)
      const y1 = Math.min(h2 - 1, y0 + 1)
      const tx = fx - x0
      const ty = fy - y0
      const top = filled[y0 * w2 + x0] * (1 - tx) + filled[y0 * w2 + x1] * tx
      const bottom = filled[y1 * w2 + x0] * (1 - tx) + filled[y1 * w2 + x1] * tx
      out[i] = top * (1 - ty) + bottom * ty
    }
  }
  return out
}

const known = mask.map((m) => (m ? 0 : 1))
for (let c = 0; c < 3; c++) {
  const ch = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) ch[i] = d[i * 4 + c]
  const filled = fill(ch, known, W, H)
  // soften the filled pixels with their neighbours so no outline remains
  const soft = filled.slice()
  for (let pass = 0; pass < 3; pass++) {
    const prev = soft.slice()
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        if (!mask[i]) continue
        soft[i] = (prev[i] * 4 + prev[i - 1] + prev[i + 1] + prev[i - W] + prev[i + W] + prev[i - W - 1] + prev[i - W + 1] + prev[i + W - 1] + prev[i + W + 1]) / 12
      }
    }
  }
  for (let i = 0; i < W * H; i++) if (mask[i]) d[i * 4 + c] = Math.round(soft[i])
}
sctx.putImageData(img, 0, 0)

const out = createCanvas(W * SCALE, H * SCALE)
const octx = out.getContext('2d')
octx.imageSmoothingQuality = 'high'
octx.drawImage(src, 0, 0, W * SCALE, H * SCALE)
writeFileSync(OUT, out.toBuffer('image/jpeg', 90))
console.log(`${OUT}  ${W * SCALE}×${H * SCALE}`)
