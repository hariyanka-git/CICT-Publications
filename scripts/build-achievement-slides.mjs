// The Achievements room's exhibition panels: the user's slides in public/Book Fair/
// (1.jpg … 30.jpg, one achievement each), saved for the web as
// public/ui/achievements/slides/NN.webp (1600 px wide), shown in each achievement's popup.
// usage: node scripts/build-achievement-slides.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createCanvas, loadImage } from '@napi-rs/canvas'

const SRC = path.resolve('public/Book Fair')
const OUT = path.resolve('public/ui/achievements/slides')
const WIDTH = 1600

fs.mkdirSync(OUT, { recursive: true })
const files = fs
  .readdirSync(SRC)
  .filter((f) => /^\d+\.jpe?g$/i.test(f))
  .sort((a, b) => parseInt(a) - parseInt(b))
for (const file of files) {
  const img = await loadImage(fs.readFileSync(path.join(SRC, file)))
  const w = Math.min(WIDTH, img.width)
  const h = Math.round((img.height * w) / img.width)
  const canvas = createCanvas(w, h)
  canvas.getContext('2d').drawImage(img, 0, 0, w, h)
  const name = `${String(parseInt(file)).padStart(2, '0')}.webp`
  fs.writeFileSync(path.join(OUT, name), await canvas.encode('webp', 84))
  console.log(file, '→', name, `${w}×${h}`)
}
