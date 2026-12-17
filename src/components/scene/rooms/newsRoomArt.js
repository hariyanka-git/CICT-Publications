import * as THREE from 'three'
import { FONT, makeTexture, seeded } from '../textures'
import { MONTHS, WEEKDAYS, monthCells } from '../../../data/newsEvents'
import { eventDaysIn, eventStart } from '../../../data/calendar2024'

// The painted surfaces of the News & Events room: a cream marble hall whose back wall
// holds a bay of deep emerald silk in a gilt frame (the institute's emblem and the room's
// name in gilt letters above the two exhibits), matching silk panels on the side walls,
// a walnut wainscot round the foot of the walls, and an eight-pointed star inlaid in the
// floor; and the exhibits themselves (the newspaper, the calendar and their buttons).
// Each is drawn once, the first time the room is entered. Sizes are metres on the wall
// (NewsRoom.jsx places them).

const SERIF = 'Georgia, "Times New Roman", serif'
const GOLD_DEEP = '#a9742a'
const INK = '#2b1b0e'

// The back wall's silk bay (x across from the wall's centre, y up from the floor), the
// side walls' silk panels (their centres along the wall, z), and the wainscot.
export const BAY = { w: 9.5, bottom: 1.25, top: 5.55 }
export const SIDE_PANELS = { zs: [-12.85, -8.95], w: 3.2, bottom: 1.55, top: 4.95 }
export const WAINSCOT = { h: 1.05, tile: 1.2 }

const cache = new Map()
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

// Draws a picture onto a texture's canvas once it has loaded.
function paintLater(texture, url, draw) {
  const image = new Image()
  image.onload = () => {
    draw(texture.image.getContext('2d'), image)
    texture.needsUpdate = true
  }
  image.src = url
}

function coverImage(ctx, image, x, y, w, h) {
  const k = Math.max(w / image.width, h / image.height)
  const [sw, sh] = [w / k, h / k]
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h)
}

function woodGrain(ctx, x, y, w, h, seed, tones = ['#4a2813', '#34190b']) {
  const rnd = seeded(seed)
  const g = ctx.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, tones[0])
  g.addColorStop(1, tones[1])
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  const lines = Math.round(w / 5)
  for (let i = 0; i < lines; i++) {
    let px = x + rnd() * w
    const dark = rnd() < 0.65
    ctx.strokeStyle = dark ? `rgba(16,6,2,${0.08 + rnd() * 0.22})` : `rgba(190,110,50,${0.03 + rnd() * 0.07})`
    ctx.lineWidth = 0.5 + rnd() * 1.6
    ctx.beginPath()
    ctx.moveTo(px, y)
    const step = 26
    const drift = (rnd() - 0.5) * 1.6
    for (let py = y; py <= y + h; py += step) {
      px += drift + (rnd() - 0.5) * 2.2
      ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

// a polished gold, as a gradient across the given span
function gilt(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, '#fff0b8')
  g.addColorStop(0.35, '#e2a94f')
  g.addColorStop(0.65, '#f7d58a')
  g.addColorStop(1, '#a8701f')
  return g
}

// A lotus in plan: rings of pointed petals.
function lotusPlan(ctx, cx, cy, r, stroke, fill, rings = [[8, 1, 0.24, 0], [8, 0.74, 0.22, 0.5], [8, 0.48, 0.18, 0]]) {
  for (const [count, len, wide, offset] of rings) {
    for (let i = 0; i < count; i++) {
      const a = ((i + offset) / count) * Math.PI * 2
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.12)
      ctx.bezierCurveTo(r * wide, -r * len * 0.4, r * wide * 0.8, -r * len * 0.8, 0, -r * len)
      ctx.bezierCurveTo(-r * wide * 0.8, -r * len * 0.8, -r * wide, -r * len * 0.4, 0, -r * 0.12)
      ctx.fillStyle = fill
      ctx.fill()
      ctx.strokeStyle = stroke
      ctx.lineWidth = Math.max(1, r * 0.012)
      ctx.stroke()
      ctx.restore()
    }
  }
}

// A lotus seen from the side: seven petals fanning up from (x, y).
function lotusSide(ctx, x, y, size, fill, stroke) {
  for (const [a, l, w] of [[-1.25, 0.62, 0.2], [1.25, 0.62, 0.2], [-0.8, 0.8, 0.22], [0.8, 0.8, 0.22], [-0.38, 0.93, 0.24], [0.38, 0.93, 0.24], [0, 1, 0.26]]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(size * w, -size * l * 0.35, size * w * 0.75, -size * l * 0.8, 0, -size * l)
    ctx.bezierCurveTo(-size * w * 0.75, -size * l * 0.8, -size * w, -size * l * 0.35, 0, 0)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = stroke
    ctx.lineWidth = Math.max(1.5, size * 0.025)
    ctx.stroke()
    ctx.restore()
  }
}


/* ---------- the walls ---------- */

const TEAL = ['#0b2f2c', '#134e4a', '#0f3d3a']
const loadPicture = (src) =>
  new Promise((resolve) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })
const fontsReady = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 3000))])

// Deep emerald silk: a soft sheen across it and a woven diaper of small lotuses and
// diamonds, tone on tone, inside a fine gilt fillet.
function silk(ctx, W, H, ppm) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, TEAL[0])
  g.addColorStop(0.5, TEAL[1])
  g.addColorStop(1, TEAL[2])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const sheen = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.7)
  sheen.addColorStop(0, 'rgba(120,200,180,0.12)')
  sheen.addColorStop(1, 'rgba(0,10,8,0.35)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, W, H)
  // the weave
  const rnd = seeded(29)
  ctx.globalAlpha = 0.05
  for (let i = 0; i < W * H * 0.0006; i++) {
    ctx.fillStyle = rnd() < 0.5 ? '#bfe8dc' : '#000000'
    ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1)
  }
  ctx.globalAlpha = 1
  // the diaper: a lotus in each lozenge, a dot where they meet
  const step = 0.42 * ppm
  ctx.save()
  ctx.globalAlpha = 0.16
  for (let row = 0, y = step / 2; y < H + step; row++, y += step * 0.6) {
    for (let x = row % 2 ? step / 2 : 0; x < W + step; x += step) {
      lotusSide(ctx, x, y + step * 0.1, step * 0.22, '#9fd6c6', 'rgba(0,0,0,0)')
      ctx.fillStyle = '#9fd6c6'
      ctx.beginPath()
      ctx.arc(x + step / 2, y - step * 0.05, step * 0.025, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
  // the fillet
  const inset = 0.11 * ppm
  ctx.strokeStyle = gilt(ctx, 0, 0, W, H)
  ctx.lineWidth = Math.max(3, 0.012 * ppm)
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2)
  ctx.lineWidth = Math.max(1.5, 0.004 * ppm)
  ctx.strokeRect(inset + 0.035 * ppm, inset + 0.035 * ppm, W - (inset + 0.035 * ppm) * 2, H - (inset + 0.035 * ppm) * 2)
}

// a small gilt diamond
function diamond(ctx, x, y, r) {
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.lineTo(x + r, y)
  ctx.lineTo(x, y + r)
  ctx.lineTo(x - r, y)
  ctx.closePath()
  ctx.fill()
}

// The back wall's silk bay, behind the two exhibits: a warm pool of light behind each,
// and above them the institute's emblem and the room's name in gilt letters.
export const backBayTexture = () =>
  once('back-bay', () => {
    const PPM = 300
    const W = Math.round(BAY.w * PPM)
    const H = Math.round((BAY.top - BAY.bottom) * PPM)
    const X = (m) => W / 2 + m * PPM
    const Y = (m) => (BAY.top - m) * PPM
    const paint = (ctx, logo) => {
      silk(ctx, W, H, PPM)
      for (const [x, y, r] of [[-2.14, 2.2, 2.6], [2.02, 2.2, 2.0], [0, 4.5, 2.6]]) {
        const pool = ctx.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * PPM)
        pool.addColorStop(0, 'rgba(255,196,120,0.2)')
        pool.addColorStop(1, 'rgba(255,196,120,0)')
        ctx.fillStyle = pool
        ctx.fillRect(0, 0, W, H)
      }
      // the emblem in a gilt ring
      const er = 0.25 * PPM
      const ey = Y(5.0)
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.45)'
      ctx.shadowBlur = 16
      ctx.shadowOffsetY = 5
      ctx.beginPath()
      ctx.arc(W / 2, ey, er + 9, 0, Math.PI * 2)
      ctx.fillStyle = gilt(ctx, W / 2 - er, ey - er, W / 2 + er, ey + er)
      ctx.fill()
      ctx.restore()
      ctx.save()
      ctx.beginPath()
      ctx.arc(W / 2, ey, er, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.clip()
      if (logo) ctx.drawImage(logo, W / 2 - er, ey - er, er * 2, er * 2)
      ctx.restore()
      // the name
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.55)'
      ctx.shadowBlur = 10
      ctx.shadowOffsetY = 4
      ctx.font = `700 112px Cinzel, ${SERIF}`
      ctx.letterSpacing = '10px'
      ctx.fillStyle = gilt(ctx, 0, Y(4.62), 0, Y(4.3))
      ctx.fillText('NEWS & EVENTS', W / 2 + 5, Y(4.3))
      ctx.letterSpacing = '0px'
      ctx.font = `600 66px ${FONT.tamil}`
      ctx.fillStyle = '#f4dfae'
      ctx.fillText('செய்திகள் & நிகழ்வுகள்', W / 2, Y(3.97))
      ctx.restore()
      // a gilt rule under it, a diamond at its middle and ends
      const ry = Y(3.79)
      ctx.fillStyle = gilt(ctx, X(-1.6), ry, X(1.6), ry)
      ctx.fillRect(X(-1.6), ry - 1.5, 3.2 * PPM, 3)
      ctx.fillStyle = '#e9bb66'
      diamond(ctx, W / 2, ry, 11)
      diamond(ctx, X(-1.6), ry, 6)
      diamond(ctx, X(1.6), ry, 6)
    }
    const texture = makeTexture(W, H, (ctx) => paint(ctx, null))
    Promise.all([fontsReady(), loadPicture('/cict-logo.png')]).then(([, logo]) => {
      paint(texture.image.getContext('2d'), logo)
      texture.needsUpdate = true
    })
    return texture
  })

// A silk panel for the side walls, matching the bay.
export const sidePanelTexture = () =>
  once('side-panel', () => {
    const PPM = 300
    const W = Math.round(SIDE_PANELS.w * PPM)
    const H = Math.round((SIDE_PANELS.top - SIDE_PANELS.bottom) * PPM)
    return makeTexture(W, H, (ctx) => {
      silk(ctx, W, H, PPM)
      // a gilt lotus medallion at its heart
      ctx.save()
      ctx.globalAlpha = 0.85
      ctx.strokeStyle = gilt(ctx, 0, 0, W, H)
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 0.42 * PPM, 0, Math.PI * 2)
      ctx.stroke()
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 0.38 * PPM, 0, Math.PI * 2)
      ctx.stroke()
      lotusPlan(ctx, W / 2, H / 2, 0.34 * PPM, '#e2b25e', 'rgba(226,178,94,0.22)')
      ctx.restore()
    })
  })

// The walnut wainscot round the foot of the walls: raised panels between a gilt-capped
// rail and the skirting. One repeat is WAINSCOT.tile metres; `wainscotTexture(n)` runs it
// n times along a wall.
const wainscotBase = () =>
  once('wainscot', () => {
    const W = 512
    const H = Math.round((W * WAINSCOT.h) / WAINSCOT.tile)
    return makeTexture(W, H, (ctx) => {
      woodGrain(ctx, 0, 0, W, H, 83, ['#4a2512', '#2b1309'])
      // the raised panel: lit along its top and left, shaded along its bottom and right
      const [x0, y0, x1, y1] = [34, 46, W - 34, H - 58]
      ctx.fillStyle = 'rgba(255,190,120,0.07)'
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
      const bevel = 12
      ctx.fillStyle = 'rgba(255,210,150,0.16)'
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y0)
      ctx.lineTo(x1 - bevel, y0 + bevel)
      ctx.lineTo(x0 + bevel, y0 + bevel)
      ctx.lineTo(x0 + bevel, y1 - bevel)
      ctx.lineTo(x0, y1)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x0, y1)
      ctx.lineTo(x0 + bevel, y1 - bevel)
      ctx.lineTo(x1 - bevel, y1 - bevel)
      ctx.lineTo(x1 - bevel, y0 + bevel)
      ctx.lineTo(x1, y0)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(226,178,94,0.55)'
      ctx.lineWidth = 2
      ctx.strokeRect(x0 + bevel + 6, y0 + bevel + 6, x1 - x0 - (bevel + 6) * 2, y1 - y0 - (bevel + 6) * 2)
      // the rail's gilt cap and the skirting
      ctx.fillStyle = gilt(ctx, 0, 0, 0, 14)
      ctx.fillRect(0, 0, W, 12)
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      ctx.fillRect(0, 12, W, 6)
      ctx.fillStyle = '#24100a'
      ctx.fillRect(0, H - 34, W, 34)
      ctx.fillStyle = gilt(ctx, 0, H - 36, 0, H - 30)
      ctx.fillRect(0, H - 36, W, 4)
    })
  })
export const wainscotTexture = (repeat) =>
  once(`wainscot-${repeat.toFixed(2)}`, () => {
    const texture = wainscotBase().clone()
    texture.wrapS = THREE.RepeatWrapping
    texture.repeat.set(repeat, 1)
    texture.needsUpdate = true
    return texture
  })

/* ---------- the floor ---------- */

// The inlay at the middle of the floor: an eight-pointed star in walnut and honey marble
// inside fine brass rings, quiet against the cream.
export const floorStarTexture = () =>
  once('floor-star', () =>
    makeTexture(1024, 1024, (ctx, W) => {
      const c = W / 2
      ctx.clearRect(0, 0, W, W)
      const ring = (r, width, colour) => {
        ctx.strokeStyle = colour
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.arc(c, c, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(92,52,26,0.18)'
      ctx.beginPath()
      ctx.arc(c, c, c * 0.97, 0, Math.PI * 2)
      ctx.fill()
      ring(c * 0.97, 6, '#b8893e')
      ring(c * 0.91, 3, '#b8893e')
      // the star: long points in walnut, short ones in honey, each split light and dark
      const point = (a, len, wide, light, dark) => {
        for (const side of [-1, 1]) {
          ctx.beginPath()
          ctx.moveTo(c, c)
          ctx.lineTo(c + Math.cos(a + side * wide) * len * 0.36, c + Math.sin(a + side * wide) * len * 0.36)
          ctx.lineTo(c + Math.cos(a) * len, c + Math.sin(a) * len)
          ctx.closePath()
          ctx.fillStyle = side < 0 ? light : dark
          ctx.fill()
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8
        point(a, c * 0.62, 0.3, '#e6cfa6', '#d2b483')
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2
        point(a, c * 0.86, 0.26, '#a87c56', '#8c6342')
      }
      ring(c * 0.16, 4, '#c9a055')
      ctx.fillStyle = '#efe2cb'
      ctx.beginPath()
      ctx.arc(c, c, c * 0.14, 0, Math.PI * 2)
      ctx.fill()
      lotusPlan(ctx, c, c, c * 0.12, '#8a5a28', 'rgba(185,139,82,0.6)', [[8, 1, 0.3, 0]])
    }),
  )

/* ---------- the exhibits ---------- */

// The gold "button" on the front of each stand.
export function pillTexture(en, ta, icon) {
  return once(`pill-${en}`, () =>
    makeTexture(1024, 256, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H)
      ctx.beginPath()
      ctx.roundRect(8, 16, W - 16, H - 32, 100)
      const fill = ctx.createLinearGradient(0, 0, 0, H)
      fill.addColorStop(0, '#472711')
      fill.addColorStop(1, '#25130a')
      ctx.fillStyle = fill
      ctx.fill()
      const edge = ctx.createLinearGradient(0, 0, W, 0)
      edge.addColorStop(0, '#ffe6a4')
      edge.addColorStop(0.5, '#cf8f35')
      edge.addColorStop(1, '#ffe6a4')
      ctx.strokeStyle = edge
      ctx.lineWidth = 7
      ctx.stroke()
      ctx.strokeStyle = '#ffe6b8'
      ctx.lineWidth = 7
      if (icon === 'news') {
        ctx.strokeRect(90, 74, 100, 108)
        for (const y of [100, 124, 148]) {
          ctx.beginPath()
          ctx.moveTo(108, y)
          ctx.lineTo(172, y)
          ctx.stroke()
        }
      } else {
        ctx.strokeRect(92, 82, 104, 100)
        ctx.beginPath()
        ctx.moveTo(92, 110)
        ctx.lineTo(196, 110)
        for (const x of [118, 170]) {
          ctx.moveTo(x, 66)
          ctx.lineTo(x, 92)
        }
        ctx.stroke()
        ctx.fillStyle = '#ffe6b8'
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ctx.fillRect(112 + i * 26, 126 + j * 24, 14, 12)
      }
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.fillStyle = '#fff3d6'
      ctx.font = `500 62px ${FONT.sans}`
      ctx.fillText(en, 244, 96)
      ctx.fillStyle = '#f2ddb2'
      ctx.font = `500 45px ${FONT.tamil}`
      ctx.fillText(ta, 244, 170)
      ctx.fillStyle = '#f4ca75'
      ctx.beginPath()
      ctx.arc(W - 118, H / 2, 58, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#3a200e'
      ctx.lineWidth = 9
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(W - 145, H / 2)
      ctx.lineTo(W - 90, H / 2)
      ctx.moveTo(W - 112, H / 2 - 22)
      ctx.lineTo(W - 90, H / 2)
      ctx.lineTo(W - 112, H / 2 + 22)
      ctx.stroke()
    }),
  )
}

/* ---------- the newspaper ---------- */

function printLines(ctx, x, y, w, h, rows = 999, gap = 13) {
  ctx.fillStyle = 'rgba(40,28,16,0.72)'
  const rnd = seeded(Math.round(x * 3 + y * 7))
  for (let r = 0; r < rows && y + r * gap < y + h; r++) {
    const last = rnd() < 0.08
    ctx.fillRect(x, y + r * gap, w * (last ? 0.3 + rnd() * 0.5 : 0.94 + rnd() * 0.06), 6)
  }
}

function columnText(ctx, x, y, w, h, columns) {
  const gap = 16
  const cw = (w - gap * (columns - 1)) / columns
  for (let i = 0; i < columns; i++) printLines(ctx, x + i * (cw + gap), y, cw, h)
}

const PAPER = '#efe4c9'

// The open front page, left and right of the fold, with real CICT headlines.
export const newspaperTexture = () =>
  once('newspaper', () => {
    const [W, H] = [2048, 980]
    const fold = W / 2
    const slots = {
      left: { x: 64, y: 330, w: 450, h: 300 },
      inset: { x: 1110, y: 390, w: 300, h: 210 },
      right: { x: 1630, y: 610, w: 340, h: 250 },
    }
    const texture = makeTexture(W, H, (ctx) => {
      ctx.fillStyle = PAPER
      ctx.fillRect(0, 0, W, H)
      const shade = ctx.createLinearGradient(fold - 90, 0, fold + 90, 0)
      shade.addColorStop(0, 'rgba(80,50,20,0)')
      shade.addColorStop(0.5, 'rgba(80,50,20,0.32)')
      shade.addColorStop(1, 'rgba(80,50,20,0)')
      ctx.fillStyle = shade
      ctx.fillRect(fold - 90, 0, 180, H)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = INK
      ctx.font = `700 34px ${FONT.tamil}`
      ctx.fillText('செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', fold / 2 + 40, 62)
      ctx.font = `600 26px ${SERIF}`
      ctx.fillText('Central Institute of Classical Tamil', fold / 2 + 40, 100)
      ctx.fillStyle = 'rgba(40,28,16,0.8)'
      ctx.fillRect(50, 116, fold - 110, 3)
      ctx.fillStyle = '#1d120a'
      ctx.font = `700 118px "Times New Roman", ${SERIF}`
      ctx.fillText('CICT News', fold / 2, 226)
      ctx.fillStyle = 'rgba(40,28,16,0.8)'
      ctx.fillRect(50, 248, fold - 110, 2)
      ctx.fillRect(50, 254, fold - 110, 1)
      ctx.font = `600 22px ${SERIF}`
      ctx.textAlign = 'left'
      ctx.fillStyle = INK
      ctx.fillText('AUREX’26 — 24-Hour Tech Hackathon', 64, 292)
      columnText(ctx, 64, 650, 450, 290, 2)
      ctx.font = `700 38px "Times New Roman", ${SERIF}`
      ctx.fillText('60 teams, 180 participants', 540, 370)
      ctx.font = `600 24px ${SERIF}`
      ctx.fillText('23 & 24 September 2026', 540, 408)
      columnText(ctx, 540, 432, 420, 510, 2)
      ctx.font = `700 40px "Times New Roman", ${SERIF}`
      ctx.fillText('Inaugurated at CICT', 1100, 110)
      ctx.font = `600 22px ${SERIF}`
      ctx.fillText('Traditional Lighting of the Lamp opens 24 hours of innovation', 1100, 148)
      columnText(ctx, 1100, 172, 450, 200, 2)
      columnText(ctx, 1430, 390, 200, 540, 1)
      columnText(ctx, 1100, 620, 310, 320, 2)
      ctx.font = `700 34px "Times New Roman", ${SERIF}`
      ctx.fillText('Valedictory at Silambu Hall', 1630, 110)
      columnText(ctx, 1630, 140, 350, 450, 2)
      columnText(ctx, 1660, 880, 300, 70, 2)
      ctx.fillStyle = 'rgba(40,28,16,0.25)'
      for (const s of Object.values(slots)) ctx.fillRect(s.x, s.y, s.w, s.h)
      // the temple engraving on the front page
      ctx.strokeStyle = '#3e2410'
      ctx.fillStyle = '#d9c7a4'
      ctx.fillRect(slots.left.x, slots.left.y, slots.left.w, slots.left.h)
    })
    paintLater(texture, '/ui/book/gopuram.svg', (ctx, image) => {
      const k = Math.min((slots.left.w - 10) / image.width, (slots.left.h - 10) / image.height)
      const [w, h] = [image.width * k, image.height * k]
      ctx.drawImage(image, slots.left.x + (slots.left.w - w) / 2, slots.left.y + slots.left.h - h - 5, w, h)
    })
    paintLater(texture, '/ui/aurex-album/photo-06.webp', (ctx, image) => coverImage(ctx, image, slots.inset.x, slots.inset.y, slots.inset.w, slots.inset.h))
    paintLater(texture, '/ui/aurex-album/photo-23.webp', (ctx, image) => coverImage(ctx, image, slots.right.x, slots.right.y, slots.right.w, slots.right.h))
    return texture
  })

// The page in the air, printed on both sides.
export const turningPageTexture = () =>
  once('turning', () =>
    makeTexture(512, 980, (ctx, W, H) => {
      ctx.fillStyle = '#f2e8cf'
      ctx.fillRect(0, 0, W, H)
      columnText(ctx, 30, 30, W - 60, H * 0.4, 2)
      ctx.fillStyle = '#b8a888'
      ctx.fillRect(40, H * 0.46, W - 80, H * 0.2)
      columnText(ctx, 30, H * 0.7, W - 60, H * 0.27, 2)
    }),
  )

/* ---------- the calendar ---------- */

// The calendar's month: the month of the event picked in the Events Calendar
// (CalendarModal.jsx), with its days in gold; with none picked, September 2026
// with AUREX’26 on the 23rd and 24th. Each month is drawn once.
export const calendarPageTexture = (event = null) =>
  once(`calendar-${event?.id ?? 'aurex'}`, () => {
    const start = event ? eventStart(event) : null
    const year = start ? start.y : 2026
    const month = start ? start.m : 8
    const gold = new Set(event ? eventDaysIn(event, year, month) : [23, 24])
    const [W, H] = [1400, 1060]
    const texture = makeTexture(W, H, (ctx) => {
      ctx.fillStyle = '#f7efdc'
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = GOLD_DEEP
      ctx.lineWidth = 5
      ctx.strokeRect(26, 70, W - 52, H - 100)
      ctx.lineWidth = 2
      ctx.strokeRect(38, 82, W - 76, H - 124)
      // a little calendar icon, then the heading
      ctx.fillStyle = '#7a2d17'
      ctx.beginPath()
      ctx.roundRect(330, 118, 118, 118, 18)
      ctx.fill()
      ctx.fillStyle = '#f7efdc'
      ctx.fillRect(344, 160, 90, 62)
      ctx.fillStyle = '#7a2d17'
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ctx.fillRect(352 + i * 20, 168 + j * 24, 14, 14)
      ctx.fillStyle = '#321a0d'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.font = `700 100px "Times New Roman", ${SERIF}`
      ctx.fillText('Events', 480, 190)
      ctx.font = `600 58px ${FONT.tamil}`
      ctx.fillText('நிகழ்ச்சிகள்', 480, 258)
      // the engraved panel
      const panel = { x: 70, y: 310, w: 560, h: 680 }
      ctx.fillStyle = '#ead9b8'
      ctx.fillRect(panel.x, panel.y, panel.w, panel.h)
      ctx.strokeStyle = '#7a5b30'
      ctx.lineWidth = 2
      ctx.strokeRect(panel.x, panel.y, panel.w, panel.h)
      // the month
      const grid = { x: 660, y: 390, w: 680, h: 600 }
      ctx.fillStyle = '#7a2d17'
      ctx.fillRect(grid.x, 310, grid.w, 80)
      ctx.fillStyle = '#fff3d6'
      ctx.textAlign = 'center'
      ctx.font = `600 50px "Times New Roman", ${SERIF}`
      ctx.fillText(`${MONTHS[month]} ${year}`, grid.x + grid.w / 2, 368)
      const cw = grid.w / 7
      const cells = monthCells(year, month)
      const rows = Math.ceil(cells.length / 7)
      const ch = (grid.h - 60) / rows
      ctx.font = `600 26px ${FONT.sans}`
      ctx.fillStyle = '#6b3d18'
      WEEKDAYS.forEach((d, i) => ctx.fillText(d, grid.x + cw * (i + 0.5), grid.y + 40))
      cells.forEach((day, i) => {
        if (!day) return
        const x = grid.x + (i % 7) * cw
        const y = grid.y + 60 + Math.floor(i / 7) * ch
        const lit = gold.has(day)
        if (lit) {
          ctx.fillStyle = '#e0a23e'
          ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4)
        }
        ctx.strokeStyle = 'rgba(107,61,24,0.35)'
        ctx.lineWidth = 1.5
        ctx.strokeRect(x, y, cw, ch)
        ctx.fillStyle = lit ? '#2a1507' : '#3d2614'
        ctx.font = `${lit ? 700 : 500} 44px "Times New Roman", ${SERIF}`
        ctx.fillText(String(day), x + cw / 2, y + ch / 2 + 15)
      })
    })
    // the institute above, a gopuram below, inside the engraved panel
    paintLater(texture, '/ui/book/building.webp', (ctx, image) => ctx.drawImage(image, 80, 340, 540, (540 * image.height) / image.width))
    paintLater(texture, '/ui/book/gopuram.svg', (ctx, image) => {
      const k = 540 / image.width
      ctx.drawImage(image, 80, 980 - image.height * k, 540, image.height * k)
    })
    return texture
  })
