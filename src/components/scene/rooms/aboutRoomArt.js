import { FONT, cachedOnceFontsLoad, creamMarbleTexture, makeTexture, wrapLines } from '../textures'
import { ABOUT_LINKS, ABOUT_WALL } from '../../../data/aboutRoom'

// The About Us room's painted surfaces. Sizes are metres on the wall.

const SERIF = 'Georgia, "Times New Roman", serif'
const CINZEL = 'Cinzel, Georgia, serif'
const MAHOGANY = '#321b12'
const DEEP = '#24130f'
const GOLD = '#c99b4d'
const CHAMPAGNE = '#e7c27a'
const CREAM = '#f5e9d3'
const IVORY = '#fff5e5'
const INK = '#3a2114'
const MAROON = '#6e1f16'

// A wall section's height, under the frieze.
export const SECTION = { w: 6.85, h: 4.72 }
export const PLAQUE = { y: 4.3, w: 3.5, h: 0.72 }
export const HEADING = { y: 3.53, w: 5.2, h: 0.72, logoX: -2.72, logoR: 0.37, x: 0.3 }
export const PANEL = { y: 2.09, w: 6.1, h: 2.06 }
export const STRIP = { y: 0.63, w: 6.2, h: 0.72 }
export const FRAME = { w: 1.3, h: 1.72, portraitY: 0.27, portraitR: 0.47 }
export const GALLERY = { columns: [-1.95, 0, 1.95], rows: [2.99, 1.17] }

function goldLotus(ctx, x, y, size, colour = GOLD) {
  ctx.fillStyle = colour
  for (const [a, l] of [[-1.2, 0.68], [1.2, 0.68], [-0.72, 0.84], [0.72, 0.84], [-0.34, 0.95], [0.34, 0.95], [0, 1]]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(size * 0.2, -size * l * 0.35, size * 0.14, -size * l * 0.78, 0, -size * l)
    ctx.bezierCurveTo(-size * 0.14, -size * l * 0.78, -size * 0.2, -size * l * 0.35, 0, 0)
    ctx.fill()
    ctx.restore()
  }
}

// The rooms' shared cream marble (roomWall.js), painted at the walls' scale: one
// tile of the marble about every three metres.
function creamMarble(ctx, W, H, k) {
  const tile = creamMarbleTexture().image
  const size = 3 * k
  for (let y = H; y > -size; y -= size) for (let x = 0; x < W; x += size) ctx.drawImage(tile, x, y - size, size, size)
}

// A section of wall: cream marble, thin gold borders, a band of lotuses along the foot.
function section(ctx, W, H) {
  const k = W / SECTION.w
  creamMarble(ctx, W, H, k)
  const foot = 0.26 * k
  ctx.fillStyle = DEEP
  ctx.fillRect(0, H - foot, W, foot)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, H - foot - 4, W, 4)
  ctx.fillRect(0, H - 8, W, 4)
  for (let x = 0.3; x < SECTION.w; x += 0.5) goldLotus(ctx, x * k, H - foot * 0.26, foot * 0.46)
  return k
}

const shadowBox = (ctx, x, y, w, h, blur = 34) => {
  ctx.save()
  ctx.shadowColor = 'rgba(60,35,15,0.4)' // soft, on the cream wall
  ctx.shadowBlur = blur
  ctx.shadowOffsetY = 12
  ctx.fillStyle = '#1c0f0a'
  ctx.fillRect(x, y, w, h)
  ctx.restore()
}

// The light of a spot on the wall, centred on (x, y).
const pool = (ctx, x, y, r, strength) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255,190,120,${strength})`)
  g.addColorStop(1, 'rgba(255,190,120,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

export const aboutWallTexture = () =>
  cachedOnceFontsLoad('about-wall', () =>
    makeTexture(2048, Math.round((2048 * SECTION.h) / SECTION.w), (ctx, W, H) => {
      const k = section(ctx, W, H)
      const cx = W / 2
      const yAt = (m) => H - m * k
      for (const x of [-2, 0, 2]) pool(ctx, cx + x * k, yAt(3.2), 2.2 * k, 0.16)
      shadowBox(ctx, cx - (PANEL.w / 2) * k, yAt(PANEL.y + PANEL.h / 2), PANEL.w * k, PANEL.h * k)
      shadowBox(ctx, cx - (STRIP.w / 2) * k, yAt(STRIP.y + STRIP.h / 2), STRIP.w * k, STRIP.h * k, 22)
      // a small carved lotus either side of the plaque
      for (const side of [-1, 1]) {
        goldLotus(ctx, cx + side * 2.4 * k, yAt(PLAQUE.y - 0.14), 0.26 * k)
        ctx.strokeStyle = GOLD
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(cx + side * 2.62 * k, yAt(PLAQUE.y - 0.1))
        ctx.quadraticCurveTo(cx + side * 2.85 * k, yAt(PLAQUE.y + 0.04), cx + side * 3.1 * k, yAt(PLAQUE.y - 0.1))
        ctx.stroke()
      }
    }),
  )

export const teamWallTexture = () =>
  cachedOnceFontsLoad('about-team-wall', () =>
    makeTexture(2048, Math.round((2048 * SECTION.h) / SECTION.w), (ctx, W, H) => {
      const k = section(ctx, W, H)
      const cx = W / 2
      const yAt = (m) => H - m * k
      GALLERY.rows.forEach((row) => {
        GALLERY.columns.forEach((c) => {
          pool(ctx, cx + c * k, yAt(row + 0.5), 1.25 * k, 0.34)
          shadowBox(ctx, cx + (c - FRAME.w / 2) * k, yAt(row + FRAME.h / 2), FRAME.w * k, FRAME.h * k, 26)
        })
      })
      for (const side of [-1, 1]) goldLotus(ctx, cx + side * 2.45 * k, yAt(PLAQUE.y - 0.14), 0.26 * k)
    }),
  )

// The title plaque: mahogany with notched corners and a double gold edge.
export const plaqueTexture = ({ en, ta }) =>
  cachedOnceFontsLoad(`about-plaque-${en}`, () =>
    makeTexture(1400, Math.round((1400 * PLAQUE.h) / PLAQUE.w), (ctx, W, H) => {
      const outline = (i, notch) => {
        ctx.beginPath()
        ctx.moveTo(i + notch, i)
        ctx.lineTo(W - i - notch, i)
        ctx.quadraticCurveTo(W - i - notch, i + notch, W - i, i + notch)
        ctx.lineTo(W - i, H - i - notch)
        ctx.quadraticCurveTo(W - i - notch, H - i - notch, W - i - notch, H - i)
        ctx.lineTo(i + notch, H - i)
        ctx.quadraticCurveTo(i + notch, H - i - notch, i, H - i - notch)
        ctx.lineTo(i, i + notch)
        ctx.quadraticCurveTo(i + notch, i + notch, i + notch, i)
        ctx.closePath()
      }
      outline(6, 34)
      ctx.fillStyle = DEEP
      ctx.fill()
      ctx.strokeStyle = CHAMPAGNE
      ctx.lineWidth = 8
      ctx.stroke()
      outline(22, 28)
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = CHAMPAGNE
      ctx.font = `600 96px ${CINZEL}`
      ctx.fillText(en, W / 2, H * 0.37, W - 150)
      ctx.fillStyle = IVORY
      ctx.font = `600 66px ${FONT.tamil}`
      ctx.fillText(ta, W / 2, H * 0.72, W - 150)
    }),
  )

export const headingTexture = () =>
  cachedOnceFontsLoad('about-heading', () => {
    const W = 1800
    const k = W / HEADING.w
    return makeTexture(W, Math.round(HEADING.h * k), (ctx, w, h) => {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // dark ink, on the cream marble wall
      ctx.fillStyle = MAROON
      ctx.font = `700 ${0.235 * k}px ${SERIF}`
      ctx.fillText(ABOUT_WALL.name.en, w / 2, h * 0.2, w - 20)
      ctx.fillStyle = INK
      ctx.font = `600 ${0.18 * k}px ${FONT.tamil}`
      ctx.fillText(ABOUT_WALL.name.ta, w / 2, h * 0.54, w - 20)
      ctx.fillStyle = '#6a4a32'
      ctx.font = `italic 400 ${0.105 * k}px ${SERIF}`
      ctx.fillText(ABOUT_WALL.status, w / 2, h * 0.84, w - 20)
    })
  })

// The largest size at which both columns fit their height.
function layoutColumn(ctx, paragraphs, family, width, size) {
  ctx.font = `500 ${size}px ${family}`
  return paragraphs.map((p) => wrapLines(ctx, p, width))
}

export const panelTexture = () =>
  cachedOnceFontsLoad('about-panel', () => {
    const W = 2400
    const k = W / PANEL.w
    return makeTexture(W, Math.round(PANEL.h * k), (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, IVORY)
      g.addColorStop(1, '#f1e2c8')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 12
      ctx.strokeRect(6, 6, w - 12, h - 12)
      ctx.lineWidth = 3
      ctx.strokeRect(24, 24, w - 48, h - 48)
      ctx.strokeStyle = 'rgba(201,155,77,0.7)'
      ctx.beginPath()
      const split = w * 0.455
      ctx.moveTo(split, 70)
      ctx.lineTo(split, h - 70)
      ctx.stroke()
      const pad = 74
      const top = 62
      const titleH = 0.2 * k
      const room = h - top - titleH - 50
      const columns = [
        [ABOUT_WALL.en, SERIF, pad, split - pad * 1.5, 1.42],
        [ABOUT_WALL.ta, FONT.tamil, split + pad / 2, w - split - pad * 1.5, 1.5],
      ]
      for (const [content, family, x, colW, leading] of columns) {
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.fillStyle = '#6c3f16'
        ctx.font = `700 ${0.15 * k}px ${family}`
        ctx.fillText(content.title, x, top)
        // sized per column: Tamil runs longer than English
        let size = 0.122 * k
        let lines
        const height = () => lines.flat().length * size * leading + (lines.length - 1) * size * 0.45
        do {
          size -= 1
          lines = layoutColumn(ctx, content.paragraphs, family, colW, size)
        } while (height() > room)
        ctx.fillStyle = INK
        let y = top + titleH
        for (const para of lines) {
          for (const line of para) {
            ctx.fillText(line, x, y)
            y += size * leading
          }
          y += size * 0.45
        }
      }
    })
  })

function icon(ctx, name, x, y, s) {
  ctx.strokeStyle = CHAMPAGNE
  ctx.fillStyle = CHAMPAGNE
  ctx.lineWidth = s * 0.13
  ctx.lineJoin = 'round'
  ctx.beginPath()
  if (name === 'globe') {
    ctx.arc(x, y, s, 0, Math.PI * 2)
    ctx.moveTo(x - s, y)
    ctx.lineTo(x + s, y)
    ctx.moveTo(x, y - s)
    ctx.bezierCurveTo(x + s * 0.8, y - s * 0.4, x + s * 0.8, y + s * 0.4, x, y + s)
    ctx.bezierCurveTo(x - s * 0.8, y + s * 0.4, x - s * 0.8, y - s * 0.4, x, y - s)
  } else if (name === 'book') {
    ctx.moveTo(x, y - s * 0.6)
    ctx.quadraticCurveTo(x - s * 0.5, y - s, x - s * 1.1, y - s * 0.75)
    ctx.lineTo(x - s * 1.1, y + s * 0.65)
    ctx.quadraticCurveTo(x - s * 0.5, y + s * 0.4, x, y + s * 0.8)
    ctx.quadraticCurveTo(x + s * 0.5, y + s * 0.4, x + s * 1.1, y + s * 0.65)
    ctx.lineTo(x + s * 1.1, y - s * 0.75)
    ctx.quadraticCurveTo(x + s * 0.5, y - s, x, y - s * 0.6)
    ctx.lineTo(x, y + s * 0.8)
  } else if (name === 'pin') {
    ctx.moveTo(x, y + s * 1.05)
    ctx.bezierCurveTo(x - s * 1.25, y - s * 0.2, x - s * 0.8, y - s * 1.1, x, y - s * 1.05)
    ctx.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.25, y - s * 0.2, x, y + s * 1.05)
    ctx.moveTo(x + s * 0.32, y - s * 0.3)
    ctx.arc(x, y - s * 0.3, s * 0.32, 0, Math.PI * 2)
  } else if (name === 'phone') {
    ctx.moveTo(x - s * 0.8, y - s)
    ctx.lineTo(x - s * 0.3, y - s * 0.95)
    ctx.lineTo(x - s * 0.1, y - s * 0.35)
    ctx.lineTo(x - s * 0.4, y - s * 0.12)
    ctx.quadraticCurveTo(x - s * 0.05, y + s * 0.4, x + s * 0.35, y + s * 0.42)
    ctx.lineTo(x + s * 0.6, y + s * 0.15)
    ctx.lineTo(x + s, y + s * 0.4)
    ctx.lineTo(x + s, y + s * 0.85)
    ctx.quadraticCurveTo(x - s * 1.05, y + s * 0.9, x - s * 0.8, y - s)
  } else {
    ctx.rect(x - s * 1.1, y - s * 0.72, s * 2.2, s * 1.44)
    ctx.moveTo(x - s * 1.1, y - s * 0.72)
    ctx.lineTo(x, y + s * 0.2)
    ctx.lineTo(x + s * 1.1, y - s * 0.72)
  }
  ctx.stroke()
}

// Each cell's span across the strip, from its left edge, as fractions of its width.
const STRIP_INSET = 0.012
export const stripCells = () => {
  const total = ABOUT_LINKS.reduce((sum, l) => sum + l.width, 0)
  let at = STRIP_INSET
  return ABOUT_LINKS.map((link) => {
    const w = (link.width / total) * (1 - STRIP_INSET * 2)
    const cell = { ...link, x0: at, x1: at + w }
    at += w
    return cell
  })
}

export const stripTexture = () =>
  cachedOnceFontsLoad('about-strip', () => {
    const W = 2400
    const k = W / STRIP.w
    return makeTexture(W, Math.round(STRIP.h * k), (ctx, w, h) => {
      ctx.fillStyle = MAHOGANY
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 7
      ctx.strokeRect(4, 4, w - 8, h - 8)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      stripCells().forEach((cell, i) => {
        const x0 = cell.x0 * w
        const x1 = cell.x1 * w
        const cx = (x0 + x1) / 2
        if (i) {
          ctx.fillStyle = 'rgba(201,155,77,0.65)'
          ctx.fillRect(x0 - 1.5, h * 0.14, 3, h * 0.72)
        }
        icon(ctx, cell.icon, cx, h * 0.2, 0.062 * k)
        ctx.fillStyle = CHAMPAGNE
        ctx.font = `700 ${0.098 * k}px ${SERIF}`
        ctx.fillText(cell.label, cx, h * 0.45, x1 - x0 - 30)
        ctx.fillStyle = IVORY
        ctx.font = `500 ${0.096 * k}px ${SERIF}`
        const lines = wrapLines(ctx, cell.value, x1 - x0 - 44)
        lines.forEach((line, n) => ctx.fillText(line, cx, h * 0.66 + n * 0.125 * k, x1 - x0 - 30))
        if (cell.href) {
          const width = Math.min(ctx.measureText(cell.value).width, x1 - x0 - 30)
          ctx.fillStyle = 'rgba(231,194,122,0.7)'
          ctx.fillRect(cx - width / 2, h * 0.66 + 0.065 * k, width, 2.5)
        }
      })
    })
  })

const initials = (name) =>
  name
    .replace(/^(Prof|Dr|Mr|Ms|Mrs)\.\s*/, '')
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(-2)
    .map((w) => w[0])
    .join('')

// A portrait frame: gold edge, cream mat, nameplate. The photograph is laid over the
// medallion, which shows the person's initials if it can't be loaded.
export const frameTexture = (member) =>
  cachedOnceFontsLoad(`about-frame-${member.id}`, () => {
    const W = 520
    const k = W / FRAME.w
    return makeTexture(W, Math.round(FRAME.h * k), (ctx, w, h) => {
      const edge = ctx.createLinearGradient(0, 0, w, h)
      edge.addColorStop(0, '#f0cf8b')
      edge.addColorStop(0.5, GOLD)
      edge.addColorStop(1, '#a87a33')
      ctx.fillStyle = edge
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = IVORY
      ctx.fillRect(16, 16, w - 32, h - 32)
      ctx.strokeStyle = 'rgba(138,95,36,0.6)'
      ctx.lineWidth = 2
      ctx.strokeRect(24, 24, w - 48, h - 48)
      // the medallion
      const cx = w / 2
      const cy = h / 2 - FRAME.portraitY * k
      ctx.fillStyle = '#5a3620'
      ctx.beginPath()
      ctx.arc(cx, cy, FRAME.portraitR * k, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = CHAMPAGNE
      ctx.font = `600 110px ${SERIF}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(initials(member.name), cx, cy + 4)
      // the nameplate
      const plateY = cy + (FRAME.portraitR + 0.07) * k
      ctx.fillStyle = CREAM
      ctx.fillRect(30, plateY, w - 60, h - plateY - 30)
      ctx.fillStyle = GOLD
      ctx.fillRect(30, plateY, w - 60, 4)
      const mid = plateY + (h - plateY - 30) / 2
      ctx.fillStyle = INK
      ctx.font = `700 37px ${SERIF}`
      ctx.fillText(member.name, cx, mid - 20, w - 84)
      ctx.fillStyle = '#6c3f16'
      ctx.font = `600 27px ${SERIF}`
      ctx.fillText(member.role.toUpperCase(), cx, mid + 24, w - 84)
    })
  })
