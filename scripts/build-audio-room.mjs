// Builds the Audio Books room's art from its two sources in public/ui/audio-room/:
//
//   Audio Medallion Pedestal.png  (1024 × 768) the centrepiece, on a checkerboard
//       painted into its pixels → public/ui/audio-pedestal-model.png, truly
//       transparent. The checkerboard is a fixed pattern of grey (225) and white
//       (254) squares, so every pixel's background is known: each pixel takes the
//       least opacity that explains its colour over that background (its glow
//       stays a glow), and the solid medallion and pedestal, with any highlight
//       they enclose, are made fully opaque.
//   Audio Books Room Reference.png (1672 × 941) the room as designed →
//       public/ui/audio-room/backdrop.jpg  with what the page draws live erased:
//         the painted header bar, the category pills, the card carousel and its
//         arrows, the old pedestal and its floor rings, and the bottom bar
//       public/ui/audio-room/art-*.jpg     each card's artwork, cut from the
//         reference for the live cards
//       public/ui/audio-room/mural.jpg     the room at rest, for the 3D room's
//         back wall: the reference with its header and bottom bars erased and
//         the new pedestal in place of the old
//
// Run: npm run extract:audio-room
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
import { boxMask, fillRGB, pushPullFill, soften } from './inpaint.mjs'

const DIR = 'public/ui/audio-room'
const REF = `${DIR}/Audio Books Room Reference.png`
const PEDESTAL = `${DIR}/Audio Medallion Pedestal.png`

// where the pedestal stands in the reference: its medallion centred where the
// reference's is, at this scale (exported for the page)
export const PEDESTAL_PLACE = { scale: 0.62, x: 837 - 512 * 0.62, y: 825 - 610 * 0.62 }

/* ---------- the pedestal ---------- */

async function cutPedestal() {
  const im = await loadImage(PEDESTAL)
  const W = im.width
  const H = im.height
  const c = createCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  const img = ctx.getImageData(0, 0, W, H)
  const d = img.data

  // the checkerboard's squares: their size and phase, from where the top row and
  // left column change between grey and white
  const edges = (get, n) => {
    const out = []
    let prev = get(0) > 240
    for (let i = 1; i < n; i++) {
      const v = get(i)
      if (v < 200 || (v > 230 && v < 245)) continue // not checkerboard here
      const white = v > 240
      if (white !== prev) out.push(i)
      prev = white
    }
    return out
  }
  const lum = (x, y) => d[(y * W + x) * 4]
  const xs = edges((x) => lum(x, 2), W)
  const ys = edges((y) => lum(2, y), H)
  const fit = (list) => {
    // the square size: the median gap; the phase: the median remainder
    const gaps = list.slice(1).map((v, i) => v - list[i]).filter((g) => g > 10 && g < 40).sort((a, b) => a - b)
    const size = gaps.reduce((s, g) => s + g, 0) / gaps.length
    const phases = list.map((v) => ((v % size) + size) % size).sort((a, b) => a - b)
    return { size, phase: phases[Math.floor(phases.length / 2)] }
  }
  const fx = fit(xs)
  const fy = fit(ys)
  const firstWhite = lum(2, 2) > 240
  // the background at (x, y): 254 or 225 (both, near a square's edge)
  const square = (x, y) => {
    const ix = Math.floor((x - fx.phase + fx.size) / fx.size)
    const iy = Math.floor((y - fy.phase + fy.size) / fy.size)
    return (ix + iy) % 2 === 0 ? (firstWhite ? 254 : 225) : firstWhite ? 225 : 254
  }
  const near = (x, y) => {
    const tx = ((x - fx.phase) % fx.size + fx.size) % fx.size
    const ty = ((y - fy.phase) % fy.size + fy.size) % fy.size
    return tx < 1.5 || tx > fx.size - 1.5 || ty < 1.5 || ty > fy.size - 1.5
  }

  // the least opacity explaining colour C over background B
  const minAlpha = (r, g, b, B) => Math.max(...[r, g, b].map((v) => (v >= B ? (v - B) / (255 - B + 1e-6) : (B - v) / B)))
  const alpha = new Float32Array(W * H)
  const back = new Float32Array(W * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const [r, g, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]
      let B = square(x, y)
      let a = minAlpha(r, g, b, B)
      if (near(x, y)) {
        // on a square's edge either colour may be behind: take the kinder one
        const other = B === 254 ? 225 : 254
        const a2 = minAlpha(r, g, b, other)
        if (a2 < a) (a = a2), (B = other)
      }
      alpha[i] = Math.min(1, a)
      back[i] = B
    }
  }
  // the checkerboard is neutral grey and white, the glow is warm: a neutral, light
  // pixel is background however the squares fall (compression blurs their edges)
  for (let i = 0; i < W * H; i++) {
    const [r, g, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]
    const lo = Math.min(r, g, b)
    if (Math.max(r, g, b) - lo <= 14 && lo >= 200) alpha[i] = 0
    else alpha[i] = alpha[i] < 0.08 ? 0 : (alpha[i] - 0.08) / 0.92
  }
  // the medallion and the drum are solid however white their glare: the
  // white-hot light on the drum's top must not be taken for the white squares
  const inDrum = (x, y) => {
    if (y < 412 || y > 596) return false
    const t = (y - 412) / (596 - 412)
    return x > 268 + (224 - 268) * t && x < 762 + (806 - 762) * t
  }
  const inRim = (x, y) => ((x - 512) / 240) ** 2 + ((y - 405) / 22) ** 2 <= 1
  const inMedal = (x, y) => (x - 512) ** 2 + (y - 192) ** 2 <= 158 ** 2
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inDrum(x, y) || inRim(x, y) || inMedal(x, y)) alpha[y * W + x] = 1
  // and specks left alone among background are background too
  for (let pass = 0; pass < 2; pass++) {
    const prev = alpha.slice()
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        if (!prev[i]) continue
        let n = 0
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && prev[i + dy * W + dx] > 0.05) n++
        if (n < 4) alpha[i] = 0
      }
    }
  }

  // the solid body: whatever the outside cannot reach through see-through pixels
  const outside = new Uint8Array(W * H)
  const stack = []
  const visit = (i) => {
    if (outside[i] || alpha[i] >= 0.92) return
    outside[i] = 1
    stack.push(i)
  }
  for (let x = 0; x < W; x++) visit(x), visit((H - 1) * W + x)
  for (let y = 0; y < H; y++) visit(y * W), visit(y * W + W - 1)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    if (x > 0) visit(i - 1)
    if (x < W - 1) visit(i + 1)
    if (i >= W) visit(i - W)
    if (i < W * (H - 1)) visit(i + W)
  }

  const out = createCanvas(W, H)
  const octx = out.getContext('2d')
  const od = octx.createImageData(W, H)
  for (let i = 0; i < W * H; i++) {
    const a = outside[i] ? alpha[i] : 1
    const B = back[i]
    for (let k = 0; k < 3; k++) {
      const v = d[i * 4 + k]
      od.data[i * 4 + k] = a >= 0.999 ? v : a > 0 ? Math.max(0, Math.min(255, Math.round(B + (v - B) / a))) : 0
    }
    od.data[i * 4 + 3] = Math.round(a * 255)
  }
  octx.putImageData(od, 0, 0)
  writeFileSync('public/ui/audio-pedestal-model.png', out.toBuffer('image/png'))
  console.log(`public/ui/audio-pedestal-model.png  ${W}×${H}  (checker ${fx.size.toFixed(2)} px, phase ${fx.phase.toFixed(1)} / ${fy.phase.toFixed(1)})`)
  return out
}

// The pedestal without its baked-in equalizer bars (the page draws them live):
// in each bank, every bright vertical run longer than a ring's thickness is a
// bar; it goes, with its glow, and so does the glow above the rings.
// → public/ui/audio-pedestal-clean.png
const BANKS = [
  [52, 262],
  [762, 984],
]
function cleanPedestal(cut) {
  const W = cut.width
  const H = cut.height
  const c = createCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.drawImage(cut, 0, 0)
  const img = ctx.getImageData(0, 0, W, H)
  const d = img.data
  const bright = (x, y) => {
    const k = (y * W + x) * 4
    return d[k + 3] > 110 && 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2] > 150
  }
  const erase = new Uint8Array(W * H)
  const Y0 = 380
  const Y1 = 516
  for (const [x0, x1] of BANKS) {
    for (let x = x0; x <= x1; x++) {
      let start = -1
      for (let y = Y0; y <= Y1; y++) {
        const on = y < Y1 && bright(x, y)
        if (on && start < 0) start = y
        if (!on && start >= 0) {
          if (y - start >= 14) for (let yy = start; yy < y; yy++) erase[yy * W + x] = 1
          start = -1
        }
      }
      // the glow above the rings
      for (let y = Y0 - 20; y < 468; y++) erase[y * W + x] = 1
    }
  }
  // widen each bar by its glow
  const grown = erase.slice()
  for (let y = Y0; y <= Y1; y++) {
    for (let x = 3; x < W - 3; x++) {
      if (!erase[y * W + x]) continue
      for (let dx = -3; dx <= 3; dx++) for (let dy = -2; dy <= 2; dy++) grown[(y + dy) * W + x + dx] = 1
    }
  }
  // above the rings the bars simply go; where they meet the rings' glow, their
  // pixels are refilled from the glow around them (premultiplied, so the
  // transparency tapers smoothly), leaving no notches in the rings
  const TOP = 466
  const hole = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) {
    if (!grown[i]) continue
    if (Math.floor(i / W) < TOP) d[i * 4 + 3] = 0
    else hole[i] = 1
  }
  const known = hole.map((h) => (h ? 0 : 1))
  const a = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + 3] / 255
  const fa = pushPullFill(a, known, W, H)
  const fc = [0, 1, 2].map((k) => {
    const ch = new Float32Array(W * H)
    for (let i = 0; i < W * H; i++) ch[i] = d[i * 4 + k] * a[i]
    return pushPullFill(ch, known, W, H)
  })
  for (let i = 0; i < W * H; i++) {
    if (!hole[i]) continue
    const al = Math.max(0, Math.min(1, fa[i]))
    for (let k = 0; k < 3; k++) d[i * 4 + k] = al > 0.01 ? Math.min(255, Math.round(fc[k][i] / al)) : 0
    d[i * 4 + 3] = Math.round(al * 255)
  }
  ctx.putImageData(img, 0, 0)
  writeFileSync('public/ui/audio-pedestal-clean.png', c.toBuffer('image/png'))
  console.log(`public/ui/audio-pedestal-clean.png  ${W}×${H}`)
}

/* ---------- the room ---------- */

// painted regions, [x0, y0, x1, y1] in reference px
const HUD = [
  [18, 4, 348, 56], // the painted breadcrumb
  [1196, 4, 1668, 58], // the painted tool buttons
]
const BOTTOM_BAR = [526, 864, 1116, 928]
const PILLS = [388, 260, 1304, 334]
const CAROUSEL = [256, 334, 1434, 602] // the tray, its four cards and the arrows
// the old pedestal, its rings and bars: between the pillars' reflections in the floor
const FLOOR = [346, 602, 1336, 878]

// row by row, straight across from the region's left edge to its right: keeps
// the floor's horizontal bands (the wall's foot, the far floor) unbroken
function fillAcross(d, W, [x0, y0, x1, y1]) {
  let seed = 3
  const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5
  // each edge's colour: the mean of the 6 pixels just outside it
  const edge = (y, xs) => [0, 1, 2].map((k) => xs.reduce((s, x) => s + d[(y * W + x) * 4 + k], 0) / xs.length)
  const rows = []
  for (let y = y0; y < y1; y++) {
    const L = edge(y, [1, 2, 3, 4, 5, 6].map((i) => x0 - i))
    const R = edge(y, [0, 1, 2, 3, 4, 5].map((i) => x1 + i))
    rows.push([L, R])
  }
  // and the edges smoothed down the rows, so no row stands out as a streak
  const smooth = rows.map((_, i) => {
    const near = rows.slice(Math.max(0, i - 6), i + 7)
    return [0, 1].map((side) => [0, 1, 2].map((k) => near.reduce((s, r) => s + r[side][k], 0) / near.length))
  })
  for (let y = y0; y < y1; y++) {
    const [L, R] = smooth[y - y0]
    for (let x = x0; x < x1; x++) {
      const t = (x - x0 + 1) / (x1 - x0 + 1)
      const n = rand() * 4
      for (let k = 0; k < 3; k++) d[(y * W + x) * 4 + k] = Math.round(L[k] * (1 - t) + R[k] * t + n)
    }
  }
}

function fillBoxes(d, W, H, boxes) {
  const mask = boxMask(W, H, boxes)
  const filled = fillRGB(d, W, H, mask)
  soften(filled, mask, W, H)
  let seed = 7
  const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5
  for (let i = 0; i < W * H; i++) {
    if (!mask[i]) continue
    const n = rand() * 3
    for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(filled[k][i] + n)
  }
}

const pedestal = await cutPedestal()
cleanPedestal(pedestal)
const ref = await loadImage(REF)
const W = ref.width
const H = ref.height

// the card artwork, cut below each card's titles and above its icons (cards 2
// and 3 stop short of the medallion that overlaps their inner corners)
const ART = {
  manuscript: [334, 458, 556, 542],
  forest: [596, 464, 752, 530],
  blossoms: [928, 464, 1096, 534],
  madurai: [1134, 452, 1356, 542],
}
for (const [name, [x0, y0, x1, y1]] of Object.entries(ART)) {
  const s = 2
  const c = createCanvas((x1 - x0) * s, (y1 - y0) * s)
  const cx = c.getContext('2d')
  cx.imageSmoothingQuality = 'high'
  cx.drawImage(ref, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height)
  writeFileSync(`${DIR}/art-${name}.jpg`, c.toBuffer('image/jpeg', 90))
}
console.log(`${DIR}/art-*.jpg  ${Object.keys(ART).length} card artworks`)

// the header's two waveforms (the page draws them live): only the bars' own
// pixels, so the wall and the arch's glow line around them stay as painted
const WAVES = [
  [515, 128, 544, 158],
  [544, 104, 614, 182],
  [1060, 104, 1127, 182],
  [1127, 128, 1158, 158],
]
function eraseWaves(d) {
  const est = fillRGB(d, W, H, boxMask(W, H, WAVES))
  const inBox = boxMask(W, H, WAVES)
  let mask = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) {
    if (!inBox[i]) continue
    // the bars: brighter and yellower than the wall's estimate there
    const lift = d[i * 4] + d[i * 4 + 1] - est[0][i] - est[1][i]
    if (lift > 26) mask[i] = 1
  }
  for (let pass = 0; pass < 3; pass++) {
    const g = mask.slice()
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (!mask[i] && inBox[i] && (mask[i - 1] || mask[i + 1] || mask[i - W] || mask[i + W])) g[i] = 1
    }
    mask = g
  }
  const filled = fillRGB(d, W, H, mask)
  soften(filled, mask, W, H)
  for (let i = 0; i < W * H; i++) if (mask[i]) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(filled[k][i])
}

// the backdrop
const bc = createCanvas(W, H)
const bctx = bc.getContext('2d')
bctx.drawImage(ref, 0, 0)
const bimg = bctx.getImageData(0, 0, W, H)
fillAcross(bimg.data, W, FLOOR)
fillBoxes(bimg.data, W, H, [...HUD, BOTTOM_BAR, PILLS, CAROUSEL])
eraseWaves(bimg.data)
bctx.putImageData(bimg, 0, 0)
writeFileSync(`${DIR}/backdrop.jpg`, bc.toBuffer('image/jpeg', 92))
console.log(`${DIR}/backdrop.jpg  ${W}×${H}`)

// the mural: the reference at rest, with its bars erased and the new pedestal
const mc = createCanvas(W, H)
const mctx = mc.getContext('2d')
mctx.drawImage(ref, 0, 0)
const mimg = mctx.getImageData(0, 0, W, H)
fillAcross(mimg.data, W, FLOOR)
fillBoxes(mimg.data, W, H, [...HUD, BOTTOM_BAR])
mctx.putImageData(mimg, 0, 0)
const { scale, x, y } = PEDESTAL_PLACE
mctx.drawImage(pedestal, x, y, pedestal.width * scale, pedestal.height * scale)
const mural = createCanvas(1400, Math.round((1400 * H) / W))
const m2 = mural.getContext('2d')
m2.imageSmoothingQuality = 'high'
m2.drawImage(mc, 0, 0, mural.width, mural.height)
writeFileSync(`${DIR}/mural.jpg`, mural.toBuffer('image/jpeg', 88))
console.log(`${DIR}/mural.jpg  ${mural.width}×${mural.height}`)
