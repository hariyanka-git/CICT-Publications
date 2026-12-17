// Cuts the artwork for the 3D landing page out of the design reference
// (design/landing-reference.png, 1024 × 495) into flat, front-on textures in
// public/ui/opening/. Panels seen at an angle are un-skewed from the four corners
// measured on the reference, then sharpened: the reference is small. The wall's
// temple engravings are redrawn from the fine line art in public/ui/poster 1 room.png.
// Run: npm run extract:landing
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const SRC = 'design/landing-reference.png'
const POSTER = 'public/ui/poster 1 room.png'
const OUT = 'public/ui/opening'

// [name, corners TL TR BR BL in reference pixels, output size]
const PIECES = [
  ['landing-mural-left', [[114, 70], [190, 86], [190, 365], [114, 375]], [400, 1500]],
  // stopped above the quill that crosses this panel on the reference
  ['landing-mural-right', [[834, 86], [910, 70], [910, 343], [834, 336]], [400, 1250]],
  ['landing-far-left', [[0, 36], [52, 47], [52, 425], [0, 435]], [300, 1800]],
  ['landing-far-right', [[972, 47], [1024, 36], [1024, 435], [972, 425]], [300, 1800]],
  // the carved corners over the arch; the 3D arch covers their inner edge
  ['landing-spandrel-left', [[256, 78], [410, 78], [410, 345], [256, 345]], [770, 1335]],
  ['landing-spandrel-right', [[614, 78], [768, 78], [768, 345], [614, 345]], [770, 1335]],
]

// Solves the 3 × 3 homography mapping the unit square's corners onto `quad`.
function squareToQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2
  const dx2 = x3 - x2
  const dy1 = y1 - y2
  const dy2 = y3 - y2
  const sx = x0 - x1 + x2 - x3
  const sy = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / den
  const h = (dx1 * sy - sx * dy1) / den
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h]
}

function imageData(img) {
  const c = createCanvas(img.width, img.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, img.width, img.height)
}

// A box blur of one channel plane, for the unsharp mask.
function blur(src, w, h, r) {
  const out = new Float32Array(src.length)
  const tmp = new Float32Array(src.length)
  for (let y = 0; y < h; y++) {
    let sum = 0
    for (let x = -r; x <= r; x++) sum += src[y * w + Math.max(0, Math.min(w - 1, x))]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / (2 * r + 1)
      sum += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let y = -r; y <= r; y++) sum += tmp[Math.max(0, Math.min(h - 1, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / (2 * r + 1)
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

function cut(src, quad, w, h) {
  const [a, b, c, d, e, f, g, i] = squareToQuad(quad)
  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')
  const out = ctx.createImageData(w, h)
  const planes = [0, 1, 2].map(() => new Float32Array(w * h))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w
      const v = (y + 0.5) / h
      const q = g * u + i * v + 1
      const sx = Math.max(0, Math.min(src.width - 1.001, (a * u + b * v + c) / q))
      const sy = Math.max(0, Math.min(src.height - 1.001, (d * u + e * v + f) / q))
      const x0 = Math.floor(sx)
      const y0 = Math.floor(sy)
      const fx = sx - x0
      const fy = sy - y0
      for (let k = 0; k < 3; k++) {
        const at = (px, py) => src.data[(py * src.width + px) * 4 + k]
        planes[k][y * w + x] = at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy) + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy
      }
    }
  }
  const radius = Math.max(2, Math.round((w / Math.hypot(quad[1][0] - quad[0][0], quad[1][1] - quad[0][1])) * 0.9))
  planes.forEach((plane, k) => {
    const soft = blur(plane, w, h, radius)
    for (let p = 0; p < w * h; p++) out.data[p * 4 + k] = plane[p] + (plane[p] - soft[p]) * 0.9
  })
  for (let p = 0; p < w * h; p++) out.data[p * 4 + 3] = 255
  ctx.putImageData(out, 0, 0)
  return canvas
}

const reference = imageData(await loadImage(SRC))
for (const [name, quad, [w, h]] of PIECES) {
  writeFileSync(`${OUT}/${name}.png`, cut(reference, quad, w, h).toBuffer('image/png'))
  console.log(name, w, h)
}

/* the tone-on-tone engravings low on the arch's walnut field */

const poster = await loadImage(POSTER)
const GOPURAM = [335, 868, 257, 404]
const PALM = [100, 680, 192, 540]
const SMALL_PALM = [580, 960, 105, 360]

function engraving(name, w, h, draw) {
  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#d8c096'
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'darken'
  const place = ([sx, sy, sw, sh], x, base, height) => {
    const k = height / sh
    ctx.drawImage(poster, sx, sy, sw, sh, x, base - height, sw * k, height)
  }
  draw(place)
  // the poster's dark ink becomes the alpha of warm gold lines, fading at the edges
  const img = ctx.getImageData(0, 0, w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const lum = img.data[i] * 0.3 + img.data[i + 1] * 0.59 + img.data[i + 2] * 0.11
      const ink = Math.max(0, Math.min(1, (155 - lum) / 95))
      const edge = Math.min(1, x / 36, (w - 1 - x) / 36, y / 20, (h - 1 - y) / 16)
      img.data[i] = 214
      img.data[i + 1] = 160
      img.data[i + 2] = 96
      img.data[i + 3] = 255 * ink * Math.max(0, edge)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.putImageData(img, 0, 0)
  writeFileSync(`${OUT}/${name}.png`, canvas.toBuffer('image/png'))
  console.log(name, w, h)
}

engraving('landing-engrave-left', 860, 684, (place) => {
  place(GOPURAM, 30, 670, 620)
  place(GOPURAM, 420, 670, 330)
  place(GOPURAM, 610, 670, 240)
})
engraving('landing-engrave-right', 860, 684, (place) => {
  place(SMALL_PALM, 40, 670, 240)
  place(SMALL_PALM, 170, 670, 300)
  place(GOPURAM, 250, 670, 300)
  place(PALM, 560, 670, 640)
})
