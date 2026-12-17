// Builds the atrium window's view, public/ui/cict-window-view.jpg, from the photo
// of the institute (public/ui/cict-building.jpg, 1024 × 629). The building itself
// is the photo. Its overcast sky is replaced with a clear blue one, the lawn is
// freshened, and generated trees and hedges frame it, covering the road, the
// parked vehicles and the join between the photo and what surrounds it.
// Run: npm run extract:window
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const SRC = 'public/ui/cict-building.jpg'
const OUT = 'public/ui/cict-window-view.jpg'
const W = 3072
const H = 768
const SCALE = 1.25
const PHOTO_CENTRE_X = 508 // the entrance, in photo pixels
const PHOTO_X = W / 2 - PHOTO_CENTRE_X * SCALE
const toX = (x) => PHOTO_X + x * SCALE
const toY = (y) => y * SCALE

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = seeded(2026)

const canvas = createCanvas(W, H)
const ctx = canvas.getContext('2d')

/* sky */
const sky = ctx.createLinearGradient(0, 0, 0, H * 0.82)
sky.addColorStop(0, '#2274cf')
sky.addColorStop(0.55, '#5aa3e6')
sky.addColorStop(1, '#c4e2f8')
ctx.fillStyle = sky
ctx.fillRect(0, 0, W, H)
for (let c = 0; c < 26; c++) {
  const cx = rand() * W
  const cy = 30 + rand() * 340
  const span = 70 + rand() * 210
  for (let i = 0; i < 26; i++) {
    const x = cx + (rand() - 0.5) * span * 2
    const y = cy + (rand() - 0.5) * span * 0.26
    const r = 16 + rand() * span * 0.34
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(255,255,255,0.3)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

/* lawn, under and beyond the photo */
const lawnTop = toY(525)
const lawn = ctx.createLinearGradient(0, lawnTop, 0, H)
lawn.addColorStop(0, '#548f2c')
lawn.addColorStop(1, '#4a8526')
ctx.fillStyle = lawn
ctx.fillRect(0, lawnTop, W, H - lawnTop)
// Short strokes of grass over any bare lawn; `x0` to `x1`.
function grass(x0, x1, y0, count) {
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0)
    const y = y0 + rand() * (H - y0)
    ctx.strokeStyle = ['#3c7420', '#46802a', '#5a9632', '#6aa53c'][Math.floor(rand() * 4)]
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rand() - 0.5) * 3, y - 2 - rand() * 3)
    ctx.stroke()
  }
}
grass(0, W, lawnTop, 26000)

/* the photo, with its sky cut away */
const photo = await loadImage(SRC)
const pw = photo.width
const ph = photo.height
const cut = createCanvas(pw, ph)
const cctx = cut.getContext('2d')
cctx.drawImage(photo, 0, 0)
const image = cctx.getImageData(0, 0, pw, ph)
const d = image.data
const isSky = (p) => {
  const i = p * 4
  return d[i + 2] >= 130 && d[i + 2] >= d[i] + 18 && d[i + 2] >= d[i + 1]
}
const clear = new Uint8Array(pw * ph)
const stack = []
const seed = (p) => {
  if (!clear[p] && isSky(p)) {
    clear[p] = 1
    stack.push(p)
  }
}
for (let x = 0; x < pw; x++) seed(x)
while (stack.length) {
  const p = stack.pop()
  const x = p % pw
  if (x > 0) seed(p - 1)
  if (x < pw - 1) seed(p + 1)
  if (p >= pw) seed(p - pw)
  if (p < pw * (ph - 1)) seed(p + pw)
}
for (let y = 0; y < ph; y++) {
  for (let x = 0; x < pw; x++) {
    const p = y * pw + x
    const i = p * 4
    // feathered by a pixel where sky meets building
    let covered = 0
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) covered += clear[Math.max(0, Math.min(ph - 1, y + dy)) * pw + Math.max(0, Math.min(pw - 1, x + dx))]
    d[i + 3] = clear[p] ? 0 : Math.round(255 * (1 - covered / 9))
    // the ground fades out at the photo's sides, into the lawn around it
    if (y > 440) d[i + 3] *= Math.min(1, x / 70, (pw - 1 - x) / 70)
    // greener grass and planting, only on the ground
    if (y > 440 && d[i + 1] > d[i + 2] + 25 && d[i + 1] >= d[i] - 6) {
      d[i] *= 0.74
      d[i + 1] = Math.min(255, d[i + 1] * 1.18)
      d[i + 2] *= 0.78
    }
  }
}
cctx.putImageData(image, 0, 0)
ctx.imageSmoothingQuality = 'high'
ctx.drawImage(cut, toX(0), 0, pw * SCALE, ph * SCALE)

/* planting */
const GREENS = ['#1b3a1a', '#234a21', '#2e5c27', '#3b6e2c', '#4e8133', '#67953d']

// A mass of leaves, dark at the back and lit from the upper left.
function foliage(cx, cy, rx, ry, count, size = 1) {
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const f = Math.sqrt(rand())
    const x = cx + Math.cos(a) * f * rx
    const y = cy + Math.sin(a) * f * ry
    const light = (i / count) * 0.6 + (0.5 - (x - cx) / (rx * 4)) * 0.2 + (0.5 - (y - cy) / (ry * 4)) * 0.2
    ctx.fillStyle = GREENS[Math.min(GREENS.length - 1, Math.floor((light + (rand() - 0.5) * 0.2) * GREENS.length))] ?? GREENS[0]
    ctx.beginPath()
    ctx.ellipse(x, y, (1.2 + rand() * 2.6) * size, (0.8 + rand() * 1.7) * size, rand() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
}

function tree(x, baseY, height, spread) {
  ctx.fillStyle = '#3d2c1e'
  ctx.beginPath()
  ctx.moveTo(x - height * 0.03, baseY)
  ctx.lineTo(x - height * 0.012, baseY - height * 0.55)
  ctx.lineTo(x + height * 0.012, baseY - height * 0.55)
  ctx.lineTo(x + height * 0.03, baseY)
  ctx.fill()
  const top = baseY - height
  for (const [dx, dy, r] of [[-0.5, 0.42, 0.55], [0.5, 0.42, 0.55], [0, 0.2, 0.68], [-0.28, 0.08, 0.42], [0.3, 0.1, 0.42], [0, 0.48, 0.6]]) {
    foliage(x + dx * spread, top + dy * height, spread * r, height * r * 0.42, Math.round(3800 * r), 1.25)
  }
}

// Far trees closing the horizon, then tall ones either side of the building.
const horizonY = toY(520)
for (let x = 0; x < W; x += 70 + rand() * 60) {
  if (x > toX(30) && x < toX(985)) continue
  foliage(x, horizonY - 40 - rand() * 30, 70 + rand() * 50, 50 + rand() * 30, 2200, 1)
}
for (const [x, h, s] of [[120, 470, 190], [430, 400, 170], [700, 520, 210], [2360, 520, 210], [2640, 410, 170], [2940, 470, 190]]) tree(x, horizonY + 18, h, s)
tree(toX(-62), horizonY + 16, 300, 108)
tree(toX(1075), horizonY + 16, 300, 108)

// Clipped hedges along the building's foot, over the vehicles and the parking,
// leaving the entrance and the horse clear; then the road is lawn again.
const hedgeY = toY(533)
for (const [a, b] of [[toX(0), toX(445)], [toX(592), toX(1024)]]) {
  for (let x = a; x < b; x += 44) foliage(x, hedgeY - 12 - rand() * 8, 44, 25 + rand() * 7, 760, 1)
}
const road = ctx.createLinearGradient(toX(735), 0, toX(790), 0)
road.addColorStop(0, 'rgba(80,138,41,0)')
road.addColorStop(1, 'rgba(80,138,41,1)')
ctx.fillStyle = road
ctx.fillRect(toX(735), toY(545), W - toX(735), H - toY(545))
grass(toX(760), W, toY(545), 9000)
for (const [cx, cy, rx] of [[toX(800), 702, 88], [toX(905), 712, 74], [toX(1010), 700, 110], [toX(1120), 718, 120], [toX(46), toY(574), 62]]) foliage(cx, cy, rx, 24, 1300, 1)

writeFileSync(OUT, canvas.toBuffer('image/jpeg', 90))
console.log(`${OUT}  ${W}×${H}`)
