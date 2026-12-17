import { FONT, cachedOnceFontsLoad, makeTexture, wrapLines } from '../textures'

// The painted surfaces of the Achievements room's six niches.

const SERIF = 'Georgia, "Times New Roman", serif'
const GOLD = '#e7bd69'
const CREAM = '#fff1d2'

// Braille cells a to t: dots numbered 1 2 3 down the left, 4 5 6 down the right.
const BRAILLE = ['1', '12', '14', '145', '15', '124', '1245', '125', '24', '245', '13', '123', '134', '1345', '135', '1234', '12345', '1235', '234', '2345']

function brailleCell(ctx, x, y, dots, gap, r, colour, shade) {
  for (const d of dots) {
    const n = Number(d) - 1
    const cx = x + (n > 2 ? gap : 0)
    const cy = y + (n % 3) * gap
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.arc(cx + r * 0.3, cy + r * 0.35, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = colour
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function rule(ctx, cx, y, half, colour = GOLD) {
  for (const side of [-1, 1]) {
    const g = ctx.createLinearGradient(cx, 0, cx + side * half, 0)
    g.addColorStop(0, colour)
    g.addColorStop(1, 'rgba(231,189,105,0)')
    ctx.fillStyle = g
    ctx.fillRect(Math.min(cx, cx + side * half), y - 1.5, half, 3)
  }
  ctx.save()
  ctx.translate(cx, y)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = colour
  ctx.fillRect(-6, -6, 12, 12)
  ctx.restore()
}

function walnut(ctx, W, H) {
  const base = ctx.createLinearGradient(0, 0, 0, H)
  base.addColorStop(0, '#2c170b')
  base.addColorStop(0.55, '#40230f')
  base.addColorStop(1, '#23120a')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(16,8,3,0.22)'
  ctx.lineWidth = 2
  for (let x = 6; x < W; x += 13 + ((x * 7) % 11)) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 6, H * 0.3, x - 6, H * 0.7, x + 2, H)
    ctx.stroke()
  }
}

// The wall inside a niche, with its name above the display. `size` is in metres.
export const nichePanelTexture = (id, en, ta, [width, height], [textTop, textWidth, enSize, taSize]) =>
  cachedOnceFontsLoad(`achievements-panel-${id}`, () => {
    const W = 1024
    const k = W / width
    return makeTexture(W, Math.round(height * k), (ctx, w, h) => {
      walnut(ctx, w, h)
      const glow = ctx.createRadialGradient(w / 2, h * 0.32, 10, w / 2, h * 0.32, w * 0.75)
      glow.addColorStop(0, 'rgba(255,176,84,0.42)')
      glow.addColorStop(1, 'rgba(255,160,70,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      const maxWidth = textWidth * k
      let y = h - textTop * k
      ctx.fillStyle = CREAM
      ctx.font = `700 ${enSize * k}px ${SERIF}`
      for (const line of wrapLines(ctx, en, maxWidth)) {
        ctx.fillText(line, w / 2, y, maxWidth)
        y += enSize * 1.2 * k
      }
      y += 0.04 * k
      rule(ctx, w / 2, y, maxWidth * 0.42)
      y += 0.06 * k
      ctx.fillStyle = '#f2cb7c'
      ctx.font = `600 ${taSize * k}px ${FONT.tamil}`
      for (const line of wrapLines(ctx, ta, maxWidth)) {
        ctx.fillText(line, w / 2, y, maxWidth)
        y += taSize * 1.42 * k
      }
    })
  })

// The band over the arches: gold scrolls either side of a lotus, on dark teak. Repeats.
export const friezeTexture = () =>
  cachedOnceFontsLoad('achievements-frieze', () =>
    makeTexture(1024, 400, (ctx, W, H) => {
      walnut(ctx, W, H)
      ctx.strokeStyle = GOLD
      ctx.fillStyle = GOLD
      ctx.lineCap = 'round'
      ctx.lineWidth = 7
      ctx.strokeRect(-10, 16, W + 20, H - 32)
      ctx.lineWidth = 2.5
      ctx.strokeRect(-10, 30, W + 20, H - 60)
      const cx = W / 2
      const base = H * 0.72
      ctx.lineWidth = 5
      for (const a of [-1.15, -0.72, -0.34, 0, 0.34, 0.72, 1.15]) {
        const length = 118 - Math.abs(a) * 30
        ctx.save()
        ctx.translate(cx, base)
        ctx.rotate(a)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(30, -length * 0.3, 22, -length * 0.8, 0, -length)
        ctx.bezierCurveTo(-22, -length * 0.8, -30, -length * 0.3, 0, 0)
        ctx.stroke()
        ctx.restore()
      }
      for (const side of [-1, 1]) {
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(cx + side * 96, base + 16)
        ctx.bezierCurveTo(cx + side * 200, base + 40, cx + side * 240, base - 110, cx + side * 330, base - 70)
        ctx.bezierCurveTo(cx + side * 400, base - 36, cx + side * 460, base - 16, cx + side * 512, base - 46)
        ctx.stroke()
        for (const [dx, dy] of [[180, 0], [250, -78], [340, -92], [430, -8]]) {
          ctx.save()
          ctx.translate(cx + side * dx, base + dy)
          ctx.rotate(side * 0.7)
          ctx.beginPath()
          ctx.ellipse(0, -18, 11, 26, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }
    }),
  )

// The title crest: dark teak with a gold edge, scalloped at the top and pointed below.
export const crestTexture = () =>
  cachedOnceFontsLoad('achievements-crest', () =>
    makeTexture(1536, 512, (ctx, W, H) => {
      const outline = () => {
        ctx.beginPath()
        ctx.moveTo(150, 90)
        ctx.quadraticCurveTo(W * 0.3, 96, W / 2 - 130, 70)
        ctx.quadraticCurveTo(W / 2, 8, W / 2 + 130, 70)
        ctx.quadraticCurveTo(W * 0.7, 96, W - 150, 90)
        ctx.quadraticCurveTo(W - 90, 150, W - 28, H / 2 - 20)
        ctx.quadraticCurveTo(W - 90, H - 160, W - 150, H - 86)
        ctx.quadraticCurveTo(W * 0.7, H - 96, W / 2 + 120, H - 72)
        ctx.quadraticCurveTo(W / 2, H - 10, W / 2 - 120, H - 72)
        ctx.quadraticCurveTo(W * 0.3, H - 96, 150, H - 86)
        ctx.quadraticCurveTo(90, H - 160, 28, H / 2 - 20)
        ctx.quadraticCurveTo(90, 150, 150, 90)
        ctx.closePath()
      }
      ctx.shadowColor = 'rgba(255,184,80,0.95)'
      ctx.shadowBlur = 24
      outline()
      const wood = ctx.createLinearGradient(0, 0, 0, H)
      wood.addColorStop(0, '#39210f')
      wood.addColorStop(1, '#1f1008')
      ctx.fillStyle = wood
      ctx.fill()
      ctx.strokeStyle = '#f1c672'
      ctx.lineWidth = 11
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(255,196,110,0.6)'
      ctx.shadowBlur = 12
      ctx.fillStyle = CREAM
      ctx.font = `700 120px ${SERIF}`
      ctx.fillText('CICT Achievements', W / 2, H * 0.4, W - 340)
      ctx.fillStyle = '#f4cd80'
      ctx.font = `700 92px ${FONT.tamil}`
      ctx.fillText('சாதனைகள்', W / 2, H * 0.68)
      ctx.shadowBlur = 0
    }),
  )

function pagesBase(ctx, W, H) {
  ctx.fillStyle = '#f8eccd'
  ctx.fillRect(0, 0, W, H)
  const fold = ctx.createLinearGradient(W / 2 - 60, 0, W / 2 + 60, 0)
  fold.addColorStop(0, 'rgba(120,80,30,0)')
  fold.addColorStop(0.5, 'rgba(120,80,30,0.45)')
  fold.addColorStop(1, 'rgba(120,80,30,0)')
  ctx.fillStyle = fold
  ctx.fillRect(W / 2 - 60, 0, 120, H)
}

// An open book of embossed Braille: both pages, the fold down the middle.
export const brailleBookTexture = () =>
  cachedOnceFontsLoad('achievements-braille-book', () =>
    makeTexture(1024, 640, (ctx, W, H) => {
      pagesBase(ctx, W, H)
      let n = 0
      for (let y = 46; y < H - 60; y += 74) {
        for (const start of [50, W / 2 + 38]) {
          for (let x = start; x < start + W / 2 - 110; x += 46) {
            brailleCell(ctx, x, y, BRAILLE[n++ % BRAILLE.length], 14, 4.2, '#fff8e4', 'rgba(110,74,30,0.55)')
          }
        }
      }
    }),
  )

// The embossed brass plaque: Braille letters a to t, each named above its cell.
export const braillePlaqueTexture = () =>
  cachedOnceFontsLoad('achievements-braille-plaque', () =>
    makeTexture(720, 560, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, H)
      g.addColorStop(0, '#e8bf68')
      g.addColorStop(0.5, '#f7dc99')
      g.addColorStop(1, '#bb8a37')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = '#7d5216'
      ctx.lineWidth = 8
      ctx.strokeRect(14, 14, W - 28, H - 28)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 32px ${SERIF}`
      BRAILLE.forEach((dots, i) => {
        const x = 78 + (i % 5) * 132
        const y = 58 + Math.floor(i / 5) * 118
        ctx.fillStyle = '#6a430f'
        ctx.fillText(String.fromCharCode(97 + i), x, y)
        brailleCell(ctx, x - 13, y + 26, dots, 26, 7, '#fff0c2', 'rgba(90,56,14,0.8)')
      })
    }),
  )

// Tolkāppiyam's open critical edition.
export const tolkappiyamPagesTexture = () =>
  cachedOnceFontsLoad('achievements-tolkappiyam', () =>
    makeTexture(1024, 720, (ctx, W, H) => {
      pagesBase(ctx, W, H)
      ctx.strokeStyle = '#a97a2e'
      ctx.lineWidth = 5
      ctx.strokeRect(26, 26, W / 2 - 62, H - 52)
      ctx.strokeRect(W / 2 + 36, 26, W / 2 - 62, H - 52)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#5a3510'
      ctx.font = `700 58px ${FONT.tamil}`
      ctx.fillText('தொல்காப்பியம்', W / 4, 150, W / 2 - 110)
      ctx.font = `700 46px ${SERIF}`
      ctx.fillText('Tolkāppiyam', W * 0.75, 150, W / 2 - 110)
      ctx.fillStyle = 'rgba(90,53,16,0.55)'
      for (const start of [70, W / 2 + 80]) {
        for (let y = 240; y < H - 70; y += 44) ctx.fillRect(start, y, W / 2 - 150 - ((y * 3) % 50), 7)
      }
    }),
  )

// The kiosk's start screen. BUTTONS gives each button's centre across the screen.
export const KIOSK = { buttons: [0.17, 0.39, 0.61, 0.83], buttonWidth: 0.19, buttonY: 0.47, buttonHeight: 0.46 }
const KIOSK_LABELS = ['e-Books', 'Manuscripts', 'Research', 'Audio / Video']

function kioskIcon(ctx, i, x, y, s) {
  ctx.strokeStyle = '#f3cf84'
  ctx.fillStyle = '#f3cf84'
  ctx.lineWidth = 6
  ctx.lineJoin = 'round'
  ctx.beginPath()
  if (i === 0) {
    ctx.moveTo(x, y - s * 0.5)
    ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.85, x - s, y - s * 0.6)
    ctx.lineTo(x - s, y + s * 0.55)
    ctx.quadraticCurveTo(x - s * 0.5, y + s * 0.3, x, y + s * 0.65)
    ctx.quadraticCurveTo(x + s * 0.5, y + s * 0.3, x + s, y + s * 0.55)
    ctx.lineTo(x + s, y - s * 0.6)
    ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.85, x, y - s * 0.5)
    ctx.lineTo(x, y + s * 0.65)
    ctx.stroke()
  } else if (i === 1) {
    for (const dy of [-0.55, 0, 0.55]) {
      ctx.beginPath()
      ctx.ellipse(x, y + dy * s, s * 0.85, s * 0.28, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else if (i === 2) {
    ctx.arc(x - s * 0.15, y - s * 0.15, s * 0.6, 0, Math.PI * 2)
    ctx.moveTo(x + s * 0.28, y + s * 0.28)
    ctx.lineTo(x + s * 0.85, y + s * 0.85)
    ctx.stroke()
  } else {
    ctx.roundRect(x - s, y - s * 0.7, s * 2, s * 1.4, 14)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - s * 0.25, y - s * 0.35)
    ctx.lineTo(x + s * 0.42, y)
    ctx.lineTo(x - s * 0.25, y + s * 0.35)
    ctx.closePath()
    ctx.fill()
  }
}

export const kioskTexture = () =>
  cachedOnceFontsLoad('achievements-kiosk', () =>
    makeTexture(1280, 720, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#16202e')
      g.addColorStop(0.75, '#1d2430')
      g.addColorStop(1, '#6a4416')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#f6dca2'
      ctx.font = `600 44px ${SERIF}`
      ctx.fillText('CICT Digital Library', W / 2, 62)
      KIOSK.buttons.forEach((c, i) => {
        const w = KIOSK.buttonWidth * W
        const h = KIOSK.buttonHeight * H
        const x = c * W
        const y = (1 - KIOSK.buttonY) * H
        ctx.fillStyle = 'rgba(70,46,18,0.75)'
        ctx.strokeStyle = '#e7bd69'
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.roundRect(x - w / 2, y - h / 2, w, h, 22)
        ctx.fill()
        ctx.stroke()
        kioskIcon(ctx, i, x, y - 42, 50)
        ctx.fillStyle = CREAM
        ctx.font = `600 34px ${SERIF}`
        ctx.fillText(KIOSK_LABELS[i], x, y + 76, w - 18)
      })
      // a gold gopuram on the horizon
      ctx.fillStyle = '#e8b75c'
      ctx.beginPath()
      ctx.moveTo(W / 2 - 170, H)
      ctx.lineTo(W / 2 - 70, H - 46)
      ctx.lineTo(W / 2 - 36, H - 46)
      ctx.lineTo(W / 2, H - 92)
      ctx.lineTo(W / 2 + 36, H - 46)
      ctx.lineTo(W / 2 + 70, H - 46)
      ctx.lineTo(W / 2 + 170, H)
      ctx.fill()
    }),
  )

// A Hindi translation volume, shown face out.
export const hindiVolumeTexture = (title) =>
  cachedOnceFontsLoad(`achievements-hindi-${title}`, () =>
    makeTexture(512, 400, (ctx, W, H) => {
      ctx.fillStyle = '#f5e3ba'
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = '#a7761f'
      ctx.lineWidth = 10
      ctx.strokeRect(14, 14, W - 28, H - 28)
      ctx.lineWidth = 3
      ctx.strokeRect(32, 32, W - 64, H - 64)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#5b2f0b'
      ctx.font = `700 54px ${SERIF}`
      ctx.fillText(title, W / 2, H * 0.4, W - 96)
      ctx.fillStyle = '#8a5a14'
      ctx.font = `600 46px "Nirmala UI", "Noto Sans Devanagari", sans-serif`
      ctx.fillText('हिन्दी', W / 2, H * 0.68)
    }),
  )

// The framed leaf on the manuscript niche's wall, and the case's little label.
export const manuscriptFrameTexture = () =>
  cachedOnceFontsLoad('achievements-manuscript-frame', () =>
    makeTexture(1024, 512, (ctx, W, H) => {
      ctx.fillStyle = '#c99a4a'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = '#f2dfae'
      ctx.fillRect(26, 26, W - 52, H - 52)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#51300e'
      ctx.font = `600 58px ${FONT.tamil}`
      ctx.fillText('அகர முதல எழுத்தெல்லாம்', W / 2, H * 0.36, W - 120)
      ctx.fillText('ஆதி பகவன் முதற்றே உலகு', W / 2, H * 0.62, W - 120)
    }),
  )

export const palmLabelTexture = () =>
  cachedOnceFontsLoad('achievements-palm-label', () =>
    makeTexture(512, 128, (ctx, W, H) => {
      ctx.fillStyle = '#2a1508'
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 6
      ctx.strokeRect(5, 5, W - 10, H - 10)
      ctx.fillStyle = CREAM
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `600 62px ${FONT.tamil}`
      ctx.fillText('ஓலைச்சுவடி', W / 2, H / 2 + 2, W - 40)
    }),
  )
