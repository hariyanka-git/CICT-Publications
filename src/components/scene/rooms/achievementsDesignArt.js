import * as THREE from 'three'
import { FONT } from '../textures'

// The Achievements room's painted surfaces, after the room's design (public/ui/
// achievements-design/achievements-room-design.png): the cream marble back wall with its
// glowing arched panel and the "சாதனைகள் · ACHIEVEMENTS" plaque at its top; the wall of
// the achievements' titles filling the panel under it (paintTitleGrid); the maroon menu
// board; the floor's inlaid ring, the ceiling's wooden slats round the lotus medallion
// and the lotus urns (no longer shown: the "areas of achievement" tiles, the two maroon
// feature panels, the kiosk's screen, the urns on the ledge). Each is drawn once to a
// canvas; its light is painted in.

export const SERIF = 'Cinzel, "Times New Roman", serif'
const MAROON = '#5e1712'
const MAROON_DEEP = '#3d0d0a'
const GOLD = '#d6a24a'
const GOLD_HI = '#ffe2a0'
const CREAM = '#f6ecdc'
const INK = '#4a1610'

const fontsReady = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 3000))])

export function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const goldGradient = (ctx, y0, y1) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  g.addColorStop(0, '#fff0bd')
  g.addColorStop(0.5, '#e2b053')
  g.addColorStop(1, '#a8701e')
  return g
}

// the largest font size (≤ size) at which `text` fits `max` pixels
function fit(ctx, text, weight, size, family, max) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (ctx.measureText(text).width > max && s > 10) {
    s -= 1
    ctx.font = `${weight} ${s}px ${family}`
  }
  return s
}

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

function petal(ctx, len, wid) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(wid, -len * 0.3, wid * 0.8, -len * 0.78, 0, -len)
  ctx.bezierCurveTo(-wid * 0.8, -len * 0.78, -wid, -len * 0.3, 0, 0)
}

function lotus(ctx, cx, cy, size, fill = goldGradient(ctx, cy - size, cy)) {
  ctx.save()
  ctx.fillStyle = fill
  for (const [a, l, w] of [
    [-1.2, 0.55, 0.17],
    [1.2, 0.55, 0.17],
    [-0.75, 0.75, 0.2],
    [0.75, 0.75, 0.2],
    [-0.36, 0.88, 0.22],
    [0.36, 0.88, 0.22],
    [0, 1, 0.25],
  ]) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(a * 0.72)
    petal(ctx, size * l, size * w)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

// a laurel spray curving up from (x, y), mirrored by `side` (−1 left, 1 right)
function laurel(ctx, x, y, size, side) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(side, 1)
  ctx.strokeStyle = GOLD_HI
  ctx.fillStyle = goldGradient(ctx, -size, size * 0.2)
  ctx.lineWidth = size * 0.04
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(size * 0.55, -size * 0.25, size * 0.4, -size * 1.0)
  ctx.stroke()
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.6) / 6.4
    const px = size * (0.55 * 2 * t * (1 - t) + 0.4 * t * t)
    const py = -size * (0.25 * 2 * t * (1 - t) + 1.0 * t * t)
    for (const s of [-1, 1]) {
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(s * 0.9 - t * 0.6)
      petal(ctx, size * 0.24, size * 0.07)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.restore()
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// soft gold light round a shape, then its gold edge
function glowEdge(ctx, path, { blur = 28, width = 6, color = 'rgba(255,196,96,0.95)' } = {}) {
  ctx.save()
  ctx.shadowColor = color
  ctx.shadowBlur = blur
  ctx.lineWidth = width
  ctx.strokeStyle = GOLD_HI
  path()
  ctx.stroke()
  ctx.stroke()
  ctx.restore()
}

/* ---------- icons, as line drawings in a square of side s centred on (cx, cy) ---------- */

export function drawIcon(ctx, kind, cx, cy, s, color = INK) {
  ctx.save()
  ctx.translate(cx - s / 2, cy - s / 2)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = s * 0.06
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const line = (pts) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)))
    ctx.stroke()
  }
  if (kind === 'book') {
    // an open book
    line([[0.5, 0.25], [0.5, 0.85]])
    ctx.beginPath()
    ctx.moveTo(0.5 * s, 0.25 * s)
    ctx.quadraticCurveTo(0.3 * s, 0.15 * s, 0.06 * s, 0.22 * s)
    ctx.lineTo(0.06 * s, 0.8 * s)
    ctx.quadraticCurveTo(0.3 * s, 0.74 * s, 0.5 * s, 0.85 * s)
    ctx.quadraticCurveTo(0.7 * s, 0.74 * s, 0.94 * s, 0.8 * s)
    ctx.lineTo(0.94 * s, 0.22 * s)
    ctx.quadraticCurveTo(0.7 * s, 0.15 * s, 0.5 * s, 0.25 * s)
    ctx.stroke()
    ctx.lineWidth = s * 0.035
    for (const y of [0.38, 0.5, 0.62]) {
      line([[0.15, y], [0.4, y + 0.02]])
      line([[0.6, y + 0.02], [0.85, y]])
    }
  } else if (kind === 'stack') {
    for (const [y, x0, x1] of [[0.72, 0.1, 0.9], [0.5, 0.16, 0.84], [0.28, 0.1, 0.86]]) {
      roundRect(ctx, x0 * s, y * s - 0.1 * s, (x1 - x0) * s, 0.18 * s, s * 0.04)
      ctx.stroke()
      line([[x0 + 0.1, y - 0.01], [x1 - 0.1, y - 0.01]])
    }
  } else if (kind === 'braille') {
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        if ((r + c * 2) % 5 === 3) continue
        ctx.beginPath()
        ctx.arc((0.2 + c * 0.2) * s, (0.3 + r * 0.2) * s, s * 0.055, 0, Math.PI * 2)
        ctx.fill()
      }
  } else if (kind === 'translate') {
    roundRect(ctx, 0.06 * s, 0.08 * s, 0.5 * s, 0.5 * s, s * 0.06)
    ctx.stroke()
    roundRect(ctx, 0.44 * s, 0.42 * s, 0.5 * s, 0.5 * s, s * 0.06)
    ctx.fillStyle = '#fff6e6'
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 ${s * 0.3}px ${FONT.tamil}`
    ctx.fillText('அ', 0.31 * s, 0.34 * s)
    ctx.font = `700 ${s * 0.32}px ${FONT.sans}`
    ctx.fillText('A', 0.69 * s, 0.68 * s)
  } else if (kind === 'monitor') {
    roundRect(ctx, 0.06 * s, 0.12 * s, 0.88 * s, 0.56 * s, s * 0.05)
    ctx.stroke()
    line([[0.5, 0.68], [0.5, 0.84]])
    line([[0.3, 0.86], [0.7, 0.86]])
    // a cursor
    ctx.beginPath()
    ctx.moveTo(0.48 * s, 0.26 * s)
    ctx.lineTo(0.48 * s, 0.56 * s)
    ctx.lineTo(0.56 * s, 0.48 * s)
    ctx.lineTo(0.66 * s, 0.6 * s)
    ctx.lineTo(0.7 * s, 0.56 * s)
    ctx.lineTo(0.6 * s, 0.45 * s)
    ctx.lineTo(0.7 * s, 0.42 * s)
    ctx.closePath()
    ctx.fill()
  } else if (kind === 'access') {
    ctx.beginPath()
    ctx.arc(0.5 * s, 0.13 * s, s * 0.08, 0, Math.PI * 2)
    ctx.fill()
    line([[0.48, 0.25], [0.44, 0.52], [0.7, 0.52], [0.8, 0.82]])
    line([[0.46, 0.36], [0.68, 0.36]])
    ctx.beginPath()
    ctx.arc(0.4 * s, 0.68 * s, s * 0.22, -0.3, Math.PI * 1.25)
    ctx.stroke()
  } else if (kind === 'trophy') {
    ctx.beginPath()
    ctx.moveTo(0.26 * s, 0.12 * s)
    ctx.lineTo(0.74 * s, 0.12 * s)
    ctx.quadraticCurveTo(0.74 * s, 0.55 * s, 0.5 * s, 0.58 * s)
    ctx.quadraticCurveTo(0.26 * s, 0.55 * s, 0.26 * s, 0.12 * s)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0.22 * s, 0.26 * s, s * 0.1, Math.PI * 0.5, Math.PI * 1.5)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0.78 * s, 0.26 * s, s * 0.1, -Math.PI * 0.5, Math.PI * 0.5)
    ctx.stroke()
    line([[0.5, 0.58], [0.5, 0.74]])
    roundRect(ctx, 0.3 * s, 0.74 * s, 0.4 * s, 0.14 * s, s * 0.03)
    ctx.stroke()
  } else if (kind === 'hindi') {
    roundRect(ctx, 0.08 * s, 0.1 * s, 0.84 * s, 0.8 * s, s * 0.1)
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 ${s * 0.46}px "Nirmala UI", "Noto Sans Devanagari", sans-serif`
    ctx.fillText('अ', 0.5 * s, 0.53 * s)
  } else if (kind === 'institute') {
    // a pillared hall under a pediment
    ctx.beginPath()
    ctx.moveTo(0.08 * s, 0.32 * s)
    ctx.lineTo(0.5 * s, 0.1 * s)
    ctx.lineTo(0.92 * s, 0.32 * s)
    ctx.closePath()
    ctx.stroke()
    for (const x of [0.2, 0.4, 0.6, 0.8]) line([[x, 0.4], [x, 0.76]])
    line([[0.1, 0.36], [0.9, 0.36]])
    line([[0.06, 0.84], [0.94, 0.84]])
  } else if (kind === 'cap') {
    // a graduate's cap with its tassel
    ctx.beginPath()
    ctx.moveTo(0.04 * s, 0.4 * s)
    ctx.lineTo(0.5 * s, 0.2 * s)
    ctx.lineTo(0.96 * s, 0.4 * s)
    ctx.lineTo(0.5 * s, 0.6 * s)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0.24 * s, 0.5 * s)
    ctx.lineTo(0.24 * s, 0.72 * s)
    ctx.quadraticCurveTo(0.5 * s, 0.88 * s, 0.76 * s, 0.72 * s)
    ctx.lineTo(0.76 * s, 0.5 * s)
    ctx.stroke()
    line([[0.9, 0.42], [0.9, 0.7]])
  } else if (kind === 'star') {
    // a star in a ring, for the year's milestones
    ctx.beginPath()
    ctx.arc(0.5 * s, 0.5 * s, 0.42 * s, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5
      const rr = (k % 2 ? 0.12 : 0.28) * s
      const px = 0.5 * s + Math.cos(a) * rr
      const py = 0.52 * s + Math.sin(a) * rr
      if (k) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
  } else if (kind === 'scroll') {
    // a palm-leaf bundle with its cord
    for (const [y, x0, x1] of [[0.34, 0.06, 0.94], [0.5, 0.1, 0.9], [0.66, 0.06, 0.94]]) {
      roundRect(ctx, x0 * s, y * s - 0.07 * s, (x1 - x0) * s, 0.14 * s, s * 0.07)
      ctx.stroke()
    }
    line([[0.5, 0.18], [0.5, 0.82]])
    ctx.beginPath()
    ctx.arc(0.5 * s, 0.86 * s, s * 0.05, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/* ---------- the back wall ---------- */

// the wall's layout in metres (x from its centre, y from the floor); WALL_SIZE its whole face
export const WALL_SIZE = { w: 12, h: 6 }
export const ARCH = { x0: -4.2, x1: 4.2, y0: 0.55, y1: 5.78, r: 1.55 }
// the "சாதனைகள் · ACHIEVEMENTS" plaque, centred at the top of the arched panel
const PLAQUE = { w: 2.8, y0: 5.07, y1: 5.62 }

export async function paintBackWall() {
  await fontsReady()
  const PX = 340 // pixels per metre
  const W = WALL_SIZE.w * PX
  const H = WALL_SIZE.h * PX
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const X = (x) => (x + WALL_SIZE.w / 2) * PX
  const Y = (y) => (WALL_SIZE.h - y) * PX
  // the cream marble, softly veined
  const base = ctx.createLinearGradient(0, 0, 0, H)
  base.addColorStop(0, '#f1e3cc')
  base.addColorStop(1, '#e6d3b6')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, H)
  let seed = 11
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  ctx.lineCap = 'round'
  for (let v = 0; v < 70; v++) {
    let x = rand() * W
    let y = rand() * H
    const a = 0.6 + rand() * 0.6
    ctx.strokeStyle = `rgba(170,140,100,${0.05 + rand() * 0.08})`
    ctx.lineWidth = 1 + rand() * 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 0; k < 30; k++) {
      x += Math.cos(a + (rand() - 0.5)) * 22
      y += Math.sin(a + (rand() - 0.5)) * 22
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  // the arched panel: lighter marble, a warm glow behind, a glowing gold edge
  const archPath = () => {
    const x0 = X(ARCH.x0)
    const x1 = X(ARCH.x1)
    const top = Y(ARCH.y1)
    const bottom = Y(ARCH.y0)
    const r = ARCH.r * PX
    ctx.beginPath()
    ctx.moveTo(x0, bottom)
    ctx.lineTo(x0, top + r)
    ctx.quadraticCurveTo(x0, top, x0 + r, top)
    ctx.lineTo(x1 - r, top)
    ctx.quadraticCurveTo(x1, top, x1, top + r)
    ctx.lineTo(x1, bottom)
  }
  ctx.save()
  archPath()
  ctx.closePath()
  const panel = ctx.createRadialGradient(W / 2, Y(3.2), 50, W / 2, Y(3.2), 5.5 * PX)
  panel.addColorStop(0, '#fbf3e6')
  panel.addColorStop(1, '#efe0c6')
  ctx.fillStyle = panel
  ctx.shadowColor = 'rgba(255,190,90,0.6)'
  ctx.shadowBlur = 60
  ctx.fill()
  ctx.restore()
  glowEdge(ctx, archPath, { blur: 40, width: 10 })

  // (the State Emblem, the institute's name and the gopuram and ship sketches that stood
  // over the plaque were taken out at the user's request, 2026-12-16, so the panel's
  // whole height could hold the wall of titles)
  const cx = W / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // the plaque at the top of the panel: maroon, a pointed gold-edged cartouche, laurels
  // either side
  const pw = PLAQUE.w * PX
  const ph = (PLAQUE.y1 - PLAQUE.y0) * PX
  const py = Y(PLAQUE.y1)
  const plaque = () => {
    const x0 = cx - pw / 2
    const x1 = cx + pw / 2
    const n = ph * 0.32
    ctx.beginPath()
    ctx.moveTo(x0 + n, py)
    ctx.lineTo(x1 - n, py)
    ctx.lineTo(x1, py + ph / 2)
    ctx.lineTo(x1 - n, py + ph)
    ctx.lineTo(x0 + n, py + ph)
    ctx.lineTo(x0, py + ph / 2)
    ctx.closePath()
  }
  ctx.save()
  plaque()
  const pf = ctx.createLinearGradient(0, py, 0, py + ph)
  pf.addColorStop(0, '#7a1f17')
  pf.addColorStop(1, MAROON_DEEP)
  ctx.fillStyle = pf
  ctx.shadowColor = 'rgba(60,10,0,0.45)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 8
  ctx.fill()
  ctx.restore()
  glowEdge(ctx, plaque, { blur: 18, width: 7 })
  laurel(ctx, cx - pw / 2 + 0.42 * PX, py + ph * 0.88, ph * 0.72, -1)
  laurel(ctx, cx + pw / 2 - 0.42 * PX, py + ph * 0.88, ph * 0.72, 1)
  ctx.fillStyle = goldGradient(ctx, py, py + ph)
  ctx.fillStyle = '#fbe7bd'
  fit(ctx, 'சாதனைகள்', 700, 92, FONT.tamil, pw * 0.5)
  ctx.fillText('சாதனைகள்', cx, py + ph * 0.5)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px'
  ctx.fillStyle = GOLD_HI
  fit(ctx, 'ACHIEVEMENTS', 600, 56, SERIF, pw * 0.5)
  ctx.fillText('ACHIEVEMENTS', cx, py + ph * 0.86)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'

  // the marble ledge along the panel's foot, with its LED
  ctx.fillStyle = '#e7d5b8'
  ctx.fillRect(X(ARCH.x0), Y(ARCH.y0), (ARCH.x1 - ARCH.x0) * PX, ARCH.y0 * PX)
  ctx.save()
  ctx.shadowColor = 'rgba(255,190,90,0.9)'
  ctx.shadowBlur = 24
  ctx.fillStyle = GOLD_HI
  ctx.fillRect(X(ARCH.x0), Y(ARCH.y0) - 3, (ARCH.x1 - ARCH.x0) * PX, 6)
  ctx.restore()
  return c
}

/* ---------- the wall of titles ---------- */

// Every achievement's title, on cards in an even grid filling the arched panel below the
// plaque, from the ledge up (metres, as ARCH): `cols` × `rows` cards of one size,
// one gap between them. `titleCell(i)` gives card i's centre and size, in panel order
// (left to right, then down).
export const TITLE_GRID = { x0: -3.96, x1: 3.96, y0: 0.68, y1: 4.95, cols: 5, rows: 6, gap: 0.08, rowGap: 0.08 }
TITLE_GRID.w = (TITLE_GRID.x1 - TITLE_GRID.x0 - (TITLE_GRID.cols - 1) * TITLE_GRID.gap) / TITLE_GRID.cols
TITLE_GRID.h = (TITLE_GRID.y1 - TITLE_GRID.y0 - (TITLE_GRID.rows - 1) * TITLE_GRID.rowGap) / TITLE_GRID.rows

export function titleCell(i) {
  const { x0, y1, cols, gap, rowGap, w, h } = TITLE_GRID
  const col = i % cols
  const row = Math.floor(i / cols)
  return { x: x0 + col * (w + gap) + w / 2, y: y1 - row * (h + rowGap) - h / 2, w, h }
}

// `items`: [{ n, ta, en }], in panel order. Each card has its number on a maroon tab
// down its left side and its title centred in the rest, the Tamil (in one or two lines)
// over the English (in one). The cards share one Tamil and one English type size, the
// largest at which every title fits, so they read as one even set.
export async function paintTitleGrid(items) {
  await fontsReady()
  const PX = 400
  const G = TITLE_GRID
  const W = Math.round((G.x1 - G.x0) * PX)
  const H = Math.round((G.y1 - G.y0) * PX)
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const cw = G.w * PX
  const ch = G.h * PX
  const tab = 46 // the number's tab
  const pad = 10
  const textW = cw - tab - 4 - pad * 2
  const room = ch - 8 - 32 // a clear margin above and below the title
  const taLH = 1.2
  const enLH = 1.15
  const between = 6
  const widest = (lines) => Math.max(...lines.map((l) => ctx.measureText(l).width))
  // a title on one line if it fits, else broken where its two lines come out most even
  const lines2 = (text) => {
    if (ctx.measureText(text).width <= textW) return [text]
    const words = text.split(' ')
    let best = wrap(ctx, text, textW)
    for (let k = 1; k < words.length; k++) {
      const pair = [words.slice(0, k).join(' '), words.slice(k).join(' ')]
      if (best.length > 2 || widest(pair) < widest(best)) best = pair
    }
    return best
  }
  // the English: the largest size at which every title fits one line (two, if one can't)
  let en = 34
  let enMax = 1
  for (; en > 16; en--) {
    ctx.font = `600 ${en}px ${FONT.sans}`
    if (items.every((it) => ctx.measureText(it.en).width <= textW)) break
  }
  ctx.font = `600 ${en}px ${FONT.sans}`
  if (!items.every((it) => ctx.measureText(it.en).width <= textW)) enMax = 2
  // the Tamil: the largest size at which every title fits two lines and the card's height
  let ta = 56
  for (; ta > 18; ta--) {
    ctx.font = `700 ${ta}px ${FONT.tamil}`
    const ok = items.every((it) => {
      const lines = lines2(it.ta)
      return lines.length <= 2 && widest(lines) <= textW && lines.length * ta * taLH + between + enMax * en * enLH <= room
    })
    if (ok) break
  }
  en = Math.min(en, Math.round(ta * 0.85))
  const layouts = items.map((it) => {
    ctx.font = `700 ${ta}px ${FONT.tamil}`
    const taLines = lines2(it.ta)
    ctx.font = `600 ${en}px ${FONT.sans}`
    return { taLines, enLines: lines2(it.en).slice(0, 2) }
  })
  const fitted = { ta, en, layouts }
  items.forEach((it, i) => {
    const col = i % G.cols
    const row = Math.floor(i / G.cols)
    const x = col * (G.w + G.gap) * PX
    const y = row * (G.h + G.rowGap) * PX
    // the card: warm cream, a gold edge and a fine inner line
    const edge = () => roundRect(ctx, x + 4, y + 4, cw - 8, ch - 8, 18)
    ctx.save()
    edge()
    const bg = ctx.createLinearGradient(0, y, 0, y + ch)
    bg.addColorStop(0, '#fffaf0')
    bg.addColorStop(1, '#f1e1c4')
    ctx.fillStyle = bg
    ctx.shadowColor = 'rgba(120,70,20,0.3)'
    ctx.shadowBlur = 10
    ctx.fill()
    ctx.restore()
    ctx.lineWidth = 3
    ctx.strokeStyle = GOLD
    edge()
    ctx.stroke()
    // the number, on a maroon tab down the card's left side, a gold line beside it
    ctx.save()
    edge()
    ctx.clip()
    const tg = ctx.createLinearGradient(0, y, 0, y + ch)
    tg.addColorStop(0, '#7a1f17')
    tg.addColorStop(1, MAROON_DEEP)
    ctx.fillStyle = tg
    ctx.fillRect(x, y, tab + 4, ch)
    ctx.fillStyle = GOLD
    ctx.fillRect(x + tab + 4, y, 2.5, ch)
    ctx.restore()
    ctx.lineWidth = 3
    ctx.strokeStyle = GOLD
    edge()
    ctx.stroke()
    ctx.fillStyle = GOLD_HI
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 30px ${SERIF}`
    ctx.fillText(String(it.n).padStart(2, '0'), x + 4 + tab / 2, y + ch / 2 + 1)
    // the Tamil title over the English, centred together in the rest of the card
    const { taLines, enLines } = fitted.layouts[i]
    const block = taLines.length * fitted.ta * taLH + between + enLines.length * fitted.en * enLH
    const mid = x + tab + 6 + (cw - tab - 10) / 2
    let ty = y + (ch - block) / 2
    ctx.textBaseline = 'top'
    ctx.fillStyle = INK
    ctx.font = `700 ${fitted.ta}px ${FONT.tamil}`
    for (const l of taLines) {
      ctx.fillText(l, mid, ty + fitted.ta * (taLH - 1) * 0.5)
      ty += fitted.ta * taLH
    }
    ty += between
    ctx.fillStyle = '#6b3a1c'
    ctx.font = `600 ${fitted.en}px ${FONT.sans}`
    for (const l of enLines) {
      ctx.fillText(l, mid, ty + fitted.en * (enLH - 1) * 0.5)
      ty += fitted.en * enLH
    }
  })
  return c
}

/* ---------- the menu board ---------- */

// The board's items are framed boxes, one under another below its heading; `boardRows(n)`
// gives each box's centre and its height, as fractions of the board's height (the room
// puts a click target on each).
export const BOARD_ASPECT = 600 / 1700
const BOARD_PX = { top: 560, bottom: 1500, gap: 26 }
export function boardRows(n) {
  const box = (BOARD_PX.bottom - BOARD_PX.top - BOARD_PX.gap * (n - 1)) / n
  return Array.from({ length: n }, (_, i) => ({ center: (BOARD_PX.top + i * (box + BOARD_PX.gap) + box / 2) / 1700, height: box / 1700 }))
}

// `items`: [{ icon, ta, en }], the achievements' own titles
export async function paintBoard(items) {
  await fontsReady()
  const W = 600
  const H = 1700
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const r = 46
  const edge = () => roundRect(ctx, 14, 14, W - 28, H - 28, r)
  edge()
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#6b1c15')
  bg.addColorStop(0.5, MAROON)
  bg.addColorStop(1, MAROON_DEEP)
  ctx.fillStyle = bg
  ctx.fill()
  glowEdge(ctx, edge, { blur: 30, width: 8 })
  roundRect(ctx, 34, 34, W - 68, H - 68, r - 16)
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(255,214,140,0.55)'
  ctx.stroke()
  // the trophy between laurels, and the title
  ctx.textAlign = 'center'
  drawIcon(ctx, 'trophy', W / 2, 170, 120, GOLD_HI)
  laurel(ctx, W / 2 - 50, 240, 90, -1)
  laurel(ctx, W / 2 + 50, 240, 90, 1)
  ctx.fillStyle = GOLD_HI
  ctx.textBaseline = 'alphabetic'
  fit(ctx, 'Achievements', 700, 60, SERIF, W - 120)
  ctx.fillText('Achievements', W / 2, 340)
  ctx.fillStyle = '#fbe7bd'
  fit(ctx, 'சாதனைகள்', 700, 54, FONT.tamil, W - 120)
  ctx.fillText('சாதனைகள்', W / 2, 410)
  // "முக்கிய சாதனைகள் · Key Achievements" between fine rules
  ctx.fillStyle = 'rgba(255,214,140,0.6)'
  ctx.fillRect(80, 448, W - 160, 2)
  ctx.fillRect(80, 528, W - 160, 2)
  ctx.fillStyle = '#fbe7bd'
  fit(ctx, 'முக்கிய சாதனைகள்', 600, 30, FONT.tamil, W - 180)
  ctx.fillText('முக்கிய சாதனைகள்', W / 2, 482)
  ctx.fillStyle = '#f2d9a8'
  fit(ctx, 'KEY ACHIEVEMENTS', 600, 24, SERIF, W - 180)
  ctx.fillText('KEY ACHIEVEMENTS', W / 2, 514)
  // the items: each in its framed box, its icon over its full title in Tamil and English
  const rows = boardRows(items.length)
  items.forEach((item, i) => {
    const cy = rows[i].center * H
    const bh = rows[i].height * H
    const top = cy - bh / 2
    const box = () => roundRect(ctx, 50, top, W - 100, bh, 20)
    box()
    ctx.fillStyle = 'rgba(255,214,140,0.07)'
    ctx.fill()
    glowEdge(ctx, box, { blur: 14, width: 3 })
    drawIcon(ctx, item.icon, W / 2, top + 58, 70, GOLD_HI)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fbe7bd'
    ctx.font = `600 32px ${FONT.tamil}`
    let y = top + 132
    for (const l of wrap(ctx, item.ta, W - 150).slice(0, 2)) {
      ctx.fillText(l, W / 2, y)
      y += 40
    }
    ctx.fillStyle = '#f2d9a8'
    ctx.font = `500 26px ${FONT.sans}`
    y += 2
    for (const l of wrap(ctx, item.en, W - 150).slice(0, 2)) {
      ctx.fillText(l, W / 2, y)
      y += 32
    }
  })
  lotus(ctx, W / 2, H - 70, 110)
  return c
}

/* ---------- a tile of the "areas of achievement" ---------- */

export const TILE_ASPECT = 520 / 380

export async function paintTile({ icon, ta, en }) {
  await fontsReady()
  const W = 520
  const H = 380
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const edge = () => roundRect(ctx, 12, 12, W - 24, H - 24, 26)
  ctx.save()
  edge()
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#fffaf0')
  bg.addColorStop(1, '#f1e1c4')
  ctx.fillStyle = bg
  ctx.shadowColor = 'rgba(120,70,20,0.35)'
  ctx.shadowBlur = 18
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 4
  ctx.strokeStyle = GOLD
  edge()
  ctx.stroke()
  drawIcon(ctx, icon, W / 2, 120, 120, INK)
  ctx.textAlign = 'center'
  ctx.fillStyle = INK
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 40px ${FONT.tamil}`
  const lines = wrap(ctx, ta, W - 60)
  let y = lines.length > 1 ? 238 : 258
  if (lines.length > 1) fit(ctx, lines.reduce((a, b) => (a.length > b.length ? a : b)), 700, 36, FONT.tamil, W - 60)
  else fit(ctx, ta, 700, 40, FONT.tamil, W - 60)
  for (const l of lines.slice(0, 2)) {
    ctx.fillText(l, W / 2, y)
    y += 44
  }
  ctx.fillStyle = '#6b3a1c'
  fit(ctx, en, 500, 32, FONT.sans, W - 60)
  ctx.fillText(en, W / 2, lines.length > 1 ? 336 : 318)
  return c
}

/* ---------- the two feature panels ---------- */

export const FEATURE_ASPECT = 1400 / 680

function brailleSheet(ctx, x, y, w, h) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 30)
  ctx.clip()
  const paper = ctx.createLinearGradient(x, y, x + w, y + h)
  paper.addColorStop(0, '#fbf6ec')
  paper.addColorStop(1, '#d9cdb8')
  ctx.fillStyle = paper
  ctx.fillRect(x, y, w, h)
  let seed = 5
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 13; col++) {
      if (rand() < 0.42) continue
      const px = x + 34 + col * ((w - 60) / 13) + (row % 2) * 4
      const py = y + 40 + row * ((h - 70) / 11)
      ctx.beginPath()
      ctx.arc(px + 2, py + 3, 7, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(90,70,50,0.35)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(px, py, 7, 0, Math.PI * 2)
      const g = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 7)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, '#cfc2ab')
      ctx.fillStyle = g
      ctx.fill()
    }
  }
  ctx.restore()
}

function kuralBook(ctx, x, y, w, h) {
  ctx.save()
  // the spine and page edges
  ctx.fillStyle = '#8a5a26'
  ctx.fillRect(x - 18, y + 8, 22, h - 8)
  ctx.fillStyle = '#efe3c8'
  ctx.fillRect(x + w, y + 10, 14, h - 14)
  // the cover
  roundRect(ctx, x, y, w, h, 8)
  const cover = ctx.createLinearGradient(x, y, x + w, y + h)
  cover.addColorStop(0, '#f8eed8')
  cover.addColorStop(1, '#e6d2a8')
  ctx.fillStyle = cover
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = 20
  ctx.shadowOffsetX = 8
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = MAROON
  ctx.lineWidth = 6
  roundRect(ctx, x + 14, y + 14, w - 28, h - 28, 6)
  ctx.stroke()
  ctx.lineWidth = 2
  roundRect(ctx, x + 24, y + 24, w - 48, h - 48, 4)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = MAROON
  fit(ctx, 'திருக்குறள்', 700, 46, FONT.tamil, w - 70)
  ctx.fillText('திருக்குறள்', x + w / 2, y + 96)
  fit(ctx, 'Tirukkural', 600, 34, SERIF, w - 70)
  ctx.fillText('Tirukkural', x + w / 2, y + 140)
  lotus(ctx, x + w / 2, y + h - 90, 110, MAROON)
}

export async function paintFeature(kind, { number, ta, taSub, en, enSub }) {
  await fontsReady()
  const W = 1400
  const H = 680
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const edge = () => roundRect(ctx, 18, 18, W - 36, H - 36, 46)
  ctx.save()
  edge()
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#6d1d15')
  bg.addColorStop(1, MAROON_DEEP)
  ctx.fillStyle = bg
  ctx.fill()
  ctx.restore()
  glowEdge(ctx, edge, { blur: 34, width: 8 })
  // the picture: the Braille sheet at the left, the Tirukkural at the right
  const picLeft = kind === 'braille'
  if (picLeft) brailleSheet(ctx, 44, 44, 430, H - 88)
  else kuralBook(ctx, W - 380, 70, 300, H - 140)
  const tx = picLeft ? 530 : 90
  const tw = picLeft ? W - 590 : W - 520
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = GOLD_HI
  ctx.font = `700 150px ${SERIF}`
  ctx.fillText(number, tx, 200)
  const nw = ctx.measureText(number).width
  ctx.fillStyle = '#fbe7bd'
  fit(ctx, ta, 700, 66, FONT.tamil, tw - nw - 30)
  ctx.fillText(ta, tx + nw + 26, 192)
  ctx.fillStyle = '#f1d8a6'
  ctx.font = `500 36px ${FONT.tamil}`
  let y = 270
  for (const l of wrap(ctx, taSub, tw).slice(0, 2)) {
    ctx.fillText(l, tx, y)
    y += 50
  }
  ctx.fillStyle = GOLD_HI
  fit(ctx, en, 700, 64, SERIF, tw)
  ctx.fillText(en, tx, 470)
  ctx.fillStyle = '#f1d8a6'
  ctx.font = `400 36px ${FONT.sans}`
  y = 540
  for (const l of wrap(ctx, enSub, tw).slice(0, 2)) {
    ctx.fillText(l, tx, y)
    y += 46
  }
  return c
}

/* ---------- the kiosk's screen ---------- */

export const KIOSK_ASPECT = 1200 / 380

export async function paintKiosk() {
  await fontsReady()
  const W = 1200
  const H = 380
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  // the cream marble top round the screen
  ctx.fillStyle = '#efe3cf'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 8
  ctx.strokeRect(10, 10, W - 20, H - 20)
  const edge = () => roundRect(ctx, 110, 70, W - 220, H - 140, 36)
  ctx.save()
  edge()
  const bg = ctx.createLinearGradient(0, 70, 0, H - 70)
  bg.addColorStop(0, '#6d1d15')
  bg.addColorStop(1, MAROON_DEEP)
  ctx.fillStyle = bg
  ctx.fill()
  ctx.restore()
  glowEdge(ctx, edge, { blur: 16, width: 5 })
  drawIcon(ctx, 'book', 250, H / 2, 120, GOLD_HI)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fbe7bd'
  fit(ctx, 'சாதனைகளின் விவரங்கள்', 700, 56, FONT.tamil, 560)
  ctx.fillText('சாதனைகளின் விவரங்கள்', W / 2 + 10, H / 2 - 8)
  ctx.fillStyle = GOLD_HI
  fit(ctx, 'Explore Achievements', 600, 46, FONT.sans, 560)
  ctx.fillText('Explore Achievements', W / 2 + 10, H / 2 + 52)
  // the arrow in its ring
  ctx.strokeStyle = GOLD_HI
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(W - 230, H / 2, 46, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(W - 254, H / 2)
  ctx.lineTo(W - 206, H / 2)
  ctx.moveTo(W - 224, H / 2 - 18)
  ctx.lineTo(W - 206, H / 2)
  ctx.lineTo(W - 224, H / 2 + 18)
  ctx.stroke()
  return c
}

/* ---------- the floor's inlaid ring and the ceiling's slats (drawn round a square's centre:
   ringGeometry's UVs are planar) ---------- */

export function floorRingTexture(inner) {
  const S = 2048
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const C = S / 2
  const R = C - 4
  const r = R * inner
  ctx.beginPath()
  ctx.arc(C, C, R, 0, Math.PI * 2)
  ctx.arc(C, C, r, 0, Math.PI * 2, true)
  ctx.fillStyle = '#4a2a17'
  ctx.fill()
  ctx.strokeStyle = GOLD
  for (const [rad, w] of [[R - 6, 10], [R - 24, 3], [r + 6, 10], [r + 24, 3]]) {
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.arc(C, C, rad, 0, Math.PI * 2)
    ctx.stroke()
  }
  // a running key pattern round the middle
  const mid = (R + r) / 2
  const band = (R - r) * 0.22
  const n = 72
  ctx.lineWidth = 5
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2
    const a1 = ((i + 0.5) / n) * Math.PI * 2
    const a2 = ((i + 1) / n) * Math.PI * 2
    const p = (a, rr) => [C + Math.cos(a) * rr, C + Math.sin(a) * rr]
    ctx.beginPath()
    ctx.moveTo(...p(a0, mid - band))
    ctx.lineTo(...p(a0, mid + band))
    ctx.lineTo(...p(a1, mid + band))
    ctx.lineTo(...p(a1, mid - band * 0.2))
    ctx.moveTo(...p(a1, mid - band))
    ctx.lineTo(...p(a2, mid - band))
    ctx.stroke()
  }
  return toTexture(c)
}

export function ceilingSlatsTexture(inner) {
  const S = 2048
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const C = S / 2
  const R = C - 4
  const r = R * inner
  ctx.beginPath()
  ctx.arc(C, C, R, 0, Math.PI * 2)
  ctx.arc(C, C, r, 0, Math.PI * 2, true)
  ctx.fillStyle = '#2e170b'
  ctx.fill()
  // the slats, radial, warm wood with light between
  const n = 180
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    ctx.strokeStyle = i % 2 ? '#6e3d1d' : '#8a5126'
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.moveTo(C + Math.cos(a) * (r + 8), C + Math.sin(a) * (r + 8))
    ctx.lineTo(C + Math.cos(a) * (R - 8), C + Math.sin(a) * (R - 8))
    ctx.stroke()
  }
  ctx.strokeStyle = GOLD
  for (const [rad, w] of [[R - 4, 8], [r + 4, 8]]) {
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.arc(C, C, rad, 0, Math.PI * 2)
    ctx.stroke()
  }
  return toTexture(c)
}

/* ---------- a lotus in a gold urn (transparent around it) ---------- */

export function lotusUrnTexture() {
  const W = 512
  const H = 512
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  // the urn
  const urn = ctx.createLinearGradient(110, 0, 400, 0)
  urn.addColorStop(0, '#9a6418')
  urn.addColorStop(0.35, '#ffe08a')
  urn.addColorStop(0.6, '#d9a038')
  urn.addColorStop(1, '#8a5512')
  ctx.fillStyle = urn
  ctx.beginPath()
  ctx.moveTo(140, 300)
  ctx.bezierCurveTo(100, 380, 140, 470, 200, 480)
  ctx.lineTo(312, 480)
  ctx.bezierCurveTo(372, 470, 412, 380, 372, 300)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(256, 300, 126, 22, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(196, 476, 120, 22)
  ctx.strokeStyle = 'rgba(120,70,10,0.6)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.ellipse(256, 392, 112, 16, 0, 0, Math.PI)
  ctx.stroke()
  // green leaves over the rim
  ctx.fillStyle = '#3f7a32'
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(256 + s * 92, 288, 80, 22, s * 0.18, 0, Math.PI * 2)
    ctx.fill()
  }
  // the pink lotus
  const pink = (y0, y1) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1)
    g.addColorStop(0, '#fff1f5')
    g.addColorStop(0.5, '#f4a5bf')
    g.addColorStop(1, '#d9668c')
    return g
  }
  for (const [a, l, w] of [
    [-1.3, 120, 40],
    [1.3, 120, 40],
    [-0.85, 160, 48],
    [0.85, 160, 48],
    [-0.42, 190, 52],
    [0.42, 190, 52],
    [0, 205, 56],
  ]) {
    ctx.save()
    ctx.translate(256, 292)
    ctx.rotate(a * 0.7)
    ctx.fillStyle = pink(-l, 0)
    petal(ctx, l, w)
    ctx.fill()
    ctx.strokeStyle = 'rgba(190,80,120,0.5)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }
  return toTexture(c)
}

export { CREAM }
