// Cuts the artwork for the welcome screens out of the painted loading screen
// (public/ui/Loading Screen.png, 1788 × 880) into transparent PNGs in
// public/ui/landing/. The carved pillar, the manuscript on its pedestal and
// the Enter button keep their colours inside a hand-measured silhouette with
// a soft edge; the gopuram mural and the emblem are keyed off the parchment
// as ink. The manuscript and button also lift off the painting itself on the
// loading screen, so they must stay cut from this exact picture.
// Run: npm run extract:sandal
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'

const SRC = 'public/ui/Loading Screen.png'
const OUT = 'public/ui/landing'

// A box blur of one plane, used to feather the silhouettes.
function blur(src, w, h, r) {
  const out = new Float32Array(src.length)
  const tmp = new Float32Array(src.length)
  for (let y = 0; y < h; y++) {
    let sum = 0
    for (let x = -r; x <= r; x++) sum += src[y * w + Math.max(0, Math.min(w - 1, x))]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / (2 * r + 1)
      sum += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let y = -r; y <= r; y++) sum += tmp[Math.max(0, Math.min(h - 1, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / (2 * r + 1)
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

// The polygon (in the piece's own pixels) as a 0–1 plane, feathered by `soft`.
function silhouette(points, w, h, soft) {
  const c = createCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fill()
  const data = ctx.getImageData(0, 0, w, h).data
  const plane = new Float32Array(w * h)
  for (let p = 0; p < w * h; p++) plane[p] = data[p * 4] / 255
  return soft ? blur(plane, w, h, soft) : plane
}

const reference = await loadImage(SRC)

const clamp01 = (x) => Math.max(0, Math.min(1, x))

// `ink`: [r, g, b, light, dark] recolours the piece, with alpha running from 0
// at luminance `light` to 1 at `dark`; without it the colours are kept.
// `etch` instead takes alpha from how much darker each pixel is than its
// surroundings, which keeps the carved lines of a low-contrast mural and
// drops its flat tone.
function piece(name, [sx, sy, w, h], { points, soft = 4, ink, etch, fade }) {
  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(reference, sx, sy, w, h, 0, 0, w, h)
  const img = ctx.getImageData(0, 0, w, h)
  const mask = points ? silhouette(points, w, h, soft) : null
  const lums = new Float32Array(w * h)
  for (let p = 0; p < w * h; p++) lums[p] = img.data[p * 4] * 0.3 + img.data[p * 4 + 1] * 0.59 + img.data[p * 4 + 2] * 0.11
  const around = etch ? blur(lums, w, h, 6) : null
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x
      const i = p * 4
      let a = mask ? mask[p] : 1
      const colour = ink ?? etch
      if (colour) {
        const [r, g, b, light, dark] = colour
        const tone = clamp01((light - lums[p]) / (light - dark))
        a *= etch ? Math.min(1, clamp01((around[p] - lums[p] - 3) / 26) + tone * 0.22) : tone
        img.data[i] = r
        img.data[i + 1] = g
        img.data[i + 2] = b
      }
      // soften the bottom edge where the page's own waves take over
      if (fade) a *= Math.max(0, Math.min(1, (h - y) / fade))
      img.data[i + 3] = 255 * a
    }
  }
  ctx.putImageData(img, 0, 0)
  writeFileSync(`${OUT}/${name}.png`, canvas.toBuffer('image/png'))
  console.log(name, w, h)
}

mkdirSync(OUT, { recursive: true })

// the carved pillar and its yali, down to where the maroon wave crosses it
piece('pillar', [0, 0, 304, 640], {
  points: [[0, 0], [302, 0], [302, 48], [232, 78], [205, 135], [190, 190], [186, 238], [200, 232], [232, 226], [262, 238], [282, 268], [300, 296], [294, 330], [272, 336], [284, 378], [276, 440], [262, 512], [270, 530], [272, 600], [268, 640], [0, 640]],
  fade: 60,
})

// the gopuram and palms, as sepia line work; the arch and gold sweeps around it are left out
piece('gopuram', [1360, 40, 428, 450], {
  points: [[70, 140], [200, 140], [200, 18], [428, 18], [428, 290], [290, 430], [122, 430], [118, 330], [72, 290]],
  soft: 12,
  etch: [120, 82, 46, 215, 140],
})

// the palm-leaf manuscript on the top of its pedestal
piece('manuscript', [520, 600, 760, 190], {
  points: [[58, 62], [104, 34], [340, 27], [400, 25], [674, 40], [678, 120], [745, 128], [760, 190], [0, 190], [2, 128], [58, 120]],
  fade: 34,
})

// the maroon Enter button and the gold scrollwork at its ends
piece('button', [560, 526, 666, 82], {
  points: [[4, 41], [30, 16], [60, 5], [606, 5], [636, 16], [662, 41], [636, 66], [606, 77], [60, 77], [30, 66]],
  soft: 2,
})

// the national emblem above the titles
piece('emblem', [846, 99, 98, 127], { ink: [74, 44, 22, 205, 110] })
