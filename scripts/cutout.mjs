// Cuts a prop out of a plain studio backdrop: floods the backdrop in from the
// border, crops to what is left, feathers the edge over a 3×3 neighbourhood and
// bleeds colours outwards so filtering never pulls the backdrop into the edge.
// Prints the cut's size and aspect ratio.
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const STEP = 18 // largest change between neighbouring backdrop pixels

// Backdrops: `is` takes a pixel's [r, g, b]; `edge` is a looser test that lets
// the flood carry on through the anti-aliased fringe while colours change slowly.
export const WHITE_BACKDROP = {
  is: (r, g, b) => r > 232 && g > 232 && b > 232,
  edge: (r) => r > 202,
}
export const BLACK_BACKDROP = {
  is: (r, g, b) => Math.max(r, g, b) < 26,
  edge: (r, g, b) => Math.max(r, g, b) < 58,
}

// `options.seed`, if given, takes a pixel's [r, g, b] and marks backdrop the
// flood must also start from inside the picture: pockets of backdrop that the
// subject encloses (the triangle under a banner's hanging cord, say).
export async function cutOut(src, out, backdrop = WHITE_BACKDROP, options = {}) {
  const im = await loadImage(src)
  const W = im.width
  const H = im.height
  const c = createCanvas(W, H)
  const cx = c.getContext('2d')
  cx.drawImage(im, 0, 0)
  const data = cx.getImageData(0, 0, W, H).data
  const rgb = (i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
  const isBack = (i) => backdrop.is(...rgb(i))
  const near = (i, j) => Math.abs(data[i * 4] - data[j * 4]) + Math.abs(data[i * 4 + 1] - data[j * 4 + 1]) + Math.abs(data[i * 4 + 2] - data[j * 4 + 2]) < STEP

  const outside = new Uint8Array(W * H)
  const stack = []
  const seed = (i) => {
    if (!outside[i] && isBack(i)) {
      outside[i] = 1
      stack.push(i)
    }
  }
  for (let x = 0; x < W; x++) seed(x), seed((H - 1) * W + x)
  for (let y = 0; y < H; y++) seed(y * W), seed(y * W + W - 1)
  if (options.seed) for (let i = 0; i < W * H; i++) if (options.seed(...rgb(i))) seed(i)
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (n < 0 || n >= W * H || outside[n]) continue
      if (isBack(n) || (near(n, i) && backdrop.edge(...rgb(n)))) {
        outside[n] = 1
        stack.push(n)
      }
    }
  }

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
  const canvas = createCanvas(cw, ch)
  const ctx = canvas.getContext('2d')
  const od = ctx.createImageData(cw, ch)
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
  for (let q = 0; q < queue.length; q++) {
    const p = queue[q]
    const x = p % cw
    for (const n of [x > 0 ? p - 1 : -1, x < cw - 1 ? p + 1 : -1, p - cw, p + cw]) {
      if (n < 0 || n >= cw * ch || hasColour[n]) continue
      hasColour[n] = 1
      for (let k = 0; k < 3; k++) od.data[n * 4 + k] = od.data[p * 4 + k]
      queue.push(n)
    }
  }
  ctx.putImageData(od, 0, 0)
  writeFileSync(out, canvas.toBuffer('image/png'))
  console.log(`${out}  ${cw}×${ch}  aspect ${(cw / ch).toFixed(4)}`)
}
