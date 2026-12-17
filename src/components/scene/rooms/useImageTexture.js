import { useEffect, useState } from 'react'
import * as THREE from 'three'

const loader = new THREE.TextureLoader()

// Loads an image into a texture; resolves to null (never throws) if the file
// is missing, so a room can fall back to a plain material. `configure`, if
// given, must be stable (module-level); it runs on the texture once loaded
// (for example to crop it with offset / repeat).
export function useImageTexture(url, configure) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    if (!url) return
    let alive = true
    let loaded = null
    loader.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        configure?.(t)
        loaded = t
        if (alive) setTexture(t)
        else t.dispose()
      },
      undefined,
      () => alive && setTexture(null),
    )
    return () => {
      alive = false
      loaded?.dispose()
    }
  }, [url, configure])
  return url ? texture : null
}
