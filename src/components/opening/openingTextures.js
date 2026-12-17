import * as THREE from 'three'

// Canvas-drawn textures for the landing page: its lettering, walnut field, floor
// medallion and the surfaces of its props. Each is drawn once and cached.

const cache = new Map()
const cached = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const TAMIL = '"Noto Serif Tamil", "Nirmala UI", Latha, serif'
const SANS = 'Outfit, "Segoe UI", sans-serif'
const SERIF = 'Cinzel, "Times New Roman", serif'

// Sets the largest font (up to `max` px) at which `text` is `width` px wide.
function fitFont(ctx, text, template, width, max) {
  let size = max
  ctx.font = template.replace('{s}', size)
  const w = ctx.measureText(text).width
  size = Math.min(max, Math.floor((size * width) / w))
  ctx.font = template.replace('{s}', size)
  return size
}

// Sets letter spacing where the browser's canvas supports it.
const spaced = (ctx, value) => {
  if ('letterSpacing' in ctx) ctx.letterSpacing = value
}

// A fine leaf spray either side of "CICT PUBLICATIONS"; `side` picks its lean.
function laurel(ctx, x, y, side, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(side, 1)
  ctx.rotate(-0.7)
  ctx.strokeStyle = '#d9ad66'
  ctx.fillStyle = '#d9ad66'
  ctx.lineWidth = size * 0.035
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(size, 0)
  ctx.stroke()
  for (let i = 0; i < 5; i++) {
    const px = size * (0.12 + i * 0.19)
    for (const s of [-1, 1]) {
      ctx.save()
      ctx.translate(px, 0)
      ctx.rotate(s * 0.75)
      ctx.beginPath()
      ctx.ellipse(size * 0.09, 0, size * 0.1, size * 0.035, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.restore()
}

// A small lotus outlined in gold, centred on x, y.
function smallLotus(ctx, x, y, size) {
  ctx.save()
  ctx.translate(x, y + size * 0.4)
  ctx.fillStyle = '#e5b76c'
  for (const [a, len] of [[-1.15, 0.72], [1.15, 0.72], [-0.6, 0.9], [0.6, 0.9], [0, 1]]) {
    ctx.save()
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(size * 0.24, -size * len * 0.55, 0, -size * len)
    ctx.quadraticCurveTo(-size * 0.24, -size * len * 0.55, 0, 0)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

// The lettering block on the walnut field, under the logo. The canvas covers
// TITLE_AREA on the wall (metres); each line sits at the height and width it has
// on the reference.
export const TITLE_AREA = { w: 6.4, y0: 0.1, y1: 3.42 }
export const titleTexture = () =>
  cached('title', () =>
    canvasTexture(2560, 1328, (ctx, W) => {
      const k = W / TITLE_AREA.w // px per metre
      const yAt = (m) => (TITLE_AREA.y1 - m) * k // wall height → canvas y
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const cx = W / 2
      const shadow = (blur, color = 'rgba(16,7,2,0.75)') => {
        ctx.shadowColor = color
        ctx.shadowBlur = blur
        ctx.shadowOffsetY = blur / 3
      }

      // institute name, Tamil then English
      shadow(8)
      ctx.fillStyle = '#f3dcae'
      fitFont(ctx, 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', `600 {s}px ${TAMIL}`, 5.1 * k, 150)
      ctx.fillText('செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', cx, yAt(3.16))
      ctx.fillStyle = '#f6e9cf'
      fitFont(ctx, 'Central Institute of Classical Tamil', `500 {s}px ${SANS}`, 3.42 * k, 110)
      ctx.fillText('Central Institute of Classical Tamil', cx, yAt(2.79))

      // divider: fine gold rules either side of a small lotus
      const dy = yAt(2.51)
      for (const s of [-1, 1]) {
        const rule = ctx.createLinearGradient(cx + s * 0.22 * k, 0, cx + s * 1.95 * k, 0)
        rule.addColorStop(0, '#e5b76c')
        rule.addColorStop(1, 'rgba(229,183,108,0)')
        ctx.fillStyle = rule
        ctx.fillRect(Math.min(cx + s * 0.22 * k, cx + s * 1.95 * k), dy - 2, 1.73 * k, 4)
      }
      smallLotus(ctx, cx, dy, 34)

      // செம்மொழி வெளியீடுகள் — large, warm ivory, softly lit
      const ty = yAt(2.09)
      shadow(14)
      fitFont(ctx, 'செம்மொழி வெளியீடுகள்', `700 {s}px ${TAMIL}`, 5.64 * k, 320)
      const ivory = ctx.createLinearGradient(0, ty - 90, 0, ty + 90)
      ivory.addColorStop(0, '#fff3d6')
      ivory.addColorStop(0.55, '#f4dcab')
      ivory.addColorStop(1, '#dcb678')
      ctx.fillStyle = ivory
      ctx.fillText('செம்மொழி வெளியீடுகள்', cx, ty)

      // CICT PUBLICATIONS — metallic gold serif, widely spaced
      const py = yAt(1.555)
      spaced(ctx, '10px')
      fitFont(ctx, 'CICT  PUBLICATIONS', `600 {s}px ${SERIF}`, 4.1 * k, 200)
      const metal = ctx.createLinearGradient(0, py - 44, 0, py + 44)
      metal.addColorStop(0, '#f6d594')
      metal.addColorStop(0.5, '#d9a65a')
      metal.addColorStop(1, '#a9742f')
      ctx.fillStyle = metal
      ctx.fillText('CICT  PUBLICATIONS', cx + 5, py)
      spaced(ctx, '0px')
      ctx.shadowBlur = 0
      ctx.shadowOffsetY = 0
      laurel(ctx, cx - 2.42 * k, py + 40, -1, 92)
      laurel(ctx, cx + 2.42 * k, py + 40, 1, 92)

      // the flourish under the button
      const oy = yAt(0.26)
      ctx.strokeStyle = '#d9ad66'
      ctx.lineWidth = 4
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(cx + s * 34, oy)
        ctx.bezierCurveTo(cx + s * 76, oy - 26, cx + s * 110, oy + 22, cx + s * 150, oy - 2)
        ctx.bezierCurveTo(cx + s * 186, oy - 22, cx + s * 214, oy + 12, cx + s * 250, oy - 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(cx + s * 56, oy, 9, 0, Math.PI * 2)
        ctx.stroke()
      }
      smallLotus(ctx, cx, oy, 28)
    }),
  )

// The dark walnut inside the arch: mottled bronze, brighter towards the middle
// and warmed by the LED line running around the arch's inner edge. The canvas
// covers FIELD on the wall; ARCH is the arch's inner outline.
export const ARCH = { r: 4.05, y: 1.12, foot: 0.1 }
export const walnutFieldTexture = () =>
  cached('walnut-field', () =>
    canvasTexture(2048, 1296, (ctx, W, H) => {
      const k = W / (ARCH.r * 2)
      const base = ctx.createRadialGradient(W / 2, H * 0.48, 40, W / 2, H * 0.55, W * 0.58)
      base.addColorStop(0, '#60401f')
      base.addColorStop(0.55, '#4c2f14')
      base.addColorStop(1, '#311c0b')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, W, H)
      // leathery mottling, from many faint soft blots
      let seed = 41
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 2600; i++) {
        const x = rnd() * W
        const y = rnd() * H
        const r = 8 + rnd() * 44
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        const dark = rnd() > 0.5
        g.addColorStop(0, dark ? 'rgba(24,11,3,0.07)' : 'rgba(176,122,66,0.05)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      // the LED's warm wash, inside the edge of the arch
      const cy = H - (ARCH.y - ARCH.foot) * k
      ctx.lineCap = 'butt'
      for (const [width, alpha] of [[190, 0.05], [110, 0.09], [56, 0.16], [24, 0.32]]) {
        ctx.strokeStyle = `rgba(255,178,84,${alpha})`
        ctx.lineWidth = width
        ctx.filter = 'blur(10px)'
        ctx.beginPath()
        ctx.moveTo(4, H)
        ctx.lineTo(4, cy)
        ctx.arc(W / 2, cy, W / 2 - 4, Math.PI, 0)
        ctx.lineTo(W - 4, H)
        ctx.stroke()
      }
      ctx.filter = 'none'
      // the pools of light from the hidden downlights
      for (const x of [0.2, 0.8]) {
        const px = W * x
        const py = H * 0.27
        const g = ctx.createRadialGradient(px, py, 0, px, py, 120)
        g.addColorStop(0, 'rgba(255,190,110,0.3)')
        g.addColorStop(1, 'rgba(255,190,110,0)')
        ctx.fillStyle = g
        ctx.fillRect(px - 120, py - 120, 240, 240)
      }
    }),
  )

// The floor medallion seen from above: dark bronze with a band of gold key work
// and an eight-petalled kolam lotus drawn in gold. Transparent outside.
export const MEDALLION_R = 2.42
export const medallionTexture = () =>
  cached('medallion', () =>
    canvasTexture(2048, 2048, (ctx, W) => {
      const c = W / 2
      const k = c / MEDALLION_R
      const ring = (r, width, color) => {
        ctx.beginPath()
        ctx.arc(c, c, r * k, 0, Math.PI * 2)
        ctx.lineWidth = width * k
        ctx.strokeStyle = color
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.arc(c, c, 2.4 * k, 0, Math.PI * 2)
      ctx.fillStyle = '#4b3726'
      ctx.fill()
      const field = ctx.createRadialGradient(c, c, 0, c, c, 1.95 * k)
      field.addColorStop(0, '#6a5543')
      field.addColorStop(1, '#4d3b2c')
      ctx.beginPath()
      ctx.arc(c, c, 1.95 * k, 0, Math.PI * 2)
      ctx.fillStyle = field
      ctx.fill()
      ring(2.39, 0.035, '#d9a95a')
      ring(2.3, 0.012, '#d9a95a')
      ring(2.03, 0.012, '#d9a95a')
      ring(1.95, 0.03, '#d9a95a')
      // key work around the outer band
      ctx.save()
      ctx.translate(c, c)
      ctx.strokeStyle = '#d9a95a'
      ctx.lineWidth = 0.016 * k
      for (let i = 0; i < 72; i++) {
        ctx.rotate((Math.PI * 2) / 72)
        const a = 2.08 * k
        const b = 2.25 * k
        const w = 0.05 * k
        ctx.beginPath()
        ctx.moveTo(-w, a)
        ctx.lineTo(-w, b)
        ctx.lineTo(w, b)
        ctx.lineTo(w, a + 0.05 * k)
        ctx.lineTo(0, a + 0.05 * k)
        ctx.stroke()
      }
      ctx.restore()
      // the kolam: long pointed petals, each with an outlined inner petal
      ctx.save()
      ctx.translate(c, c)
      ctx.strokeStyle = '#e2b163'
      ctx.lineJoin = 'round'
      const petal = (len, wide, line) => {
        ctx.lineWidth = line * k
        ctx.beginPath()
        ctx.moveTo(0, -0.14 * k)
        ctx.bezierCurveTo(wide * k, -len * 0.3 * k, wide * 0.85 * k, -len * 0.72 * k, 0, -len * k)
        ctx.bezierCurveTo(-wide * 0.85 * k, -len * 0.72 * k, -wide * k, -len * 0.3 * k, 0, -0.14 * k)
        ctx.stroke()
      }
      for (let i = 0; i < 8; i++) {
        ctx.save()
        ctx.rotate((i / 8) * Math.PI * 2)
        petal(1.85, 0.46, 0.038)
        petal(1.2, 0.26, 0.026)
        ctx.restore()
        ctx.save()
        ctx.rotate(((i + 0.5) / 8) * Math.PI * 2)
        petal(1.28, 0.32, 0.026)
        ctx.restore()
      }
      ctx.restore()
      ring(0.2, 0.03, '#e2b163')
      ctx.beginPath()
      ctx.arc(c, c, 0.11 * k, 0, Math.PI * 2)
      ctx.fillStyle = '#e2b163'
      ctx.fill()
    }),
  )

/* ---------- the foreground props ---------- */

// A book's rounded spine: oxblood leather, raised gold bands and its gold title.
export const spineTexture = (title) =>
  cached(`spine:${title}`, () =>
    canvasTexture(1024, 228, (ctx, W, H) => {
      const leather = ctx.createLinearGradient(0, 0, 0, H)
      leather.addColorStop(0, '#4c2612')
      leather.addColorStop(0.5, '#5e3119')
      leather.addColorStop(1, '#361a0b')
      ctx.fillStyle = leather
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(30,12,4,0.05)'
      for (let i = 0; i < 700; i++) ctx.fillRect((i * 733) % W, (i * 389) % H, 3, 2)
      for (const x of [0.055, 0.075, 0.195, 0.215, 0.785, 0.805, 0.925, 0.945]) {
        ctx.fillStyle = '#d8a858'
        ctx.fillRect(W * x, 0, 7, H)
      }
      for (const x of [0.135, 0.865]) {
        ctx.save()
        ctx.translate(W * x, H / 2)
        ctx.rotate(Math.PI / 4)
        ctx.strokeStyle = '#e0b366'
        ctx.lineWidth = 6
        ctx.strokeRect(-23, -23, 46, 46)
        ctx.fillStyle = '#e0b366'
        ctx.fillRect(-9, -9, 18, 18)
        ctx.restore()
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 74px ${TAMIL}`
      ctx.fillStyle = 'rgba(30,12,4,0.7)'
      ctx.fillText(title, W / 2 + 2, H / 2 + 4)
      ctx.fillStyle = '#e8bf74'
      ctx.fillText(title, W / 2, H / 2)
    }),
  )

// The fine lines along a book's page edges.
export const pageEdgeTexture = () =>
  cached('page-edge', () =>
    canvasTexture(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#efe2c6'
      ctx.fillRect(0, 0, W, H)
      for (let y = 0; y < H; y += 4) {
        ctx.fillStyle = y % 8 ? 'rgba(120,90,50,0.3)' : 'rgba(120,90,50,0.16)'
        ctx.fillRect(0, y, W, 1.5)
      }
    }),
  )

// The kudam's engraved brass: a band of repeating lotus work around its belly.
export const brassTexture = () =>
  cached('brass', () =>
    canvasTexture(1024, 512, (ctx, W, H) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, W, H)
      const v = (f) => H * (1 - f) // along the lathe profile, from the foot up
      ctx.strokeStyle = '#6e4413'
      for (const f of [0.28, 0.33, 0.56, 0.61]) {
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.moveTo(0, v(f))
        ctx.lineTo(W, v(f))
        ctx.stroke()
      }
      ctx.lineWidth = 4
      for (let i = 0; i < 18; i++) {
        const x = ((i + 0.5) / 18) * W
        const y = v(0.385)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.bezierCurveTo(x + 22, y - 22, x + 18, y - 62, x, y - 80)
        ctx.bezierCurveTo(x - 18, y - 62, x - 22, y - 22, x, y)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x + W / 36, y - 40, 8, 0, Math.PI * 2)
        ctx.stroke()
      }
    }),
  )

// The palm leaf's top face: golden leaf, two columns of Tamil script (the first
// couplets of the Tirukkural) and the holes for its cord.
const KURAL = ['அகர முதல எழுத்தெல்லாம் ஆதி', 'பகவன் முதற்றே உலகு', 'கற்றதனால் ஆய பயனென்கொல்', 'வாலறிவன் நற்றாள் தொழாஅர் எனின்', 'மலர்மிசை ஏகினான் மாணடி', 'சேர்ந்தார் நிலமிசை நீடுவாழ் வார்']
export const palmLeafTexture = () =>
  cached('palm-leaf', () =>
    canvasTexture(1536, 512, (ctx, W, H) => {
      const leaf = ctx.createLinearGradient(0, 0, 0, H)
      leaf.addColorStop(0, '#e6bd77')
      leaf.addColorStop(0.5, '#d6a35a')
      leaf.addColorStop(1, '#bd8a44')
      ctx.fillStyle = leaf
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = 'rgba(100,62,20,0.16)'
      ctx.lineWidth = 1.5
      for (let y = 6; y < H; y += 9) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(W * 0.3, y + 3, W * 0.6, y - 3, W, y + 1)
        ctx.stroke()
      }
      ctx.fillStyle = '#2d1a0b'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.font = `600 37px ${TAMIL}`
      KURAL.forEach((line, i) => {
        ctx.fillText(line, 104, 84 + i * 68, 560)
        ctx.fillText(KURAL[(i + 2) % KURAL.length], 836, 84 + i * 68, 560)
      })
      for (const x of [58, W - 58]) {
        ctx.beginPath()
        ctx.arc(x, H / 2, 13, 0, Math.PI * 2)
        ctx.fill()
      }
    }),
  )

// The rolled end of the leaf: a spiral, seen from the side.
export const rollEndTexture = () =>
  cached('roll-end', () =>
    canvasTexture(256, 256, (ctx, W) => {
      ctx.fillStyle = '#c99650'
      ctx.fillRect(0, 0, W, W)
      ctx.strokeStyle = '#5e3a14'
      ctx.lineWidth = 7
      ctx.beginPath()
      for (let a = 0; a < Math.PI * 9; a += 0.1) {
        const r = 8 + a * 4
        const x = W / 2 + Math.cos(a) * r
        const y = W / 2 + Math.sin(a) * r
        if (a === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }),
  )

// A white writing quill lying along x, the shaft's foot at the left.
export const quillTexture = () =>
  cached('quill', () =>
    canvasTexture(1024, 256, (ctx, W, H) => {
      const m = H / 2
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(150, m)
      ctx.bezierCurveTo(300, m - 72, 640, m - 118, 1010, m - 8)
      ctx.bezierCurveTo(640, m + 96, 300, m + 58, 150, m)
      ctx.closePath()
      const vane = ctx.createLinearGradient(0, m - 110, 0, m + 90)
      vane.addColorStop(0, '#fff9ec')
      vane.addColorStop(0.55, '#f6ead3')
      vane.addColorStop(1, '#d9c4a0')
      ctx.fillStyle = vane
      ctx.fill()
      ctx.clip()
      ctx.lineWidth = 1.6
      for (let x = 120; x < 1010; x += 7) {
        ctx.strokeStyle = 'rgba(130,100,64,0.28)'
        ctx.beginPath()
        ctx.moveTo(x, m)
        ctx.lineTo(x + 60, m - 120)
        ctx.moveTo(x, m)
        ctx.lineTo(x + 54, m + 100)
        ctx.stroke()
      }
      // the splits in the vane
      ctx.fillStyle = 'rgba(0,0,0,0)'
      ctx.globalCompositeOperation = 'destination-out'
      for (const [x, y, dx, dy] of [[420, m - 84, 40, 50], [650, m - 104, 46, 62], [540, m + 72, 42, -48]]) {
        ctx.fillStyle = '#000'
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + dx * 0.25, y + dy)
        ctx.lineTo(x + dx * 0.5, y)
        ctx.fill()
      }
      ctx.restore()
      ctx.strokeStyle = '#c9ad7e'
      ctx.lineWidth = 7
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(8, m + 3)
      ctx.quadraticCurveTo(500, m - 6, 1000, m - 8)
      ctx.stroke()
    }),
  )

// One lamp flame: white-hot at its root, fading through amber at its edges.
export const flameTexture = () =>
  cached('flame', () =>
    canvasTexture(128, 256, (ctx, W) => {
      const c = W / 2
      ctx.beginPath()
      ctx.moveTo(c, 6)
      ctx.bezierCurveTo(c + 18, 70, c + 52, 130, c + 44, 188)
      ctx.bezierCurveTo(c + 38, 232, c - 38, 232, c - 44, 188)
      ctx.bezierCurveTo(c - 52, 130, c - 18, 70, c, 6)
      const g = ctx.createRadialGradient(c, 180, 4, c, 150, 150)
      g.addColorStop(0, '#fffdf0')
      g.addColorStop(0.4, '#ffe28a')
      g.addColorStop(0.75, '#ffab38')
      g.addColorStop(1, '#f07a14')
      ctx.fillStyle = g
      ctx.filter = 'blur(3px)'
      ctx.fill()
    }),
  )
