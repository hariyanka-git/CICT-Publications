import { useMemo } from 'react'
import * as THREE from 'three'
import { seeded } from './textures'

// Small props shared by the atrium display cases and the rooms.

const TROPHY_PROFILE = [
  [0, 0],
  [0.28, 0],
  [0.28, 0.06],
  [0.12, 0.1],
  [0.06, 0.2],
  [0.05, 0.42],
  [0.1, 0.48],
  [0.26, 0.62],
  [0.3, 0.86],
  [0.28, 0.88],
  [0, 0.7],
].map(([x, y]) => new THREE.Vector2(x, y))

export function Trophy({ position, scale = 1 }) {
  const geometry = useMemo(() => new THREE.LatheGeometry(TROPHY_PROFILE, 48), [])
  return (
    <mesh position={position} scale={scale} geometry={geometry}>
      <meshStandardMaterial color="#e8b860" metalness={0.85} roughness={0.32} emissive="#4a2e0a" emissiveIntensity={0.6} />
    </mesh>
  )
}

export function BookStack({ position, count = 6, seed = 1, scale = 1 }) {
  const books = useMemo(() => {
    const rand = seeded(seed)
    return Array.from({ length: count }, (_, i) => ({
      y: 0.06 + i * 0.1,
      w: 0.75 + rand() * 0.15,
      d: 0.5 + rand() * 0.08,
      rot: (rand() - 0.5) * 0.2,
      color: ['#e9e3d6', '#2c3446', '#7d5a3e', '#f3efe6', '#1f2430'][Math.floor(rand() * 5)],
    }))
  }, [count, seed])
  return (
    <group position={position} scale={scale}>
      {books.map((b, i) => (
        <mesh key={i} position-y={b.y} rotation-y={b.rot}>
          <boxGeometry args={[b.w, 0.09, b.d]} />
          <meshStandardMaterial color={b.color} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}
