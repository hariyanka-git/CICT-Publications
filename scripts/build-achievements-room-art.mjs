#!/usr/bin/env node
// Prepares the art in public/ui/achievements room/ for the 3D room, writing to its
// cut/ folder and leaving the originals as they are. Re-run after changing them.
//
// The arch sits on black and the pillar and peacock on white, so their backgrounds
// are removed by flood fill (which leaves highlights inside the art alone). The floor
// and ceiling are perspective photographs: their medallions are lifted out and
// stretched back into true circles, since the 3D camera adds its own perspective.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas, loadImage } from '@napi-rs/canvas'

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/ui/achievements room')
const OUT = path.join(DIR, 'cut')
fs.mkdirSync(OUT, { recursive: true })

async function read(name) {
  const img = await loadImage(path.join(DIR, name))
  const canvas = createCanvas(img.width, img.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  return { canvas, ctx, w: img.width, h: img.height, image: ctx.getImageData(0, 0, img.width, img.height) }
}

// Clears everything connected to `seeds` that `isBackground` accepts, softens the
// edge by two pixels, and returns the box left over.
function cutOut({ ctx, w, h, image }, isBackground, seeds) {
  const d = image.data
  const clear = new Uint8Array(w * h)
  const stack = seeds.map(([x, y]) => y * w + x)
  while (stack.length) {
    const p = stack.pop()
    if (clear[p]) continue
    const i = p * 4
    if (!isBackground(d[i], d[i + 1], d[i + 2])) continue
    clear[p] = 1
    const x = p % w
    if (x > 0) stack.push(p - 1)
    if (x < w - 1) stack.push(p + 1)
    if (p >= w) stack.push(p - w)
    if (p < w * (h - 1)) stack.push(p + w)
  }
  const near = (p, r) => {
    const x = p % w
    const y = (p - x) / w
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && clear[ny * w + nx]) return true
      }
    }
    return false
  }
  let [x0, y0, x1, y1] = [w, h, 0, 0]
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    if (clear[p] || near(p, 1)) d[i + 3] = 0
    else if (near(p, 2)) d[i + 3] = 128
    if (d[i + 3] > 0) {
      const x = p % w
      const y = (p - x) / w
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  ctx.putImageData(image, 0, 0)
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
}

async function save(name, source, box, scale = 1) {
  const canvas = createCanvas(Math.round(box.w * scale), Math.round(box.h * scale))
  canvas.getContext('2d').drawImage(source, box.x, box.y, box.w, box.h, 0, 0, canvas.width, canvas.height)
  const file = path.join(OUT, name)
  fs.writeFileSync(file, name.endsWith('.jpg') ? await canvas.encode('jpeg', 88) : await canvas.encode('webp', 90))
  console.log(name, canvas.width, canvas.height, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`, `aspect ${(box.w / box.h).toFixed(4)}`)
}

const white = (r, g, b) => r > 232 && g > 232 && b > 232
const black = (r, g, b) => r < 14 && g < 14 && b < 14

function cornerSeeds(w, h) {
  return [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]
}

const arch = await read('arch.png')
// the opening, and all around the outside
const archBox = cutOut(arch, black, [...cornerSeeds(arch.w, arch.h), [Math.round(arch.w / 2), Math.round(arch.h / 2)], [Math.round(arch.w / 2), arch.h - 1]])
await save('arch.webp', arch.canvas, archBox)

const pillar = await read('pillar.png')
await save('pillar.webp', pillar.canvas, cutOut(pillar, white, cornerSeeds(pillar.w, pillar.h)))

const peacock = await read('peacock prop.png')
// the corners, and the enclosed gaps between its legs and in front of its tail
const gapSeeds = []
for (let y = 760; y < 1010; y += 4) for (let x = 470; x < 780; x += 4) gapSeeds.push([x, y])
await save('peacock.webp', peacock.canvas, cutOut(peacock, white, [...cornerSeeds(peacock.w, peacock.h), ...gapSeeds]))

// An ellipse in the photograph, stretched to fill a square, with a soft or sharp rim.
async function medallion(file, name, ellipse, feather, size = 1536) {
  const { canvas } = await read(file)
  const { cx, cy, rx, ry } = ellipse
  const out = createCanvas(size, size)
  const ctx = out.getContext('2d')
  ctx.drawImage(canvas, cx - rx, cy - ry, rx * 2, ry * 2, 0, 0, size, size)
  const image = ctx.getImageData(0, 0, size, size)
  const c = size / 2
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c
      image.data[(y * size + x) * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (1 - r) / feather)))
    }
  }
  ctx.putImageData(image, 0, 0)
  fs.writeFileSync(path.join(OUT, name), await out.encode('webp', 90))
  console.log(name, size, size, `${(fs.statSync(path.join(OUT, name)).size / 1024).toFixed(0)} KB`)
}

// measured on the 2168 × 725 and 2170 × 725 photographs, just outside the outer rims
await medallion('floor.png', 'floor-medallion.webp', { cx: 1084, cy: 367, rx: 692, ry: 217 }, 0.012)
await medallion('ceiling.png', 'ceiling-medallion.webp', { cx: 1085, cy: 345, rx: 850, ry: 340 }, 0.02)

// The polished marble around the floor's medallion, from a clean corner of the
// photograph, mirrored so that it tiles without a seam.
{
  const { canvas } = await read('floor.png')
  const box = { x: 1740, y: 450, w: 420, h: 270 }
  const cell = 512
  const out = createCanvas(cell * 2, cell * 2)
  const ctx = out.getContext('2d')
  for (const [sx, sy, ox, oy] of [[1, 1, 0, 0], [-1, 1, cell * 2, 0], [1, -1, 0, cell * 2], [-1, -1, cell * 2, cell * 2]]) {
    ctx.save()
    ctx.translate(ox, oy)
    ctx.scale(sx, sy)
    ctx.drawImage(canvas, box.x, box.y, box.w, box.h, 0, 0, cell, cell)
    ctx.restore()
  }
  fs.writeFileSync(path.join(OUT, 'floor-marble.jpg'), await out.encode('jpeg', 86))
  console.log('floor-marble.jpg', cell * 2)
}
