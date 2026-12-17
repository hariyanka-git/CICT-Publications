// Builds the About Us book's artwork in public/ui/book/: its parchment and
// leather textures, sepia ink drawings made from the site's own pictures, and a
// few vector illustrations. Run with: npm run extract:book
import { mkdirSync, writeFileSync } from 'node:fs'
import { createCanvas, loadImage } from '@napi-rs/canvas'

const OUT = 'public/ui/book'
mkdirSync(OUT, { recursive: true })

const INK = [62, 36, 16]

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// A smooth noise field: random values at a coarse grid, enlarged by the canvas.
function cloud(w, h, cell, seed) {
  const rnd = seeded(seed)
  const small = createCanvas(Math.ceil(w / cell) + 1, Math.ceil(h / cell) + 1)
  const sctx = small.getContext('2d')
  const img = sctx.createImageData(small.width, small.height)
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = rnd() * 255
    img.data[i + 3] = 255
  }
  sctx.putImageData(img, 0, 0)
  const big = createCanvas(w, h)
  const bctx = big.getContext('2d')
  bctx.imageSmoothingQuality = 'high'
  bctx.drawImage(small, 0, 0, w, h)
  return bctx.getImageData(0, 0, w, h).data
}

function parchment() {
  const [W, H] = [1024, 1200]
  const c = createCanvas(W, H)
  const x = c.getContext('2d')
  const img = x.createImageData(W, H)
  const fields = [cloud(W, H, 180, 11), cloud(W, H, 48, 23), cloud(W, H, 9, 37)]
  const rnd = seeded(5)
  for (let i = 0, p = 0; i < img.data.length; i += 4, p++) {
    const px = p % W
    const py = Math.floor(p / W)
    const v = (fields[0][i] / 255 - 0.5) * 0.55 + (fields[1][i] / 255 - 0.5) * 0.3 + (fields[2][i] / 255 - 0.5) * 0.1 + (rnd() - 0.5) * 0.05
    // darker and warmer towards the edges, like handled paper
    const ex = Math.min(px, W - px) / W
    const ey = Math.min(py, H - py) / H
    const edge = Math.max(0, 1 - Math.min(ex, ey) / 0.14) ** 2
    const l = 1 + v * 0.14 - edge * 0.13
    img.data[i] = Math.min(255, 240 * l)
    img.data[i + 1] = Math.min(255, 222 * l * (1 - edge * 0.02))
    img.data[i + 2] = Math.min(255, 182 * l * (1 - edge * 0.09))
    img.data[i + 3] = 255
  }
  x.putImageData(img, 0, 0)
  // long paper fibres and a few foxing spots
  for (let i = 0; i < 900; i++) {
    const [fx, fy, a, len] = [rnd() * W, rnd() * H, rnd() * Math.PI, 8 + rnd() * 34]
    x.strokeStyle = `rgba(${rnd() < 0.5 ? '120,84,44' : '255,244,214'},${0.03 + rnd() * 0.05})`
    x.lineWidth = 0.6 + rnd() * 0.5
    x.beginPath()
    x.moveTo(fx, fy)
    x.quadraticCurveTo(fx + Math.cos(a) * len * 0.5 + rnd() * 5, fy + Math.sin(a) * len * 0.5 + rnd() * 5, fx + Math.cos(a) * len, fy + Math.sin(a) * len)
    x.stroke()
  }
  for (let i = 0; i < 70; i++) {
    const [fx, fy, r] = [rnd() * W, rnd() * H, 1 + rnd() * 5]
    const g = x.createRadialGradient(fx, fy, 0, fx, fy, r)
    g.addColorStop(0, `rgba(128,84,38,${0.05 + rnd() * 0.08})`)
    g.addColorStop(1, 'rgba(128,84,38,0)')
    x.fillStyle = g
    x.fillRect(fx - r, fy - r, r * 2, r * 2)
  }
  writeFileSync(`${OUT}/parchment.webp`, c.toBuffer('image/webp', 82))
}

function leather() {
  const S = 640
  const c = createCanvas(S, S)
  const x = c.getContext('2d')
  const img = x.createImageData(S, S)
  const [a, b, d] = [cloud(S, S, 110, 3), cloud(S, S, 7, 17), cloud(S, S, 3, 29)]
  for (let i = 0; i < img.data.length; i += 4) {
    // pebbled grain: creases where the two fine fields cross
    const crease = Math.abs(b[i] - d[i]) / 255
    const l = 0.82 + (a[i] / 255 - 0.5) * 0.42 + (crease < 0.05 ? -0.2 : crease * 0.28)
    img.data[i] = 104 * l
    img.data[i + 1] = 22 * l
    img.data[i + 2] = 28 * l
    img.data[i + 3] = 255
  }
  x.putImageData(img, 0, 0)
  writeFileSync(`${OUT}/leather.webp`, c.toBuffer('image/webp', 80))
}

// Everything connected to the picture's edge that `isBackground` accepts.
function floodBackground(px, W, H, isBackground) {
  const mask = new Uint8Array(W * H)
  const stack = []
  const push = (i) => {
    if (mask[i]) return
    const j = i * 4
    if (!isBackground(px[j], px[j + 1], px[j + 2], Math.floor(i / W))) return
    mask[i] = 1
    stack.push(i)
  }
  for (let i = 0; i < W; i++) push(i)
  for (let y = 0; y < H; y++) {
    push(y * W)
    push(y * W + W - 1)
  }
  while (stack.length) {
    const i = stack.pop()
    if (i % W) push(i - 1)
    if (i % W < W - 1) push(i + 1)
    if (i >= W) push(i - W)
    if (i < W * (H - 1)) push(i + W)
  }
  return mask
}

// A pencil-dodge drawing with hatched shadows, as transparent sepia ink.
function engrave(image, { crop, width, name, isBackground, fade = 0, hatch = 0.55, line = 1.5 }) {
  const [sx, sy, sw, sh] = crop ?? [0, 0, image.width, image.height]
  const [W, H] = [width, Math.round((width * sh) / sw)]
  const c = createCanvas(W, H)
  const x = c.getContext('2d')
  x.imageSmoothingQuality = 'high'
  x.drawImage(image, sx, sy, sw, sh, 0, 0, W, H)
  const px = x.getImageData(0, 0, W, H).data
  const mask = floodBackground(px, W, H, isBackground)
  // a blurred copy: the dodge's denominator
  const blur = createCanvas(W, H)
  const bx = blur.getContext('2d')
  bx.filter = `blur(${Math.max(2, W / 240)}px) grayscale(1)`
  bx.drawImage(c, 0, 0)
  const soft = bx.getImageData(0, 0, W, H).data
  const out = x.createImageData(W, H)
  for (let i = 0, p = 0; p < W * H; i += 4, p++) {
    const [px_, py] = [p % W, Math.floor(p / W)]
    const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255
    const dodge = Math.min(1, l / Math.max(0.02, soft[i] / 255))
    let ink = (1 - dodge) * 3.4 * line
    // diagonal hatching, doubled in the deepest shadow
    if (!mask[p]) {
      const tone = Math.max(0, 0.72 - l)
      const a = (px_ + py) % 5 < 1.25 ? 1 : 0
      const b = (px_ - py + H * 5) % 5 < 1.25 ? 1 : 0
      ink += tone * hatch * a * 1.6 + (l < 0.33 ? tone * hatch * b * 1.6 : 0) + tone * 0.28
    } else {
      ink = 0
    }
    if (fade) {
      const e = Math.min(px_, W - px_, H - py) / (fade * W)
      ink *= Math.min(1, e)
    }
    out.data[i] = INK[0]
    out.data[i + 1] = INK[1]
    out.data[i + 2] = INK[2]
    out.data[i + 3] = Math.min(255, ink * 255)
  }
  x.putImageData(out, 0, 0)
  writeFileSync(`${OUT}/${name}.webp`, c.toBuffer('image/webp', 84))
  console.log(name, W, H)
}

/* ---------- vector illustrations ---------- */

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="#3e2410" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
const n = (v) => +v.toFixed(1)

function palm(x, base, h, lean, rnd) {
  const top = [x + lean, base - h]
  let s = `<path d="M${x - 3} ${base}Q${n(x + lean * 0.2)} ${n(base - h * 0.55)} ${n(top[0] - 1.5)} ${n(top[1])}M${x + 3} ${base}Q${n(x + lean * 0.3 + 4)} ${n(base - h * 0.55)} ${n(top[0] + 1.5)} ${n(top[1])}" stroke-width="1.2"/>`
  for (let y = 8; y < h - 4; y += 7) s += `<path d="M${n(x + (lean * y) / h - 3)} ${base - y}l6 1.5" stroke-width=".6"/>`
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.05 - (i / 8) * Math.PI * 0.9
    const len = h * (0.34 + rnd() * 0.08)
    const [ex, ey] = [top[0] + Math.cos(a) * len, top[1] + Math.sin(a) * len * 0.62 + len * 0.3]
    const [cx, cy] = [top[0] + Math.cos(a) * len * 0.55, top[1] + Math.sin(a) * len * 0.8]
    s += `<path d="M${n(top[0])} ${n(top[1])}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}" stroke-width="1"/>`
    for (let k = 2; k < 8; k++) {
      const t = k / 8
      const qx = (1 - t) ** 2 * top[0] + 2 * (1 - t) * t * cx + t * t * ex
      const qy = (1 - t) ** 2 * top[1] + 2 * (1 - t) * t * cy + t * t * ey
      s += `<path d="M${n(qx)} ${n(qy)}l${n(Math.cos(a) * 3)} ${n(5 + (1 - t) * 3)}" stroke-width=".55"/>`
    }
  }
  return s
}

function gopuram() {
  const rnd = seeded(41)
  const [W, H, cx, ground] = [640, 300, 340, 278]
  let s = ''
  // the tower: tiers narrowing upwards, each with niches and a row of finials
  let [w, y] = [140, ground - 70]
  for (let t = 0; t < 7; t++) {
    const h = 27 - t * 1.4
    const top = w - 17
    s += `<path d="M${n(cx - w / 2)} ${n(y)}L${n(cx - top / 2)} ${n(y - h)}H${n(cx + top / 2)}L${n(cx + w / 2)} ${n(y)}Z" stroke-width="1.3"/>`
    s += `<path d="M${n(cx - w / 2 - 3)} ${n(y)}H${n(cx + w / 2 + 3)}M${n(cx - w / 2 - 1)} ${n(y - 3)}H${n(cx + w / 2 + 1)}" stroke-width=".9"/>`
    const niches = Math.max(3, 9 - t)
    for (let i = 0; i < niches; i++) {
      const nx = cx + (i - (niches - 1) / 2) * ((top - 8) / niches)
      const [nw, nh] = [(top / niches) * 0.46, h * 0.56]
      s += `<path d="M${n(nx - nw)} ${n(y - 4)}V${n(y - 4 - nh * 0.6)}Q${n(nx)} ${n(y - 4 - nh * 1.3)} ${n(nx + nw)} ${n(y - 4 - nh * 0.6)}V${n(y - 4)}" stroke-width=".8"/>`
      s += `<path d="M${n(nx)} ${n(y - 4)}V${n(y - 4 - nh * 0.55)}" stroke-width="1.3"/>`
    }
    for (let i = 0; i <= 8; i++) {
      const fx = cx - top / 2 + (i / 8) * top
      s += `<path d="M${n(fx)} ${n(y - h)}v-3" stroke-width=".9"/>`
    }
    y -= h + 2
    w = top
  }
  // the barrel roof and its row of kalasams
  s += `<path d="M${n(cx - w / 2 - 6)} ${n(y)}Q${n(cx - w / 2 - 4)} ${n(y - 22)} ${cx} ${n(y - 25)}Q${n(cx + w / 2 + 4)} ${n(y - 22)} ${n(cx + w / 2 + 6)} ${n(y)}Z" stroke-width="1.3"/>`
  for (let i = -3; i <= 3; i++) {
    const kx = cx + i * (w / 7)
    s += `<path d="M${n(kx - 3)} ${n(y - 24 + Math.abs(i))}a3 3 0 1 1 6 0ZM${n(kx)} ${n(y - 27 + Math.abs(i))}v-5" stroke-width=".9"/>`
  }
  // the stone base and its doorway
  s += `<path d="M${cx - 76} ${ground}V${ground - 70}H${cx + 76}V${ground}" stroke-width="1.5"/>`
  for (const ly of [14, 28, 44, 60]) s += `<path d="M${cx - 76} ${ground - ly}H${cx + 76}" stroke-width=".7"/>`
  for (let i = -3; i <= 3; i++) if (Math.abs(i) > 0) s += `<path d="M${cx + i * 22} ${ground}V${ground - 70}" stroke-width=".6"/>`
  s += `<path d="M${cx - 20} ${ground}V${ground - 48}Q${cx} ${ground - 66} ${cx + 20} ${ground - 48}V${ground}" fill="#3e2410" fill-opacity=".62" stroke-width="1.4"/>`
  // the low enclosure wall, its small shrine, palms and the ground
  s += `<path d="M60 ${ground}V${ground - 30}H${cx - 76}M${cx + 76} ${ground - 30}H600V${ground}M60 ${ground - 36}H${cx - 76}M${cx + 76} ${ground - 36}H600" stroke-width="1.1"/>`
  for (let x = 72; x < 590; x += 14) if (x < cx - 80 || x > cx + 80) s += `<path d="M${x} ${ground - 36}v6" stroke-width=".7"/>`
  s += `<path d="M112 ${ground - 36}v-22h54v22M104 ${ground - 58}h70l-16-16h-38ZM139 ${ground - 74}v-11" stroke-width="1.1"/>`
  s += palm(44, ground, 118, -8, rnd) + palm(92, ground, 150, 12, rnd) + palm(190, ground, 96, -10, rnd) + palm(508, ground, 110, 10, rnd) + palm(586, ground, 142, -12, rnd)
  s += `<path d="M10 ${ground + 2}Q${cx} ${ground + 6} 630 ${ground + 2}" stroke-width="1.5"/>`
  for (let i = 0; i < 70; i++) {
    const gx = 18 + rnd() * 600
    const gy = ground + 6 + rnd() * 14
    s += `<path d="M${n(gx)} ${n(gy)}h${n(6 + rnd() * 18)}" stroke-width=".6"/>`
  }
  return svg(W, H, s)
}

function lotus() {
  const [W, H, cx, base] = [420, 250, 210, 188]
  let s = ''
  const petal = (angle, len, wide, weight) => {
    const a = (angle * Math.PI) / 180
    const [ux, uy, vx, vy] = [Math.sin(a), -Math.cos(a), Math.cos(a), Math.sin(a)]
    const at = (u, v) => `${n(cx + ux * u + vx * v)} ${n(base + uy * u + vy * v)}`
    let p = `<path d="M${at(0, 0)}C${at(len * 0.25, -wide)} ${at(len * 0.72, -wide * 0.8)} ${at(len, 0)}C${at(len * 0.72, wide * 0.8)} ${at(len * 0.25, wide)} ${at(0, 0)}Z" fill="#f0dfbb" fill-opacity=".55" stroke-width="${weight}"/>`
    for (const k of [-0.5, -0.22, 0, 0.22, 0.5]) p += `<path d="M${at(len * 0.1, wide * k * 0.4)}Q${at(len * 0.5, wide * k * 1.05)} ${at(len * 0.9, wide * k * 0.25)}" stroke-width=".6"/>`
    return p
  }
  for (const a of [-82, 82, -62, 62]) s += petal(a, 138, 28, 1.1)
  for (const a of [-42, 42, -21, 21]) s += petal(a, 150, 30, 1.2)
  s += petal(0, 158, 31, 1.3)
  s += `<path d="M60 ${base + 10}C110 ${base + 28} 310 ${base + 28} 360 ${base + 10}M110 ${base + 28}C160 ${base + 40} 260 ${base + 40} 310 ${base + 28}" stroke-width="1.1"/>`
  for (let i = 0; i < 4; i++) s += `<path d="M${40 + i * 12} ${base + 44 + i * 4}q${170 - i * 12} 12 ${340 - i * 24} 0" stroke-width=".6"/>`
  return svg(W, H, s)
}

function palmLeaves() {
  const rnd = seeded(77)
  const [W, H] = [560, 240]
  let s = ''
  // a tied bundle of leaves, with one lying open across the front
  for (let i = 0; i < 6; i++) {
    const y = 66 + i * 11
    s += `<path d="M${54 + i * 2} ${y}Q40 ${y + 6} ${54 + i * 2} ${y + 12}H${506 - i}Q520 ${y + 6} ${506 - i} ${y}Z" fill="#f0dfbb" fill-opacity=".5" stroke-width="1"/>`
  }
  for (const x of [190, 372]) {
    s += `<path d="M${x - 2} 60V144M${x + 2} 60V144" stroke-width="1.3"/><circle cx="${x}" cy="102" r="8" fill="#f0dfbb" stroke-width="1.2"/>`
  }
  s += `<path d="M372 144q10 34 44 44M372 144q-6 30 -36 50" stroke-width="1.1"/>`
  const [ly, lh] = [150, 58]
  s += `<path d="M40 ${ly}Q18 ${ly + lh / 2} 40 ${ly + lh}H520Q542 ${ly + lh / 2} 520 ${ly}Z" fill="#f4e6c6" fill-opacity=".85" stroke-width="1.4"/>`
  s += `<circle cx="150" cy="${ly + lh / 2}" r="4" stroke-width="1"/><circle cx="410" cy="${ly + lh / 2}" r="4" stroke-width="1"/>`
  // rows of incised writing, drawn as plain strokes rather than as made-up letters
  for (let r = 0; r < 5; r++) {
    const y = ly + 12 + r * 8.6
    let x = 46
    while (x < 505) {
      const len = 8 + rnd() * 30
      const blocked = (a) => Math.abs(y - (ly + lh / 2)) < 6 && x < a + 10 && x + len > a - 10
      if (!blocked(150) && !blocked(410)) s += `<path d="M${n(x)} ${n(y)}h${n(len)}" stroke-width="1.1" stroke-dasharray="2.4 1.6"/>`
      x += len + 5
    }
  }
  return svg(W, H, s)
}

function books() {
  const [W, H] = [520, 250]
  let s = ''
  // a stack of bound volumes
  const stack = [
    [120, 200, 280, 26],
    [136, 174, 250, 24],
    [128, 150, 262, 22],
  ]
  for (const [x, y, w, h] of stack) {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#f0dfbb" fill-opacity=".55" stroke-width="1.4"/>`
    s += `<path d="M${x + 22} ${y}v${h}M${x + 30} ${y}v${h}M${x + w - 30} ${y}v${h}M${x + w - 22} ${y}v${h}" stroke-width=".9"/>`
    for (let k = 1; k < 4; k++) s += `<path d="M${x + 44} ${y + (h * k) / 4}H${x + w - 44}" stroke-width=".5"/>`
  }
  // an open book on top
  s += `<path d="M260 142C224 118 164 116 118 128V50C164 38 224 40 260 66C296 40 356 38 402 50V128C356 116 296 118 260 142Z" fill="#f4e6c6" fill-opacity=".9" stroke-width="1.5"/>`
  s += `<path d="M260 66V142" stroke-width="1.2"/><path d="M106 136C160 124 226 126 260 150C294 126 360 124 414 136" stroke-width="1.3"/>`
  for (let r = 0; r < 6; r++) {
    const f = 62 + r * 10
    s += `<path d="M136 ${f - 8}Q192 ${f - 12} 244 ${f + 8}" stroke-width=".7"/><path d="M276 ${f + 8}Q328 ${f - 12} 384 ${f - 8}" stroke-width=".7"/>`
  }
  s += `<path d="M60 228Q260 238 460 228" stroke-width="1.4"/>`
  for (let i = 0; i < 4; i++) s += `<path d="M${90 + i * 26} ${236 + i * 3}H${430 - i * 26}" stroke-width=".6"/>`
  return svg(W, H, s)
}

parchment()
leather()

const near = (a, b, tol) => Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) < tol && Math.abs(a[2] - b[2]) < tol
const plainBackdrop = (colour, tol) => (r, g, b) => near([r, g, b], colour, tol)

const building = await loadImage('public/ui/cict-building.jpg')
engrave(building, {
  name: 'building',
  width: 1100,
  crop: [0, 130, 1024, 450],
  fade: 0.05,
  // the sky: blue, reached from the picture's edge
  isBackground: (r, g, b, y) => y < 330 && b > r - 6 && r + g + b > 300,
})
engrave(await loadImage('public/ui/decor 2.png'), { name: 'yazh', width: 720, isBackground: plainBackdrop([214, 202, 188], 30) })
engrave(await loadImage('public/ui/decor 3.png'), { name: 'veena', width: 900, isBackground: plainBackdrop([232, 208, 176], 34), hatch: 0.5 })

writeFileSync(`${OUT}/gopuram.svg`, gopuram())
writeFileSync(`${OUT}/lotus.svg`, lotus())
writeFileSync(`${OUT}/palm-leaves.svg`, palmLeaves())
writeFileSync(`${OUT}/books.svg`, books())
console.log('done')
