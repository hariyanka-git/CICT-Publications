import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { useLanguage } from '../../context/LanguageContext'
import { ROOM_ICONS } from '../../data/roomIcons'
import { playSFX } from '../../utils/AudioManager'
import { glowTexture } from './textures'
import { DOOR, SHRINE, SIGN, iconUrl, signTexture } from './hallArt'

// The Hall of Knowledge's doorways (public/ui/hall-design/reference.png). Each is built
// in its door's frame (`frame`: x to the right as seen from the hallway, y up, local −z
// leading into the room):
//   HallDoor     a side door: the user's archway picture (cream marble, gold rim, teal
//                lotus lunette, crimson band), its walnut leaves cut out of it so they
//                swing open into the room, and the room's signboard above
//   HallShrine   the far end: the user's lotus shrine; its crimson inner arch fades
//                away as the Achievements room behind it opens
// Both answer the pointer while the visitor stands in the hallway: hovering brightens
// the arch and the signboard, clicking enters the room. `open` opens the way in (the
// Director then glides through); `highlight` brightens it while the visitor heads
// there; `backed` shows a dark backing in the opening while the room isn't built.

const FRAME_Z = 0.14 // the archway's face, in front of the wall
const DEPTHS = [0.028, 0.056, 0.084, 0.112] // darkened copies stepped back: its thickness
const GOLD = new THREE.Color(1, 0.76, 0.42)

// Behind a closed doorway: a deep, dark backing with the faintest warm glow, so it
// reads as depth rather than showing the empty sky beyond the hallway (rooms are only
// built while being visited).
function Backing({ w, h, y0 = 0 }) {
  return (
    <group position-z={-0.3}>
      <mesh position-y={y0 + h / 2}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#0b0d12" />
      </mesh>
      <mesh position={[0, y0 + h * 0.55, 0.01]}>
        <planeGeometry args={[w * 0.9, h * 0.9]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.72, 0.4]} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}

// The room's signboard, in the site's language: re-painted when the language changes.
function Signboard({ id, room, y, glow }) {
  const { pair } = useLanguage()
  const [name, nameTa] = pair(room)
  const icon = useMemo(() => iconUrl(ROOM_ICONS[id]), [id])
  const map = useMemo(() => signTexture(name, nameTa, icon), [name, nameTa, icon])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={[0, y, 0.06]}>
      <planeGeometry args={[SIGN.w, SIGN.h]} />
      <meshBasicMaterial ref={glow} map={map} transparent alphaTest={0.3} toneMapped={false} />
    </mesh>
  )
}

// hover, open and highlight make the arch, its halo, the floor and the sign glow
// (its own refs, returned for the arch's face, the sign, the halo and the floor glow)
function useGlow(lit) {
  const level = useRef(0)
  const face = useRef()
  const sign = useRef()
  const halo = useRef()
  const floor = useRef()
  useFrame((_, delta) => {
    level.current = THREE.MathUtils.damp(level.current, lit ? 1 : 0, 5, Math.min(delta, 0.1))
    const k = level.current
    if (face.current) face.current.color.setScalar(1 + k * 0.16)
    if (sign.current) sign.current.color.setScalar(1 + k * 0.18)
    halo.current.opacity = 0.12 + k * 0.3
    floor.current.opacity = 0.22 + k * 0.5
  })
  return [face, sign, halo, floor]
}

// the pointer handlers: hover lights it, a click (not a drag) enters the room
function usePointer(id, interactive, onSelect) {
  const [hovered, setHovered] = useState(false)
  const active = interactive && hovered
  useCursor(active)
  const handlers = {
    onPointerOver: (e) => {
      e.stopPropagation()
      setHovered(true)
      if (interactive) playSFX('click', { soft: true })
    },
    onPointerOut: () => setHovered(false),
    onClick: (e) => {
      e.stopPropagation()
      if (interactive && e.delta < 6) onSelect(id)
    },
  }
  return { active, handlers }
}

/* ---------- a side door ---------- */

const OPEN_ANGLE = 1.75 // radians the leaves swing when fully open

function HallDoorImpl({ id, room, frame, open, highlight, interactive, backed = true, maps, onSelect }) {
  const { active, handlers } = usePointer(id, interactive, onSelect)
  const [face, sign, halo, floor] = useGlow(open || highlight || active)
  const leftHinge = useRef()
  const rightHinge = useRef()
  useFrame((_, delta) => {
    const target = open ? OPEN_ANGLE : active ? 0.1 : 0
    const angle = THREE.MathUtils.damp(leftHinge.current.rotation.y, target, open ? 2.6 : 6, Math.min(delta, 0.1))
    // the leaves swing away from the hallway (+z), into the room (−z)
    leftHinge.current.rotation.y = angle
    rightHinge.current.rotation.y = -angle
  })
  const [frameMap, leftMap, rightMap] = maps ?? []
  const { W, H, open: o, leaf } = DOOR
  const leafY = o.y0 + (o.y1 - o.y0) / 2
  return (
    <group position={[frame.x, 0, frame.z]} rotation-y={frame.yaw}>
      {/* warm wash on the wall round the arch */}
      <mesh position={[0, H * 0.55, 0.01]}>
        <planeGeometry args={[W * 1.7, H * 1.25]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.7, 0.36]} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {frameMap && (
        <group position-y={H / 2}>
          <mesh position-z={FRAME_Z}>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial ref={face} map={frameMap} transparent alphaTest={0.4} toneMapped={false} />
          </mesh>
          {DEPTHS.map((z) => (
            <mesh key={z} position-z={z}>
              <planeGeometry args={[W, H]} />
              <meshBasicMaterial map={frameMap} color="#6b4a1e" alphaTest={0.5} />
            </mesh>
          ))}
        </group>
      )}
      <mesh ref={floor} position={[0, 0.006, 0.9]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W + 0.4, 1.6]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <Signboard id={id} room={room} y={H + 0.15 + SIGN.h / 2} glow={sign} />
      {backed && !open && <Backing w={leaf * 2 + 0.2} h={o.y1 + 0.1} />}
      {/* the leaves, hinged on the doorway's outer edges, and an invisible target over
          the whole archway so the arch answers the pointer too */}
      <group {...handlers}>
        <group ref={leftHinge} position={[o.x0, 0, -0.04]}>
          {leftMap && (
            <mesh position={[leaf / 2, leafY, 0]}>
              <planeGeometry args={[leaf, o.y1 - o.y0]} />
              <meshBasicMaterial map={leftMap} transparent alphaTest={0.4} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          )}
        </group>
        <group ref={rightHinge} position={[o.x1, 0, -0.04]}>
          {rightMap && (
            <mesh position={[-leaf / 2, leafY, 0]}>
              <planeGeometry args={[leaf, o.y1 - o.y0]} />
              <meshBasicMaterial map={rightMap} transparent alphaTest={0.4} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          )}
        </group>
        <mesh position={[0, H / 2, FRAME_Z + 0.02]} visible={false}>
          <planeGeometry args={[W, H]} />
        </mesh>
      </group>
    </group>
  )
}
export const HallDoor = memo(HallDoorImpl)

/* ---------- the far end's shrine ---------- */

function HallShrineImpl({ id, room, frame, open, highlight, interactive, backed = true, maps, onSelect }) {
  const { active, handlers } = usePointer(id, interactive, onSelect)
  const [face, sign, halo, floor] = useGlow(open || highlight || active)
  const inner = useRef()
  const fade = useRef(1)
  useFrame((_, delta) => {
    fade.current = THREE.MathUtils.damp(fade.current, open ? 0 : 1, 3.2, Math.min(delta, 0.1))
    if (inner.current) {
      inner.current.opacity = fade.current
      inner.current.color.setScalar(1 + (active || highlight ? 0.15 : 0))
      inner.current.visible = fade.current > 0.01
    }
  })
  const [frameMap, innerMap] = maps ?? []
  const { W, H, open: o } = SHRINE
  return (
    <group position={[frame.x, 0, frame.z]} rotation-y={frame.yaw} {...handlers}>
      <mesh position={[0, H * 0.5, 0.02]}>
        <planeGeometry args={[W * 1.15, H * 1.15]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.7, 0.36]} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {frameMap && (
        <mesh position={[0, H / 2, 0.08]}>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial ref={face} map={frameMap} transparent alphaTest={0.4} toneMapped={false} />
        </mesh>
      )}
      {innerMap && (
        <mesh position={[(o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, 0.06]}>
          <planeGeometry args={[o.x1 - o.x0, o.y1 - o.y0]} />
          <meshBasicMaterial ref={inner} map={innerMap} transparent alphaTest={0.02} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <mesh ref={floor} position={[0, 0.006, 1.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[o.x1 - o.x0 + 1, 2]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <Signboard id={id} room={room} y={H + 0.12 + SIGN.h / 2} glow={sign} />
      {backed && !open && <Backing w={o.x1 - o.x0} h={o.y1 - o.y0} y0={o.y0} />}
      {/* an invisible target over the whole shrine */}
      <mesh position={[0, H / 2, 0.12]} visible={false}>
        <planeGeometry args={[W, H]} />
      </mesh>
    </group>
  )
}
export const HallShrine = memo(HallShrineImpl)
