// Fills the masked holes in an image channel from the pixels around them: a
// push-pull fill. The known pixels are averaged down a pyramid until every hole
// is covered, then brought back up into the holes bilinearly. Smooth, with no
// seams, and fast enough for whole images.

// One channel: `values` (Float32Array, w × h), `known` (1 = keep, 0 = fill).
export function pushPullFill(values, known, w, h) {
  if (w <= 2 || h <= 2) {
    let sum = 0
    let n = 0
    for (let i = 0; i < w * h; i++) if (known[i]) (sum += values[i]), n++
    const avg = n ? sum / n : 0
    return values.map((v, i) => (known[i] ? v : avg))
  }
  const w2 = Math.ceil(w / 2)
  const h2 = Math.ceil(h / 2)
  const small = new Float32Array(w2 * h2)
  const smallKnown = new Uint8Array(w2 * h2)
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < w2; x++) {
      let sum = 0
      let n = 0
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const sx = x * 2 + dx
          const sy = y * 2 + dy
          if (sx < w && sy < h && known[sy * w + sx]) (sum += values[sy * w + sx]), n++
        }
      }
      if (n) (small[y * w2 + x] = sum / n), (smallKnown[y * w2 + x] = 1)
    }
  }
  const filled = pushPullFill(small, smallKnown, w2, h2)
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (known[i]) {
        out[i] = values[i]
        continue
      }
      const fx = Math.min(w2 - 1, Math.max(0, (x - 0.5) / 2))
      const fy = Math.min(h2 - 1, Math.max(0, (y - 0.5) / 2))
      const x0 = Math.floor(fx)
      const y0 = Math.floor(fy)
      const x1 = Math.min(w2 - 1, x0 + 1)
      const y1 = Math.min(h2 - 1, y0 + 1)
      const tx = fx - x0
      const ty = fy - y0
      const top = filled[y0 * w2 + x0] * (1 - tx) + filled[y0 * w2 + x1] * tx
      const bottom = filled[y1 * w2 + x0] * (1 - tx) + filled[y1 * w2 + x1] * tx
      out[i] = top * (1 - ty) + bottom * ty
    }
  }
  return out
}

// All three colour channels of RGBA `data` (w × h) filled where `mask` is set.
export function fillRGB(data, w, h, mask) {
  const known = mask.map((m) => (m ? 0 : 1))
  return [0, 1, 2].map((c) => {
    const ch = new Float32Array(w * h)
    for (let i = 0; i < w * h; i++) ch[i] = data[i * 4 + c]
    return pushPullFill(ch, known, w, h)
  })
}

// A mask with the boxes [x0, y0, x1, y1] set.
export function boxMask(w, h, boxes) {
  const m = new Uint8Array(w * h)
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m[y * w + x] = 1
  return m
}

// The mask grown by one pixel (4-neighbourhood), `passes` times.
export function grow(mask, w, h, passes) {
  for (let p = 0; p < passes; p++) {
    const g = mask.slice()
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - w] || mask[i + w])) g[i] = 1
      }
    }
    mask = g
  }
  return mask
}

// Blends the filled pixels with their neighbours (3 passes of a 3×3 kernel,
// weighted to the centre) so no outline of the hole remains. In place.
export function soften(channels, mask, w, h) {
  for (const soft of channels) {
    for (let pass = 0; pass < 3; pass++) {
      const prev = soft.slice()
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          if (!mask[i]) continue
          soft[i] = (prev[i] * 4 + prev[i - 1] + prev[i + 1] + prev[i - w] + prev[i + w] + prev[i - w - 1] + prev[i - w + 1] + prev[i + w - 1] + prev[i + w + 1]) / 12
        }
      }
    }
  }
}
