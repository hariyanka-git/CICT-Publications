// Cuts the room door's arch out of public/ui/room arch.png (1312 × 1199) into
// a clean texture, public/ui/room-arch-cut.png. The source holds the carved
// arch at near-full alpha, but also a grey haze filling the opening, a floor
// reflection under it, and a fringe of stray colours around it at near-zero
// alpha. Only the arch is kept. Prints the measurements PortalDoor.jsx uses.
// Run: npm run extract:arch
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const SRC = 'public/ui/room arch.png'
const OUT = 'public/ui/room-arch-cut.png'
const SOLID = 235 // the arch sits at about 252; the haze never passes about 225
const FLOOR_Y = 1149 // last source row of the plinths; below it is only reflection

const im = await loadImage(SRC)
const W = im.width
const H = im.height
const src = createCanvas(W, H)
const sctx = src.getContext('2d')
sctx.drawImage(im, 0, 0)
const data = sctx.getImageData(0, 0, W, H).data

// flood fill over the cells `pass` allows, from the given starting indices
function flood(starts, pass) {
  const seen = new Uint8Array(W * H)
  const stack = []
  const push = (i) => {
    if (!seen[i] && pass(i)) {
      seen[i] = 1
      stack.push(i)
    }
  }
  starts.forEach(push)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    if (x > 0) push(i - 1)
    if (x < W - 1) push(i + 1)
    if (i >= W) push(i - W)
    if (i < W * (H - 1)) push(i + W)
  }
  return seen
}

let mask = new Uint8Array(W * H)
for (let y = 0; y <= FLOOR_Y; y++) {
  for (let x = 0; x < W; x++) mask[y * W + x] = data[(y * W + x) * 4 + 3] >= SOLID ? 1 : 0
}

// keep the arch (the piece holding the crown of the lotus); specks of haze go
const crown = mask.indexOf(1)
mask = flood([crown], (i) => mask[i])
// close pinholes: anything the outside cannot reach is part of the arch
const border = []
for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x)
for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1)
const outside = flood(border, (i) => !mask[i])

// trim to the arch, then soften the cut edge by a pixel
let [x0, y0, x1, y1] = [W, H, 0, 0]
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (outside[y * W + x]) continue
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
}
const cw = x1 - x0 + 1
const ch = y1 - y0 + 1
const solidAt = (x, y) => (x >= 0 && y >= 0 && x < W && y < H && !outside[y * W + x] ? 1 : 0)

const out = createCanvas(cw, ch)
const octx = out.getContext('2d')
const od = octx.createImageData(cw, ch)
const hasColour = new Uint8Array(cw * ch)
const queue = []
for (let y = 0; y < ch; y++) {
  for (let x = 0; x < cw; x++) {
    const sx = x + x0
    const sy = y + y0
    let cover = 0
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) cover += solidAt(sx + dx, sy + dy)
    const i = (y * cw + x) * 4
    od.data[i + 3] = Math.round((255 * cover) / 9)
    if (solidAt(sx, sy)) {
      const si = (sy * W + sx) * 4
      od.data[i] = data[si]
      od.data[i + 1] = data[si + 1]
      od.data[i + 2] = data[si + 2]
      hasColour[y * cw + x] = 1
      queue.push(y * cw + x)
    }
  }
}
// bleed the arch's colours outwards through the transparent pixels, so texture
// filtering and mipmaps cannot pull a dark or stray colour into the edge
for (let q = 0; q < queue.length; q++) {
  const p = queue[q]
  const x = p % cw
  for (const n of [x > 0 ? p - 1 : -1, x < cw - 1 ? p + 1 : -1, p - cw, p + cw]) {
    if (n < 0 || n >= cw * ch || hasColour[n]) continue
    hasColour[n] = 1
    for (let c = 0; c < 3; c++) od.data[n * 4 + c] = od.data[p * 4 + c]
    queue.push(n)
  }
}
octx.putImageData(od, 0, 0)
writeFileSync(OUT, out.toBuffer('image/png'))

// measurements, in cut-image pixels with y up from the floor
const cx = Math.round(cw / 2)
const clear = (x, y) => outside[(y + y0) * W + x + x0] === 1
const edgeRow = ch - 1 - Math.round(ch * 0.25)
let left = cx
while (left > 0 && clear(left - 1, edgeRow)) left--
let right = cx
while (right < cw - 1 && clear(right + 1, edgeRow)) right++
let top = ch - 1
while (top > 0 && clear(cx, top - 1)) top--
console.log(`${OUT}  ${cw}×${ch}`)
console.log(`opening: x ${left}–${right} (${right - left + 1} wide, centre ${(left + right + 1) / 2}), crown ${ch - top} above the floor`)
// how much of the opening's outline clears a rectangle cut in the wall behind
for (const half of [0.5, 0.52, 0.54, 0.56]) {
  const dx = Math.round((right - left + 1) * half)
  for (const s of [-1, 1]) {
    const x = (left + right + 1) / 2 + s * dx
    let y = 0
    while (y < ch && clear(Math.round(x), y)) y++
    let hi = y
    while (hi < ch && !clear(Math.round(x), hi)) hi++
    console.log(`  at ${s * half} × opening width: arch covers ${y === ch ? '-' : ch - hi}–${ch - y} above the floor`)
  }
}
