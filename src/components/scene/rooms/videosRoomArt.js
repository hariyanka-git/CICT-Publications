import * as THREE from 'three'
import { FONT, cachedOnceFontsLoad, makeTexture, seeded } from '../textures'

// Canvas art for the Video Archive auditorium (VideosRoom.jsx): the sandstone
// wall blocks, the red aisle carpet with its gold border, the maroon headrest
// covers with a gold lotus, and the card the screen shows between films.

const repeating = (texture, x, y) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(x, y)
  texture.anisotropy = 8
  return texture
}

// A gold lotus of five petals and two leaves, centred at (x, y), `r` tall.
function lotus(ctx, x, y, r, fill, stroke) {
  const petal = (angle, scale) => {
    ctx.save()
    ctx.translate(x, y + r * 0.42)
    ctx.rotate(angle)
    ctx.scale(scale, scale)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-r * 0.24, -r * 0.26, -r * 0.22, -r * 0.62, 0, -r * 0.86)
    ctx.bezierCurveTo(r * 0.22, -r * 0.62, r * 0.24, -r * 0.26, 0, 0)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.lineWidth = Math.max(1, r * 0.03)
  for (const [a, s] of [
    [-1.15, 0.62],
    [1.15, 0.62],
    [-0.58, 0.82],
    [0.58, 0.82],
    [0, 1],
  ])
    petal(a, s)
  ctx.beginPath()
  ctx.moveTo(x - r * 0.5, y + r * 0.46)
  ctx.quadraticCurveTo(x, y + r * 0.66, x + r * 0.5, y + r * 0.46)
  ctx.quadraticCurveTo(x, y + r * 0.36, x - r * 0.5, y + r * 0.46)
  ctx.fill()
  ctx.stroke()
}

// Warm sandstone blocks in courses, with fine grain and shallow joints.
// One repeat is 2.4 m wide and 1.2 m tall of wall.
export const sandstoneTexture = (repeatX, repeatY) =>
  repeating(
    makeTexture(1024, 512, (ctx, w, h) => {
      const rand = seeded(61)
      ctx.fillStyle = '#d9c3a0'
      ctx.fillRect(0, 0, w, h)
      const courses = 4
      const ch = h / courses
      for (let c = 0; c < courses; c++) {
        const y = c * ch
        const offset = (c % 2) * 0.5
        const blocks = 4
        const bw = w / blocks
        for (let b = -1; b <= blocks; b++) {
          const x = (b + offset) * bw
          const tone = 196 + Math.round(rand() * 26)
          ctx.fillStyle = `rgb(${tone + 22},${tone},${Math.round(tone * 0.78)})`
          ctx.fillRect(x + 2, y + 2, bw - 4, ch - 4)
          // grain
          for (let i = 0; i < 260; i++) {
            const gx = x + rand() * bw
            const gy = y + rand() * ch
            ctx.fillStyle = rand() < 0.5 ? 'rgba(120,90,50,0.07)' : 'rgba(255,240,210,0.08)'
            ctx.fillRect(gx, gy, 1 + rand() * 3, 1 + rand() * 2)
          }
        }
        // the joint under each course
        ctx.fillStyle = 'rgba(110,80,46,0.35)'
        ctx.fillRect(0, y + ch - 2, w, 3)
        for (let b = 0; b <= blocks; b++) ctx.fillRect((b + offset) * bw - 1, y, 3, ch)
      }
    }),
    repeatX,
    repeatY,
  )

// The aisle runner: deep red with a gold key-pattern border down each side
// and a small gold lozenge pattern between. One repeat is 1.7 m of aisle.
export const carpetTexture = (repeatY) =>
  repeating(
    makeTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#8c1d1a'
      ctx.fillRect(0, 0, w, h)
      // field: faint lozenges
      ctx.strokeStyle = 'rgba(214,160,70,0.28)'
      ctx.lineWidth = 2
      for (let y = 0; y < h; y += 64) {
        for (let x = 96; x < w - 96; x += 64) {
          ctx.beginPath()
          ctx.moveTo(x + 32, y + 8)
          ctx.lineTo(x + 56, y + 32)
          ctx.lineTo(x + 32, y + 56)
          ctx.lineTo(x + 8, y + 32)
          ctx.closePath()
          ctx.stroke()
        }
      }
      // gold borders with a running key between two lines
      for (const x0 of [16, w - 76]) {
        ctx.fillStyle = '#d6a650'
        ctx.fillRect(x0, 0, 6, h)
        ctx.fillRect(x0 + 54, 0, 6, h)
        ctx.strokeStyle = '#e2b860'
        ctx.lineWidth = 5
        ctx.beginPath()
        for (let y = 0; y <= h; y += 32) {
          ctx.moveTo(x0 + 14, y)
          ctx.lineTo(x0 + 14, y + 16)
          ctx.lineTo(x0 + 46, y + 16)
          ctx.lineTo(x0 + 46, y + 32)
        }
        ctx.stroke()
      }
    }),
    1,
    repeatY,
  )

// A maroon velvet headrest cover with a gold border and a gold lotus.
export const headrestTexture = () =>
  makeTexture(256, 192, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#7a1e1c')
    g.addColorStop(1, '#5c1313')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#d9a952'
    ctx.lineWidth = 6
    ctx.strokeRect(10, 10, w - 20, h - 20)
    ctx.lineWidth = 2
    ctx.strokeRect(20, 20, w - 40, h - 40)
    lotus(ctx, w / 2, h / 2 - 18, 64, '#e2b45a', '#9a6a22')
  })

// Maroon velvet drapes: soft vertical folds, darker in each fold's shadow.
export const curtainTexture = () =>
  makeTexture(256, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0)
    const folds = 7
    for (let i = 0; i <= folds * 2; i++) g.addColorStop(i / (folds * 2), i % 2 ? '#3e0a0c' : '#7a1a1c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })

// What the screen shows between films: the archive's title and the chosen
// film in the upper half (the play button is mounted below them), and what
// clicking the screen will do.
export const SCREEN_ASPECT = 16 / 9

export const screenCardTexture = (film, status) =>
  cachedOnceFontsLoad(`screen-${film?.id}-${status}`, () =>
    makeTexture(1600, 900, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.62)
      g.addColorStop(0, '#fbf7ef')
      g.addColorStop(1, '#dcd3c4')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      lotus(ctx, w / 2, h * 0.1, 70, '#d4a24c', '#8a5a1a')
      ctx.fillStyle = '#8a5a1a'
      ctx.font = `500 30px ${FONT.sans}`
      if ('letterSpacing' in ctx) ctx.letterSpacing = '8px'
      ctx.fillText('CICT VIDEO ARCHIVE', w / 2, h * 0.22)
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
      ctx.font = `600 30px ${FONT.tamil}`
      ctx.fillText('வீடியோக்கள்', w / 2, h * 0.27)
      if (film) {
        ctx.fillStyle = '#3d2706'
        ctx.font = `600 56px ${FONT.sans}`
        ctx.fillText(`${film.number}. ${film.titleEn}`, w / 2, h * 0.36, w * 0.9)
        ctx.fillStyle = '#6b4512'
        ctx.font = `600 40px ${FONT.tamil}`
        ctx.fillText(film.titleTa, w / 2, h * 0.44, w * 0.9)
        if (film.category) {
          // "English · தமிழ்", each half in its own face, centred as one line
          const en = `${film.category.en}  ·  `
          const enFont = `500 28px ${FONT.sans}`
          const taFont = `500 28px ${FONT.tamil}`
          ctx.font = enFont
          const enW = ctx.measureText(en).width
          ctx.font = taFont
          const taW = ctx.measureText(film.category.ta).width
          const x0 = (w - enW - taW) / 2
          ctx.fillStyle = '#8a5a1a'
          ctx.textAlign = 'left'
          ctx.font = enFont
          ctx.fillText(en, x0, h * 0.5)
          ctx.font = taFont
          ctx.fillText(film.category.ta, x0 + enW, h * 0.5)
          ctx.textAlign = 'center'
        }
      }
      const line = { play: 'Click the screen to play', soon: 'This film is being prepared · விரைவில்', error: 'This film could not be played' }[status]
      if (line) {
        ctx.fillStyle = status === 'play' ? '#8a5a1a' : '#7a4a3a'
        ctx.font = `500 32px ${FONT.sans}`
        ctx.fillText(line, w / 2, h * 0.9)
      }
    }),
  )
