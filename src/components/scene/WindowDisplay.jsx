import { memo, useMemo } from 'react'
import * as THREE from 'three'
import Frozen from './Frozen'
import { polar } from './geometry'
import { glowTexture, manuscriptTexture, woodPanelTexture } from './textures'

// In front of the window in the atrium's rear wall: the institute's open manuscript
// on a dark teak stand, behind the visitor's first view.
const BOOK_R = 9.95
const PAGE = { w: 1.05, h: 1.42 }

const GOLD = { color: '#e0b050', metalness: 0.9, roughness: 0.28, emissive: '#7a5414', emissiveIntensity: 0.6 }

// One page, gently domed; `side` picks its half of the spread.
function pageGeometry(side) {
  const g = new THREE.PlaneGeometry(PAGE.w, PAGE.h, 24, 1)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + PAGE.w / 2) / PAGE.w
    pos.setX(i, side * u * PAGE.w)
    pos.setZ(i, Math.sin(u * Math.PI) * 0.07 + u * 0.03)
    uv.setX(i, side < 0 ? 0.5 - u / 2 : 0.5 + u / 2)
  }
  g.computeVertexNormals()
  return g
}

function WindowBook({ logo }) {
  const teak = useMemo(() => {
    const t = woodPanelTexture(1).clone()
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, color: '#e0bc94', roughness: 0.38, emissive: '#7a4e28', emissiveMap: t, emissiveIntensity: 0.9 })
  }, [])
  const pages = useMemo(() => {
    const map = manuscriptTexture(logo)
    return new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.38, side: THREE.DoubleSide })
  }, [logo])
  const left = useMemo(() => pageGeometry(-1), [])
  const right = useMemo(() => pageGeometry(1), [])
  return (
    // polar() is on the −z side at phi 0: the book needs no turn to face the atrium
    <group position={polar(0, BOOK_R, 0)}>
      {[
        [2.5, 0.12, 1.3, 0.06],
        [2.2, 0.1, 1.1, 0.17],
        [1.5, 0.62, 0.72, 0.53],
        [2.1, 0.09, 1.04, 0.885],
      ].map(([w, h, d, y]) => (
        <mesh key={y} position-y={y} material={teak}>
          <boxGeometry args={[w, h, d]} />
        </mesh>
      ))}
      {/* gold lines along the stand's front */}
      {[[2.52, 0.125], [1.52, 0.235], [1.52, 0.83], [2.12, 0.935]].map(([w, y]) => (
        <mesh key={y} position={[0, y, w > 2 ? 0.53 : 0.37]}>
          <boxGeometry args={[w, 0.022, 0.02]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
      ))}
      {/* the open book, tilted back on its cradle towards the reader */}
      <group position={[0, 1.52, 0]} rotation-x={-0.82}>
        {/* a subtle gold aura behind the pages */}
        <mesh position-z={-0.13}>
          <planeGeometry args={[3.6, 2.7]} />
          <meshBasicMaterial map={glowTexture()} color={[1, 0.74, 0.32]} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position-z={-0.09} material={teak}>
          <boxGeometry args={[2.26, 1.54, 0.04]} />
        </mesh>
        <mesh position-z={-0.045}>
          <boxGeometry args={[2.16, 1.45, 0.06]} />
          <meshStandardMaterial color="#efe6d4" roughness={0.8} />
        </mesh>
        <mesh geometry={left} material={pages} />
        <mesh geometry={right} material={pages} />
      </group>
    </group>
  )
}

function WindowDisplay({ logo }) {
  return (
    <Frozen>
      <WindowBook logo={logo} />
    </Frozen>
  )
}

export default memo(WindowDisplay)
