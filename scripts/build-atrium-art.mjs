// Prepares the Main Atrium's new art (scene/Atrium.jsx, Scene3D.jsx: GrandDome) from
// the designs in public/ui/, into public/ui/atrium/ under plain file names (no spaces
// or brackets, so the paths are the same in dev and in the build):
//
//   floor-medallion.webp    the marble, gold and maroon lotus medallion laid round the
//                           pedestal ("Ornate Gold and Marble Lotus Medallion-6.png")
//   ceiling-medallion.webp  the golden lotus ceiling medallion at the dome's crown
//                           ("Opulent Golden Lotus Ceiling Medallion-5.png")
//   lotus-column.webp       the illuminated gold, marble and mahogany lotus column
//                           ("Ornate Golden Lotus Atrium Column-3.png")
//
// The medallions are photographed at an angle, as flattened ellipses: each is cut
// out of its white backdrop, its top face (the rim's visible edge left off) stretched
// back to a circle, and everything outside the circle cleared. The whole atrium design
// ("Hall of Knowledge Atrium-1.png") and the pedestal ("Floating CICT Book
// Pedestal-4.png") are the references for the rest, built in 3D.
//
//   npm run extract:atrium

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const UI = path.join(ROOT, 'public', 'ui')
const OUT = path.join(UI, 'atrium')
mkdirSync(OUT, { recursive: true })

async function cut(file, name) {
  const tmp = path.join(tmpdir(), `cict-atrium-${name}.png`)
  await cutOut(path.join(UI, file), tmp, WHITE_BACKDROP)
  const image = await loadImage(tmp)
  rmSync(tmp, { force: true })
  return image
}

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/atrium/${name}  ${canvas.width}×${canvas.height}  aspect ${(canvas.width / canvas.height).toFixed(4)}`)
}

// the ellipse's top face (all but `edge` of its height, the rim seen below it) as a circle
async function circle(image, name, { edge = 0.04, size = 2048 } = {}) {
  const c = createCanvas(size, size)
  const ctx = c.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, image.width, image.height * (1 - edge), 0, 0, size, size)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
  ctx.fill()
  await save(c, name)
}

await circle(await cut('Ornate Gold and Marble Lotus Medallion-6.png', 'floor'), 'floor-medallion.webp', { edge: 0.05 })
await circle(await cut('Opulent Golden Lotus Ceiling Medallion-5.png', 'ceiling'), 'ceiling-medallion.webp', { edge: 0.03 })
{
  const column = await cut('Ornate Golden Lotus Atrium Column-3.png', 'column')
  const s = Math.min(1, 2048 / column.height)
  const c = createCanvas(Math.round(column.width * s), Math.round(column.height * s))
  const ctx = c.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(column, 0, 0, c.width, c.height)
  await save(c, 'lotus-column.webp')
}
