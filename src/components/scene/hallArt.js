import { isValidElement, useEffect, useState } from 'react'
import * as THREE from 'three'
import { FONT, makeTexture, seeded } from './textures'
import { paintedTexture } from './rooms/audioRoomArt'

// The Hall of Knowledge's art, after public/ui/hall-design/reference.png: the user's
// pictures (prepared by scripts/build-hall-design.mjs) for the doorways, the far end's
// shrine, the floor medallion and the ceiling's lotuses; and painted here, the rooms'
// signboards, the carved cream relief panels and the ceiling's crimson. Colours are the
// CICT heritage palette (.claude/skills/cict-heritage-design).

export const HALL_ART = {
  doorFrame: '/ui/hall-design/cut/door-frame.webp',
  doorLeft: '/ui/hall-design/cut/door-left.webp',
  doorRight: '/ui/hall-design/cut/door-right.webp',
  shrineFrame: '/ui/hall-design/cut/shrine-frame.webp',
  shrineInner: '/ui/hall-design/cut/shrine-inner.webp',
  medallion: '/ui/hall-design/cut/medallion.webp',
  lotus: '/ui/hall-design/cut/lotus.webp',
  knot: '/ui/atrium-design/v5/cut/knot.webp',
  muralGopuram: '/ui/atrium-design/v5/cut/mural-gopuram.webp',
  muralNataraja: '/ui/atrium-design/v5/cut/mural-nataraja.webp',
}
// sizes in px, and each opening's place in its picture (fractions of its width, and of
// its height from the top), as printed by the build script
export const HALL_SIZE = {
  door: { w: 732, h: 1452, open: { x0: 0.1639, x1: 0.8347, y0: 0.2459, y1: 0.9931 } },
  shrine: { w: 1190, h: 945, open: { x0: 0.2866, x1: 0.7092, y0: 0.2995, y1: 0.9471 } },
  lotus: [480, 354],
  knot: [400, 290],
  muralGopuram: [582, 1400],
  muralNataraja: [619, 1400],
}

const GOLD_STOPS = [
  [0, '#fff1c0'],
  [0.45, '#f0c266'],
  [0.7, '#c08a30'],
  [1, '#f4d384'],
]
const goldFill = (ctx, y0, y1) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  for (const [t, c] of GOLD_STOPS) g.addColorStop(t, c)
  return g
}

/* ---------- icons ---------- */

// A lucide-react icon as an SVG data URL, for drawing onto a canvas. Its components
// are plain forwardRef functions that only build elements, so they are called
// directly and the elements written out.
const ATTR = { className: 'class', strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin', fillRule: 'fill-rule', clipRule: 'clip-rule' }
function markup(el) {
  if (el == null || el === false) return ''
  if (Array.isArray(el)) return el.map(markup).join('')
  if (!isValidElement(el)) return String(el)
  const { type, props } = el
  if (typeof type === 'object' && type.render) return markup(type.render(props, null))
  if (typeof type === 'function') return markup(type(props))
  const { children, ...attrs } = props
  const a = Object.entries(attrs)
    .filter(([k, v]) => k !== 'ref' && k !== 'key' && v != null && typeof v !== 'function')
    .map(([k, v]) => ` ${ATTR[k] ?? k}="${String(v).replace(/"/g, '&quot;')}"`)
    .join('')
  return `<${type}${type === 'svg' ? ' xmlns="http://www.w3.org/2000/svg"' : ''}${a}>${markup(children)}</${type}>`
}
const iconUrls = new Map()
export function iconUrl(Icon, color = '#f6d58a') {
  const key = `${Icon.displayName}:${color}`
  if (!iconUrls.has(key)) {
    const props = { size: 96, color, strokeWidth: 1.6 }
    const out = markup(Icon.render ? Icon.render(props, null) : Icon(props))
    iconUrls.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`)
  }
  return iconUrls.get(key)
}

/* ---------- the rooms' signboards ---------- */

// A room's signboard over its doorway: dark walnut with an arched top, a double gold
// border, the room's icon in gold on the left in a gold ring, and its name beside it —
// in the bilingual layout the English over the Tamil, otherwise the chosen language
// alone (Tamil set in a generous line height, so its vowel signs never clip).
export const SIGN = { w: 3.1, h: 1.15 }
const SIGN_PX = 330 // per metre
export function signTexture(name, nameTa, icon) {
  const W = Math.round(SIGN.w * SIGN_PX)
  const H = Math.round(SIGN.h * SIGN_PX)
  return paintedTexture(
    W,
    H,
    (ctx, w, h, [glyph]) => {
      // the board: an arched top over straight sides
      const rise = h * 0.16
      const board = (inset) => {
        ctx.beginPath()
        ctx.moveTo(inset, h - inset)
        ctx.lineTo(inset, rise + inset)
        ctx.quadraticCurveTo(w / 2, -rise + inset * 2.2, w - inset, rise + inset)
        ctx.lineTo(w - inset, h - inset)
        ctx.closePath()
      }
      board(0)
      ctx.fillStyle = goldFill(ctx, 0, h)
      ctx.fill()
      board(9)
      const wood = ctx.createLinearGradient(0, 0, 0, h)
      wood.addColorStop(0, '#4a2214')
      wood.addColorStop(0.5, '#3a190e')
      wood.addColorStop(1, '#2c1209')
      ctx.fillStyle = wood
      ctx.fill()
      // faint grain
      const rand = seeded(name.length * 7 + 3)
      ctx.save()
      ctx.clip()
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = `rgba(${rand() < 0.5 ? '120,62,30' : '20,6,2'},${0.08 + rand() * 0.12})`
        ctx.lineWidth = 1 + rand() * 2
        const y = rand() * h
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(w * 0.3, y + (rand() - 0.5) * 12, w * 0.7, y + (rand() - 0.5) * 12, w, y)
        ctx.stroke()
      }
      ctx.restore()
      // the inner gold line
      board(22)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#e8b85c'
      ctx.stroke()
      // the icon in its ring
      const r = h * 0.28
      const cx = 30 + r + 20
      const cy = h * 0.56
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.lineWidth = 4
      ctx.strokeStyle = goldFill(ctx, cy - r, cy + r)
      ctx.stroke()
      if (glyph) ctx.drawImage(glyph, cx - r * 0.66, cy - r * 0.66, r * 1.32, r * 1.32)
      // the name
      const x0 = cx + r + 28
      const maxW = w - x0 - 40
      const fit = (text, size, font) => {
        let s = size
        do {
          ctx.font = font.replace('{s}', s)
          if (ctx.measureText(text).width <= maxW) break
          s -= 2
        } while (s > 16)
        return s
      }
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur = 4
      ctx.shadowOffsetY = 2
      const EN = `600 {s}px Cinzel, ${FONT.sans}`
      const TA = `700 {s}px ${FONT.tamil}`
      if (nameTa) {
        ctx.font = EN.replace('{s}', fit(name, 76, EN))
        ctx.fillStyle = '#fbf3e2'
        ctx.fillText(name, x0, h * 0.42)
        ctx.font = TA.replace('{s}', fit(nameTa, 52, TA))
        ctx.fillStyle = '#f2c96e'
        ctx.fillText(nameTa, x0, h * 0.74)
      } else {
        ctx.font = EN.replace('{s}', fit(name, 80, EN))
        ctx.fillStyle = '#fbf3e2'
        ctx.fillText(name, x0, h * 0.58)
      }
    },
    icon ? [icon] : [],
  )
}

/* ---------- walls and ceiling ---------- */

const cache = new Map()
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

// The carved cream stone relief on the upper piers: interlaced petals in low relief,
// light from above. One tile is 0.6 m square.
export const reliefTexture = () =>
  once('relief', () => {
    const t = makeTexture(256, 256, (ctx, w) => {
      ctx.fillStyle = '#f1e2c8'
      ctx.fillRect(0, 0, w, w)
      const petal = (cx, cy, a) => {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(a)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(w * 0.12, -w * 0.14, 0, -w * 0.3)
        ctx.quadraticCurveTo(-w * 0.12, -w * 0.14, 0, 0)
        ctx.restore()
      }
      for (const [cx, cy] of [[w / 2, w / 2], [0, 0], [w, 0], [0, w], [w, w]])
        for (let i = 0; i < 8; i++) {
          petal(cx, cy, (i / 8) * Math.PI * 2)
          // shadow below, light above: carved
          ctx.lineWidth = 5
          ctx.strokeStyle = 'rgba(150,110,60,0.45)'
          ctx.stroke()
          ctx.lineWidth = 2
          ctx.strokeStyle = 'rgba(255,250,236,0.9)'
          ctx.stroke()
        }
      ctx.strokeStyle = 'rgba(150,110,60,0.35)'
      ctx.lineWidth = 3
      ctx.strokeRect(1, 1, w - 2, w - 2)
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  })

// The ceiling's crimson (as in the user's ceiling picture): deep crimson with a soft
// sheen down the middle. One tile spans the panel's width.
export const ceilingCrimsonTexture = () =>
  once('ceilingCrimson', () => {
    const t = makeTexture(256, 64, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0)
      g.addColorStop(0, '#5a1012')
      g.addColorStop(0.5, '#8a2a20')
      g.addColorStop(1, '#5a1012')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    })
    t.wrapT = THREE.RepeatWrapping
    return t
  })

/* ---------- the doorways' sizes ---------- */

// the door picture at the size where its doorway is 4.4 m tall
export const DOOR = (() => {
  const { w, h, open } = HALL_SIZE.door
  const m = 4.4 / ((open.y1 - open.y0) * h)
  const W = w * m
  const H = h * m
  return { W, H, open: { x0: (open.x0 - 0.5) * W, x1: (open.x1 - 0.5) * W, y0: (1 - open.y1) * H, y1: (1 - open.y0) * H } }
})()
DOOR.leaf = (DOOR.open.x1 - DOOR.open.x0) / 2
// the wall opening each door covers (Hallway.jsx cuts it)
export const DOOR_OPENING = { half: DOOR.leaf + 0.08, h: DOOR.open.y1 + 0.05 }
// the shrine picture, 8 m wide
export const SHRINE = (() => {
  const { w, h, open } = HALL_SIZE.shrine
  const W = 8
  const H = (W * h) / w
  return { W, H, open: { x0: (open.x0 - 0.5) * W, x1: (open.x1 - 0.5) * W, y0: (1 - open.y1) * H, y1: (1 - open.y0) * H } }
})()
export const SHRINE_OPENING = { x0: SHRINE.open.x0, x1: SHRINE.open.x1, y0: SHRINE.open.y0, y1: SHRINE.open.y1 }


// Loads the doorways' pictures once for all the doors that share them (`urls`: a list
// fixed at module level). null until they have all arrived.
export function useDoorMaps(urls) {
  const [maps, setMaps] = useState(null)
  useEffect(() => {
    let alive = true
    const loader = new THREE.TextureLoader()
    Promise.all(urls.map((u) => loader.loadAsync(u).catch(() => null))).then((ts) => {
      ts.forEach((t) => t && ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 8)))
      if (alive) setMaps(ts)
      else ts.forEach((t) => t?.dispose())
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, urls)
  return maps
}

