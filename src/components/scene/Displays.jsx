import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { glowTexture, newsScreenTexture } from './textures'
import { playSFX } from '../../utils/AudioManager'

// Glass display terminals used in the Achievements Gallery and the News &
// Events room: a white plinth, a glass case with gold edges and whatever is
// placed inside. Clicking one highlights its story in the room's side panel.

const GOLD = new THREE.Color(1, 0.78, 0.46)
const CASE = { w: 1.9, h: 1.5, d: 1.1, base: 0.9 }

export function NewsScreen({ position = [0, 0.6, 0] }) {
  const map = useMemo(() => newsScreenTexture(), [])
  return (
    <mesh position={position}>
      <planeGeometry args={[1.6, 1]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

export function GlobeHologram() {
  const ref = useRef()
  useFrame((_, delta) => {
    ref.current.rotation.y += Math.min(delta, 0.1) * 0.3
  })
  return (
    <group position-y={0.7}>
      <group ref={ref}>
        <mesh>
          <icosahedronGeometry args={[0.48, 3]} />
          <meshBasicMaterial color={[0.45, 0.8, 1]} wireframe transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshBasicMaterial color={[0.2, 0.45, 0.9]} transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <sprite scale={1.7}>
        <spriteMaterial map={glowTexture()} color={[0.4, 0.7, 1]} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  )
}

export function GlassTerminal({ position, rotationY = 0, active = false, onSelect, children }) {
  const [hovered, setHovered] = useState(false)
  const halo = useRef()
  const lit = hovered || active
  useCursor(hovered)
  useFrame((_, delta) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, lit ? 0.85 : 0.35, 6, Math.min(delta, 0.1))
  })
  return (
    <group
      position={position}
      rotation-y={rotationY}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        playSFX('click', { soft: true })
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6) return
        playSFX('click')
        onSelect?.()
      }}
    >
      <mesh position-y={CASE.base / 2}>
        <boxGeometry args={[CASE.w + 0.16, CASE.base, CASE.d + 0.16]} />
        <meshStandardMaterial color="#f4f1ec" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.05, (CASE.d + 0.16) / 2 + 0.01]}>
        <boxGeometry args={[CASE.w, 0.02, 0.02]} />
        <meshBasicMaterial color={GOLD} toneMapped={false} />
      </mesh>
      <group position-y={CASE.base}>
        <mesh position-y={CASE.h / 2}>
          <boxGeometry args={[CASE.w, CASE.h, CASE.d]} />
          <meshStandardMaterial color="#f2f7fb" transparent opacity={0.12} roughness={0.05} metalness={0.9} depthWrite={false} />
          <Edges color={lit ? '#fff1d0' : GOLD} toneMapped={false} />
        </mesh>
        <group position-y={0.02}>{children}</group>
      </group>
      <mesh position-y={0.005} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[CASE.w + 1.2, CASE.d + 1.2]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={GOLD} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}
