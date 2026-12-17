import * as THREE from 'three'

// Pieces shared by the domes built after public/textures/timeline/dome-plain.png:
// the atrium's GrandDome (Scene3D.jsx) and the Timeline room's ceiling
// (rooms/TimelineDome.jsx).

// An indexed surface over a grid; `at(i, j)` returns [position, u, v]. The
// faces point towards an observer inside the dome (`flip` for surfaces whose
// i and j run the other way round).
export function gridGeometry(rows, cols, at, flip = false) {
  const position = []
  const uv = []
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const [p, u, v] = at(i, j)
      position.push(p.x, p.y, p.z)
      uv.push(u, v)
    }
  }
  const index = []
  const id = (i, j) => i * (cols + 1) + j
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const [a, b, c, d] = [id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)]
      if (flip) index.push(a, c, b, c, d, b)
      else index.push(a, b, c, c, b, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Where in dome-plain.png clean marble can be seen: a sector to the right of
// the camera, turned on its side to run up the dome. Its baked lighting is
// divided out (the lighting comes from the scene) and only the veining is
// kept, recoloured to warm ivory, so the patch tiles evenly over a sector.
const MARBLE_CROP = { x: 1125, y: 345, w: 165, h: 125 }
const MARBLE_TONE = [242, 229, 205]

export function plainMarbleTexture(image, tone = MARBLE_TONE) {
  const { x, y, w, h } = MARBLE_CROP
  const canvas = (cw, ch) => Object.assign(document.createElement('canvas'), { width: cw, height: ch })
  const fine = canvas(512, 768)
  const ctx = fine.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(512, 0)
  ctx.rotate(Math.PI / 2)
  ctx.drawImage(image, x, y, w, h, 0, 0, 768, 512)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  // the broad light across the patch: shrunk to a few pixels, then enlarged
  const small = canvas(5, 8)
  small.getContext('2d').drawImage(fine, 0, 0, 5, 8)
  const broad = canvas(512, 768)
  const bctx = broad.getContext('2d', { willReadFrequently: true })
  bctx.imageSmoothingQuality = 'high'
  bctx.drawImage(small, 0, 0, 512, 768)
  const pixels = ctx.getImageData(0, 0, 512, 768)
  const light = bctx.getImageData(0, 0, 512, 768).data
  for (let i = 0; i < pixels.data.length; i += 4) {
    // one luminance ratio for all channels: veins stay, the orange cast goes
    const lum = (d) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11
    const ratio = 1 + (lum(pixels.data) / Math.max(1, lum(light)) - 1) * 0.85
    for (let c = 0; c < 3; c++) pixels.data[i + c] = tone[c] * ratio
  }
  ctx.putImageData(pixels, 0, 0)
  const made = new THREE.CanvasTexture(fine)
  made.colorSpace = THREE.SRGBColorSpace
  made.wrapS = made.wrapT = THREE.MirroredRepeatWrapping
  made.anisotropy = 8
  return made
}
