// Builds the loading screen's layers from its design reference,
//   public/ui/CICT Publications_ Tamil Heritage Loading Screen.png (1672 × 941):
//
//   public/ui/loading/backdrop.jpg   the reference with everything the page draws
//                                    live erased: the titles, the loading label,
//                                    the progress bar, and the bodies of the two
//                                    hanging lamps (their chains above the pivot
//                                    stay painted)
//   public/ui/loading/lamp-left.png  the lamps, cut from the reference so they
//   public/ui/loading/lamp-right.png sit exactly where they were and can sway
//
// and the stand-alone transparent props, cut from their white studio backdrops:
//   arch-pillars-transparent.png, manuscripts-books-transparent.png,
//   horse-statue-transparent.png
//
// Erasing: each painted row's pixels are masked and refilled from the parchment
// around them with a push-pull fill (averaged down a pyramid of the known pixels,
// then brought back up into the holes). Two passes: whole boxes first to estimate
// the parchment, then only the pixels that differ from it, so the paper texture
// between strokes survives.
//
// Lamps: the parchment behind each lamp is estimated the same way, each pixel's
// coverage is its colour distance from that estimate, and its colour is
// un-blended from it. The backdrop gets the estimate under the lamp, so lamp over
// backdrop gives back the reference at rest.
// Run: npm run extract:loading-screen
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { cutOut, WHITE_BACKDROP } from './cutout.mjs'
import { boxMask as boxMaskOf, fillRGB as fillRGBOf, grow as growOf } from './inpaint.mjs'

const REF = 'public/ui/CICT Publications_ Tamil Heritage Loading Screen.png'
const DIR = 'public/ui/loading'
mkdirSync(DIR, { recursive: true })

// painted rows, [x0, y0, x1, y1] in reference px
const ROWS = [
  [455, 205, 1218, 258], // செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்
  [500, 268, 1172, 296], // CENTRAL INSTITUTE OF CLASSICAL TAMIL
  [555, 316, 1130, 360], // ◆ CICT ◆ and its rules
  [418, 375, 1266, 470], // செம்மொழி வெளியீடுகள்
  [580, 474, 1090, 506], // CICT PUBLICATIONS
  [560, 516, 1135, 566], // the open-book rule
  [640, 598, 1034, 646], // ❖ Loading… 95% ❖
]
const SOLID = [[476, 648, 1198, 712]] // the progress bar and its glow: erased whole
// the lamps below their pivots: a chain strip and the cup with its flame halos
const LAMPS = {
  left: { pivot: [221, 204], seed: [218, 400], flames: [177, 263], parts: [[211, 204, 232, 345], [152, 335, 290, 454]] },
  right: { pivot: [1453, 200], seed: [1455, 400], flames: [1411, 1496], parts: [[1443, 200, 1464, 345], [1390, 335, 1524, 454]] },
}
// surely brass: far more saturated than the parchment (~0.42), or dark
const isBrass = (r, g, b) => {
  const mx = Math.max(r, g, b)
  const sat = mx ? (mx - Math.min(r, g, b)) / mx : 0
  return sat > 0.52 || 0.3 * r + 0.59 * g + 0.11 * b < 120
}

const im = await loadImage(REF)
const W = im.width
const H = im.height
const canvas = createCanvas(W, H)
const ctx = canvas.getContext('2d')
ctx.drawImage(im, 0, 0)
const img = ctx.getImageData(0, 0, W, H)
const d = img.data
const orig = new Uint8ClampedArray(d)

// the whole image filled where `mask` is set: three Float32 channels
const fillRGB = (mask) => fillRGBOf(orig, W, H, mask)
const boxMask = (boxes) => boxMaskOf(W, H, boxes)
const dist = (est, i) => Math.abs(orig[i * 4] - est[0][i]) + Math.abs(orig[i * 4 + 1] - est[1][i]) + Math.abs(orig[i * 4 + 2] - est[2][i])
const grow = (mask, passes) => growOf(mask, W, H, passes)

// --- the lamps ---------------------------------------------------------------
const lampParts = Object.values(LAMPS).flatMap((l) => l.parts)
const lampEst = fillRGB(boxMask(lampParts))
const lampAlpha = new Float32Array(W * H)
const inLamp = boxMask(lampParts)
// the lamp itself: the brass connected to its body, and its bright flames,
// grown a little for the anti-aliased rim. Watermarks and the flames' soft halos
// are left out, so they stay painted on the backdrop.
let body = new Uint8Array(W * H)
for (const { seed: [sx, sy], flames } of Object.values(LAMPS)) {
  const stack = [sy * W + sx]
  body[stack[0]] = 1
  while (stack.length) {
    const i = stack.pop()
    for (const n of [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) {
      if (body[n] || !inLamp[n] || !isBrass(orig[n * 4], orig[n * 4 + 1], orig[n * 4 + 2])) continue
      body[n] = 1
      stack.push(n)
    }
  }
  for (const fx of flames) {
    for (let y = 343; y < 392; y++) {
      for (let x = fx - 8; x <= fx + 8; x++) {
        const i = y * W + x
        if (0.3 * orig[i * 4] + 0.59 * orig[i * 4 + 1] + 0.11 * orig[i * 4 + 2] > 236) body[i] = 1
      }
    }
  }
}
body = grow(body, 2)
for (let i = 0; i < W * H; i++) if (body[i] && inLamp[i]) lampAlpha[i] = Math.min(1, Math.max(0, (dist(lampEst, i) - 16) / 42))
// pale highlights enclosed by brass are lamp too: whatever the parchment
// outside cannot reach is a hole, made solid
for (const { parts } of Object.values(LAMPS)) {
  const [x0, y0, x1, y1] = [Math.min(...parts.map((p) => p[0])), Math.min(...parts.map((p) => p[1])), Math.max(...parts.map((p) => p[2])), Math.max(...parts.map((p) => p[3]))]
  const outside = new Uint8Array(W * H)
  const stack = []
  const visit = (x, y) => {
    const i = y * W + x
    if (x < x0 || y < y0 || x >= x1 || y >= y1 || outside[i] || body[i]) return
    outside[i] = 1
    stack.push(i)
  }
  for (let x = x0; x < x1; x++) visit(x, y1 - 1)
  for (let y = y0; y < y1; y++) visit(x0, y), visit(x1 - 1, y)
  for (let x = x0; x < x1; x++) if (!inLamp[y0 * W + x]) visit(x, y0)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    const y = (i - x) / W
    visit(x - 1, y), visit(x + 1, y), visit(x, y - 1), visit(x, y + 1)
  }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!body[y * W + x] && !outside[y * W + x] && inLamp[y * W + x]) lampAlpha[y * W + x] = 1
}

const lampMeta = {}
for (const [name, { pivot, parts }] of Object.entries(LAMPS)) {
  const x0 = Math.min(...parts.map((p) => p[0]))
  const y0 = Math.min(...parts.map((p) => p[1]))
  const x1 = Math.max(...parts.map((p) => p[2]))
  const y1 = Math.max(...parts.map((p) => p[3]))
  const w = x1 - x0
  const h = y1 - y0
  const c = createCanvas(w, h)
  const cx = c.getContext('2d')
  const od = cx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y + y0) * W + (x + x0)
      const a = lampAlpha[i]
      const o = (y * w + x) * 4
      if (a <= 0) continue
      for (let k = 0; k < 3; k++) od.data[o + k] = Math.round(lampEst[k][i] + (orig[i * 4 + k] - lampEst[k][i]) / a)
      od.data[o + 3] = Math.round(a * 255)
    }
  }
  cx.putImageData(od, 0, 0)
  writeFileSync(`${DIR}/lamp-${name}.png`, c.toBuffer('image/png'))
  lampMeta[name] = { x: x0, y: y0, w, h, originX: pivot[0] - x0, originY: pivot[1] - y0 }
}

// --- the live rows -----------------------------------------------------------
const rowEst = fillRGB(boxMask([...ROWS, ...SOLID]))
let inkMask = new Uint8Array(W * H)
const rows = boxMask(ROWS)
for (let i = 0; i < W * H; i++) if (rows[i] && dist(rowEst, i) > 30) inkMask[i] = 1
inkMask = grow(inkMask, 3)
const solid = boxMask(SOLID)
for (let i = 0; i < W * H; i++) if (solid[i]) inkMask[i] = 1
const rowFill = fillRGB(inkMask)

// soften the filled pixels with their neighbours so no outline remains, then
// give them back a little paper grain
let seed = 7
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5
for (let c = 0; c < 3; c++) {
  const soft = rowFill[c]
  for (let pass = 0; pass < 3; pass++) {
    const prev = soft.slice()
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        if (!inkMask[i]) continue
        soft[i] = (prev[i] * 4 + prev[i - 1] + prev[i + 1] + prev[i - W] + prev[i + W] + prev[i - W - 1] + prev[i - W + 1] + prev[i + W - 1] + prev[i + W + 1]) / 12
      }
    }
  }
}
for (let i = 0; i < W * H; i++) {
  if (inkMask[i]) {
    const g = rand() * 3.2
    for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.round(rowFill[c][i] + g)
  } else if (lampAlpha[i] > 0) {
    for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.round(lampEst[c][i])
  }
}
ctx.putImageData(img, 0, 0)
writeFileSync(`${DIR}/backdrop.jpg`, canvas.toBuffer('image/jpeg', 93))
console.log(`${DIR}/backdrop.jpg  ${W}×${H}`)
console.log('lamps', JSON.stringify(lampMeta))

// --- the stand-alone props -----------------------------------------------------
await cutOut('public/ui/Ornate Golden Lotus Temple Arch (1).png', `${DIR}/arch-pillars-transparent.png`, WHITE_BACKDROP)
await cutOut('public/ui/Ornate Tamil Manuscripts and Brass Inkpot.png', `${DIR}/manuscripts-books-transparent.png`, WHITE_BACKDROP)
await cutOut('public/ui/Ornate Golden Temple Horse Statue.png', `${DIR}/horse-statue-transparent.png`, WHITE_BACKDROP)
