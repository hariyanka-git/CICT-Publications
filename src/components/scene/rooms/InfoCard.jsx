import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { cardTexture, glowTexture } from '../textures'
import { playSFX } from '../../../utils/AudioManager'

// A wall-mounted card (timeline entry, event, institutional note). Glows when
// selected; selecting it opens its details in the room panel.
export default function InfoCard({ item, art, position, rotationY = 0, size = [1.9, 1.27], active, interactive, onFocus, light = true }) {
  const [hovered, setHovered] = useState(false)
  const halo = useRef()
  const map = useMemo(
    () => art ?? cardTexture({ date: item.date ?? 'To be announced', title: item.title, text: item.text, tag: item.placeholder ? 'Placeholder' : item.type }, { light }),
    [art, item, light],
  )
  useCursor(hovered && interactive)
  useFrame((_, delta) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, active ? 0.6 : hovered ? 0.35 : 0, 6, Math.min(delta, 0.1))
  })
  return (
    <group
      position={position}
      rotation-y={rotationY}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        if (interactive) playSFX('click', { soft: true })
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (!interactive || e.delta > 6) return
        playSFX('click')
        onFocus(item.id)
      }}
    >
      <mesh position-z={-0.02}>
        <planeGeometry args={[size[0] * 1.5, size[1] * 1.6]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.78, 0.45]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh>
        <planeGeometry args={size} />
        <meshBasicMaterial map={map} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
