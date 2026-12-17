import * as THREE from 'three'
import { creamMarbleTexture } from '../textures'

// The one wall finish every exhibition room shares: the warm cream marble of the
// Main Atrium and the Hall of Knowledge, so the building reads as one. (The Audio
// Books room keeps its own.) One material for all, made on first use.
let material = null
export function roomWallMaterial() {
  material ??= new THREE.MeshStandardMaterial({ map: creamMarbleTexture(3, 1.5), roughness: 0.4, emissive: '#fff1dc', emissiveIntensity: 0.18 })
  return material
}
