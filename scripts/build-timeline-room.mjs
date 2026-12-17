// Prepares the Timeline room's art (rooms/TimelineRoom.jsx) from the designs in
// public/ui/, into public/ui/timeline/ under plain file names (no spaces or curly
// quotes, so the paths are the same in dev and in the build):
//
//   backdrop.webp     the curved wall: the glowing header, hanging lamps and the sepia
//                     murals of a ship and a gopuram ("ChatGPT Image Nov 19, 2026,
//                     04_27_38 PM-2.png")
//   plinth.webp       the "CICT காலவரிசை" plinth under its golden lotus, cut out of its
//                     white backdrop ("ChatGPT Image Nov 19, 2026, 04_27_36 PM-1.png")
//   yali-pillar.webp  the stone pillar with its golden yāḷi, cut out of its white
//                     backdrop (timeline/yali-pillar.png)
//
// The whole design ("CICT’s Glowing Tamil Heritage Timeline.png") is the reference
// for how they sit together. Prints each cut's size and aspect, which
// timelineArt.js (TIMELINE_ART) records.
//
//   npm run extract:timeline-room

import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHITE_BACKDROP, cutOut } from './cutout.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const UI = path.join(ROOT, 'public', 'ui')
const OUT = path.join(UI, 'timeline')
mkdirSync(OUT, { recursive: true })

// scales `image` to fit within `max` pixels on its longer side and saves it as WebP
async function save(image, name, max, quality = 90) {
  const s = Math.min(1, max / Math.max(image.width, image.height))
  const w = Math.round(image.width * s)
  const h = Math.round(image.height * s)
  const c = createCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, w, h)
  writeFileSync(path.join(OUT, name), await c.encode('webp', quality))
  console.log(`public/ui/timeline/${name}  ${w}×${h}  aspect ${(w / h).toFixed(4)}`)
}

// cut out of a white studio backdrop (cutout.mjs), then saved
async function cut(src, name, max) {
  const tmp = path.join(tmpdir(), `cict-timeline-${name}.png`)
  await cutOut(src, tmp, WHITE_BACKDROP)
  await save(await loadImage(tmp), name, max)
  rmSync(tmp, { force: true })
}

await save(await loadImage(path.join(UI, 'ChatGPT Image Nov 19, 2026, 04_27_38 PM-2.png')), 'backdrop.webp', 2048, 88)
await cut(path.join(UI, 'ChatGPT Image Nov 19, 2026, 04_27_36 PM-1.png'), 'plinth.webp', 1400)
await cut(path.join(OUT, 'yali-pillar.png'), 'yali-pillar.webp', 2048)
