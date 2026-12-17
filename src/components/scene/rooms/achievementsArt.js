import * as THREE from 'three'
import { FONT, cachedOnceFontsLoad, makeTexture, sketchGopuram, sketchPalm, wrapLines } from '../textures'

// The Achievements room's painted surfaces and the outline of its golden arch.

const CINZEL = 'Cinzel, Georgia, serif'
const INK = '#3a2610'

/* ---------- the scalloped arch ---------- */

export const ARCH = { halfWidth: 4.85, frame: 0.14, top: 5.55 }
const NICHE = { halfWidth: ARCH.halfWidth - ARCH.frame, height: ARCH.top - ARCH.frame }

// The right half, floor to peak: a tall side, three lobes rising inwards, and an
// ogee to the point. `inset` moves it inwards (negative: outwards).
function archSide(inset) {
  const w = ARCH.halfWidth - inset
  const y = (v) => v - inset
  const path = new THREE.Path()
  path.moveTo(w, 0)
  path.lineTo(w, y(3.6))
  path.quadraticCurveTo(w, y(4.28), 3.6, y(4.28))
  path.quadraticCurveTo(3.25, y(4.95), 2.5, y(4.68))
  path.quadraticCurveTo(2.15, y(5.2), 1.25, y(4.98))
  path.quadraticCurveTo(0.7, y(5), 0.35, y(5.28))
  path.quadraticCurveTo(0.15, y(5.42), 0, y(ARCH.top))
  return path.getPoints(14)
}

// Bottom right, over the peak, to bottom left.
export function archOutline(inset = 0) {
  const right = archSide(inset)
  const left = [...right].reverse().slice(1).map((p) => new THREE.Vector2(-p.x, p.y))
  return [...right, ...left]
}

// The niche's flat surface, with its picture spread across it.
export function nicheGeometry() {
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(archOutline(ARCH.frame)))
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + NICHE.halfWidth) / (NICHE.halfWidth * 2), pos.getY(i) / NICHE.height)
  return geometry
}

/* ---------- small drawings ---------- */

function petal(ctx, x, y, angle, length, width) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(width, -length * 0.3, width * 0.7, -length * 0.8, 0, -length)
  ctx.bezierCurveTo(-width * 0.7, -length * 0.8, -width, -length * 0.3, 0, 0)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

// A lotus standing on (x, y).
function lotus(ctx, x, y, size) {
  for (const [a, l] of [[-1.25, 0.72], [1.25, 0.72], [-0.8, 0.86], [0.8, 0.86], [-0.4, 0.96], [0.4, 0.96], [0, 1]]) petal(ctx, x, y, a, size * l, size * 0.26)
}

function roundedPanel(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/* ---------- the wall inside the arch ---------- */

// Dark bronze in the arch's head for the title, glowing parchment behind the
// cards, and a line-art temple scene along its foot.
export const nicheTexture = () =>
  cachedOnceFontsLoad('achievements-niche', () =>
    makeTexture(2048, 1176, (ctx, w, h) => {
      const px = w / (NICHE.halfWidth * 2)
      const toX = (x) => w / 2 + x * px
      const toY = (y) => h - y * px
      const parchment = ctx.createRadialGradient(w / 2, toY(2.2), 80, w / 2, toY(2.2), w * 0.62)
      parchment.addColorStop(0, '#fbeabf')
      parchment.addColorStop(0.65, '#efcf8e')
      parchment.addColorStop(1, '#c9975a')
      ctx.fillStyle = parchment
      ctx.fillRect(0, 0, w, h)
      const head = ctx.createLinearGradient(0, 0, 0, toY(3.42))
      head.addColorStop(0, '#2a180b')
      head.addColorStop(0.74, '#4d3016')
      head.addColorStop(0.92, 'rgba(120,80,34,0.9)')
      head.addColorStop(1, 'rgba(120,80,34,0)')
      ctx.fillStyle = head
      ctx.fillRect(0, 0, w, toY(3.42))
      // the etched scene
      ctx.strokeStyle = 'rgba(96,60,22,0.72)'
      ctx.lineCap = 'round'
      const ground = toY(0.34)
      sketchGopuram(ctx, w / 2, ground, 1.05 * px)
      for (const s of [-1, 1]) {
        sketchGopuram(ctx, toX(s * 3.25), ground, 0.62 * px)
        for (const [x, palm] of [[1.05, 0.72], [1.6, 0.92], [2.3, 0.78], [4.1, 0.95], [4.45, 0.7]]) sketchPalm(ctx, toX(s * x), ground, palm * px)
      }
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, ground)
      ctx.lineTo(w, ground)
      ctx.stroke()
    }),
  )

// The glow of the cove behind the arch; tinted and made additive by its material.
export const COVE_GLOW_SIZE = [12.6, 7.4]
export const coveGlowTexture = () =>
  cachedOnceFontsLoad('achievements-cove', () =>
    makeTexture(1260, 740, (ctx, w, h) => {
      const px = w / COVE_GLOW_SIZE[0]
      ctx.strokeStyle = '#ffffff'
      ctx.shadowColor = '#ffffff'
      ctx.lineJoin = 'round'
      for (const [line, blur] of [[34, 70], [18, 36]]) {
        ctx.lineWidth = line
        ctx.shadowBlur = blur
        ctx.beginPath()
        archOutline(-0.06).forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](w / 2 + p.x * px, h - p.y * px))
        ctx.stroke()
      }
    }),
  )

function goldGradient(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  g.addColorStop(0, '#fff3c2')
  g.addColorStop(0.5, '#f7cd6c')
  g.addColorStop(1, '#d9962f')
  return g
}

// ACHIEVEMENTS / சாதனைகள், in glowing gold, with a small flourish beneath.
export const headerTexture = () =>
  cachedOnceFontsLoad('achievements-header', () =>
    makeTexture(1400, 382, (ctx, w) => {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = '#ffb830'
      ctx.shadowBlur = 24
      ctx.fillStyle = goldGradient(ctx, 40, 140)
      ctx.font = `600 124px ${CINZEL}`
      ctx.fillText('ACHIEVEMENTS', w / 2, 92)
      ctx.fillStyle = goldGradient(ctx, 170, 262)
      ctx.font = `700 88px ${FONT.tamil}`
      ctx.fillText('சாதனைகள்', w / 2, 216)
      ctx.shadowBlur = 10
      ctx.fillStyle = '#f7cd6c'
      ctx.strokeStyle = '#f7cd6c'
      ctx.lineWidth = 1
      lotus(ctx, w / 2, 348, 46)
      ctx.lineWidth = 3
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(w / 2 + s * 66, 340)
        ctx.lineTo(w / 2 + s * 250, 340)
        ctx.stroke()
      }
    }),
  )

/* ---------- the three cards ---------- */

// Palm-leaf manuscript: a tied bundle of long leaves.
function manuscriptIcon(ctx, x, y) {
  for (const [dx, dy, tilt] of [[-8, 46, -0.03], [6, 18, 0.02], [-4, -10, -0.015], [8, -38, 0.03]]) {
    ctx.save()
    ctx.translate(x + dx, y + dy)
    ctx.rotate(tilt)
    roundedPanel(ctx, -150, -14, 300, 28, 12)
    ctx.fillStyle = '#f7e5b7'
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.moveTo(x - 62, y - 62)
  ctx.lineTo(x - 62, y + 76)
  ctx.moveTo(x + 62, y - 62)
  ctx.lineTo(x + 62, y + 76)
  ctx.stroke()
}

function buildingIcon(ctx, x, y) {
  const base = y + 72
  ctx.strokeRect(x - 170, y - 8, 340, 80)
  ctx.strokeRect(x - 62, y - 62, 124, 134)
  ctx.beginPath()
  ctx.moveTo(x, y - 62)
  ctx.lineTo(x, y - 104)
  ctx.lineTo(x + 32, y - 94)
  ctx.lineTo(x, y - 84)
  ctx.moveTo(x - 92, base + 10)
  ctx.lineTo(x - 214, base + 10)
  ctx.moveTo(x + 92, base + 10)
  ctx.lineTo(x + 214, base + 10)
  ctx.stroke()
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      for (let row = 0; row < 2; row++) ctx.strokeRect(x + s * (92 + i * 28) - 9, y + 6 + row * 30, 18, 20)
    }
  }
  ctx.strokeRect(x - 22, base - 50, 44, 50)
  ctx.strokeRect(x - 40, y - 46, 80, 26)
}

function openBook(ctx, x, y) {
  ctx.fillStyle = '#f7e5b7'
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(x, y + 60)
    ctx.bezierCurveTo(x + s * 60, y + 30, x + s * 130, y + 40, x + s * 182, y + 60)
    ctx.lineTo(x + s * 182, y - 58)
    ctx.bezierCurveTo(x + s * 130, y - 78, x + s * 60, y - 88, x, y - 58)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

function brailleBookIcon(ctx, x, y) {
  openBook(ctx, x, y)
  ctx.fillStyle = INK
  for (const s of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 7; col++) {
        if ((row * 3 + col * 5) % 4 === 3) continue
        ctx.beginPath()
        ctx.arc(x + s * (34 + col * 20), y - 36 + row * 30, 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
}

export const CARD_ICONS = { manuscript: manuscriptIcon, building: buildingIcon, braille: brailleBookIcon }

function paintAchievementCard({ date, title, text }, icon) {
  return makeTexture(1024, 788, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#fdf1d0')
    bg.addColorStop(1, '#efd79f')
    roundedPanel(ctx, 8, 8, w - 16, h - 16, 44)
    ctx.fillStyle = bg
    ctx.fill()
    ctx.strokeStyle = '#c28f33'
    ctx.lineWidth = 12
    ctx.stroke()
    roundedPanel(ctx, 30, 30, w - 60, h - 60, 30)
    ctx.strokeStyle = 'rgba(160,112,40,0.7)'
    ctx.lineWidth = 3
    ctx.stroke()
    // the pill badge
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `600 42px ${FONT.sans}`
    const badgeW = ctx.measureText(date).width + 84
    roundedPanel(ctx, w / 2 - badgeW / 2, 54, badgeW, 72, 36)
    ctx.fillStyle = '#5b3a17'
    ctx.fill()
    ctx.fillStyle = '#ffe6ad'
    ctx.fillText(date, w / 2, 92)
    // title and body, as large as they fit
    ctx.fillStyle = INK
    let size = 64
    for (; size > 44; size -= 2) {
      ctx.font = `600 ${size}px ${FONT.sans}`
      if (wrapLines(ctx, title, w - 120).length === 1) break
    }
    ctx.fillText(title, w / 2, 176)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    let lines
    for (size = 52; size > 34; size -= 2) {
      ctx.font = `400 ${size}px ${FONT.sans}`
      lines = wrapLines(ctx, text, w - 130)
      if (lines.length * size * 1.25 <= 300) break
    }
    ctx.fillStyle = 'rgba(58,38,16,0.92)'
    lines.forEach((line, i) => ctx.fillText(line, 65, 226 + size + i * size * 1.25))
    // the icon
    ctx.strokeStyle = INK
    ctx.lineWidth = 5
    ctx.lineJoin = 'round'
    icon(ctx, w / 2, 646)
  })
}

export function achievementCardTexture(item, iconName) {
  return cachedOnceFontsLoad(`achievement-card-${item.id}`, () => paintAchievementCard(item, CARD_ICONS[iconName]))
}

/* ---------- pedestals, books and the floor ---------- */

// The pedestal's lit front: amber glowing from behind a carved gold lotus medallion.
export const pedestalPanelTexture = () =>
  cachedOnceFontsLoad('achievements-panel', () =>
    makeTexture(870, 432, (ctx, w, h) => {
      const glow = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.58)
      glow.addColorStop(0, '#fff0b8')
      glow.addColorStop(0.55, '#ffc65c')
      glow.addColorStop(1, '#b8701c')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#8a5414'
      ctx.lineWidth = 10
      ctx.strokeRect(5, 5, w - 10, h - 10)
      ctx.lineWidth = 6
      for (const r of [176, 160]) {
        ctx.beginPath()
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.fillStyle = '#a96a18'
      ctx.strokeStyle = '#6a3e0e'
      ctx.lineWidth = 3
      lotus(ctx, w / 2, h / 2 + 76, 190)
      ctx.lineWidth = 5
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(w / 2 + s * 200, h / 2)
        ctx.bezierCurveTo(w / 2 + s * 270, h / 2 - 70, w / 2 + s * 340, h / 2 + 60, w / 2 + s * 400, h / 2 - 10)
        ctx.stroke()
      }
    }),
  )

const LEATHERS = ['#5c2a12', '#42200e', '#6e3618']

// A book's spine: leather, raised gold bands and its title.
export function spineTexture(title, index) {
  return cachedOnceFontsLoad(`achievements-spine-${title}`, () =>
    makeTexture(640, 96, (ctx, w, h) => {
      const shade = ctx.createLinearGradient(0, 0, 0, h)
      shade.addColorStop(0, 'rgba(255,220,170,0.2)')
      shade.addColorStop(0.5, 'rgba(0,0,0,0)')
      shade.addColorStop(1, 'rgba(0,0,0,0.42)')
      ctx.fillStyle = LEATHERS[index % LEATHERS.length]
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#e8bf63'
      for (const x of [34, 56, w - 62, w - 40]) ctx.fillRect(x, 0, 7, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 50px ${FONT.tamil}`
      ctx.fillText(title, w / 2, h / 2 + 2)
    }),
  )
}

export function coverTexture(index) {
  return cachedOnceFontsLoad(`achievements-cover-${index % LEATHERS.length}`, () =>
    makeTexture(256, 188, (ctx, w, h) => {
      ctx.fillStyle = LEATHERS[index % LEATHERS.length]
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#e0b655'
      ctx.lineWidth = 4
      ctx.strokeRect(14, 14, w - 28, h - 28)
    }),
  )
}

// What the lit back wall throws onto the polished floor; the top of the picture
// lies against the wall. Soft columns under the cards and the arch's two sides.
export const floorWashTexture = () =>
  cachedOnceFontsLoad('achievements-wash', () =>
    makeTexture(1024, 512, (ctx, w, h) => {
      const fade = (alpha) => {
        const g = ctx.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, `rgba(255,255,255,${alpha})`)
        g.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.32})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        return g
      }
      ctx.filter = 'blur(14px)'
      ctx.fillStyle = fade(0.45)
      ctx.fillRect(20, -30, w - 40, h + 30)
      ctx.fillStyle = fade(0.5)
      for (const x of [0.225, 0.5, 0.775]) ctx.fillRect(w * x - 115, -30, 230, h + 30)
      ctx.fillStyle = fade(0.9)
      for (const x of [0.035, 0.965]) ctx.fillRect(w * x - 20, -30, 40, h + 30)
    }),
  )

// The inlaid medallion at the centre of the floor.
export const floorMedallionTexture = () =>
  cachedOnceFontsLoad('achievements-floor', () =>
    makeTexture(1024, 1024, (ctx, w) => {
      const c = w / 2
      ctx.strokeStyle = '#d6a648'
      ctx.fillStyle = 'rgba(214,166,72,0.28)'
      ctx.lineWidth = 7
      for (const r of [500, 470, 250]) {
        ctx.beginPath()
        ctx.arc(c, c, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.lineWidth = 5
      for (let i = 0; i < 16; i++) petal(ctx, c, c, (i / 16) * Math.PI * 2, 440, 66)
      for (let i = 0; i < 8; i++) petal(ctx, c, c, ((i + 0.5) / 8) * Math.PI * 2, 240, 60)
    }),
  )
