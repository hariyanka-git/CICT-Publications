import * as THREE from 'three'
import { FONT, makeTexture, seeded } from './textures'
import { paintedTexture } from './rooms/audioRoomArt'

// The Main Atrium's art, after public/ui/atrium-design/v5/reference.png: warm marble,
// champagne gold, crimson and emerald teal (the CICT heritage palette). The user's own
// pictures (prepared by scripts/build-atrium-v5.mjs, cut out of their white backdrops)
// are used for the skylight ceiling, the floor medallion, the dais's relief band, the
// murals, the banners and the props; the rest is painted here to match.

export const ART = {
  ceiling: '/ui/atrium-design/v5/cut/ceiling.webp',
  medallion: '/ui/atrium-design/v5/cut/medallion.webp',
  book: '/ui/atrium-design/v5/cut/book.webp',
  arch: '/ui/atrium-design/v5/cut/arch.webp',
  band: '/ui/atrium-design/v5/cut/band.webp',
  knot: '/ui/atrium-design/v5/cut/knot.webp',
  muralGopuram: '/ui/atrium-design/v5/cut/mural-gopuram.webp',
  muralNataraja: '/ui/atrium-design/v5/cut/mural-nataraja.webp',
  banner: '/ui/atrium-design/v5/cut/banner.webp',
  vase: '/ui/atrium-design/v5/cut/vase.webp',
  horse: '/ui/atrium-design/v5/cut/horse.webp',
  manuscripts: '/ui/atrium-design/v5/cut/manuscripts.webp',
  lotus: '/ui/atrium-design/v3/cut/lotus.webp',
  gopuram: '/ui/achievements-design/cut/gopuram.webp',
  wall: '/ui/atrium-design/v3/cut/wall.webp', // from v4/wall.png
}
// the cut-outs' sizes in px (printed by the build scripts)
export const ART_SIZE = {
  muralGopuram: [582, 1400],
  muralNataraja: [619, 1400],
  banner: [430, 1400],
  vase: [734, 900],
  horse: [619, 900],
  manuscripts: [1000, 710],
  knot: [400, 290],
  band: [2327, 200],
  book: [1296, 1017],
  arch: [1369, 990],
}

// the palette (.claude/skills/cict-heritage-design)
export const PALETTE = { cream: '#f7f1e3', sand: '#ead7b7', gold: '#d4af37', glow: '#ffe09e', crimson: '#6e141a', teal: '#134e4a' }

const cache = new Map()
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}
const repeating = (t) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

const TA_FONT = `700 {s}px ${FONT.tamil}`

// a line shrunk to fit `max` px; returns the size used
function fitSize(ctx, text, size, font, max, spacing = 0) {
  let s = size
  for (;;) {
    ctx.font = font.replace('{s}', s)
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
    if (s <= 10 || ctx.measureText(text).width <= max) break
    s -= 2
  }
  return s
}

/* ---------- wood ---------- */

// Wood with a fine vertical grain, one tile 2 m × 4 m, repeating both ways: warm
// mahogany (the hallway's) and deep walnut.
function woodTexture(seed, base, light, dark) {
  const t = makeTexture(512, 1024, (ctx, w, h) => {
    const rand = seeded(seed)
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 14; i++) {
      const x = rand() * w
      const bw = 20 + rand() * 60
      ctx.fillStyle = rand() < 0.5 ? `rgba(${light},${0.1 + rand() * 0.12})` : `rgba(${dark},${0.1 + rand() * 0.15})`
      for (const o of [-w, 0, w]) ctx.fillRect(x + o, 0, bw, h)
    }
    for (let i = 0; i < 220; i++) {
      const x = rand() * w
      const amp = 1 + rand() * 4
      const phase = rand() * Math.PI * 2
      ctx.strokeStyle = rand() < 0.45 ? `rgba(${light},${0.06 + rand() * 0.12})` : `rgba(${dark},${0.1 + rand() * 0.2})`
      ctx.lineWidth = 0.5 + rand() * 1.6
      for (const o of [-w, 0, w]) {
        ctx.beginPath()
        for (let y = 0; y <= h; y += 16) ctx.lineTo(x + o + Math.sin((y / h) * Math.PI * 4 + phase) * amp, y)
        ctx.stroke()
      }
    }
  })
  return repeating(t)
}
export const mahoganyTexture = () => once('mahogany', () => woodTexture(41, '#7a3818', '160,74,34', '48,14,4'))
export const walnutTexture = () => once('walnut', () => woodTexture(43, '#4a2412', '128,66,32', '24,8,2'))

/* ---------- the crimson and the teal ---------- */

// Polished crimson with a faint damask of scales (as on the murals' crimson tops), a
// soft sheen high up. One tile is 1 m square.
export const crimsonTexture = () =>
  once('crimson', () => {
    const t = makeTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#7e1a1e')
      g.addColorStop(1, '#5e1016')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(160,50,40,0.25)'
      ctx.lineWidth = 2
      const s = w / 8
      for (let row = 0; row < 9; row++)
        for (let col = 0; col < 9; col++) {
          const x = col * s + (row % 2 ? s / 2 : 0)
          ctx.beginPath()
          ctx.arc(x, row * s * 0.75, s / 2, 0, Math.PI)
          ctx.stroke()
        }
    })
    return repeating(t)
  })

// The backlit gold lattice (jali) above the alcoves: interlaced gold tracery over warm
// light. One tile is 0.4 m square.
export const goldLatticeTexture = () =>
  once('goldLattice', () => {
    const t = makeTexture(128, 128, (ctx, w) => {
      // warm light behind, glowing through the gaps
      const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w * 0.7)
      g.addColorStop(0, '#fff2c8')
      g.addColorStop(1, '#f2c46a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, w)
      ctx.strokeStyle = '#8a5212'
      ctx.lineWidth = w * 0.12
      for (const [cx, cy] of [[0, 0], [w, 0], [0, w], [w, w], [w / 2, w / 2]]) {
        ctx.beginPath()
        ctx.arc(cx, cy, w * 0.36, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.save()
      ctx.translate(w / 2, w / 2)
      ctx.rotate(Math.PI / 4)
      ctx.strokeRect(-w * 0.18, -w * 0.18, w * 0.36, w * 0.36)
      ctx.restore()
      ctx.lineWidth = w * 0.04
      ctx.strokeStyle = '#7a4a10'
      ctx.strokeRect(0, 0, w, w)
    })
    return repeating(t)
  })

// The dais's upper tier: polished maroon with a soft sheen high up, darker towards its
// foot. One tile goes all round, top to bottom.
export const maroonTexture = () =>
  once('maroon', () =>
    makeTexture(64, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#7a1c16')
      g.addColorStop(0.2, '#9c2a20')
      g.addColorStop(0.45, '#741a14')
      g.addColorStop(1, '#4e0e0c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }),
  )

/* ---------- the book ---------- */

// The floating book's pages: on the left a sepia drawing of a temple gopuram (the
// shared drawing, toned gold), on the right CICT in gold over the institute's full name
// in English and Tamil, with a gold flourish.
export const heroPageTexture = (side) =>
  once(`heroPage${side}`, () =>
    paintedTexture(
      512,
      700,
      (ctx, w, h, [gopuram]) => {
        const bg = ctx.createLinearGradient(0, 0, 0, h)
        bg.addColorStop(0, '#fbf6ea')
        bg.addColorStop(1, '#efe3cb')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, w, h)
        if (side === 'left') {
          if (gopuram) {
            const dw = w * 0.74
            const dh = Math.min(h * 0.78, (dw * gopuram.height) / gopuram.width)
            const ew = (dh * gopuram.width) / gopuram.height
            ctx.save()
            ctx.globalAlpha = 0.85
            ctx.filter = 'sepia(0.8) saturate(1.3)'
            ctx.drawImage(gopuram, (w - ew) / 2, h * 0.1, ew, dh)
            ctx.restore()
          }
        } else {
          ctx.textAlign = 'center'
          ctx.textBaseline = 'alphabetic'
          const gold = ctx.createLinearGradient(0, 150, 0, 260)
          gold.addColorStop(0, '#d9a843')
          gold.addColorStop(0.55, '#a06c1c')
          gold.addColorStop(1, '#7a5012')
          ctx.fillStyle = gold
          ctx.font = '600 104px Cinzel, "Times New Roman", serif'
          if ('letterSpacing' in ctx) ctx.letterSpacing = '12px'
          ctx.fillText('CICT', w / 2 + 6, 250)
          if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
          ctx.fillStyle = '#9a6f2c'
          ctx.fillRect(w / 2 - 130, 280, 260, 3)
          ctx.fillStyle = '#3e2a16'
          ctx.font = '600 30px Cinzel, "Times New Roman", serif'
          ctx.fillText('Central Institute of', w / 2, 340)
          ctx.fillText('Classical Tamil', w / 2, 380)
          const ta = 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்'
          const s = fitSize(ctx, ta, 28, TA_FONT, w * 0.84)
          ctx.font = TA_FONT.replace('{s}', s)
          ctx.fillText(ta, w / 2, 440)
          ctx.strokeStyle = '#b5852c'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(w / 2 - 110, 500)
          ctx.bezierCurveTo(w / 2 - 60, 470, w / 2 - 30, 530, w / 2, 500)
          ctx.bezierCurveTo(w / 2 + 30, 470, w / 2 + 60, 530, w / 2 + 110, 500)
          ctx.stroke()
        }
        // the shadow into the gutter
        const g = ctx.createLinearGradient(side === 'left' ? w : 0, 0, side === 'left' ? w - 80 : 80, 0)
        g.addColorStop(0, 'rgba(60,40,20,0.3)')
        g.addColorStop(1, 'rgba(60,40,20,0)')
        ctx.fillStyle = g
        ctx.fillRect(side === 'left' ? w - 80 : 0, 0, 80, h)
      },
      [ART.gopuram],
    ),
  )
