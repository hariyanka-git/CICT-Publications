import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Lotuses, as solid carved gold.

export function petal(length, width, thick) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(width * 0.9, length * 0.14, width * 1.05, length * 0.56, 0, length)
  s.bezierCurveTo(-width * 1.05, length * 0.56, -width * 0.9, length * 0.14, 0, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth: thick * 0.4, bevelEnabled: true, bevelThickness: thick * 0.3, bevelSize: width * 0.16, bevelSegments: 3, curveSegments: 10 })
  g.deleteAttribute('uv')
  return g
}

// petals turned to `angle` around the bloom's centre, tips lifted by `tilt`
export function petalAt(geometry, angle, tilt, z, base = 0) {
  const m = new THREE.Matrix4().makeRotationZ(angle).multiply(new THREE.Matrix4().makeTranslation(0, base, z)).multiply(new THREE.Matrix4().makeRotationX(tilt))
  return geometry.clone().applyMatrix4(m)
}

// The upright bud carved along the ribs and the drum: about one unit tall,
// centred on the origin, facing +z.
export function budGeometry() {
  const parts = []
  const add = (len, w, list, z) => list.forEach(([a, tilt]) => parts.push(petalAt(petal(len, w, 0.05), a, tilt, z)))
  add(0.74, 0.17, [[1.45, 0.1], [-1.45, 0.1]], 0)
  add(0.86, 0.22, [[1.0, 0.12], [-1.0, 0.12]], 0.015)
  add(0.98, 0.25, [[0.5, 0.22], [-0.5, 0.22]], 0.03)
  add(1.02, 0.31, [[0, 0.34]], 0.06)
  const base = new THREE.TorusGeometry(0.14, 0.035, 8, 24).toNonIndexed()
  base.scale(1.6, 0.5, 1)
  base.translate(0, -0.03, 0.05)
  base.deleteAttribute('uv')
  parts.push(base)
  return mergeGeometries(parts).translate(0, -0.42, 0)
}
