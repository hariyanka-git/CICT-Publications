import * as THREE from 'three'

// Every texture here is drawn once to a canvas and then left static —
// nothing is redrawn per frame.

export const FONT = {
  sans: 'Outfit, "Segoe UI", sans-serif',
  tamil: '"Noto Serif Tamil", "Nirmala UI", Latha, serif',
}

// Deterministic PRNG so procedural art is stable between renders/reloads.
export function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Crops of the shared decorative images in public/ui (fractions, v from the
// bottom), measured on the images: their margins are trimmed away.
export const IMAGE_CROPS = {
  wall: { u0: 0.2579, u1: 0.7407, v0: 0.0018, v1: 0.9991 },
  emblem: { u0: 0.17, u1: 0.82, v0: 0.007, v1: 0.993 },
  pillar: { u0: 0.281, u1: 0.724, v0: 0, v1: 1 },
}

// Settings for a picture that is never tiled: no mipmaps, to save GPU memory.
export function staticOverlay(texture, crop) {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  if (crop) {
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
    texture.offset.set(crop.u0, crop.v0)
    texture.repeat.set(crop.u1 - crop.u0, crop.v1 - crop.v0)
  }
  return texture
}

export function makeTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function repeating(texture, x, y) {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(x, y)
  return texture
}

const cache = new Map()
function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

export const glowTexture = () =>
  cached('glow', () =>
    makeTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, 'rgba(255,255,255,1)')
      g.addColorStop(0.25, 'rgba(255,255,255,0.5)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }),
  )

// A soft halo band, laid flat on the floor under LED rings (peak at ~0.71 of the half-width).
export const ringGlowTexture = () =>
  cached('ringGlow', () =>
    makeTexture(512, 512, (ctx, w) => {
      const g = ctx.createRadialGradient(w / 2, w / 2, w * 0.36, w / 2, w / 2, w / 2)
      g.addColorStop(0, 'rgba(255,255,255,0)')
      g.addColorStop(0.55, 'rgba(255,255,255,0.9)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, w)
    }),
  )

/* ---------- marble ---------- */

function paintMarble(ctx, w, h, rand, base, cloud, vein, veinCount) {
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) {
    const x = rand() * w
    const y = rand() * h
    const r = 80 + rand() * 260
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, rand() > 0.5 ? cloud[0] : cloud[1])
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  for (let v = 0; v < veinCount; v++) {
    let x = rand() * w
    let y = rand() * h
    let ang = rand() * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    const steps = 60 + rand() * 140
    for (let s = 0; s < steps; s++) {
      ang += (rand() - 0.5) * 0.45
      x += Math.cos(ang) * 8
      y += Math.sin(ang) * 8
      ctx.lineTo(x, y)
    }
    ctx.strokeStyle = vein(rand)
    ctx.lineWidth = 0.5 + rand() * 1.8
    ctx.stroke()
  }
}

// A repeating copy of a painted base texture. Copies share the base's canvas
// and GPU upload, and each repeat is made once, so a room can ask again on
// every visit without repainting or using more memory. Callers must not change
// what they get back; clone it first if they need other settings.
const repeatedCopy = (name, base, x, y) =>
  cached(`${name}-${x}-${y}`, () => {
    const texture = base().clone()
    texture.needsUpdate = true
    return repeating(texture, x, y)
  })

const whiteMarbleBase = () =>
  cached('whiteMarble', () =>
    makeTexture(1024, 1024, (ctx, w, h) =>
      paintMarble(ctx, w, h, seeded(3), '#efece7', ['rgba(255,255,255,0.3)', 'rgba(170,165,160,0.05)'], (r) => `rgba(120,115,112,${0.06 + r() * 0.18})`, 30),
    ),
  )

export function whiteMarbleTexture(repeatX = 6, repeatY = repeatX) {
  return repeatedCopy('whiteMarble', whiteMarbleBase, repeatX, repeatY)
}

// Smooth warm cream marble with faint veining, for the walls around the
// balcony niches.
const creamMarbleBase = () =>
  cached('creamMarble', () =>
    makeTexture(1024, 1024, (ctx, w, h) => {
      const rand = seeded(17)
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#f1e5d2')
      g.addColorStop(0.5, '#ece0cc')
      g.addColorStop(1, '#f0e4d1')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // very soft cloudiness
      for (let i = 0; i < 40; i++) {
        const x = rand() * w
        const y = rand() * h
        const r = 80 + rand() * 220
        const c = ctx.createRadialGradient(x, y, 0, x, y, r)
        c.addColorStop(0, rand() < 0.5 ? 'rgba(255,250,240,0.18)' : 'rgba(200,180,155,0.08)')
        c.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = c
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      // a few fine, wandering veins
      ctx.lineCap = 'round'
      for (let v = 0; v < 7; v++) {
        let x = rand() * w
        let y = rand() * h
        const a = rand() * Math.PI * 2
        ctx.strokeStyle = `rgba(150,128,105,${0.12 + rand() * 0.14})`
        ctx.lineWidth = 0.6 + rand() * 1.2
        ctx.beginPath()
        ctx.moveTo(x, y)
        for (let s = 0; s < 40; s++) {
          x += Math.cos(a + (rand() - 0.5) * 1.4) * 18
          y += Math.sin(a + (rand() - 0.5) * 1.4) * 18
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }),
  )

export function creamMarbleTexture(repeatX = 1, repeatY = repeatX) {
  return repeatedCopy('creamMarble', creamMarbleBase, repeatX, repeatY)
}

const blackMarbleBase = () =>
  cached('blackMarble', () =>
    makeTexture(1024, 1024, (ctx, w, h) =>
      paintMarble(ctx, w, h, seeded(7), '#16161a', ['rgba(120,120,130,0.10)', 'rgba(0,0,0,0.3)'], (r) => `rgba(220,215,210,${0.06 + r() * 0.2})`, 26),
    ),
  )

export function blackMarbleTexture(repeat = 1) {
  return repeatedCopy('blackMarble', blackMarbleBase, repeat, repeat)
}

const woodPanelBase = () =>
  cached('woodPanel', () =>
    makeTexture(256, 1024, (ctx, w, h) => {
      const rand = seeded(9)
      ctx.fillStyle = '#3a2a20'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        const x = rand() * w
        ctx.beginPath()
        for (let y = 0; y <= h; y += 16) ctx.lineTo(x + Math.sin(y * 0.01 + i) * 3, y)
        ctx.strokeStyle = rand() > 0.5 ? `rgba(110,80,55,${0.2 + rand() * 0.3})` : `rgba(15,8,4,${0.2 + rand() * 0.3})`
        ctx.lineWidth = 0.6 + rand() * 2
        ctx.stroke()
      }
    }),
  )

export function woodPanelTexture(repeatX = 1) {
  return repeatedCopy('woodPanel', woodPanelBase, repeatX, 1)
}

/* ---------- skylight: daylight sky ---------- */

export const skyTexture = () =>
  cached('sky', () =>
    makeTexture(512, 1024, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#5d93d4')
      g.addColorStop(0.4, '#a9cdee')
      g.addColorStop(0.5, '#ffe2b8')
      g.addColorStop(1, '#ffeacc')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      const rand = seeded(4)
      for (let i = 0; i < 26; i++) {
        const x = rand() * w
        const y = rand() * h * 0.4
        const r = 30 + rand() * 70
        const c = ctx.createRadialGradient(x, y, 0, x, y, r)
        c.addColorStop(0, 'rgba(255,255,255,0.55)')
        c.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = c
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
    }),
  )

/* ---------- classical Tamil heritage motifs ----------
 * Shared shape builders. Each one traces a path; callers either stroke it
 * (gold line-art carvings) or fill it (misty landscape silhouettes).
 */

// Coconut palm: a gently curving ringed trunk under a crown of arching fronds.
function palmTree(ctx, cx, base, h, lean = 0.12, leaflets = true) {
  const topX = cx + h * lean
  const topY = base - h
  ctx.moveTo(cx - h * 0.025, base)
  ctx.quadraticCurveTo(cx + h * lean * 0.2, base - h * 0.5, topX - h * 0.015, topY)
  ctx.moveTo(cx + h * 0.025, base)
  ctx.quadraticCurveTo(cx + h * lean * 0.2 + h * 0.04, base - h * 0.5, topX + h * 0.015, topY)
  if (leaflets) {
    for (let i = 1; i < 12; i++) {
      const t = i / 12
      const x = cx + (topX - cx) * t * t + h * lean * 0.2 * 2 * t * (1 - t)
      const y = base - h * t
      ctx.moveTo(x - h * 0.025, y)
      ctx.lineTo(x + h * 0.025, y)
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9 + (i % 2 ? 0.08 : -0.05)
    const len = h * (0.42 + (i % 3) * 0.05)
    const ex = topX + Math.cos(a) * len
    const ey = topY + Math.sin(a) * len * 0.55 + len * 0.45
    const mx = topX + Math.cos(a) * len * 0.5
    const my = topY + Math.sin(a) * len * 0.75 - len * 0.05
    ctx.moveTo(topX, topY)
    ctx.quadraticCurveTo(mx, my, ex, ey)
    if (!leaflets) continue
    for (let k = 1; k < 9; k++) {
      const t = k / 9
      const px = (1 - t) * (1 - t) * topX + 2 * (1 - t) * t * mx + t * t * ex
      const py = (1 - t) * (1 - t) * topY + 2 * (1 - t) * t * my + t * t * ey
      const l = len * 0.16 * (1 - t * 0.6)
      ctx.moveTo(px, py)
      ctx.lineTo(px + Math.cos(a + 1.2) * l, py + Math.sin(a + 1.2) * l + l * 0.6)
      ctx.moveTo(px, py)
      ctx.lineTo(px + Math.cos(a - 1.2) * l, py + Math.sin(a - 1.2) * l + l * 0.6)
    }
  }
}

function wavesAndHills(ctx, x, y, w, h) {
  for (let layer = 0; layer < 3; layer++) {
    const by = y + h * (0.25 + layer * 0.2)
    ctx.moveTo(x, by)
    for (let k = 0; k <= 4; k++) {
      const px = x + (w / 4) * k
      ctx.quadraticCurveTo(px - w / 8, by - h * (0.22 - layer * 0.04), px, by)
    }
  }
  for (let k = 0; k < 4; k++) {
    const cx = x + w * (0.12 + k * 0.25)
    const cy = y + h * 0.88
    const r = h * 0.08
    ctx.moveTo(cx - r * 2, cy)
    ctx.quadraticCurveTo(cx - r, cy - r * 1.2, cx, cy - r * 0.2)
    ctx.arc(cx + r * 0.4, cy - r * 0.2, r * 0.4, Math.PI, Math.PI * 2.6)
  }
}

function palmLeafManuscript(ctx, cx, cy, w, h) {
  for (let k = 0; k < 3; k++) {
    const yy = cy + k * h * 0.28
    ctx.moveTo(cx - w / 2 + h * 0.12, yy)
    ctx.lineTo(cx + w / 2 - h * 0.12, yy)
    ctx.quadraticCurveTo(cx + w / 2, yy + h * 0.1, cx + w / 2 - h * 0.12, yy + h * 0.2)
    ctx.lineTo(cx - w / 2 + h * 0.12, yy + h * 0.2)
    ctx.quadraticCurveTo(cx - w / 2, yy + h * 0.1, cx - w / 2 + h * 0.12, yy)
  }
  ctx.moveTo(cx - w * 0.3, cy - h * 0.1)
  ctx.lineTo(cx - w * 0.3, cy + h * 0.8)
  ctx.moveTo(cx + w * 0.3, cy - h * 0.1)
  ctx.lineTo(cx + w * 0.3, cy + h * 0.8)
}

function birds(ctx, x, y, w, h, rand, count = 6) {
  for (let i = 0; i < count; i++) {
    const bx = x + rand() * w
    const by = y + rand() * h
    const s = 6 + rand() * 9
    ctx.moveTo(bx - s, by)
    ctx.quadraticCurveTo(bx - s / 2, by - s * 0.6, bx, by)
    ctx.quadraticCurveTo(bx + s / 2, by - s * 0.6, bx + s, by)
  }
}

/* ---------- carved wood columns with gold line art ---------- */

const GOLD_LINE = 'rgba(255, 214, 150, 0.96)'

function woodBase(ctx, w, h, seed, base = '#2e2016') {
  const rand = seeded(seed)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 140; i++) {
    const x = rand() * w
    ctx.beginPath()
    for (let y = 0; y <= h; y += 24) ctx.lineTo(x + Math.sin(y * 0.006 + i) * 4, y)
    ctx.strokeStyle = rand() > 0.5 ? `rgba(110,78,52,${0.15 + rand() * 0.25})` : `rgba(10,5,2,${0.2 + rand() * 0.3})`
    ctx.lineWidth = 0.8 + rand() * 2.4
    ctx.stroke()
  }
}

// A lotus in bloom: layered petals over a band of water.
function lotus(ctx, cx, cy, s) {
  for (const [count, len, spread] of [
    [5, 1, 1],
    [4, 0.78, 0.7],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (i - (count - 1) / 2) * 0.42 * spread
      const tipX = cx + Math.cos(a) * s * len
      const tipY = cy + Math.sin(a) * s * len
      const nx = Math.cos(a + Math.PI / 2) * s * 0.2
      const ny = Math.sin(a + Math.PI / 2) * s * 0.2
      ctx.moveTo(cx, cy)
      ctx.quadraticCurveTo((cx + tipX) / 2 + nx, (cy + tipY) / 2 + ny, tipX, tipY)
      ctx.quadraticCurveTo((cx + tipX) / 2 - nx, (cy + tipY) / 2 - ny, cx, cy)
    }
  }
  ctx.moveTo(cx - s * 0.9, cy + s * 0.12)
  ctx.quadraticCurveTo(cx, cy + s * 0.32, cx + s * 0.9, cy + s * 0.12)
  for (const dx of [-0.75, 0.75]) {
    const lx = cx + dx * s
    ctx.moveTo(lx + s * 0.3, cy + s * 0.3)
    ctx.ellipse(lx, cy + s * 0.3, s * 0.3, s * 0.09, 0, 0, Math.PI * 2)
  }
}

// Kolam: a grid of dots threaded by a continuous looping line.
function kolam(ctx, cx, cy, s) {
  const n = 4
  const step = s / n
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = cx - s / 2 + step * (c + 0.5)
      const y = cy - s / 2 + step * (r + 0.5)
      ctx.moveTo(x + 3, y)
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.moveTo(x + step * 0.42, y)
      ctx.arc(x, y, step * 0.42, 0, Math.PI * 2)
    }
  }
  ctx.moveTo(cx + s * 0.72, cy)
  ctx.arc(cx, cy, s * 0.72, 0, Math.PI * 2)
}

// Front face of a carved column: botanical and geometric line art.
// `variant` 'a': palm tree, kolam, waves; 'b': lotus, kolam, waves.
export function carvingTexture(variant = 'a') {
  return cached(`carving-${variant}`, () => {
    const texture = makeTexture(512, 2048, (ctx, w, h) => {
      woodBase(ctx, w, h, variant === 'a' ? 61 : 62)
      // fine slat grooves down both edges
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'
      ctx.lineWidth = 3
      for (const x of [26, 40, w - 40, w - 26]) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      ctx.save()
      ctx.strokeStyle = GOLD_LINE
      ctx.lineWidth = 3.4
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.shadowColor = 'rgba(255, 190, 110, 0.95)'
      ctx.shadowBlur = 12
      const motif = (draw) => {
        ctx.beginPath()
        draw()
        ctx.stroke()
      }
      if (variant === 'a') {
        motif(() => palmTree(ctx, w * 0.45, 640, 520, 0.1))
        motif(() => kolam(ctx, w / 2, 1060, 300))
        motif(() => wavesAndHills(ctx, 70, 1420, w - 140, 300))
        motif(() => palmLeafManuscript(ctx, w / 2, 1800, 300, 90))
        motif(() => birds(ctx, 90, 80, w - 180, 90, seeded(3), 4))
      } else {
        motif(() => lotus(ctx, w / 2, 560, 200))
        motif(() => kolam(ctx, w / 2, 1060, 300))
        motif(() => wavesAndHills(ctx, 70, 1420, w - 140, 300))
        motif(() => palmLeafManuscript(ctx, w / 2, 1800, 300, 90))
      }
      ctx.restore()
    })
    return texture
  })
}

// Vertical slatted dark-wood bays on the upper walls.
export const slatTexture = () =>
  cached('slats', () =>
    makeTexture(512, 512, (ctx, w, h) => {
      woodBase(ctx, w, h, 71, '#3a281b')
      for (let x = 0; x < w; x += 32) {
        const g = ctx.createLinearGradient(x, 0, x + 32, 0)
        g.addColorStop(0, 'rgba(0,0,0,0.55)')
        g.addColorStop(0.18, 'rgba(0,0,0,0)')
        g.addColorStop(0.8, 'rgba(255,220,170,0.06)')
        g.addColorStop(1, 'rgba(0,0,0,0.35)')
        ctx.fillStyle = g
        ctx.fillRect(x, 0, 32, h)
      }
    }),
  )

// Dark fluted wood for the balcony niches: rounded vertical ribs on a
// #1f140e base, each with a shadowed groove and a soft warm highlight.
export const flutedWoodTexture = () =>
  cached('fluted', () =>
    makeTexture(512, 512, (ctx, w, h) => {
      woodBase(ctx, w, h, 73, '#1f140e')
      const rib = 24
      for (let x = 0; x < w; x += rib) {
        const g = ctx.createLinearGradient(x, 0, x + rib, 0)
        g.addColorStop(0, 'rgba(0,0,0,0.75)')
        g.addColorStop(0.14, 'rgba(0,0,0,0.25)')
        g.addColorStop(0.42, 'rgba(255,200,140,0.16)')
        g.addColorStop(0.62, 'rgba(255,214,160,0.08)')
        g.addColorStop(0.9, 'rgba(0,0,0,0.3)')
        g.addColorStop(1, 'rgba(0,0,0,0.75)')
        ctx.fillStyle = g
        ctx.fillRect(x, 0, rib, h)
      }
    }),
  )

/* ---------- ground-floor wall: marble slabs and teak columns ---------- */

// Four tall cream Italian-marble slabs side by side (one texture repeat ≈
// 5.2 m × 6 m of wall), with soft diagonal veining, thin vertical gold joints
// between slabs and a warm wash of LED light along the top.
export const marbleSlabWallTexture = () =>
  cached('marbleSlabWall', () => {
    const texture = makeTexture(1040, 1200, (ctx, w, h) => {
      const rand = seeded(29)
      const slab = w / 4
      for (let s = 0; s < 4; s++) {
        const x0 = s * slab
        ctx.save()
        ctx.beginPath()
        ctx.rect(x0, 0, slab, h)
        ctx.clip()
        const g = ctx.createLinearGradient(x0, 0, x0 + slab, h)
        g.addColorStop(0, '#efe0c4')
        g.addColorStop(0.5, '#e9d8b9')
        g.addColorStop(1, '#eddcc0')
        ctx.fillStyle = g
        ctx.fillRect(x0, 0, slab, h)
        for (let i = 0; i < 14; i++) {
          const cx = x0 + rand() * slab
          const cy = rand() * h
          const r = 60 + rand() * 180
          const c = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
          c.addColorStop(0, rand() < 0.5 ? 'rgba(255,248,232,0.22)' : 'rgba(190,160,120,0.1)')
          c.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = c
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
        }
        // diagonal veins running down to the right, as in the reference
        ctx.lineCap = 'round'
        for (let v = 0; v < 4; v++) {
          let x = x0 + rand() * slab * 0.6
          let y = rand() * h * 0.5
          const a = 0.85 + rand() * 0.35
          ctx.strokeStyle = `rgba(160,128,90,${0.18 + rand() * 0.2})`
          ctx.lineWidth = 0.8 + rand() * 1.4
          ctx.beginPath()
          ctx.moveTo(x, y)
          for (let k = 0; k < 46; k++) {
            x += Math.cos(a + (rand() - 0.5) * 0.9) * 14
            y += Math.sin(a + (rand() - 0.5) * 0.9) * 14
            ctx.lineTo(x, y)
            if (rand() < 0.06) {
              ctx.moveTo(x, y)
              ctx.lineTo(x + (rand() - 0.3) * 40, y + rand() * 30)
              ctx.moveTo(x, y)
            }
          }
          ctx.stroke()
        }
        ctx.restore()
        // gold joint on the slab's right edge
        const j = ctx.createLinearGradient(x0 + slab - 4, 0, x0 + slab, 0)
        j.addColorStop(0, '#8a6430')
        j.addColorStop(0.5, '#f0cf86')
        j.addColorStop(1, '#8a6430')
        ctx.fillStyle = j
        ctx.fillRect(x0 + slab - 4, 0, 4, h)
      }
      // warm LED wash from the top strip
      const top = ctx.createLinearGradient(0, 0, 0, h * 0.28)
      top.addColorStop(0, 'rgba(255,196,110,0.55)')
      top.addColorStop(1, 'rgba(255,196,110,0)')
      ctx.fillStyle = top
      ctx.fillRect(0, 0, w, h * 0.28)
    })
    texture.wrapS = THREE.RepeatWrapping
    return texture
  })

// A dark fluted teak column face: deep ribs on either side of a smooth
// central plank carrying a brass lotus with linear geometric flourishes
// (the decor 1 motif). Drawn for a 0.95 m × 6 m column.
export const teakLotusColumnTexture = () =>
  cached('teakLotusColumn', () =>
    makeTexture(256, 1620, (ctx, w, h) => {
      woodBase(ctx, w, h, 83, '#3a2414')
      const plank = { x: w * 0.3, w: w * 0.4 }
      // fluted ribs on both sides of the plank
      const ribs = (x0, x1) => {
        const rib = 14
        for (let x = x0; x < x1; x += rib) {
          const g = ctx.createLinearGradient(x, 0, x + rib, 0)
          g.addColorStop(0, 'rgba(0,0,0,0.7)')
          g.addColorStop(0.35, 'rgba(255,190,120,0.14)')
          g.addColorStop(0.65, 'rgba(255,190,120,0.06)')
          g.addColorStop(1, 'rgba(0,0,0,0.7)')
          ctx.fillStyle = g
          ctx.fillRect(x, 0, rib, h)
        }
      }
      ribs(0, plank.x)
      ribs(plank.x + plank.w, w)
      // the plank, a shade warmer, edged in brass
      ctx.fillStyle = 'rgba(120,70,30,0.35)'
      ctx.fillRect(plank.x, 0, plank.w, h)
      ctx.fillStyle = '#c99a52'
      ctx.fillRect(plank.x - 2, 0, 3, h)
      ctx.fillRect(plank.x + plank.w - 1, 0, 3, h)

      // brass motif centred at eye height (~1.7 m of 6 m)
      const cx = w / 2
      const cy = h * (1 - 1.7 / 6)
      ctx.save()
      ctx.strokeStyle = GOLD_LINE
      ctx.fillStyle = GOLD_LINE
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.shadowColor = 'rgba(255,190,110,0.8)'
      ctx.shadowBlur = 6
      ctx.lineWidth = 3.4
      ctx.beginPath()
      lotus(ctx, cx, cy, 50)
      ctx.stroke()
      // a curled base under the lotus
      ctx.beginPath()
      ctx.moveTo(cx - 38, cy + 14)
      ctx.quadraticCurveTo(cx, cy + 38, cx + 38, cy + 14)
      ctx.moveTo(cx - 20, cy + 34)
      ctx.quadraticCurveTo(cx, cy + 46, cx + 20, cy + 34)
      ctx.stroke()
      // linear flourishes: three rising lines with a spear tip, three falling
      ctx.lineWidth = 2.4
      const tip = (x, y, dir) => {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x - 7, y + dir * 14)
        ctx.lineTo(x, y + dir * 8)
        ctx.lineTo(x + 7, y + dir * 14)
        ctx.closePath()
        ctx.fill()
      }
      for (const [dx, len] of [[0, 300], [-14, 220], [14, 220]]) {
        ctx.beginPath()
        ctx.moveTo(cx + dx, cy - 44)
        ctx.lineTo(cx + dx, cy - 44 - len)
        ctx.stroke()
        if (!dx) tip(cx, cy - 44 - len - 10, 1)
        ctx.beginPath()
        ctx.moveTo(cx + dx, cy + 50)
        ctx.lineTo(cx + dx, cy + 50 + len * 0.9)
        ctx.stroke()
        if (!dx) tip(cx, cy + 50 + len * 0.9 + 10, -1)
      }
      ctx.restore()
    }),
  )

/* ---------- the Books room's grand walnut shelf ---------- */

// A spiral curl, the basic stroke of the gold scrollwork.
function curl(ctx, x, y, r, dir = 1, turns = 1.6) {
  ctx.moveTo(x, y)
  const steps = 40
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const a = dir * t * turns * Math.PI * 2
    const rr = r * (1 - t * 0.85)
    ctx.lineTo(x + Math.sin(a) * rr * dir, y - (1 - Math.cos(a)) * rr)
  }
}

const goldStroke = (ctx, width = 3, blur = 10) => {
  ctx.strokeStyle = GOLD_LINE
  ctx.fillStyle = GOLD_LINE
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowColor = 'rgba(255,190,100,0.9)'
  ctx.shadowBlur = blur
}

// The illuminated header board: dark walnut inside a double gold frame with
// scrolled corners, gold serif English over glowing Tamil. Cached per text.
export function shelfHeaderTexture(en, ta) {
  return cached(`shelfHeader-${en}-${ta}`, () =>
    makeTexture(1400, 380, (ctx, w, h) => {
      woodBase(ctx, w, h, 87, '#2a1a10')
      ctx.save()
      goldStroke(ctx, 4, 14)
      ctx.strokeRect(18, 18, w - 36, h - 36)
      ctx.lineWidth = 2
      ctx.strokeRect(34, 34, w - 68, h - 68)
      // scrolled corners
      for (const [x, y, sx, sy] of [
        [34, 34, 1, 1],
        [w - 34, 34, -1, 1],
        [34, h - 34, 1, -1],
        [w - 34, h - 34, -1, -1],
      ]) {
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(sx, sy)
        ctx.lineWidth = 3
        ctx.beginPath()
        curl(ctx, 60, 22, 26, -1)
        curl(ctx, 22, 60, 20, 1)
        ctx.moveTo(14, 14)
        ctx.quadraticCurveTo(60, 10, 96, 24)
        ctx.moveTo(14, 14)
        ctx.quadraticCurveTo(10, 60, 24, 96)
        ctx.stroke()
        ctx.restore()
      }
      ctx.restore()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // `font` contains {s}, replaced by the size; shrinks until the text fits
      const fit = (text, font, size, max) => {
        let s = size
        do {
          ctx.font = font.replace('{s}', s)
          s -= 2
        } while (ctx.measureText(text).width > max && s > 14)
      }
      ctx.save()
      ctx.shadowColor = '#ffb45c'
      ctx.shadowBlur = 22
      const g = ctx.createLinearGradient(0, 80, 0, 200)
      g.addColorStop(0, '#fff0c8')
      g.addColorStop(1, '#f2c070')
      ctx.fillStyle = g
      if ('letterSpacing' in ctx) ctx.letterSpacing = '6px'
      fit(en, '600 {s}px Cinzel, "Times New Roman", serif', 96, w * 0.8)
      ctx.fillText(en, w / 2, h * 0.4)
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
      ctx.fillStyle = '#ffd896'
      fit(ta, `600 {s}px ${FONT.tamil}`, 70, w * 0.6)
      ctx.fillText(ta, w / 2, h * 0.72)
      ctx.restore()
    }),
  )
}

// Just the header's lettering on a transparent background, styled like the
// Books room reference: cream serif English over Tamil, with a warm glow.
export function shelfHeaderTextTexture(en, ta) {
  return cached(`shelfHeaderText-${en}-${ta}`, () =>
    makeTexture(1408, 336, (ctx, w, h) => {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const fit = (text, font, size, max) => {
        let s = size
        do ctx.font = font.replace('{s}', s--)
        while (ctx.measureText(text).width > max && s > 14)
      }
      ctx.shadowColor = 'rgba(255,160,60,0.95)'
      ctx.shadowBlur = 24
      ctx.fillStyle = '#fff2da'
      if ('letterSpacing' in ctx) ctx.letterSpacing = '4px'
      fit(en, '600 {s}px Cinzel, "Times New Roman", serif', 112, w * 0.96)
      ctx.fillText(en, w / 2, h * 0.3)
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
      fit(ta, `600 {s}px ${FONT.tamil}`, 104, w * 0.6)
      ctx.fillText(ta, w / 2, h * 0.74)
    }),
  )
}

// A gold lotus on a scrolling vine, for the header band (transparent).
export const lotusFlourishTexture = () =>
  cached('lotusFlourish', () =>
    makeTexture(1024, 320, (ctx, w, h) => {
      goldStroke(ctx, 4, 12)
      const cx = w / 2
      const base = h * 0.78
      ctx.beginPath()
      lotus(ctx, cx, base - 60, 74)
      ctx.stroke()
      ctx.beginPath()
      for (const s of [-1, 1]) {
        ctx.moveTo(cx + s * 40, base - 6)
        ctx.bezierCurveTo(cx + s * 160, base + 20, cx + s * 260, base - 40, cx + s * 380, base - 10)
        curl(ctx, cx + s * 380, base - 10, 34, s)
        ctx.moveTo(cx + s * 170, base + 6)
        curl(ctx, cx + s * 170, base + 6, 26, -s)
        ctx.moveTo(cx + s * 280, base - 22)
        curl(ctx, cx + s * 280, base - 22, 20, s)
      }
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx - 60, base + 2)
      ctx.quadraticCurveTo(cx, base + 30, cx + 60, base + 2)
      ctx.stroke()
    }),
  )

// A dark walnut side pillar: grooved edges and two gold lotus emblems with a
// chain of diamonds between them (for a 0.6 m × 5.9 m pillar).
export const lotusPillarTexture = () =>
  cached('lotusPillar', () =>
    makeTexture(256, 2520, (ctx, w, h) => {
      woodBase(ctx, w, h, 89, '#2b1a0f')
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      for (const x of [18, 30, w - 30, w - 18]) ctx.fillRect(x, 0, 3, h)
      ctx.save()
      goldStroke(ctx, 3.4, 10)
      const emblem = (cy) => {
        ctx.beginPath()
        lotus(ctx, w / 2, cy, 86)
        ctx.moveTo(w / 2 - 70, cy + 24)
        ctx.quadraticCurveTo(w / 2, cy + 60, w / 2 + 70, cy + 24)
        curl(ctx, w / 2 - 70, cy + 24, 20, 1)
        ctx.moveTo(w / 2 + 70, cy + 24)
        curl(ctx, w / 2 + 70, cy + 24, 20, -1)
        // spire above and below
        ctx.moveTo(w / 2, cy - 118)
        ctx.lineTo(w / 2, cy - 190)
        ctx.moveTo(w / 2, cy + 66)
        ctx.lineTo(w / 2, cy + 140)
        ctx.stroke()
      }
      emblem(h * 0.22)
      emblem(h * 0.62)
      const diamond = (cy, s) => {
        ctx.beginPath()
        ctx.moveTo(w / 2, cy - s)
        ctx.lineTo(w / 2 + s * 0.7, cy)
        ctx.lineTo(w / 2, cy + s)
        ctx.lineTo(w / 2 - s * 0.7, cy)
        ctx.closePath()
        ctx.stroke()
      }
      for (const cy of [h * 0.37, h * 0.42, h * 0.47, h * 0.8, h * 0.86, h * 0.92]) diamond(cy, 22)
      ctx.restore()
    }),
  )

// A gold corner bracket with a curl, for the shelf ends and top corners.
export const goldBracketTexture = () =>
  cached('goldBracket', () =>
    makeTexture(256, 256, (ctx, w) => {
      goldStroke(ctx, 6, 10)
      ctx.beginPath()
      ctx.moveTo(20, 20)
      ctx.lineTo(w - 20, 20)
      ctx.moveTo(20, 20)
      ctx.lineTo(20, w - 20)
      ctx.moveTo(20, 20)
      ctx.quadraticCurveTo(120, 40, 170, 110)
      curl(ctx, 170, 110, 40, -1, 1.3)
      ctx.moveTo(60, 20)
      ctx.quadraticCurveTo(70, 90, 40, 150)
      ctx.stroke()
    }),
  )

/* ---------- heritage landscape murals ---------- */

// A misty natural panorama: layered hills, palms, a river with an arched
// stone bridge and reflections, and birds.
function paintLandscape(ctx, x0, y0, w, h, rand, tones) {
  const horizon = y0 + h * 0.58
  const layer = (draw, fill) => {
    ctx.beginPath()
    draw()
    ctx.fillStyle = fill
    ctx.fill()
  }
  // far mountains
  for (let l = 0; l < 3; l++) {
    const base = horizon - h * (0.06 - l * 0.03)
    layer(() => {
      ctx.moveTo(x0, base)
      let yy = base - h * 0.12
      for (let x = x0; x <= x0 + w; x += w / 60) {
        yy += (rand() - 0.5) * h * 0.06
        yy = Math.min(Math.max(yy, base - h * (0.3 - l * 0.05)), base - h * 0.04)
        ctx.lineTo(x, yy)
      }
      ctx.lineTo(x0 + w, base)
      ctx.closePath()
    }, tones.mountains[l])
  }
  // nearer rolling hills
  layer(() => {
    ctx.moveTo(x0, horizon + h * 0.02)
    for (let x = x0; x <= x0 + w; x += w / 12) {
      ctx.quadraticCurveTo(x + w / 24, horizon - h * (0.05 + rand() * 0.06), x + w / 12, horizon + h * 0.02)
    }
    ctx.lineTo(x0 + w, horizon + h * 0.06)
    ctx.lineTo(x0, horizon + h * 0.06)
    ctx.closePath()
  }, tones.mountains[2])
  // palms, in two depths; the near ones get leaflets on their fronds
  for (let i = 0; i < Math.round(w / (h * 0.2)); i++) {
    const near = rand() < 0.4
    const px = x0 + rand() * w
    const ph = h * (near ? 0.3 + rand() * 0.12 : 0.14 + rand() * 0.08)
    ctx.beginPath()
    palmTree(ctx, px, horizon + (near ? h * 0.05 : 0), ph, (rand() - 0.5) * 0.3, near)
    ctx.strokeStyle = near ? tones.nearPalm : tones.farPalm
    ctx.lineWidth = near ? Math.max(2, h * 0.005) : Math.max(1.5, h * 0.004)
    ctx.stroke()
  }
  // river with an arched stone bridge
  const water = ctx.createLinearGradient(0, horizon, 0, y0 + h)
  water.addColorStop(0, tones.waterTop)
  water.addColorStop(1, tones.waterBottom)
  ctx.fillStyle = water
  ctx.fillRect(x0, horizon + h * 0.05, w, h * 0.37)
  ctx.save()
  ctx.globalAlpha = 0.25
  ctx.translate(0, (horizon + h * 0.05) * 2)
  ctx.scale(1, -1)
  ctx.drawImage(ctx.canvas, x0, horizon + h * 0.05 - h * 0.3, w, h * 0.3, x0, horizon + h * 0.05 - h * 0.3, w, h * 0.3)
  ctx.restore()
  const bx = x0 + w * (0.55 + rand() * 0.2)
  const bw = w * 0.16
  // stone body with arches cut out (reverse winding makes the holes)
  layer(() => {
    const top = horizon + h * 0.015
    const bottom = horizon + h * 0.11
    ctx.rect(bx - bw / 2, top, bw, bottom - top)
    const span = bw / 5
    for (let k = 0; k < 5; k++) {
      const ax = bx - bw / 2 + span * (k + 0.5)
      const r = span * 0.38
      ctx.moveTo(ax + r, bottom)
      ctx.lineTo(ax + r, top + (bottom - top) * 0.45 + r * 0.3)
      ctx.arc(ax, top + (bottom - top) * 0.45 + r * 0.3, r, 0, Math.PI, true)
      ctx.lineTo(ax - r, bottom)
      ctx.closePath()
    }
  }, tones.temples)
  // soft mist drifting through the temples
  for (let k = 0; k < 2; k++) {
    const my = horizon - h * 0.08 + k * h * 0.07
    const g = ctx.createLinearGradient(0, my - h * 0.05, 0, my + h * 0.05)
    g.addColorStop(0, 'rgba(255,248,236,0)')
    g.addColorStop(0.5, tones.mist)
    g.addColorStop(1, 'rgba(255,248,236,0)')
    ctx.fillStyle = g
    ctx.fillRect(x0, my - h * 0.05, w, h * 0.1)
  }
  ctx.beginPath()
  birds(ctx, x0, y0 + h * 0.1, w, h * 0.25, rand, Math.round(w / 180))
  ctx.strokeStyle = tones.temples
  ctx.lineWidth = 2
  ctx.stroke()
}

const GOLDEN = {
  mountains: ['rgba(214,196,190,0.75)', 'rgba(196,170,160,0.8)', 'rgba(170,140,124,0.85)'],
  temples: 'rgba(138,104,80,0.88)',
  farPalm: 'rgba(122,110,80,0.75)',
  nearPalm: 'rgba(70,72,44,0.92)',
  waterTop: 'rgba(240,214,176,0.92)',
  waterBottom: 'rgba(250,234,206,0.95)',
  mist: 'rgba(255,238,214,0.45)',
}

// The tall back-wall panorama: open sky, clouds and sun above the landscape.
// Its 2.3 : 1 shape matches the curved window (≈27 m wide, ≈12 m tall).
export const panoramaTexture = () =>
  cached('panorama', () =>
    makeTexture(3072, 1344, (ctx, w, h) => {
      const rand = seeded(91)
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75)
      sky.addColorStop(0, '#6aa2dc')
      sky.addColorStop(0.45, '#a9cdee')
      sky.addColorStop(0.8, '#ffd9a8')
      sky.addColorStop(1, '#ffe7c4')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)
      const sun = ctx.createRadialGradient(w / 2, h * 0.68, 0, w / 2, h * 0.68, w * 0.45)
      sun.addColorStop(0, 'rgba(255,248,220,0.95)')
      sun.addColorStop(0.25, 'rgba(255,220,160,0.5)')
      sun.addColorStop(1, 'rgba(255,220,160,0)')
      ctx.fillStyle = sun
      ctx.fillRect(0, 0, w, h)
      // long, soft cloud banks
      for (let i = 0; i < 26; i++) {
        const x = rand() * w
        const y = h * (0.1 + rand() * 0.32)
        const r = 60 + rand() * 120
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(3, 0.6)
        const c = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
        c.addColorStop(0, 'rgba(255,250,244,0.5)')
        c.addColorStop(1, 'rgba(255,250,244,0)')
        ctx.fillStyle = c
        ctx.fillRect(-r, -r, r * 2, r * 2)
        ctx.restore()
      }
      paintLandscape(ctx, 0, h * 0.34, w, h * 0.66, rand, GOLDEN)
    }),
  )

// Sunburst rays behind the floating book.
export const burstTexture = () =>
  cached('burst', () =>
    makeTexture(512, 512, (ctx, w) => {
      ctx.translate(w / 2, w / 2)
      const rand = seeded(13)
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2 + rand() * 0.05
        const len = w * (0.3 + rand() * 0.2)
        const spread = 0.025 + rand() * 0.03
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len)
        g.addColorStop(0, 'rgba(255,240,210,0.55)')
        g.addColorStop(1, 'rgba(255,240,210,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(a - spread) * len, Math.sin(a - spread) * len)
        ctx.lineTo(Math.cos(a + spread) * len, Math.sin(a + spread) * len)
        ctx.fill()
      }
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.3)
      core.addColorStop(0, 'rgba(255,250,235,1)')
      core.addColorStop(0.3, 'rgba(255,230,180,0.6)')
      core.addColorStop(1, 'rgba(255,230,180,0)')
      ctx.fillStyle = core
      ctx.fillRect(-w / 2, -w / 2, w, w)
    }),
  )

/* ---------- display screens ---------- */

// A conference hall seen from the back: stage screen, lights and audience.
export const newsScreenTexture = () =>
  cached('news', () =>
    makeTexture(800, 500, (ctx, w, h) => {
      const rand = seeded(31)
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#20307a')
      bg.addColorStop(1, '#0b1030')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      for (const x of [w * 0.2, w * 0.8]) {
        const beam = ctx.createLinearGradient(0, 0, 0, h * 0.7)
        beam.addColorStop(0, 'rgba(180,200,255,0.35)')
        beam.addColorStop(1, 'rgba(180,200,255,0)')
        ctx.fillStyle = beam
        ctx.beginPath()
        ctx.moveTo(x - 10, 0)
        ctx.lineTo(x + 60, h * 0.7)
        ctx.lineTo(x - 80, h * 0.7)
        ctx.fill()
      }
      const scr = ctx.createLinearGradient(0, h * 0.12, 0, h * 0.42)
      scr.addColorStop(0, '#f2f6ff')
      scr.addColorStop(1, '#8fb0ff')
      ctx.fillStyle = scr
      ctx.fillRect(w * 0.3, h * 0.12, w * 0.4, h * 0.3)
      ctx.fillStyle = '#3c4aa8'
      ctx.fillRect(w * 0.18, h * 0.46, w * 0.64, h * 0.03)
      for (let row = 0; row < 7; row++) {
        const n = 18 + row * 3
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = `rgba(${10 + rand() * 30},${12 + rand() * 20},${40 + rand() * 30},1)`
          ctx.beginPath()
          ctx.arc((w / n) * (i + 0.5) + (rand() - 0.5) * 6, h * 0.58 + row * 30, 9 + row * 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }),
  )

/* ---------- neon door signs ---------- */

export function doorSignTexture(en, ta) {
  return makeTexture(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const glowText = (text, y, font, color, blur) => {
      ctx.font = font
      ctx.shadowColor = color
      ctx.shadowBlur = blur
      ctx.fillStyle = color
      ctx.fillText(text, w / 2, y)
      ctx.shadowBlur = blur / 3
      ctx.fillStyle = '#fffaf0'
      ctx.fillText(text, w / 2, y)
    }
    let size = 64
    ctx.font = `600 ${size}px ${FONT.sans}`
    if ('letterSpacing' in ctx) ctx.letterSpacing = '6px'
    while (ctx.measureText(en).width > w * 0.92 && size > 30) {
      size -= 2
      ctx.font = `600 ${size}px ${FONT.sans}`
    }
    glowText(en, h * 0.36, `600 ${size}px ${FONT.sans}`, '#ffc46e', 26)
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
    glowText(ta, h * 0.76, `600 44px ${FONT.tamil}`, '#7fd6ff', 20)
  })
}

/* ---------- foliage ---------- */

export const leafTexture = () =>
  cached('leaf', () =>
    makeTexture(128, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0)
      g.addColorStop(0, '#2b4a22')
      g.addColorStop(0.5, '#5c8a3c')
      g.addColorStop(1, '#2b4a22')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(w / 2, 4)
      ctx.quadraticCurveTo(w * 1.05, h * 0.45, w / 2, h - 4)
      ctx.quadraticCurveTo(-w * 0.05, h * 0.45, w / 2, 4)
      ctx.fill()
      ctx.strokeStyle = 'rgba(190,220,140,0.5)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(w / 2, 8)
      ctx.lineTo(w / 2, h - 8)
      ctx.stroke()
    }),
  )

// A palm frond: a curved midrib with paired leaflets, on transparency.
export const frondTexture = () =>
  cached('frond', () =>
    makeTexture(128, 512, (ctx, w, h) => {
      ctx.strokeStyle = '#5b7a33'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(w / 2, h)
      ctx.quadraticCurveTo(w * 0.52, h * 0.5, w / 2, 4)
      ctx.stroke()
      for (let i = 0; i < 26; i++) {
        const t = i / 26
        const y = h - t * (h - 10)
        const len = w * 0.48 * Math.sin(Math.PI * (0.15 + t * 0.85))
        for (const s of [-1, 1]) {
          const g = ctx.createLinearGradient(w / 2, y, w / 2 + s * len, y - len * 0.5)
          g.addColorStop(0, '#2f5a22')
          g.addColorStop(1, '#6f9a45')
          ctx.strokeStyle = g
          ctx.lineWidth = 5 - t * 2
          ctx.beginPath()
          ctx.moveTo(w / 2, y)
          ctx.quadraticCurveTo(w / 2 + s * len * 0.5, y - len * 0.35, w / 2 + s * len, y - len * 0.45)
          ctx.stroke()
        }
      }
    }),
  )

/* ---------- open book pages ---------- */

function paintMountains(ctx, x, y, w, h, rand) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  const sky = ctx.createLinearGradient(0, y, 0, y + h)
  sky.addColorStop(0, '#c9d6e6')
  sky.addColorStop(1, '#eef0ee')
  ctx.fillStyle = sky
  ctx.fillRect(x, y, w, h)
  for (let layer = 0; layer < 4; layer++) {
    const base = y + h * (0.35 + layer * 0.17)
    const tone = 130 - layer * 25
    ctx.fillStyle = `rgb(${tone - 15},${tone},${tone - 5})`
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    let yy = base
    for (let xx = x; xx <= x + w; xx += 8) {
      yy += (rand() - 0.5) * 20
      yy = Math.min(Math.max(yy, base - h * 0.25), base + h * 0.08)
      ctx.lineTo(xx, yy)
    }
    ctx.lineTo(x + w, y + h)
    ctx.fill()
    ctx.fillStyle = 'rgba(240,240,236,0.45)'
    ctx.fillRect(x, base, w, h * 0.06)
  }
  ctx.restore()
}

// The open book's spread, painted as one 1024 × 700 canvas so the "CICT"
// title and its captions sit centred across both pages; each page then takes
// its half. Below the title: manuscript lines and a landscape on the left,
// a landscape and Tirukkuṟaḷ 1 on the right.
const SERIF = 'Cinzel, "Times New Roman", serif'

const bookSpread = () =>
  cached('bookSpread', () => {
    const W = 1024
    const H = 700
    const page = W / 2
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#fbf7ee')
    bg.addColorStop(1, '#ede4d2')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // header: gold serif title with the institute's name in English and Tamil
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    const gold = ctx.createLinearGradient(0, 30, 0, 112)
    gold.addColorStop(0, '#d9a843')
    gold.addColorStop(0.55, '#a06c1c')
    gold.addColorStop(1, '#7a5012')
    ctx.save()
    ctx.shadowColor = 'rgba(150,100,30,0.35)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 2
    ctx.fillStyle = gold
    ctx.font = `600 92px ${SERIF}` // index.html loads Cinzel 500 and 600
    if ('letterSpacing' in ctx) ctx.letterSpacing = '18px'
    ctx.fillText('CICT', W / 2 + 9, 110) // letter spacing trails the last letter; shift back to centre
    ctx.restore()
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
    ctx.fillStyle = '#9a6f2c'
    ctx.fillRect(W / 2 - 200, 126, 400, 3)
    ctx.fillStyle = '#3e2a16'
    ctx.font = `600 34px ${SERIF}`
    ctx.fillText('Central Institute of Classical Tamil', W / 2, 170)
    ctx.font = `700 29px ${FONT.tamil}`
    ctx.fillText('செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', W / 2, 212)

    // left page
    const lr = seeded(31)
    ctx.fillStyle = 'rgba(80,70,60,0.55)'
    for (let y = 250; y < 330; y += 15) ctx.fillRect(60, y, (page - 120) * (0.6 + lr() * 0.4), 3)
    paintMountains(ctx, 60, 350, page - 120, 190, lr)
    ctx.fillStyle = 'rgba(80,70,60,0.55)'
    for (let y = 565; y < H - 50; y += 15) ctx.fillRect(60, y, (page - 120) * (0.6 + lr() * 0.4), 3)

    // right page
    const rr = seeded(32)
    paintMountains(ctx, page + 50, 245, page - 100, 290, rr)
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(70,55,40,0.85)'
    ctx.font = `700 26px ${FONT.tamil}`
    ctx.fillText('அகர முதல எழுத்தெல்லாம்', page + page / 2, 585)
    ctx.fillText('ஆதி பகவன் முதற்றே உலகு', page + page / 2, 622)
    ctx.font = `500 18px ${FONT.tamil}`
    ctx.fillText('— திருக்குறள் 1 —', page + page / 2, 656)

    // soft shadow in the gutter on both sides of the spine
    for (const [x0, x1] of [
      [page, page - 80],
      [page, page + 80],
    ]) {
      const g = ctx.createLinearGradient(x0, 0, x1, 0)
      g.addColorStop(0, 'rgba(60,40,20,0.3)')
      g.addColorStop(1, 'rgba(60,40,20,0)')
      ctx.fillStyle = g
      ctx.fillRect(Math.min(x0, x1), 0, 80, H)
    }
    return canvas
  })

export function bookPageTexture(side) {
  const spread = bookSpread()
  return makeTexture(spread.width / 2, spread.height, (ctx, w, h) => {
    ctx.drawImage(spread, side === 'left' ? 0 : w, 0, w, h, 0, 0, w, h)
  })
}

// A blank-ish page for the sheet that turns when the book is clicked.
export const turningPageTexture = () =>
  cached('turnPage', () =>
    makeTexture(256, 350, (ctx, w, h) => {
      const rand = seeded(55)
      ctx.fillStyle = '#f8f2e6'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(80,70,60,0.45)'
      for (let y = 30; y < h - 30; y += 9) ctx.fillRect(28, y, (w - 56) * (0.6 + rand() * 0.4), 2)
    }),
  )

/* ---------- labels, cards and room surfaces ---------- */

export function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

// A crisp label: English on top, Tamil beneath, on a dark bronze plate.
function paintLabel(en, ta, { width = 1024, height = 256, plate = 'rgba(28,20,14,0.92)', accent = '#ffc87a' } = {}) {
  return makeTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = plate
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, h * 0.12)
    ctx.fill()
    ctx.strokeStyle = accent
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let size = Math.round(h * 0.3)
    ctx.font = `600 ${size}px ${FONT.sans}`
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px'
    while (ctx.measureText(en.toUpperCase()).width > w * 0.88 && size > 18) {
      size -= 2
      ctx.font = `600 ${size}px ${FONT.sans}`
    }
    ctx.shadowColor = accent
    ctx.shadowBlur = 14
    ctx.fillStyle = '#fff7e8'
    ctx.fillText(en.toUpperCase(), w / 2, h * 0.38)
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
    ctx.shadowBlur = 0
    let tsize = Math.round(h * 0.2)
    ctx.font = `600 ${tsize}px ${FONT.tamil}`
    while (ctx.measureText(ta).width > w * 0.88 && tsize > 14) {
      tsize -= 2
      ctx.font = `600 ${tsize}px ${FONT.tamil}`
    }
    ctx.fillStyle = accent
    ctx.fillText(ta, w / 2, h * 0.72)
  })
}

// A text card for timeline and event walls: date, title and a short text.
function paintCard({ date, title, text, tag }, { light = true } = {}) {
  return makeTexture(768, 512, (ctx, w, h) => {
    ctx.fillStyle = light ? '#fbf8f2' : '#1d1611'
    ctx.beginPath()
    ctx.roundRect(6, 6, w - 12, h - 12, 26)
    ctx.fill()
    ctx.strokeStyle = '#c9a46a'
    ctx.lineWidth = 4
    ctx.stroke()
    const ink = light ? '#2a2018' : '#fbf3e4'
    ctx.fillStyle = '#b98a43'
    ctx.font = `600 34px ${FONT.sans}`
    ctx.fillText(date ?? '', 48, 78)
    if (tag) {
      ctx.font = `500 24px ${FONT.sans}`
      ctx.textAlign = 'right'
      ctx.fillText(tag.toUpperCase(), w - 48, 76)
      ctx.textAlign = 'left'
    }
    ctx.fillStyle = ink
    ctx.font = `600 40px ${FONT.sans}`
    wrapLines(ctx, title, w - 96).slice(0, 2).forEach((l, i) => ctx.fillText(l, 48, 150 + i * 48))
    ctx.fillStyle = light ? 'rgba(42,32,24,0.75)' : 'rgba(251,243,228,0.75)'
    ctx.font = `400 27px ${FONT.sans}`
    wrapLines(ctx, text, w - 96).slice(0, 6).forEach((l, i) => ctx.fillText(l, 48, 260 + i * 36))
  })
}

// Ribbed acoustic wall panels in warm fabric tones.
export const acousticTexture = () =>
  cached('acoustic', () => {
    const texture = makeTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#4a3a2e'
      ctx.fillRect(0, 0, w, h)
      for (let x = 0; x < w; x += 32) {
        const g = ctx.createLinearGradient(x, 0, x + 32, 0)
        g.addColorStop(0, 'rgba(0,0,0,0.45)')
        g.addColorStop(0.3, 'rgba(255,220,180,0.08)')
        g.addColorStop(0.7, 'rgba(255,220,180,0.04)')
        g.addColorStop(1, 'rgba(0,0,0,0.35)')
        ctx.fillStyle = g
        ctx.fillRect(x, 0, 32, h)
      }
    })
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    return texture
  })

// Packs book covers into one texture so a whole shelf of books can be drawn
// as a single instanced mesh. Resolves to { texture, rects } where rects[i]
// is [u, v, uScale, vScale] for cover i (null if that image failed to load).
export function buildCoverAtlas(urls, { cell = [160, 224], size = 2048 } = {}) {
  const cols = Math.floor(size / cell[0])
  const rows = Math.ceil(urls.length / cols)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = Math.min(size * 2, rows * cell[1])
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#3a2a1e'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const load = (url) =>
    new Promise((resolve) => {
      if (!url) return resolve(null)
      // a cover painted rather than loaded: (ctx, x, y, w, h) => void
      if (typeof url === 'function') return resolve({ draw: url })
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = url
    })
  return Promise.all(urls.map(load)).then((images) => {
    const rects = images.map((img, i) => {
      const x = (i % cols) * cell[0]
      const y = Math.floor(i / cols) * cell[1]
      if (img?.draw) img.draw(ctx, x, y, cell[0], cell[1])
      else if (img) {
        // contain the cover within the cell, keeping its proportions
        const s = Math.min(cell[0] / img.width, cell[1] / img.height)
        const dw = img.width * s
        const dh = img.height * s
        ctx.drawImage(img, x + (cell[0] - dw) / 2, y + (cell[1] - dh) / 2, dw, dh)
      }
      return [x / canvas.width, 1 - (y + cell[1]) / canvas.height, cell[0] / canvas.width, cell[1] / canvas.height]
    })
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { texture, rects: rects.map((r, i) => (images[i] ? r : null)) }
  })
}

/* ---------- heritage covers (titles without a cover scan) ---------- */

// the heritage covers' category colours (shared with HeritageCover.css)
const HERITAGE_COLOURS = {
  research: ['#6e1218', '#3e080b'],
  critical: ['#5a3a12', '#2e1c06'],
  translations: ['#23415a', '#10202e'],
  tolkappiyam: ['#3e4a1c', '#1f260c'],
  manimekalai: ['#4a2a5a', '#24122e'],
  tirukkural: ['#7a3a10', '#3e1a06'],
  learn: ['#1e5a52', '#0c2e2a'],
}

// lines of `text` no wider than `width` at the context's current font, at most `max` (the last ellipsised)
function coverLines(ctx, text, width, max) {
  const words = text.split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > width && line) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  if (lines.length > max) {
    lines.length = max
    lines[max - 1] = `${lines[max - 1].replace(/\s*\S*$/, '')}…`
  }
  return lines
}

/**
 * Paints the heritage cover of `book` ({ no, categoryId, categoryEn, title,
 * titleTa }) into a cover atlas cell: the category's colours, a double gold
 * rule, a lotus, the category, the title and the catalogue number.
 */
export function drawHeritageCover(ctx, x, y, w, h, book) {
  const [c1, c2] = HERITAGE_COLOURS[book.categoryId] ?? ['#5a2c14', '#2c1408']
  ctx.save()
  ctx.translate(x, y)
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, c1)
  g.addColorStop(1, c2)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createRadialGradient(w / 2, h * 0.2, 0, w / 2, h * 0.2, w * 0.7)
  glow.addColorStop(0, 'rgba(255,220,140,0.2)')
  glow.addColorStop(1, 'rgba(255,220,140,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(240,199,102,0.85)'
  ctx.lineWidth = 3
  ctx.strokeRect(4, 4, w - 8, h - 8)
  ctx.strokeStyle = 'rgba(240,199,102,0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(11, 11, w - 22, h - 22)

  // a seven-petal lotus
  ctx.fillStyle = '#e8c070'
  const cx = w / 2
  const cy = h * 0.2
  const r = w * 0.09
  for (const a of [-66, -44, -22, 0, 22, 44, 66]) {
    ctx.save()
    ctx.translate(cx, cy + r * 0.5)
    ctx.rotate((a * Math.PI) / 180)
    ctx.beginPath()
    ctx.ellipse(0, -r * 0.55, r * 0.18, r * 0.6, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  ctx.fillStyle = '#fbe7b5'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (book.categoryEn) {
    ctx.font = `600 ${Math.round(w * 0.065)}px Cinzel, Georgia, serif`
    ctx.globalAlpha = 0.85
    ctx.fillText(book.categoryEn.toUpperCase(), cx, h * 0.34, w - 28)
    ctx.globalAlpha = 1
  }
  const title = book.title ?? book.titleTa ?? ''
  const tamil = /[஀-௿]/.test(title)
  const size = Math.round(w * (tamil ? 0.085 : 0.095))
  ctx.font = `600 ${size}px ${tamil ? "'Noto Serif Tamil', 'Latha', serif" : "'Noto Serif', Georgia, serif"}`
  const lines = coverLines(ctx, title, w - 30, 5)
  const lineH = size * 1.25
  const top = h * 0.6 - ((lines.length - 1) * lineH) / 2
  lines.forEach((line, i) => ctx.fillText(line, cx, top + i * lineH, w - 26))
  if (book.no) {
    ctx.font = `700 ${Math.round(w * 0.075)}px Georgia, serif`
    ctx.fillText(`#${book.no}`, cx, h - 22)
  }
  ctx.restore()
}

/* ---------- Braille book covers ---------- */

const JEWEL_TONES = [
  ['#b3122f', '#4c0713'], // crimson
  ['#0d8a5b', '#04331f'], // emerald
  ['#1f4fc4', '#0a1c52'], // royal blue
  ['#c8640c', '#5f2803'], // amber
  ['#7a2bc4', '#2d0d52'], // violet
]
const COVER_GOLD = '#f4cf72'

// A stroked and filled petal pointing up from the origin.
function coverPetal(ctx, length, width) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(width, -length * 0.3, width * 0.7, -length * 0.8, 0, -length)
  ctx.bezierCurveTo(-width * 0.7, -length * 0.8, -width, -length * 0.3, 0, 0)
  ctx.fill()
  ctx.stroke()
}

// Classical motifs, drawn around the origin in a box about 2 units across.
const COVER_MOTIFS = [
  // lotus
  (ctx) => {
    for (const [a, l] of [[-1.3, 0.72], [1.3, 0.72], [-0.85, 0.84], [0.85, 0.84], [-0.42, 0.94], [0.42, 0.94], [0, 1]]) {
      ctx.save()
      ctx.translate(0, 0.45)
      ctx.rotate(a)
      coverPetal(ctx, l * 1.3, 0.3)
      ctx.restore()
    }
  },
  // kolam: a line looped around a grid of pulli dots
  (ctx) => {
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        ctx.beginPath()
        ctx.arc(x * 0.62, y * 0.62, 0.07, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    for (const [x, y] of [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.PI / 4)
      ctx.beginPath()
      ctx.roundRect(-0.36, -0.36, 0.72, 0.72, 0.22)
      ctx.stroke()
      ctx.restore()
    }
  },
  // kuthu vilakku: the standing temple lamp
  (ctx) => {
    ctx.beginPath()
    ctx.moveTo(0, -1)
    ctx.bezierCurveTo(0.2, -0.75, 0.16, -0.55, 0, -0.45)
    ctx.bezierCurveTo(-0.16, -0.55, -0.2, -0.75, 0, -1)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(0, -0.34, 0.5, 0.11, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(-0.05, -0.3, 0.1, 1)
    ctx.beginPath()
    ctx.ellipse(0, 0.14, 0.17, 0.08, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-0.55, 0.92)
    ctx.quadraticCurveTo(0, 0.42, 0.55, 0.92)
    ctx.closePath()
    ctx.fill()
  },
  // maangai: the paisley mango
  (ctx) => {
    const mango = (s) => {
      ctx.beginPath()
      ctx.moveTo(0.5 * s, -0.95 * s)
      ctx.bezierCurveTo(-0.7 * s, -0.75 * s, -0.95 * s, 0.1 * s, -0.55 * s, 0.6 * s)
      ctx.bezierCurveTo(-0.2 * s, 1 * s, 0.6 * s, 0.9 * s, 0.68 * s, 0.25 * s)
      ctx.bezierCurveTo(0.74 * s, -0.25 * s, 0.25 * s, -0.4 * s, 0.5 * s, -0.95 * s)
      ctx.closePath()
    }
    mango(1)
    ctx.stroke()
    mango(0.5)
    ctx.fill()
  },
]

// Grade 1 English Braille: which of a cell's six dots are raised for each letter.
const BRAILLE_DOTS = {
  a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134',
  n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356',
}

// A row of embossed gold cells spelling `text`, filling width `w` from (x, y).
function brailleRow(ctx, text, x, y, w) {
  const letters = text.toLowerCase().replace(/[^a-z ]/g, '')
  const CELL = 15
  const GAP = 5.4
  const cells = Math.floor(w / CELL)
  for (let c = 0; c < cells; c++) {
    const dots = BRAILLE_DOTS[letters[c % letters.length]]
    if (!dots) continue
    for (const d of dots) {
      const n = Number(d) - 1
      const dx = x + c * CELL + (n > 2 ? GAP : 0)
      const dy = y + (n % 3) * GAP
      // lit from above: a dark edge beneath, then a highlight on the raised dot
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      ctx.beginPath()
      ctx.arc(dx + 0.5, dy + 0.8, 2.2, 0, Math.PI * 2)
      ctx.fill()
      const g = ctx.createRadialGradient(dx - 0.7, dy - 0.7, 0, dx, dy, 2.2)
      g.addColorStop(0, '#fff3c4')
      g.addColorStop(1, '#c99a38')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(dx, dy, 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

// `lines` centred on (cx, cy), at the largest size up to `max` where each fits `w`.
function fittedLines(ctx, lines, cx, cy, w, max, min, font, color) {
  let size = max
  for (; size > min; size -= 1) {
    ctx.font = font(size)
    if (lines.every((l) => ctx.measureText(l).width <= w)) break
  }
  ctx.font = font(size)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lead = size * 1.24
  lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lead))
}

function paintBrailleCover(ctx, x, y, w, h, index, tamil, english) {
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.clip()
  const [light, deep] = JEWEL_TONES[index % JEWEL_TONES.length]
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h)
  bg.addColorStop(0, light)
  bg.addColorStop(1, deep)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  // darkened behind the title, so it stands out whatever the colour
  const shade = ctx.createRadialGradient(w / 2, h * 0.43, 10, w / 2, h * 0.43, w * 0.7)
  shade.addColorStop(0, 'rgba(0,0,0,0.42)')
  shade.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)
  // a large faint motif behind the title, and a crisp one at the foot
  const motif = COVER_MOTIFS[index % COVER_MOTIFS.length]
  ctx.lineCap = 'round'
  ctx.save()
  ctx.translate(w / 2, h * 0.43)
  ctx.scale(w * 0.36, w * 0.36)
  ctx.globalAlpha = 0.13
  ctx.fillStyle = COVER_GOLD
  ctx.strokeStyle = COVER_GOLD
  ctx.lineWidth = 0.05
  motif(ctx)
  ctx.restore()
  ctx.save()
  ctx.translate(w / 2, h * 0.815)
  ctx.scale(19, 19)
  ctx.fillStyle = COVER_GOLD
  ctx.strokeStyle = COVER_GOLD
  ctx.lineWidth = 0.08
  motif(ctx)
  ctx.restore()
  // double gold border
  ctx.strokeStyle = COVER_GOLD
  ctx.lineWidth = 5
  ctx.strokeRect(7, 7, w - 14, h - 14)
  ctx.lineWidth = 1.5
  ctx.strokeRect(14, 14, w - 28, h - 28)
  brailleRow(ctx, english.join(' '), 26, 26, w - 44)
  brailleRow(ctx, english.join(' '), 26, h - 39, w - 44)
  // titles, with a shadow for contrast
  ctx.shadowColor = 'rgba(0,0,0,0.8)'
  ctx.shadowBlur = 5
  fittedLines(ctx, tamil, w / 2, h * 0.39, w - 34, 56, 19, (s) => `700 ${s}px ${FONT.tamil}`, '#fffaf0')
  fittedLines(ctx, english, w / 2, h * 0.655, w - 38, 27, 13, (s) => `500 ${s}px ${FONT.sans}`, COVER_GOLD)
  ctx.restore()
}

// One painted cover per book, packed into one atlas like buildCoverAtlas's.
// `entries`: [{ tamil: [lines], english: [lines] }].
export function brailleCoverAtlas(entries) {
  return cachedOnceFontsLoad(`brailleAtlas-${entries.length}`, () => {
    const cell = [256, 332]
    const cols = 8
    const canvas = document.createElement('canvas')
    canvas.width = cell[0] * cols
    canvas.height = Math.ceil(entries.length / cols) * cell[1]
    const ctx = canvas.getContext('2d')
    const rects = entries.map(({ tamil, english }, i) => {
      const x = (i % cols) * cell[0]
      const y = Math.floor(i / cols) * cell[1]
      paintBrailleCover(ctx, x, y, cell[0], cell[1], i, tamil, english)
      return [x / canvas.width, 1 - (y + cell[1]) / canvas.height, cell[0] / canvas.width, cell[1] / canvas.height]
    })
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { texture, rects }
  })
}

/* ---------- the manuscript by the panorama window ---------- */

// A pen sketch of a temple gateway, standing on (x, y) and `w` wide at its foot.
export function sketchGopuram(ctx, x, y, w) {
  const tiers = 7
  const tierH = w * 0.135
  ctx.lineWidth = 1.6
  for (let t = 0; t < tiers; t++) {
    const b = w * (1 - t * 0.095)
    const u = b - w * 0.075
    const yb = y - t * tierH
    ctx.beginPath()
    ctx.moveTo(x - b / 2, yb)
    ctx.lineTo(x - u / 2, yb - tierH)
    ctx.lineTo(x + u / 2, yb - tierH)
    ctx.lineTo(x + b / 2, yb)
    ctx.closePath()
    ctx.stroke()
    // niches and little figures along the tier
    const n = Math.max(3, Math.round(u / 15))
    for (let i = 0; i < n; i++) {
      const nx = x - u / 2 + ((i + 0.5) / n) * u
      ctx.strokeRect(nx - 3.5, yb - tierH * 0.76, 7, tierH * 0.5)
    }
  }
  const topY = y - tiers * tierH
  const topW = w * (1 - tiers * 0.095)
  ctx.beginPath()
  ctx.moveTo(x - topW * 0.6, topY)
  ctx.quadraticCurveTo(x, topY - w * 0.17, x + topW * 0.6, topY)
  ctx.closePath()
  ctx.stroke()
  for (const k of [-0.36, 0, 0.36]) {
    ctx.beginPath()
    ctx.moveTo(x + k * topW, topY - w * 0.06)
    ctx.lineTo(x + k * topW, topY - w * 0.14)
    ctx.stroke()
  }
  // the doorway
  ctx.fillStyle = 'rgba(70,48,24,0.75)'
  ctx.beginPath()
  ctx.moveTo(x - w * 0.07, y)
  ctx.lineTo(x - w * 0.07, y - tierH * 0.7)
  ctx.quadraticCurveTo(x, y - tierH * 1.05, x + w * 0.07, y - tierH * 0.7)
  ctx.lineTo(x + w * 0.07, y)
  ctx.fill()
}

export function sketchPalm(ctx, x, y, h) {
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x + h * 0.06, y - h * 0.5, x + h * 0.03, y - h)
  ctx.stroke()
  ctx.lineWidth = 1.5
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + (i / 8) * Math.PI
    ctx.beginPath()
    ctx.moveTo(x + h * 0.03, y - h)
    ctx.quadraticCurveTo(x + h * 0.03 + Math.cos(a) * h * 0.2, y - h + Math.sin(a) * h * 0.26, x + h * 0.03 + Math.cos(a) * h * 0.38, y - h + Math.sin(a) * h * 0.1 + h * 0.08)
    ctx.stroke()
  }
}

// The open spread: the institute's name across both pages, over pen sketches.
export const manuscriptTexture = (logo) =>
  cachedOnceFontsLoad('manuscript', () =>
    makeTexture(1408, 952, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#f6eed9')
      bg.addColorStop(1, '#e9dcbd')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      // aged, slightly mottled paper
      const rand = seeded(61)
      for (let i = 0; i < 90; i++) {
        const x = rand() * w
        const y = rand() * h
        const r = 40 + rand() * 120
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, 'rgba(170,135,85,0.05)')
        g.addColorStop(1, 'rgba(170,135,85,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = '#3a2610'
      ctx.font = `600 118px ${SERIF}`
      ctx.fillText('CICT', w / 2, 142)
      ctx.font = `700 54px ${FONT.tamil}`
      ctx.fillText('செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்', w / 2, 228)
      ctx.font = `600 48px ${SERIF}`
      ctx.fillText('Central Institute of Classical Tamil', w / 2, 296)
      ctx.fillStyle = '#8c6a2c'
      ctx.fillRect(w / 2 - 300, 322, 600, 3)
      // the institute's emblem heads the left page, the Kural's first couplet the right
      const emblem = { x: w * 0.25, y: 412, r: 68 }
      ctx.save()
      ctx.beginPath()
      ctx.arc(emblem.x, emblem.y, emblem.r, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(logo, emblem.x - emblem.r, emblem.y - emblem.r, emblem.r * 2, emblem.r * 2)
      ctx.restore()
      ctx.strokeStyle = '#8c6a2c'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(emblem.x, emblem.y, emblem.r + 3, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#3a2610'
      ctx.font = `700 38px ${FONT.tamil}`
      ctx.fillText('அகர முதல எழுத்தெல்லாம்', w * 0.75, 400)
      ctx.fillText('ஆதி பகவன் முதற்றே உலகு', w * 0.75, 452)
      // the sketches, one to a page
      ctx.strokeStyle = 'rgba(70,48,24,0.85)'
      const ground = h - 90
      sketchGopuram(ctx, w * 0.25, ground, 330)
      sketchGopuram(ctx, w * 0.72, ground, 270)
      sketchPalm(ctx, w * 0.085, ground, 200)
      sketchPalm(ctx, w * 0.415, ground, 170)
      sketchPalm(ctx, w * 0.565, ground, 210)
      sketchPalm(ctx, w * 0.905, ground, 240)
      ctx.lineWidth = 2
      for (const [a, b] of [[60, w / 2 - 70], [w / 2 + 70, w - 60]]) {
        ctx.beginPath()
        ctx.moveTo(a, ground + 2)
        ctx.lineTo(b, ground + 2)
        ctx.stroke()
      }
      // the gutter's shadow
      for (const [x0, x1] of [[w / 2, w / 2 - 110], [w / 2, w / 2 + 110]]) {
        const g = ctx.createLinearGradient(x0, 0, x1, 0)
        g.addColorStop(0, 'rgba(60,40,20,0.34)')
        g.addColorStop(1, 'rgba(60,40,20,0)')
        ctx.fillStyle = g
        ctx.fillRect(Math.min(x0, x1), 0, 110, h)
      }
    }),
  )

/* ---------- glass showcases ---------- */

// Mirrored gold scrollwork with flowers, on transparency; the middle is left
// clear for a carved lotus.
export const vineScrollTexture = () =>
  cached('vineScroll', () =>
    makeTexture(1024, 240, (ctx, w, h) => {
      const leaf = (x, y, a, l) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(a)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0)
        ctx.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      const flower = (x, y, r) => {
        for (let i = 0; i < 6; i++) leaf(x, y, (i / 6) * Math.PI * 2, r)
        ctx.fillStyle = '#fff0b8'
        ctx.beginPath()
        ctx.arc(x, y, r * 0.24, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#f0c15c'
      }
      ctx.strokeStyle = '#f0c15c'
      ctx.fillStyle = '#f0c15c'
      ctx.lineCap = 'round'
      ctx.shadowColor = 'rgba(40,20,0,0.8)'
      ctx.shadowBlur = 5
      ctx.shadowOffsetY = 3
      for (const s of [-1, 1]) {
        ctx.save()
        ctx.translate(w / 2, h / 2)
        ctx.scale(s, 1)
        ctx.lineWidth = 7
        ctx.beginPath()
        ctx.moveTo(95, 30)
        ctx.bezierCurveTo(170, 95, 235, 25, 280, -18)
        ctx.bezierCurveTo(325, -62, 395, -42, 395, 2)
        ctx.bezierCurveTo(395, 35, 345, 40, 340, 8)
        ctx.stroke()
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.moveTo(190, 48)
        ctx.bezierCurveTo(250, 75, 310, 72, 345, 62)
        ctx.moveTo(390, -18)
        ctx.bezierCurveTo(430, -60, 465, -40, 470, -6)
        ctx.stroke()
        for (const [x, y, a, l] of [[135, 62, 2.2, 42], [168, 52, -1.05, 44], [226, 42, 1.9, 40], [255, 8, -1.3, 44], [295, -30, -2.2, 38], [340, -48, -1.1, 38], [320, 66, 0.75, 40], [278, 70, 1.8, 34], [425, -42, -0.9, 34]]) leaf(x, y, a, l)
        flower(342, 8, 34)
        flower(470, 2, 30)
        ctx.restore()
      }
    }),
  )

function paintPlaque(ta, en) {
  return makeTexture(512, 296, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#f8dd92')
    g.addColorStop(0.5, '#e6bd62')
    g.addColorStop(1, '#f3d283')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#6b4510'
    ctx.lineWidth = 7
    ctx.strokeRect(13, 13, w - 26, h - 26)
    ctx.lineWidth = 2
    ctx.strokeRect(26, 26, w - 52, h - 52)
    fittedLines(ctx, [ta], w / 2, h * 0.38, w - 80, 74, 30, (s) => `700 ${s}px ${FONT.tamil}`, '#33200a')
    fittedLines(ctx, [en], w / 2, h * 0.69, w - 90, 50, 24, (s) => `500 ${s}px ${FONT.sans}`, '#4a2f0c')
  })
}

// A display case's gold name plaque.
export function plaqueTexture(ta, en) {
  return cachedOnceFontsLoad(`plaque-${ta}-${en}`, () => paintPlaque(ta, en))
}

// Fine horizontal streaks for brushed-brass trim.
export const brushedBrassTexture = () =>
  cached('brushedBrass', () => {
    const texture = makeTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#b98d4c'
      ctx.fillRect(0, 0, w, h)
      const rand = seeded(91)
      for (let i = 0; i < 900; i++) {
        const y = rand() * h
        ctx.strokeStyle = rand() < 0.5 ? `rgba(255,236,190,${0.05 + rand() * 0.12})` : `rgba(70,45,15,${0.05 + rand() * 0.12})`
        ctx.lineWidth = 0.5 + rand()
        ctx.beginPath()
        const x = rand() * w
        ctx.moveTo(x, y)
        ctx.lineTo(x + 60 + rand() * 260, y)
        ctx.stroke()
      }
    })
    return repeating(texture, 2, 1)
  })

// The header board over the hallway portal: Tamil above English, glowing
// warm-gold lettering on a dark bronze face.
export const hallSignTexture = () =>
  cached('hallSign', () =>
    makeTexture(2048, 248, (ctx, w, h) => {
      const face = ctx.createLinearGradient(0, 0, 0, h)
      face.addColorStop(0, '#2c2016')
      face.addColorStop(1, '#170f09')
      ctx.fillStyle = face
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(255,200,120,0.55)'
      ctx.lineWidth = 3
      ctx.strokeRect(14, 14, w - 28, h - 28)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const fit = (text, weight, size, family, max) => {
        let s = size
        ctx.font = `${weight} ${s}px ${family}`
        while (ctx.measureText(text).width > max && s > 12) {
          s -= 2
          ctx.font = `${weight} ${s}px ${family}`
        }
      }
      const ta = 'அறிவுப் பேழை அரங்கம்'
      const en = 'HALL OF KNOWLEDGE & PUBLICATIONS'
      fit(ta, 700, Math.round(h * 0.34), FONT.tamil, w * 0.86)
      ctx.shadowColor = '#ffb85c'
      ctx.shadowBlur = 26
      ctx.fillStyle = '#ffd590'
      ctx.fillText(ta, w / 2, h * 0.36)
      if ('letterSpacing' in ctx) ctx.letterSpacing = '12px'
      fit(en, 600, Math.round(h * 0.25), FONT.sans, w * 0.9)
      ctx.shadowColor = '#ffcf8a'
      ctx.shadowBlur = 18
      ctx.fillStyle = '#fff4e2'
      ctx.fillText(en, w / 2, h * 0.75)
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
    }),
  )
/* ---------- product photos on a plain studio background ---------- */

// Turns a photo shot on a plain, softly lit backdrop into a cut-out texture:
// a flood fill from the edges clears every pixel connected to the border that
// is close to the backdrop colour and changes only gradually from its
// neighbour (so it follows the backdrop's gradient and soft shadows but stops
// at the object's edge). Edge pixels are feathered, and the result is cropped
// to the object. `texture.userData.aspect` holds its width / height.
export function cutoutTexture(image, { maxSize = 1024, tolerance = 62, step = 14 } = {}) {
  const s = Math.min(1, maxSize / Math.max(image.width, image.height))
  const w = Math.round(image.width * s)
  const h = Math.round(image.height * s)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, w, h)
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data

  // backdrop colour: average of the border
  let br = 0, bg = 0, bb = 0, n = 0
  const sample = (x, y) => {
    const i = (y * w + x) * 4
    br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n++
  }
  for (let x = 0; x < w; x += 4) { sample(x, 0); sample(x, h - 1) }
  for (let y = 0; y < h; y += 4) { sample(0, y); sample(w - 1, y) }
  br /= n; bg /= n; bb /= n

  const dist = (i, r, g, b) => Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b)
  const clear = new Uint8Array(w * h)
  const stack = []
  const seed = (x, y) => {
    const p = y * w + x
    if (!clear[p] && dist(p * 4, br, bg, bb) < tolerance) {
      clear[p] = 1
      stack.push(p)
    }
  }
  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1) }
  for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y) }
  // grows a region from the pixels on `stack`, marking them `mark` in `clear`
  const grow = (mark, isBackdrop, region) => {
    while (stack.length) {
      const p = stack.pop()
      region?.push(p)
      const x = p % w
      const y = (p - x) / w
      const i = p * 4
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q < 0 || clear[q]) continue
        const j = q * 4
        if (isBackdrop(j) && dist(j, d[i], d[i + 1], d[i + 2]) < step) {
          clear[q] = mark
          stack.push(q)
        }
      }
    }
  }
  const nearEdgeColour = (i) => dist(i, br, bg, bb) < tolerance
  grow(1, nearEdgeColour)

  // backdrop enclosed by the object (between strings, under a neck) is cleared
  // too. Such pockets are often lighter than the backdrop at the edges (studio
  // backdrops brighten towards the middle), so bright, near-neutral pixels count
  // as well; marble is darker and brass more saturated, and tiny specks are kept
  // so highlights survive.
  const backdropLum = (br + bg + bb) / 3
  const isPocket = (i) =>
    nearEdgeColour(i) || ((d[i] + d[i + 1] + d[i + 2]) / 3 >= backdropLum - 4 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 40)
  const minPocket = w * h * 0.0002
  for (let p = 0; p < w * h; p++) {
    if (clear[p] || !isPocket(p * 4)) continue
    const region = []
    clear[p] = 2
    stack.push(p)
    grow(2, isPocket, region)
    const keep = region.length < minPocket
    for (const q of region) clear[q] = keep ? 3 : 1
  }
  // 3 marked kept pockets only to skip them while searching; they are object
  for (let p = 0; p < w * h; p++) if (clear[p] === 3) clear[p] = 0

  // clear the backdrop, feather the first ring of object pixels, find the bounds
  let x0 = w, y0 = h, x1 = 0, y1 = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x
      if (clear[p]) {
        d[p * 4 + 3] = 0
        continue
      }
      const edge = (x > 0 && clear[p - 1]) || (x < w - 1 && clear[p + 1]) || (y > 0 && clear[p - w]) || (y < h - 1 && clear[p + w])
      if (edge) d[p * 4 + 3] = 150
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  ctx.putImageData(img, 0, 0)
  const cw = Math.max(1, x1 - x0 + 1)
  const ch = Math.max(1, y1 - y0 + 1)
  const out = document.createElement('canvas')
  out.width = cw
  out.height = ch
  out.getContext('2d').drawImage(canvas, x0, y0, cw, ch, 0, 0, cw, ch)
  // how far above the cut's bottom edge the object solidly ends (faint feathered or
  // stray pixels can sit below it), as a fraction of its height: what stands it on a
  // shelf without floating
  const od = out.getContext('2d').getImageData(0, 0, cw, ch).data
  let solidBottom = ch - 1
  for (let y = ch - 1; y > 0; y--) {
    let n = 0
    for (let x = 0; x < cw; x++) if (od[(y * cw + x) * 4 + 3] > 200) n++
    if (n >= Math.max(3, cw * 0.01)) {
      solidBottom = y
      break
    }
  }
  const texture = new THREE.CanvasTexture(out)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.userData.aspect = cw / ch
  texture.userData.bottomGap = (ch - 1 - solidBottom) / ch
  return texture
}

// Signs and cards are drawn once per wording, so visiting a room again reuses
// them. Until the webfonts arrive they are drawn with fallback fonts and not
// kept (Scene3D remounts them when the fonts are ready).
const fontsLoaded = () => document.fonts.check('600 60px Outfit') && document.fonts.check('600 40px "Noto Serif Tamil"', 'அ')
export const cachedOnceFontsLoad = (key, make) => (fontsLoaded() ? cached(key, make) : make())

export function labelTexture(en, ta, options) {
  return cachedOnceFontsLoad(`label-${JSON.stringify([en, ta, options])}`, () => paintLabel(en, ta, options))
}

export function cardTexture(card, options) {
  return cachedOnceFontsLoad(`card-${JSON.stringify([card, options])}`, () => paintCard(card, options))
}
