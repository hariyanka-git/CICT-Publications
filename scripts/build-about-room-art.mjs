#!/usr/bin/env node
// Prepares the art in public/ui/about room/ for the 3D room, writing to its cut/
// folder and leaving the originals as they are. Re-run after changing them.
//
// The pillar and frieze sit on black, so that is removed by flood fill from the edges
// (dark wood inside the art is left alone). The floor and ceiling are perspective
// photographs: their medallions are lifted out and stretched back into true circles,
// since the 3D camera adds its own perspective.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas, loadImage } from '@napi-rs/canvas'

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/ui/about room')
const OUT = path.join(DIR, 'cut')
fs.mkdirSync(OUT, { recursive: true })

async function read(name) {
  const img = await loadImage(path.join(DIR, name))
  const canvas = createCanvas(img.width, img.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  return { canvas, ctx, w: img.width, h: img.height, image: ctx.getImageData(0, 0, img.width, img.height) }
}

// Clears the near-black (or already transparent) pixels connected to the edges, and
// returns the box of what is left.
function cutOut({ ctx, w, h, image }) {
  const d = image.data
  const isBackground = (i) => d[i + 3] < 40 || (d[i] < 34 && d[i + 1] < 22 && d[i + 2] < 22)
  const clear = new Uint8Array(w * h)
  const stack = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const p = stack.pop()
    if (clear[p] || !isBackground(p * 4)) continue
    clear[p] = 1
    const x = p % w
    if (x > 0) stack.push(p - 1)
    if (x < w - 1) stack.push(p + 1)
    if (p >= w) stack.push(p - w)
    if (p < w * (h - 1)) stack.push(p + w)
  }
  let [x0, y0, x1, y1] = [w, h, 0, 0]
  for (let p = 0; p < w * h; p++) {
    if (clear[p]) {
      d[p * 4 + 3] = 0
      continue
    }
    const x = p % w
    const y = (p - x) / w
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  ctx.putImageData(image, 0, 0)
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
}

async function save(name, source, box) {
  const canvas = createCanvas(box.w, box.h)
  canvas.getContext('2d').drawImage(source, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h)
  const file = path.join(OUT, name)
  fs.writeFileSync(file, await canvas.encode('webp', 90))
  console.log(name, box.w, box.h, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`)
}

const pillar = await read('pillar.png')
await save('pillar.webp', pillar.canvas, cutOut(pillar))
const frieze = await read('frieze.png')
await save('frieze.webp', frieze.canvas, cutOut(frieze))

// An ellipse in the photograph, stretched to fill a square, with a fine soft rim.
async function medallion(file, name, { cx, cy, rx, ry }, size = 1280) {
  const { canvas } = await read(file)
  const out = createCanvas(size, size)
  const ctx = out.getContext('2d')
  ctx.drawImage(canvas, cx - rx, cy - ry, rx * 2, ry * 2, 0, 0, size, size)
  const image = ctx.getImageData(0, 0, size, size)
  const c = size / 2
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c
      image.data[(y * size + x) * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (1 - r) / 0.012)))
    }
  }
  ctx.putImageData(image, 0, 0)
  fs.writeFileSync(path.join(OUT, name), await out.encode('webp', 90))
  console.log(name, size, `${(fs.statSync(path.join(OUT, name)).size / 1024).toFixed(0)} KB`)
}

// measured on the 2172 × 724 photographs, just outside the outer rims
await medallion('floor.png', 'floor-medallion.webp', { cx: 1075, cy: 390, rx: 812, ry: 278 })
await medallion('ceiling.png', 'ceiling-medallion.webp', { cx: 1081, cy: 284, rx: 412, ry: 240 })

// The polished marble beside the floor's medallion, mirrored so that it tiles.
{
  const { canvas } = await read('floor.png')
  const box = { x: 12, y: 70, w: 190, h: 190 } // clear of the reflected lights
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
  // the photograph's warm cast, lifted to the cream of the design
  ctx.fillStyle = 'rgba(248,238,220,0.55)'
  ctx.fillRect(0, 0, cell * 2, cell * 2)
  fs.writeFileSync(path.join(OUT, 'floor-marble.jpg'), await out.encode('jpeg', 86))
  console.log('floor-marble.jpg', cell * 2)
}
