import * as THREE from 'three'
import { FONT } from '../textures'
import { TIMELINE } from '../../../data/timeline'
import { CARD, HEADER, NODES, RAIL, WALL } from './timelineLayout'

// The Timeline room's painted surfaces, drawn once to canvases: the flat back wall
// (deep maroon, a straight carved cornice, the sepia murals of a ship and a gopuram
// taken from the room's backdrop picture, the institute's title between them, a warm
// pool of light behind each card and the rail's glowing band), the lotus mandala
// inlaid in the floor, and the milestone cards, whose light is painted in. The
// plinth is a picture (TIMELINE_ART).

const SERIF = 'Cinzel, "Times New Roman", serif'
const GOLD = '#d9a441'
const GOLD_HI = '#ffe3a1'

export function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })
}

export function canvasTexture(canvas, { flipU = false } = {}) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (flipU) {
    t.wrapS = THREE.RepeatWrapping
    t.repeat.x = -1
    t.offset.x = 1
  }
  return t
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

const fontsReady = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 3000))])

/* ---------- a lotus, used on the wall, the cards and the mandala ---------- */

function petalPath(ctx, len, wid) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.9, -len * 0.75, 0, -len)
  ctx.bezierCurveTo(-wid * 0.9, -len * 0.75, -wid, -len * 0.25, 0, 0)
  ctx.closePath()
}

export function drawLotus(ctx, cx, cy, size, { fill = GOLD, stroke = GOLD_HI, line = 2 } = {}) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineWidth = line
  ctx.strokeStyle = stroke
  const petals = [
    [-1.25, 0.62, 0.2],
    [1.25, 0.62, 0.2],
    [-0.72, 0.8, 0.24],
    [0.72, 0.8, 0.24],
    [0, 1, 0.27],
  ]
  for (const [angle, len, wid] of petals) {
    ctx.save()
    ctx.rotate(angle * 0.62)
    petalPath(ctx, size * len, size * wid)
    const g = ctx.createLinearGradient(0, 0, 0, -size * len)
    g.addColorStop(0, fill)
    g.addColorStop(1, stroke)
    ctx.fillStyle = g
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  // the base
  ctx.beginPath()
  ctx.ellipse(0, size * 0.04, size * 0.42, size * 0.1, 0, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

/* ---------- the back wall ---------- */

// The room's art, prepared by `npm run extract:timeline-room` (scripts/
// build-timeline-room.mjs) from the designs in public/ui/.
export const TIMELINE_ART = {
  backdrop: '/ui/timeline/backdrop.webp', // 1672 × 941
  plinth: { src: '/ui/timeline/plinth.webp', aspect: 1371 / 749 },
  logo: '/cict-logo.png',
}

// The backdrop's two murals (its source rectangles, in its own pixels), without its
// curved header and band, and without the lamps at its edges (the room hangs real ones).
const MURALS = [
  { sx: 128, sy: 150, sw: 520, sh: 246 }, // the ship under the palms
  { sx: 1024, sy: 150, sw: 524, sh: 246 }, // the gopuram among the hills
]

// a line with an arrowhead at its outer end, either side of a centred title
function flankingLines(ctx, cx, y, inner, outer) {
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(cx + s * inner, y)
    ctx.lineTo(cx + s * outer, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx + s * (inner - 2), y)
    ctx.lineTo(cx + s * (inner + 12), y - 7)
    ctx.lineTo(cx + s * (inner + 12), y + 7)
    ctx.closePath()
    ctx.fill()
  }
}

// A soft-edged copy of part of a picture: it fades out at all four sides.
function vignetted(im, { sx, sy, sw, sh }, w, h) {
  const c = makeCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(im, sx, sy, sw, sh, 0, 0, w, h)
  ctx.globalCompositeOperation = 'destination-in'
  const across = ctx.createLinearGradient(0, 0, w, 0)
  across.addColorStop(0, 'rgba(0,0,0,0)')
  across.addColorStop(0.14, 'rgba(0,0,0,1)')
  across.addColorStop(0.86, 'rgba(0,0,0,1)')
  across.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = across
  ctx.fillRect(0, 0, w, h)
  const down = ctx.createLinearGradient(0, 0, 0, h)
  down.addColorStop(0, 'rgba(0,0,0,0)')
  down.addColorStop(0.2, 'rgba(0,0,0,1)')
  down.addColorStop(0.8, 'rgba(0,0,0,1)')
  down.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = down
  ctx.fillRect(0, 0, w, h)
  return c
}

// The back wall, 12 m × 6 m, flat: everything on it is straight and level.
export async function paintWall({ backdrop, logo }) {
  await fontsReady()
  const PPM = 340 // pixels to the metre
  const W = Math.round(WALL.w * PPM)
  const H = Math.round(WALL.h * PPM)
  const X = (m) => (m + WALL.w / 2) * PPM
  const Y = (m) => (WALL.h - m) * PPM
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')

  // the maroon field: the backdrop's plain lower half (its grain and its warm glow
  // low in the middle) over the whole wall, deepening towards the top and the corners
  const field = ctx.createLinearGradient(0, 0, 0, H)
  field.addColorStop(0, '#2a0b06')
  field.addColorStop(0.45, '#4a170d')
  field.addColorStop(1, '#2c0c07')
  ctx.fillStyle = field
  ctx.fillRect(0, 0, W, H)
  if (backdrop) {
    ctx.globalAlpha = 0.9
    ctx.drawImage(backdrop, 40, 470, backdrop.width - 80, 440, 0, 0, W, H)
    ctx.globalAlpha = 1
  }
  const corners = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, W * 0.62)
  corners.addColorStop(0, 'rgba(20,4,2,0)')
  corners.addColorStop(1, 'rgba(20,4,2,0.5)')
  ctx.fillStyle = corners
  ctx.fillRect(0, 0, W, H)
  const top = ctx.createLinearGradient(0, 0, 0, Y(HEADER.bottom))
  top.addColorStop(0, 'rgba(22,5,2,0.55)')
  top.addColorStop(1, 'rgba(22,5,2,0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, W, Y(HEADER.bottom))

  // a faint diaper of small lotuses over the field
  ctx.globalAlpha = 0.07
  for (let row = 0, y = Y(HEADER.bottom) + 70; y < Y(0.6); row++, y += 150) {
    for (let x = row % 2 ? 75 : 150; x < W; x += 150) drawLotus(ctx, x, y, 26, { line: 1.2 })
  }
  ctx.globalAlpha = 1

  // the carved cornice along the top, with its dentils and a gilt lotus in the middle
  const cornH = Y(WALL.h - 0.24)
  const cornice = ctx.createLinearGradient(0, 0, 0, cornH)
  cornice.addColorStop(0, '#1c0703')
  cornice.addColorStop(0.6, '#3b1309')
  cornice.addColorStop(1, '#5a2010')
  ctx.fillStyle = cornice
  ctx.fillRect(0, 0, W, cornH)
  ctx.fillStyle = 'rgba(214,160,72,0.55)'
  for (let x = 10; x < W; x += 34) ctx.fillRect(x, cornH - 30, 18, 20)
  ctx.save()
  ctx.shadowColor = 'rgba(255,190,90,0.9)'
  ctx.shadowBlur = 16
  ctx.fillStyle = '#e8b35a'
  ctx.fillRect(0, cornH, W, 5)
  ctx.fillRect(0, cornH + 12, W, 2)
  ctx.restore()

  // the murals, either side of the title, fading into the wall
  if (backdrop) {
    const mt = WALL.h - 0.3
    const mb = HEADER.bottom + 0.14
    const h = Math.round((mt - mb) * PPM)
    MURALS.forEach((m, i) => {
      const w = Math.round((h * m.sw) / m.sh)
      const x = i === 0 ? X(-WALL.w / 2 + 0.3) : X(WALL.w / 2 - 0.3) - w
      ctx.drawImage(vignetted(backdrop, m, w, h), x, Y(mt))
    })
  }

  // the warm glow behind the title
  const halo = ctx.createRadialGradient(W / 2, Y(4.9), 20, W / 2, Y(4.9), 900)
  halo.addColorStop(0, 'rgba(255,170,80,0.2)')
  halo.addColorStop(1, 'rgba(255,170,80,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, W, Y(HEADER.bottom))

  // the band of light under the title block, from wall to wall
  ctx.save()
  ctx.shadowColor = 'rgba(255,190,90,0.9)'
  ctx.shadowBlur = 18
  ctx.fillStyle = '#f0c46a'
  const bandY = Y(HEADER.bottom)
  ctx.fillRect(X(-WALL.w / 2 + 0.25), bandY, W - 0.5 * PPM, 4)
  ctx.restore()
  ctx.fillStyle = '#ffe3a1'
  ctx.beginPath()
  ctx.moveTo(W / 2, bandY - 12)
  ctx.lineTo(W / 2 + 16, bandY + 2)
  ctx.lineTo(W / 2, bandY + 16)
  ctx.lineTo(W / 2 - 16, bandY + 2)
  ctx.closePath()
  ctx.fill()

  // the title, centred between the murals
  const cx = W / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  if (logo) {
    const size = 0.42 * PPM
    const y = Y(5.5) - size / 2
    ctx.save()
    ctx.shadowColor = 'rgba(255,190,90,0.75)'
    ctx.shadowBlur = 24
    ctx.beginPath()
    ctx.arc(cx, y + size / 2, size / 2 + 6, 0, Math.PI * 2)
    ctx.fillStyle = '#e2b25a'
    ctx.fill()
    ctx.restore()
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, y + size / 2, size / 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(logo, cx - size / 2, y, size, size)
    ctx.restore()
  }
  const cream = '#f6e3bd'
  ctx.shadowColor = 'rgba(20,4,0,0.75)'
  ctx.shadowBlur = 6
  ctx.fillStyle = cream
  ctx.font = `600 50px ${FONT.tamil}`
  ctx.fillText('செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', cx, Y(5.1))
  ctx.font = `600 32px ${SERIF}`
  ctx.letterSpacing = '4px'
  ctx.fillText('CENTRAL INSTITUTE OF CLASSICAL TAMIL', cx + 2, Y(4.935))
  ctx.letterSpacing = '0px'
  // — CICT —
  ctx.fillStyle = '#f0c46a'
  ctx.strokeStyle = 'rgba(240,196,106,0.9)'
  ctx.lineWidth = 2.5
  ctx.font = `700 40px ${SERIF}`
  ctx.fillText('CICT', cx, Y(4.775))
  flankingLines(ctx, cx, Y(4.775) - 13, 74, 290)
  // the title in Tamil, in gold: "CICT — A Journey Through Time" (data/timeline.js: TIMELINE_INTRO)
  const gy = Y(4.47)
  const gold = ctx.createLinearGradient(0, gy - 80, 0, gy + 10)
  gold.addColorStop(0, '#fff2c4')
  gold.addColorStop(0.5, '#f2c25e')
  gold.addColorStop(1, '#c98a26')
  ctx.shadowColor = 'rgba(255,170,60,0.6)'
  ctx.shadowBlur = 22
  ctx.fillStyle = gold
  ctx.font = `700 96px ${FONT.tamil}`
  ctx.fillText('காலப்பயணம்', cx, gy)
  // — A JOURNEY THROUGH TIME —
  ctx.shadowColor = 'rgba(20,4,0,0.75)'
  ctx.shadowBlur = 6
  ctx.fillStyle = cream
  ctx.font = `600 34px ${SERIF}`
  ctx.letterSpacing = '10px'
  ctx.fillText('A JOURNEY THROUGH TIME', cx + 5, Y(4.255))
  ctx.letterSpacing = '0px'
  ctx.fillStyle = 'rgba(240,196,106,0.9)'
  flankingLines(ctx, cx, Y(4.255) - 12, 390, 560)
  ctx.shadowBlur = 0

  // a pool of warm light on the wall behind each card, as if from a picture light
  for (const n of NODES) {
    const gx = X(n.x)
    const gyc = Y(n.cardY + 0.1)
    const r = CARD.w * PPM * 0.85
    const pool = ctx.createRadialGradient(gx, gyc, 10, gx, gyc, r)
    pool.addColorStop(0, 'rgba(255,186,96,0.26)')
    pool.addColorStop(1, 'rgba(255,186,96,0)')
    ctx.fillStyle = pool
    ctx.fillRect(gx - r, gyc - r, r * 2, r * 2)
  }

  // the rail's band: a soft glow along it, gilt rules either side, a lotus at each end
  const ry = Y(RAIL.y)
  const band = ctx.createLinearGradient(0, ry - 90, 0, ry + 90)
  band.addColorStop(0, 'rgba(255,170,70,0)')
  band.addColorStop(0.5, 'rgba(255,170,70,0.3)')
  band.addColorStop(1, 'rgba(255,170,70,0)')
  ctx.fillStyle = band
  ctx.fillRect(0, ry - 90, W, 180)
  ctx.fillStyle = 'rgba(214,160,72,0.5)'
  ctx.fillRect(X(RAIL.x0), ry - 34, X(RAIL.x1) - X(RAIL.x0), 2)
  ctx.fillRect(X(RAIL.x0), ry + 32, X(RAIL.x1) - X(RAIL.x0), 2)

  // the dado: a gilt rail below the lower cards, plain panels beneath it
  const dado = Y(0.78)
  const low = ctx.createLinearGradient(0, dado, 0, H)
  low.addColorStop(0, 'rgba(18,4,2,0.35)')
  low.addColorStop(1, 'rgba(18,4,2,0.6)')
  ctx.fillStyle = low
  ctx.fillRect(0, dado, W, H - dado)
  ctx.fillStyle = 'rgba(214,160,72,0.85)'
  ctx.fillRect(0, dado, W, 5)
  ctx.fillRect(0, dado + 12, W, 2)
  ctx.strokeStyle = 'rgba(214,160,72,0.3)'
  ctx.lineWidth = 2
  const panels = 12
  for (let i = 0; i < panels; i++) {
    const pw = W / panels
    ctx.strokeRect(i * pw + 26, dado + 44, pw - 52, H - dado - 96)
  }
  return c
}

/* ---------- the floor mandala ---------- */

export function paintMandala() {
  const S = 1536
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const cx = S / 2
  const R = S / 2 - 8
  ctx.save()
  ctx.translate(cx, cx)
  // the dark inlay field
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(40,24,10,0.55)'
  ctx.fill()
  ctx.strokeStyle = GOLD
  for (const [r, w] of [
    [1, 10],
    [0.965, 3],
    [0.8, 6],
    [0.775, 2],
    [0.42, 5],
    [0.4, 2],
    [0.14, 4],
  ]) {
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.arc(0, 0, R * r, 0, Math.PI * 2)
    ctx.stroke()
  }
  // a band of beads between the outer rings
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    ctx.beginPath()
    ctx.arc(Math.cos(a) * R * 0.885, Math.sin(a) * R * 0.885, 7, 0, Math.PI * 2)
    ctx.fillStyle = GOLD
    ctx.fill()
  }
  // outer petals, then the inner lotus
  const ring = (count, r0, len, wid, fill, offset = 0) => {
    for (let i = 0; i < count; i++) {
      ctx.save()
      ctx.rotate(((i + offset) / count) * Math.PI * 2)
      ctx.translate(0, -r0)
      petalPath(ctx, len, wid)
      ctx.fillStyle = fill
      ctx.fill()
      ctx.lineWidth = 3
      ctx.strokeStyle = GOLD_HI
      ctx.stroke()
      ctx.restore()
    }
  }
  ring(16, R * 0.42, R * 0.355, R * 0.07, 'rgba(217,164,65,0.55)')
  ring(16, R * 0.42, R * 0.25, R * 0.055, 'rgba(240,200,110,0.6)', 0.5)
  ring(8, R * 0.14, R * 0.25, R * 0.07, 'rgba(230,186,96,0.75)')
  ring(8, R * 0.14, R * 0.18, R * 0.05, 'rgba(255,226,150,0.8)', 0.5)
  ctx.beginPath()
  ctx.arc(0, 0, R * 0.12, 0, Math.PI * 2)
  const heart = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.12)
  heart.addColorStop(0, GOLD_HI)
  heart.addColorStop(1, GOLD)
  ctx.fillStyle = heart
  ctx.fill()
  ctx.restore()
  return c
}

/* ---------- a milestone card ---------- */

function wrap(ctx, text, width) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > width && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

// `im` in the rounded box: filling it, tinted gold; or (fit 'contain', an emblem) whole on
// warm parchment, at no more than twice its own size; or, with no picture, a gilt lotus
function goldPhoto(ctx, im, x, y, w, h, r, fit = 'cover') {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.clip()
  ctx.fillStyle = '#6b4a22'
  ctx.fillRect(x, y, w, h)
  if (!im || fit === 'contain') {
    const ground = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, Math.max(w, h) * 0.7)
    ground.addColorStop(0, '#fbeccb')
    ground.addColorStop(1, '#d9b06a')
    ctx.fillStyle = ground
    ctx.fillRect(x, y, w, h)
  }
  if (!im) {
    drawLotus(ctx, x + w / 2, y + h * 0.62, Math.min(w, h) * 0.42)
  } else if (fit === 'contain') {
    const s = Math.min((w - 36) / im.width, (h - 36) / im.height, 2)
    const dw = im.width * s
    const dh = im.height * s
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  } else {
    const s = Math.max(w / im.width, h / im.height)
    const dw = im.width * s
    const dh = im.height * s
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
    ctx.globalCompositeOperation = 'color'
    ctx.fillStyle = 'rgba(196,140,52,0.5)'
    ctx.fillRect(x, y, w, h)
    ctx.globalCompositeOperation = 'soft-light'
    const warm = ctx.createLinearGradient(0, y, 0, y + h)
    warm.addColorStop(0, 'rgba(255,226,160,0.5)')
    warm.addColorStop(1, 'rgba(120,70,20,0.4)')
    ctx.fillStyle = warm
    ctx.fillRect(x, y, w, h)
  }
  ctx.restore()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.lineWidth = 5
  ctx.strokeStyle = '#c99232'
  ctx.stroke()
}

// The card's canvas (its shape is CARD's) and where its parts go on it.
const CW = 1000
const CH = Math.round(CW / (CARD.w / CARD.h))
const PAD = 12
const BAND = { y0: 30, y1: 178 } // the maroon band with the year
const PHOTO = { x: 40, y: 200, w: 400 }
PHOTO.h = CH - 40 - PHOTO.y
const TEXT = { x0: PHOTO.x + PHOTO.w + 30, x1: CW - 44, y0: PHOTO.y + 4, y1: CH - 86 }
TEXT.w = TEXT.x1 - TEXT.x0

// One type size for every card's Tamil and one for its English, the largest at which
// every milestone's label fits its column (Tamil in three lines, English in two).
let labelSizes = null
function fitLabels() {
  if (labelSizes) return labelSizes
  const ctx = makeCanvas(8, 8).getContext('2d')
  const fits = (font, key, lines) => TIMELINE.every((m) => {
    ctx.font = font
    const ls = wrap(ctx, m.label[key], TEXT.w)
    return ls.length <= lines && ls.every((l) => ctx.measureText(l).width <= TEXT.w)
  })
  let ta = 66
  while (ta > 30 && !fits(`700 ${ta}px ${FONT.tamil}`, 'ta', 3)) ta -= 2
  let en = 50
  while (en > 24 && !fits(`600 ${en}px ${FONT.sans}`, 'en', 2)) en -= 2
  labelSizes = { ta, en: Math.min(en, Math.round(ta * 0.84)) }
  return labelSizes
}

// A milestone's card: parchment edged in gold, a maroon band with the year in gold, its
// photograph, the milestone in Tamil over the English, and its place in the journey.
export async function paintCard(milestone, image, fit) {
  await fontsReady()
  const c = makeCanvas(CW, CH)
  const ctx = c.getContext('2d')
  // parchment, glowing at its edge
  ctx.save()
  ctx.shadowColor = 'rgba(255,196,96,0.85)'
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.roundRect(PAD, PAD, CW - PAD * 2, CH - PAD * 2, 26)
  const paper = ctx.createLinearGradient(0, PAD, 0, CH - PAD)
  paper.addColorStop(0, '#fcf3dc')
  paper.addColorStop(0.5, '#f3e0b5')
  paper.addColorStop(1, '#e2c189')
  ctx.fillStyle = paper
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 7
  ctx.strokeStyle = '#c99232'
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(PAD + 11, PAD + 11, CW - (PAD + 11) * 2, CH - (PAD + 11) * 2, 18)
  ctx.lineWidth = 2.5
  ctx.strokeStyle = 'rgba(160,104,28,0.7)'
  ctx.stroke()

  // the band, and the year on it in gold, a lotus either side
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(PAD + 18, BAND.y0, CW - (PAD + 18) * 2, BAND.y1 - BAND.y0, [16, 16, 4, 4])
  const maroon = ctx.createLinearGradient(0, BAND.y0, 0, BAND.y1)
  maroon.addColorStop(0, '#86261a')
  maroon.addColorStop(1, '#4c0f09')
  ctx.fillStyle = maroon
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = '#e2b25a'
  ctx.fillRect(PAD + 18, BAND.y1 - 2, CW - (PAD + 18) * 2, 4)
  const year = milestone.yearLabel ?? String(milestone.year)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 ${year.length > 4 ? 100 : 112}px ${SERIF}`
  const gold = ctx.createLinearGradient(0, BAND.y0 + 20, 0, BAND.y1 - 20)
  gold.addColorStop(0, '#fff2c4')
  gold.addColorStop(0.55, '#f2c25e')
  gold.addColorStop(1, '#c98a26')
  ctx.save()
  ctx.shadowColor = 'rgba(255,170,60,0.55)'
  ctx.shadowBlur = 14
  ctx.fillStyle = gold
  ctx.fillText(year, CW / 2, BAND.y1 - 34)
  ctx.restore()
  const yw = ctx.measureText(year).width
  for (const s of [-1, 1]) drawLotus(ctx, CW / 2 + s * (yw / 2 + 64), BAND.y1 - 46, 40, { line: 1.5 })

  // the photograph
  goldPhoto(ctx, image, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, 16, fit)

  // the milestone in Tamil, then in English, centred in the column beside the photo
  const sizes = fitLabels()
  ctx.font = `700 ${sizes.ta}px ${FONT.tamil}`
  const ta = wrap(ctx, milestone.label.ta, TEXT.w)
  ctx.font = `600 ${sizes.en}px ${FONT.sans}`
  const en = wrap(ctx, milestone.label.en, TEXT.w)
  const taLead = sizes.ta * 1.62
  const enLead = sizes.en * 1.3
  const rule = 44
  const block = ta.length * taLead + rule + en.length * enLead
  let y = TEXT.y0 + Math.max(0, (TEXT.y1 - TEXT.y0 - block) / 2) + sizes.ta * 1.12
  const mid = (TEXT.x0 + TEXT.x1) / 2
  ctx.fillStyle = '#3f1d06'
  ctx.font = `700 ${sizes.ta}px ${FONT.tamil}`
  for (const line of ta) {
    ctx.fillText(line, mid, y)
    y += taLead
  }
  // a small gilt rule between the languages
  y += rule / 2 - taLead + sizes.ta * 0.5
  ctx.fillStyle = '#c99232'
  ctx.fillRect(mid - 70, y - 2, 140, 3)
  ctx.beginPath()
  ctx.arc(mid, y - 0.5, 6, 0, Math.PI * 2)
  ctx.fill()
  y += rule / 2 + sizes.en * 0.95
  ctx.fillStyle = '#6a3a12'
  ctx.font = `600 ${sizes.en}px ${FONT.sans}`
  for (const line of en) {
    ctx.fillText(line, mid, y)
    y += enLead
  }

  // its place in the journey, at the column's foot
  const index = TIMELINE.indexOf(milestone)
  if (index >= 0) {
    ctx.font = `600 28px ${SERIF}`
    ctx.letterSpacing = '4px'
    ctx.fillStyle = 'rgba(122,74,24,0.85)'
    ctx.fillText(`${String(index + 1).padStart(2, '0')} / ${String(TIMELINE.length).padStart(2, '0')}`, mid, CH - 46)
    ctx.letterSpacing = '0px'
  }
  return c
}
