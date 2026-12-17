import * as THREE from 'three'
import { FONT } from '../textures'

// The Audio Books room's painted pieces (AudioRoom.jsx builds the room from them), after
// its design reference (public/ui/audio-room/Audio Books Room Reference.png, 1672 × 941):
// the golden shrine wall with its header, the category pills, the golden tray and its
// collection cards, the arrows, and the pause sign over the pedestal's medallion. Text and pictures
// are painted onto canvases; each piece repaints itself once its fonts and pictures load.

const SERIF = '"Noto Serif", Georgia, serif'
const DIR = '/ui/audio-room'

const images = new Map()
// a picture, loaded once (null if it can't be)
export function loadPicture(src) {
  if (!images.has(src)) {
    images.set(
      src,
      new Promise((resolve) => {
        const im = new Image()
        im.onload = () => resolve(im)
        im.onerror = () => resolve(null)
        im.src = src
      }),
    )
  }
  return images.get(src)
}

// A canvas texture painted now, and painted again once the fonts and `pictures` are in.
// `paint(ctx, w, h, pics)` gets the pictures loaded so far (absent ones are null).
export function paintedTexture(w, h, paint, pictures = []) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const draw = (pics) => {
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, w, h)
    paint(ctx, w, h, pics)
    texture.needsUpdate = true
  }
  draw(pictures.map(() => null))
  Promise.all([document.fonts?.ready, ...pictures.map(loadPicture)]).then(([, ...pics]) => draw(pics))
  return texture
}

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// a line of text shrunk to fit `max` px
function fitText(ctx, text, x, y, max, font, size) {
  let s = size
  ctx.font = `${font.replace('{s}', s)}`
  while (s > 8 && ctx.measureText(text).width > max) {
    s -= 1
    ctx.font = `${font.replace('{s}', s)}`
  }
  ctx.fillText(text, x, y)
}

/* ---------- the shrine wall ---------- */

// The golden shrine wall: the design's own wall between its two carved pillars (which
// are left out), from the cove under the ceiling down to the wall's foot: the arch
// with the AUDIO BOOKS header and its banner, the gopuram and hill drawings, and the
// glowing gold below (public/ui/audio-room/backdrop.jpg, the reference with its live
// parts taken out).
export const SHRINE_CROP = [335, 52, 1010, 588] // [x, y, w, h] in the reference
export const shrineTexture = () =>
  paintedTexture(
    2020,
    1176,
    (ctx, w, h, [backdrop]) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#f0cf8a')
      g.addColorStop(1, '#c9944a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      if (backdrop) {
        const [x, y, cw, ch] = SHRINE_CROP
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(backdrop, x, y, cw, ch, 0, 0, w, h)
      }
    },
    [`${DIR}/backdrop.jpg`],
  )

/* ---------- the category pills ---------- */

const ICONS = {
  // headphones
  all: (ctx, x, y, s) => {
    ctx.beginPath()
    ctx.arc(x, y + s * 0.1, s * 0.42, Math.PI, 0)
    ctx.stroke()
    roundRect(ctx, x - s * 0.5, y + s * 0.05, s * 0.2, s * 0.42, s * 0.06)
    ctx.fill()
    roundRect(ctx, x + s * 0.3, y + s * 0.05, s * 0.2, s * 0.42, s * 0.06)
    ctx.fill()
  },
  // a scroll
  tolkappiyam: (ctx, x, y, s) => {
    ctx.strokeRect(x - s * 0.34, y - s * 0.42, s * 0.62, s * 0.84)
    for (const k of [-0.2, 0, 0.2]) {
      ctx.beginPath()
      ctx.moveTo(x - s * 0.2, y + k * s)
      ctx.lineTo(x + s * 0.16, y + k * s)
      ctx.stroke()
    }
  },
  // a closed book
  pattuppattu: (ctx, x, y, s) => {
    roundRect(ctx, x - s * 0.32, y - s * 0.42, s * 0.64, s * 0.84, s * 0.06)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - s * 0.18, y - s * 0.42)
    ctx.lineTo(x - s * 0.18, y + s * 0.42)
    ctx.stroke()
  },
  // an open book
  ettuttokai: (ctx, x, y, s) => {
    ctx.beginPath()
    ctx.moveTo(x, y - s * 0.28)
    ctx.quadraticCurveTo(x - s * 0.25, y - s * 0.42, x - s * 0.5, y - s * 0.32)
    ctx.lineTo(x - s * 0.5, y + s * 0.36)
    ctx.quadraticCurveTo(x - s * 0.25, y + s * 0.26, x, y + s * 0.4)
    ctx.quadraticCurveTo(x + s * 0.25, y + s * 0.26, x + s * 0.5, y + s * 0.36)
    ctx.lineTo(x + s * 0.5, y - s * 0.32)
    ctx.quadraticCurveTo(x + s * 0.25, y - s * 0.42, x, y - s * 0.28)
    ctx.lineTo(x, y + s * 0.4)
    ctx.stroke()
  },
}

// A pill: dark lacquer edged in gold, or (the chosen one) glowing gold; its icon and name.
export const PILL_PX = [440, 118]
export function pillTexture(id, [en, ta], active) {
  return paintedTexture(PILL_PX[0], PILL_PX[1], (ctx, w, h) => {
    const r = h / 2 - 6
    ctx.save()
    if (active) {
      ctx.shadowColor = 'rgba(255,210,110,0.9)'
      ctx.shadowBlur = 14
    }
    roundRect(ctx, 6, 6, w - 12, h - 12, r)
    if (active) {
      const g = ctx.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, w * 0.55)
      g.addColorStop(0, '#fff4c8')
      g.addColorStop(0.45, '#f6d77c')
      g.addColorStop(1, '#e0a93a')
      ctx.fillStyle = g
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#4a2c14')
      g.addColorStop(0.6, '#2e1a0b')
      g.addColorStop(1, '#241408')
      ctx.fillStyle = g
    }
    ctx.fill()
    ctx.restore()
    ctx.lineWidth = 4
    ctx.strokeStyle = active ? '#fff0c0' : '#c99a45'
    roundRect(ctx, 6, 6, w - 12, h - 12, r)
    ctx.stroke()
    const ink = active ? '#2a1606' : '#f3dca4'
    const iconX = ta ? 74 : w / 2 - 10 - Math.min(140, (en.length * 22) / 2)
    ctx.strokeStyle = active ? '#2a1606' : '#e8b54c'
    ctx.fillStyle = ctx.strokeStyle
    ctx.lineWidth = 4
    ICONS[id]?.(ctx, iconX, h / 2, 44)
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const cx = (iconX + 34 + w - 22) / 2
    const max = w - 22 - (iconX + 34) - 8
    if (ta) {
      fitText(ctx, en, cx, h * 0.38, max, `${active ? 700 : 600} {s}px ${SERIF}`, active ? 40 : 36)
      fitText(ctx, ta, cx, h * 0.72, max, `600 {s}px ${FONT.tamil}`, 25)
    } else {
      fitText(ctx, en, cx, h / 2 + 2, max, `${active ? 700 : 600} {s}px ${SERIF}`, active ? 42 : 38)
    }
  })
}

/* ---------- the tray, the cards and the arrows ---------- */

// The glowing golden tray behind the cards, `w` × `h` px.
export function trayTexture(w, h) {
  return paintedTexture(w, h, (ctx) => {
    const r = h * 0.17
    ctx.save()
    ctx.shadowColor = 'rgba(255,190,90,0.85)'
    ctx.shadowBlur = 40
    roundRect(ctx, 30, 30, w - 60, h - 60, r)
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(255,236,190,0.62)')
    g.addColorStop(0.6, 'rgba(240,200,120,0.55)')
    g.addColorStop(1, 'rgba(210,160,80,0.62)')
    ctx.fillStyle = g
    ctx.fill()
    ctx.restore()
    const inner = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.55)
    inner.addColorStop(0, 'rgba(255,240,200,0.35)')
    inner.addColorStop(1, 'rgba(255,226,160,0)')
    ctx.fillStyle = inner
    roundRect(ctx, 30, 30, w - 60, h - 60, r)
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = 'rgba(255,214,130,0.95)'
    roundRect(ctx, 30, 30, w - 60, h - 60, r)
    ctx.stroke()
  })
}

function headphones(ctx, x, y, s) {
  ctx.lineWidth = s * 0.12
  ctx.beginPath()
  ctx.arc(x, y + s * 0.05, s * 0.4, Math.PI, 0)
  ctx.stroke()
  roundRect(ctx, x - s * 0.5, y, s * 0.22, s * 0.44, s * 0.07)
  ctx.fill()
  roundRect(ctx, x + s * 0.28, y, s * 0.22, s * 0.44, s * 0.07)
  ctx.fill()
}

function waveform(ctx, x, y, w, h) {
  const heights = [3, 6, 10, 7, 13, 9, 15, 11, 8, 12, 6, 9, 4, 7, 3]
  const step = w / heights.length
  heights.forEach((v, i) => {
    const bh = (v / 15) * h
    roundRect(ctx, x + i * step, y - bh / 2, step * 0.5, bh, step * 0.25)
    ctx.fill()
  })
}

// A collection card: dark wood edged in gold, the collection and the work (in English and
// Tamil, or one language), the series number, the artwork across its lower half fading up
// into the dark, and headphones with a waveform at its foot.
export function cardTexture(w, h, { lines, number, art, playing }) {
  return paintedTexture(
    w,
    h,
    (ctx, W, H, [picture]) => {
      const r = W * 0.08
      roundRect(ctx, 5, 5, W - 10, H - 10, r)
      const g = ctx.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#3a2412')
      g.addColorStop(0.4, '#5a3a1c')
      g.addColorStop(1, '#6e4a24')
      ctx.fillStyle = g
      ctx.fill()
      ctx.save()
      roundRect(ctx, 5, 5, W - 10, H - 10, r)
      ctx.clip()
      if (picture) {
        // the artwork across the lower 58%, faded in from above
        const top = H * 0.42
        const k = Math.max(W / picture.width, (H - top) / picture.height)
        const [sw, sh] = [W / k, (H - top) / k]
        const art = document.createElement('canvas')
        art.width = W
        art.height = Math.round(H - top)
        const a = art.getContext('2d')
        a.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) * 0.65, sw, sh, 0, 0, art.width, art.height)
        a.globalCompositeOperation = 'destination-in'
        const fade = a.createLinearGradient(0, 0, 0, art.height)
        fade.addColorStop(0, 'rgba(0,0,0,0)')
        fade.addColorStop(0.38, 'rgba(0,0,0,1)')
        a.fillStyle = fade
        a.fillRect(0, 0, art.width, art.height)
        ctx.drawImage(art, 0, top)
      }
      // a dark wash under the foot's icons
      const wash = ctx.createRadialGradient(W / 2, H * 0.92, 0, W / 2, H * 0.92, W * 0.5)
      wash.addColorStop(0, 'rgba(30,16,6,0.75)')
      wash.addColorStop(1, 'rgba(30,16,6,0)')
      ctx.fillStyle = wash
      ctx.fillRect(0, H * 0.75, W, H * 0.25)
      const inner = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.75)
      inner.addColorStop(0, 'rgba(0,0,0,0)')
      inner.addColorStop(1, 'rgba(0,0,0,0.35)')
      ctx.fillStyle = inner
      ctx.fillRect(0, 0, W, H)
      ctx.restore()
      ctx.lineWidth = 7
      ctx.strokeStyle = playing ? '#fff0c0' : '#e6b65a'
      roundRect(ctx, 5, 5, W - 10, H - 10, r)
      ctx.stroke()
      // the lines
      const pad = W * 0.065
      const max = W - pad * 2
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.shadowColor = 'rgba(0,0,0,0.55)'
      ctx.shadowBlur = 6
      ctx.shadowOffsetY = 2
      const u = W / 246 // the design's card is 246 px wide
      ctx.fillStyle = '#fff3dc'
      fitText(ctx, lines.en1, pad, pad + 24 * u, max - 30 * u, `600 {s}px ${SERIF}`, Math.round(22 * u))
      ctx.fillStyle = '#fbe8c6'
      fitText(ctx, lines.en2, pad + 6 * u, pad + 46 * u, max - 6 * u, `400 {s}px ${SERIF}`, Math.round(16 * u))
      if (lines.ta1) {
        ctx.fillStyle = '#f6d998'
        fitText(ctx, lines.ta1, pad, pad + 76 * u, max, `500 {s}px ${FONT.tamil}`, Math.round(15.5 * u))
        ctx.fillStyle = '#f0cf88'
        fitText(ctx, lines.ta2, pad + 14 * u, pad + 97 * u, max - 14 * u, `400 {s}px ${FONT.tamil}`, Math.round(13.5 * u))
      }
      ctx.shadowColor = 'transparent'
      // the number
      ctx.textAlign = 'right'
      ctx.fillStyle = 'rgba(246,207,106,0.8)'
      ctx.font = `700 ${Math.round(11 * u)}px Cinzel, serif`
      ctx.fillText(number, W - 12 * u, 22 * u)
      // headphones and waveform
      ctx.save()
      ctx.shadowColor = 'rgba(255,200,90,0.8)'
      ctx.shadowBlur = 8
      ctx.fillStyle = '#f6cf6a'
      ctx.strokeStyle = '#f6cf6a'
      const fy = H - 30 * u
      headphones(ctx, W / 2 - 44 * u, fy - 10 * u, 24 * u)
      waveform(ctx, W / 2 - 20 * u, fy, 66 * u, 20 * u)
      ctx.restore()
    },
    [`${DIR}/art-${art}.jpg`],
  )
}

// A round arrow button, pointing left (dir −1) or right (1).
export function arrowTexture(dir) {
  return paintedTexture(160, 160, (ctx, w) => {
    const c = w / 2
    ctx.save()
    ctx.shadowColor = 'rgba(255,196,92,0.8)'
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.arc(c, c, c - 14, 0, Math.PI * 2)
    const g = ctx.createRadialGradient(c, c * 0.7, 0, c, c, c)
    g.addColorStop(0, '#5a3a1c')
    g.addColorStop(1, '#2a1608')
    ctx.fillStyle = g
    ctx.fill()
    ctx.restore()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#e6b65a'
    ctx.beginPath()
    ctx.arc(c, c, c - 14, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = '#fbe3a4'
    ctx.lineWidth = 10
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(c - dir * 8, c - 26)
    ctx.lineTo(c + dir * 18, c)
    ctx.lineTo(c - dir * 8, c + 26)
    ctx.stroke()
  })
}

/* ---------- the pedestal ---------- */

// The pause sign shown over the medallion while a recording plays.
export const pauseTexture = () =>
  paintedTexture(256, 256, (ctx, w) => {
    const c = w / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, '#4a2c14')
    g.addColorStop(0.7, '#3a2210')
    g.addColorStop(1, 'rgba(58,34,16,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
    ctx.shadowColor = 'rgba(255,200,90,0.9)'
    ctx.shadowBlur = 12
    ctx.fillStyle = '#f6cf6a'
    roundRect(ctx, c - 42, c - 50, 28, 100, 6)
    ctx.fill()
    roundRect(ctx, c + 14, c - 50, 28, 100, 6)
    ctx.fill()
  })
