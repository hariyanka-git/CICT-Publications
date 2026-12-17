import { memo, useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import Frozen from '../Frozen'
import { ROOM } from '../geometry'
import { blackMarbleTexture, labelTexture, whiteMarbleTexture } from '../textures'
import { VESTIBULE, WARM } from './constants'
import { roomWallMaterial } from './roomWall'

// Building blocks shared by every room. Rooms are built in their door's local
// frame: x to the right as seen from the hallway, −z leading into the room.

function Plane({ args, position, rotation, material }) {
  return (
    <mesh position={position} rotation={rotation} material={material}>
      <planeGeometry args={args} />
    </mesh>
  )
}

export function Strip({ position, size, color = WARM }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  )
}

/**
 * Vestibule + room box. Every exhibition room's walls are the shared cream
 * marble (roomWall.js); the Audio Books room passes its own (`wallMaterial`).
 * The floor, ceiling and cove light vary by room.
 */
function RoomShellParts({ floorDark = true, ceilingColor = '#f6f2ec', cove = true, floorAndCeiling = true, wallMaterial = null }) {
  const marble = useMemo(() => whiteMarbleTexture(2), [])
  const dark = useMemo(() => blackMarbleTexture(3), [])
  const light = useMemo(() => whiteMarbleTexture(3), [])
  const wall = wallMaterial ?? roomWallMaterial()
  const vestibule = useMemo(() => new THREE.MeshStandardMaterial({ map: marble, roughness: 0.35 }), [marble])
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: floorDark ? dark : light, roughness: 0.22, metalness: 0.1 }), [floorDark, dark, light])
  const ceiling = useMemo(() => new THREE.MeshStandardMaterial({ color: ceilingColor, roughness: 0.6 }), [ceilingColor])
  const { w, h, d } = VESTIBULE
  const depth = ROOM.z0 - ROOM.z1
  const midZ = (ROOM.z0 + ROOM.z1) / 2
  return (
    <Frozen>
      {/* vestibule */}
      <Plane args={[w, d]} position={[0, 0.002, -d / 2]} rotation={[-Math.PI / 2, 0, 0]} material={floor} />
      <Plane args={[w, d]} position={[0, h, -d / 2]} rotation={[Math.PI / 2, 0, 0]} material={vestibule} />
      <Plane args={[d, h]} position={[-w / 2, h / 2, -d / 2]} rotation={[0, Math.PI / 2, 0]} material={vestibule} />
      <Plane args={[d, h]} position={[w / 2, h / 2, -d / 2]} rotation={[0, -Math.PI / 2, 0]} material={vestibule} />
      {[-1, 1].map((s) => (
        <Strip key={s} position={[s * (w / 2 - 0.05), 0.04, -d / 2]} size={[0.03, 0.03, d]} />
      ))}
      {/* room */}
      {floorAndCeiling && (
        <>
          <Plane args={[ROOM.w, depth]} position={[0, 0.001, midZ]} rotation={[-Math.PI / 2, 0, 0]} material={floor} />
          <Plane args={[ROOM.w, depth]} position={[0, ROOM.h, midZ]} rotation={[Math.PI / 2, 0, 0]} material={ceiling} />
        </>
      )}
      <Plane args={[depth, ROOM.h]} position={[-ROOM.w / 2, ROOM.h / 2, midZ]} rotation={[0, Math.PI / 2, 0]} material={wall} />
      <Plane args={[depth, ROOM.h]} position={[ROOM.w / 2, ROOM.h / 2, midZ]} rotation={[0, -Math.PI / 2, 0]} material={wall} />
      <Plane args={[ROOM.w, ROOM.h]} position={[0, ROOM.h / 2, ROOM.z1]} material={wall} />
      {[-1, 1].map((s) => (
        <Plane key={s} args={[(ROOM.w - w) / 2, ROOM.h]} position={[s * (ROOM.w + w) / 4, ROOM.h / 2, ROOM.z0]} rotation={[0, Math.PI, 0]} material={wall} />
      ))}
      <Plane args={[w, ROOM.h - h]} position={[0, (ROOM.h + h) / 2, ROOM.z0]} rotation={[0, Math.PI, 0]} material={wall} />
      {/* warm cove light around the ceiling */}
      {cove && (
        <>
          <Strip position={[0, ROOM.h - 0.05, ROOM.z1 + 0.08]} size={[ROOM.w - 0.2, 0.04, 0.04]} />
          <Strip position={[-ROOM.w / 2 + 0.08, ROOM.h - 0.05, midZ]} size={[0.04, 0.04, depth - 0.2]} />
          <Strip position={[ROOM.w / 2 - 0.08, ROOM.h - 0.05, midZ]} size={[0.04, 0.04, depth - 0.2]} />
        </>
      )}
    </Frozen>
  )
}
export const RoomShell = memo(RoomShellParts)

// A room's name, mounted high on its back wall.
function RoomSignPlate({ en, ta, accent, plate, y = 4.9, width = 4.4 }) {
  const map = useMemo(() => labelTexture(en, ta, { accent, plate }), [en, ta, accent, plate])
  return (
    <mesh position={[0, y, ROOM.z1 + 0.05]}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  )
}
export const RoomSign = memo(RoomSignPlate)

// A small floating caption shown on hover — titles stay readable however
// many items are on display.
export function Tooltip({ position, children }) {
  return (
    <Html position={position} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className="scene-tooltip">{children}</div>
    </Html>
  )
}

export function Plinth({ position, size = [1, 1, 1], color = '#f5f2ed' }) {
  return (
    <group position={position}>
      <mesh position-y={size[1] / 2}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <Strip position={[0, 0.04, size[2] / 2 + 0.01]} size={[size[0] - 0.08, 0.02, 0.02]} />
    </group>
  )
}

// A glass case with gold edges, drawn around whatever is placed inside.
export function GlassCase({ size = [1, 1.2, 1], children }) {
  return (
    <group>
      <mesh position-y={size[1] / 2}>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#f2f7fb" transparent opacity={0.12} roughness={0.05} metalness={0.9} depthWrite={false} />
      </mesh>
      {children}
    </group>
  )
}
