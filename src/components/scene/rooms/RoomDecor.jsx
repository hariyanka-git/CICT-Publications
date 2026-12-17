import { memo, useMemo } from 'react'
import * as THREE from 'three'
import Frozen from '../Frozen'
import { useImageTexture } from './useImageTexture'
import { ROOM } from '../geometry'
import { glowTexture, goldBracketTexture } from '../textures'

// Shared interior dressing for every room: the two "room" posters, large and
// framed in gold, on the side walls (poster 1 left, poster 2 right), and
// full-height lotus pillars in the two back corners.
// Images live in public/ui; while one is loading, or if it is missing, its
// surface simply stays plain.

// Crops (fractions; v from the bottom), measured on the source images: the
// posters are photographs, so they are cut down to the parchment panel; the
// pillar, a cut-out on a transparent background, is shared by Scene3D.
const crop = (c) => (t) => {
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  t.offset.set(c.u0, c.v0)
  t.repeat.set(c.u1 - c.u0, c.v1 - c.v0)
}
const POSTERS = {
  left: { url: '/ui/poster 1 room.png', configure: crop({ u0: 0.123, u1: 0.811, v0: 0.077, v1: 0.986 }), aspect: 0.348 },
  right: { url: '/ui/poster 2 room.png', configure: crop({ u0: 0.2, u1: 0.828, v0: 0.08, v1: 0.978 }), aspect: 0.322 },
}
const PILLAR_ASPECT = 0.149

// As tall as the wall allows, between the floor and the ceiling's LED cove. The
// width follows from the artwork's proportions, so its lettering stays true.
const POSTER_H = 5.2
const POSTER_Y = 2.95 // centre: the poster spans 0.35 – 5.55 m
const WALL_X = ROOM.w / 2 - 0.02
const BACK_Z = ROOM.z1 + 0.03

const GOLD = { color: '#e2b04a', metalness: 0.85, roughness: 0.2, emissive: '#8a6420', emissiveIntensity: 0.55 }

// A slim lotus pillar facing +z in its own frame, with warm LED strips along
// both edges and a soft glow behind.
function Pillar({ map, height, position, rotationY = 0 }) {
  const w = height * PILLAR_ASPECT
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-z={-0.01}>
        <planeGeometry args={[w * 1.9, height * 1.04]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.68, 0.34]} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {map ? (
        <mesh key={map.uuid} position-z={0.04}>
          <planeGeometry args={[w, height]} />
          <meshStandardMaterial map={map} transparent alphaTest={0.4} roughness={0.35} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.15} />
        </mesh>
      ) : (
        <mesh position-z={0.04}>
          <planeGeometry args={[w, height]} />
          <meshStandardMaterial color="#3a2414" roughness={0.4} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 + 0.03), 0, 0.03]}>
          <boxGeometry args={[0.02, height * 0.98, 0.02]} />
          <meshBasicMaterial color={[1, 0.84, 0.56]} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

// The downlight above a poster: drawn, not a real light. The poster carries
// its own glow, and LightRig washes the wall.
function PosterLamp({ position }) {
  return (
    <mesh position={[position[0], ROOM.h - 0.01, position[2]]} rotation-x={Math.PI / 2}>
      <circleGeometry args={[0.08, 20]} />
      <meshBasicMaterial color="#fff2d6" toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

// One side wall's gold-framed poster.
function PosterWall({ side, z }) {
  const { url, configure, aspect } = POSTERS[side === -1 ? 'left' : 'right']
  const map = useImageTexture(url, configure)
  const bracket = useMemo(() => goldBracketTexture(), [])
  const w = POSTER_H * aspect
  const frame = 0.12
  // the wall's own frame: x across the wall (towards the front of the room
  // for the left wall), +z out of the wall into the room
  const rotationY = side === -1 ? Math.PI / 2 : -Math.PI / 2
  return (
    <group>
      <group position={[side * WALL_X, POSTER_Y, z]} rotation-y={rotationY}>
        {/* the poster */}
        <mesh key={map?.uuid ?? 'plain'} position-z={0.05}>
          <planeGeometry args={[w, POSTER_H]} />
          {map ? (
            <meshStandardMaterial map={map} roughness={0.3} metalness={0.2} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.12} />
          ) : (
            <meshStandardMaterial color="#e9d9b8" roughness={0.3} metalness={0.2} />
          )}
        </mesh>
        {/* ornate gold frame: a bold outer moulding, a fine inner fillet and scrolled corners */}
        {[
          [0, POSTER_H / 2 + frame / 2, w + frame * 2, frame],
          [0, -POSTER_H / 2 - frame / 2, w + frame * 2, frame],
          [-w / 2 - frame / 2, 0, frame, POSTER_H],
          [w / 2 + frame / 2, 0, frame, POSTER_H],
        ].map(([x, y, bw, bh], i) => (
          <mesh key={i} position={[x, y, 0.07]}>
            <boxGeometry args={[bw, bh, 0.07]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
        ))}
        {[
          [0, POSTER_H / 2 - 0.05, w - 0.06, 0.018],
          [0, -POSTER_H / 2 + 0.05, w - 0.06, 0.018],
          [-w / 2 + 0.05, 0, 0.018, POSTER_H - 0.06],
          [w / 2 - 0.05, 0, 0.018, POSTER_H - 0.06],
        ].map(([x, y, bw, bh], i) => (
          <mesh key={`f${i}`} position={[x, y, 0.06]}>
            <planeGeometry args={[bw, bh]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
        ))}
        {[
          [-1, 1],
          [1, 1],
          [-1, -1],
          [1, -1],
        ].map(([sx, sy]) => (
          // the bracket art has its corner at top-left; mirror it into each corner
          <mesh key={`${sx}${sy}`} position={[sx * (w / 2 - 0.2), sy * (POSTER_H / 2 - 0.2), 0.1]} scale={[-sx, sy, 1]}>
            <planeGeometry args={[0.5, 0.5]} />
            <meshBasicMaterial map={bracket} transparent toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* warm wash behind the frame */}
        <mesh position-z={0.01}>
          <planeGeometry args={[w * 1.7, POSTER_H * 1.1]} />
          <meshBasicMaterial map={glowTexture()} color={[1, 0.72, 0.4]} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <PosterLamp position={[side * (WALL_X - 1.4), 0, z]} />
    </group>
  )
}

/**
 * `posterZ`: where along the side walls (room-local z) the posters hang;
 * each room picks a spot clear of its own wall displays.
 * `backPillars`: full-height lotus pillars in the two back corners (off in
 * rooms whose back wall already has its own). `pillar`: the shared texture.
 */
function RoomDecor({ posterZ = -13.5, backPillars = true, pillar }) {
  const fullW = ROOM.h * PILLAR_ASPECT
  return (
    <Frozen>
      <PosterWall side={-1} z={posterZ} />
      <PosterWall side={1} z={posterZ} />
      {backPillars &&
        [-1, 1].map((s) => <Pillar key={s} map={pillar} height={ROOM.h - 0.1} position={[s * (ROOM.w / 2 - fullW / 2 - 0.08), ROOM.h / 2, BACK_Z]} />)}
    </Frozen>
  )
}

export default memo(RoomDecor)
