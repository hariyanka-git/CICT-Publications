// Builds the Newsletter room's layers from its design reference,
//   public/ui/CICT Newsletter Gallery_ 18 Heritage Volumes.png (1671 × 941):
//
//   public/ui/newsletter/backdrop.jpg      the reference with everything the page
//                                          draws live erased: the header's type,
//                                          the shelf toolbar's contents, and the
//                                          18 covers (their slots are left as the
//                                          lit, empty shelf)
//   public/ui/newsletter/covers/vol-NN.webp each cover, cut from the reference, so
//                                          search and sort can move them about
//
// and the room's props, cut from their white studio backdrops:
//   gateway-arch.png, newsletter-lectern.png, banner-left.png, banner-right.png,
//   vase-left.png, still-life-right.png
//
// Erasing (see inpaint.mjs): the header rows in two passes (whole boxes to
// estimate the parchment, then only the pixels that differ from it, so the paper
// and its watermark drawings survive between the strokes); the toolbar's
// controls and the covers whole.
// Run: npm run extract:newsletter
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { cutOut, WHITE_BACKDROP } from './cutout.mjs'
import { boxMask, fillRGB, grow, soften } from './inpaint.mjs'

const REF = 'public/ui/CICT Newsletter Gallery_ 18 Heritage Volumes.png'
const DIR = 'public/ui/newsletter'
mkdirSync(`${DIR}/covers`, { recursive: true })

// the header's painted rows, [x0, y0, x1, y1] in reference px (the emblem stays)
const ROWS = [
  [605, 72, 1070, 101], // செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்
  [635, 102, 1040, 125], // CENTRAL INSTITUTE OF CLASSICAL TAMIL
  [560, 140, 1115, 172], // — CICT PUBLICATIONS —
  [622, 172, 1080, 276], // the open book and செய்திமடல்
  [735, 244, 1075, 271], // ◆ NEWSLETTER ◆
]
// the toolbar's icon and label, search box and sort menu
const TOOLBAR = [
  [355, 298, 570, 337],
  [684, 294, 1010, 340],
  [1144, 294, 1338, 340],
]
// the covers on the two shelves: [x0, x1] per slot, and each shelf's [y0, y1]
const SHELVES = [
  { y: [382, 530], x: [[351, 449], [464, 561], [576, 674], [689, 785], [799, 895], [912, 1006], [1020, 1116], [1131, 1226], [1244, 1341]] },
  { y: [556, 707], x: [[352, 449], [466, 559], [578, 672], [689, 785], [800, 896], [911, 1007], [1022, 1118], [1136, 1229], [1246, 1342]] },
]
const MARGIN = 3 // around each cover: its frame's glow

const im = await loadImage(REF)
const W = im.width
const H = im.height
const canvas = createCanvas(W, H)
const ctx = canvas.getContext('2d')
ctx.drawImage(im, 0, 0)
const img = ctx.getImageData(0, 0, W, H)
const d = img.data
const orig = new Uint8ClampedArray(d)

// --- the covers, cut out first --------------------------------------------------
const slots = SHELVES.flatMap(({ y: [y0, y1], x }) => x.map(([x0, x1]) => [x0, y0, x1, y1]))
slots.forEach(([x0, y0, x1, y1], i) => {
  const c = createCanvas(x1 - x0, y1 - y0)
  c.getContext('2d').drawImage(im, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0)
  const out = `${DIR}/covers/vol-${String(i + 1).padStart(2, '0')}.webp`
  writeFileSync(out, c.toBuffer('image/webp', 92))
})
console.log(`${DIR}/covers  ${slots.length} covers`)
console.log('slots', JSON.stringify(slots))

// --- the backdrop ---------------------------------------------------------------
const dist = (est, i) => Math.abs(orig[i * 4] - est[0][i]) + Math.abs(orig[i * 4 + 1] - est[1][i]) + Math.abs(orig[i * 4 + 2] - est[2][i])
const solidBoxes = [...TOOLBAR, ...slots.map(([x0, y0, x1, y1]) => [x0 - MARGIN, y0 - MARGIN, x1 + MARGIN, y1 + MARGIN])]
const estimate = fillRGB(orig, W, H, boxMask(W, H, [...ROWS, ...solidBoxes]))
let mask = new Uint8Array(W * H)
const rows = boxMask(W, H, ROWS)
for (let i = 0; i < W * H; i++) if (rows[i] && dist(estimate, i) > 30) mask[i] = 1
mask = grow(mask, W, H, 3)
const solid = boxMask(W, H, solidBoxes)
for (let i = 0; i < W * H; i++) if (solid[i]) mask[i] = 1
const filled = fillRGB(orig, W, H, mask)
soften(filled, mask, W, H)
// a little grain back in the filled pixels, so they read as paper and wood
let seed = 11
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5
for (let i = 0; i < W * H; i++) {
  if (!mask[i]) continue
  const g = rand() * 3.2
  for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.round(filled[c][i] + g)
}
ctx.putImageData(img, 0, 0)
writeFileSync(`${DIR}/backdrop.jpg`, canvas.toBuffer('image/jpeg', 93))
console.log(`${DIR}/backdrop.jpg  ${W}×${H}`)

// the reference itself, smaller, for the 3D room's back wall
const mural = createCanvas(1280, Math.round((1280 * H) / W))
const mctx = mural.getContext('2d')
mctx.imageSmoothingQuality = 'high'
mctx.drawImage(im, 0, 0, mural.width, mural.height)
writeFileSync(`${DIR}/mural.jpg`, mural.toBuffer('image/jpeg', 86))
console.log(`${DIR}/mural.jpg  ${mural.width}×${mural.height}`)

// --- the props --------------------------------------------------------------------
// The lectern's open pages are a pale cream close to its backdrop: only the
// near-white backdrop itself is cut, and the flood stops at the pages' edge.
const PALE_BACKDROP = {
  is: (r, g, b) => Math.min(r, g, b) > 238 && Math.max(r, g, b) - Math.min(r, g, b) < 16,
  edge: (r, g, b) => Math.min(r, g, b) > 226,
}
// the banners' cords enclose a pocket of pure white
const BANNER = { seed: (r, g, b) => Math.min(r, g, b) > 248 }
const PROPS = [
  ['Ornate Mahogany and Gold Temple Gateway.png', 'gateway-arch.png'],
  ['Ornate Mahogany Newsletter Lectern.png', 'newsletter-lectern.png', PALE_BACKDROP],
  ['ChatGPT Image Nov 16, 2026, 11_12_40 AM.png', 'banner-left.png', WHITE_BACKDROP, BANNER],
  ['ChatGPT Image Nov 16, 2026, 11_12_54 AM-1.png', 'banner-right.png', WHITE_BACKDROP, BANNER],
  ['Ornate Golden Vase with White Blossoms.png', 'vase-left.png'],
  ['Golden Library Still Life with Lush Plant.png', 'still-life-right.png'],
]
for (const [src, out, backdrop = WHITE_BACKDROP, options] of PROPS) await cutOut(`public/ui/${src}`, `${DIR}/${out}`, backdrop, options)
