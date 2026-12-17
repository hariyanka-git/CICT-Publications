// Prepares the Achievements room's art from the design in public/ui/achievements-design/
// ("achievements-room-design.png" is the whole room, the reference; the others are its
// pieces), into public/ui/achievements-design/cut/ under plain names:
//
//   gopuram.webp   the gopuram sketch, its sepia lines on a transparent ground (the paper's
//                  cream taken out, so it sits on the wall's cream marble as in the design)
//   ship.webp      the sailing ship sketch, the same way
//   shelf.webp     the lit arch of books from "saraswathi-library-shelf.png", cut out of
//                  its white backdrop (the cabinet below it is left off, as in the design)
//   jali.webp      the lit jali panel with its frame and lotus urn, cut out
//
//   npm run extract:achievements

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(ROOT, 'public', 'ui', 'achievements-design')
const OUT = path.join(DIR, 'cut')
mkdirSync(OUT, { recursive: true })

async function save(canvas, name, quality = 90) {
  writeFileSync(path.join(OUT, name), await canvas.encode('webp', quality))
  console.log(`public/ui/achievements-design/cut/${name}  ${canvas.width}×${canvas.height}  aspect ${(canvas.width / canvas.height).toFixed(4)}`)
}

// the ink of a sketch on cream paper: the colour kept, the alpha from how far each pixel
// is darker than the paper; trimmed to the drawing and scaled to `width`
async function ink(file, name, width = 1100) {
  const im = await loadImage(path.join(DIR, file))
  const c = createCanvas(im.width, im.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(im, 0, 0)
  const img = ctx.getImageData(0, 0, im.width, im.height)
  const d = img.data
  // the paper: the brightest corner's luminance
  const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
  const paper = Math.max(...[0, im.width - 1, (im.height - 1) * im.width, im.width * im.height - 1].map((p) => lum(p * 4)))
  let [x0, y0, x1, y1] = [im.width, im.height, 0, 0]
  for (let y = 0; y < im.height; y++) {
    for (let x = 0; x < im.width; x++) {
      const i = (y * im.width + x) * 4
      const a = Math.max(0, Math.min(255, (paper - 6 - lum(i)) * 3.2))
      d[i + 3] = a
      if (a > 24) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
    }
  }
  ctx.putImageData(img, 0, 0)
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const s = width / w
  const out = createCanvas(width, Math.round(h * s))
  const octx = out.getContext('2d')
  octx.imageSmoothingQuality = 'high'
  octx.drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height)
  await save(out, name)
}

// a crop of a picture, cut out of its white backdrop, scaled to at most `maxH` high
async function cutCrop(file, name, [sx, sy, sw, sh], maxH) {
  const im = await loadImage(path.join(DIR, file))
  const crop = createCanvas(sw, sh)
  crop.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh)
  const a = path.join(tmpdir(), `cict-achv-${name}-a.png`)
  const b = path.join(tmpdir(), `cict-achv-${name}-b.png`)
  writeFileSync(a, crop.toBuffer('image/png'))
  await cutOut(a, b, WHITE_BACKDROP)
  const cut = await loadImage(b)
  rmSync(a, { force: true })
  rmSync(b, { force: true })
  const s = Math.min(1, maxH / cut.height)
  const out = createCanvas(Math.round(cut.width * s), Math.round(cut.height * s))
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(cut, 0, 0, out.width, out.height)
  await save(out, name)
}

await ink('gopuram-sketch.png', 'gopuram.webp')
await ink('ship-sketch.png', 'ship.webp')
// the shelf: the arch and its books, down to the shelf's front edge (above the name plaque)
await cutCrop('saraswathi-library-shelf.png', 'shelf.webp', [120, 40, 846, 712], 1024)
// the jali: the framed panel, the margin around it white
await cutCrop('jali-panel.png', 'jali.webp', [400, 10, 286, 1418], 2048)
