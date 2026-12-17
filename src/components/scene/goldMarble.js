import * as THREE from 'three'

// The warm champagne-gold veined marble on the gallery's walls, the hallway's
// ceiling and its lamp pedestals (public/textures/gold_marble_wall.jpg). The
// colour is the picture's own: the material is white, so nothing tints it. The
// same picture doubles as a faint bump map, so light catches along the veins.

const URL = '/textures/gold_marble_wall.jpg'

// one texture per tiling, each loaded once and shared (the browser fetches the
// file once); surfaces show it as soon as it arrives
const textures = new Map()

function marbleTexture(repeatX, repeatY, rotation) {
  const key = `${repeatX}x${repeatY}@${rotation}`
  if (textures.has(key)) return textures.get(key)
  const texture = new THREE.TextureLoader().load(URL)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  texture.center.set(0.5, 0.5)
  texture.rotation = rotation
  texture.anisotropy = 8
  textures.set(key, texture)
  return texture
}

/**
 * `repeat`: how many times the picture tiles across the surface's UVs.
 * `rotation`: turns the picture on the surface, e.g. to run its length along
 * a surface's v direction.
 */
export function goldMarbleMaterial({ repeat = [4, 2], rotation = 0 } = {}) {
  const map = marbleTexture(repeat[0], repeat[1], rotation)
  return new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map,
    bumpMap: map,
    bumpScale: 0.15,
    roughness: 0.35,
    metalness: 0.08,
  })
}

export const goldMarbleWallMaterial = () => goldMarbleMaterial()
