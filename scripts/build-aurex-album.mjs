// Web-sized copies of the AUREX'26 photographs for the spiral book, from the media
// folder of the event's presentation. node scripts/build-aurex-album.mjs <ppt/media>
import { mkdirSync, writeFileSync } from 'node:fs'
import { createCanvas, loadImage } from '@napi-rs/canvas'

const [media] = process.argv.slice(2)
const OUT = 'public/ui/aurex-album'
mkdirSync(OUT, { recursive: true })

const files = [['image1.jpeg', 'photo-01', 1600], ...Array.from({ length: 23 }, (_, i) => [`image${i + 3}.JPG`, `photo-${String(i + 3).padStart(2, '0')}`, 1200])]
for (const [file, name, width] of files) {
  const image = await loadImage(`${media}/${file}`)
  const k = Math.min(1, width / image.width)
  const canvas = createCanvas(Math.round(image.width * k), Math.round(image.height * k))
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  writeFileSync(`${OUT}/${name}.webp`, canvas.toBuffer('image/webp', 78))
  console.log(name, canvas.width, canvas.height)
}
