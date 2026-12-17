import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { Strip, Tooltip } from './shared'
import { FOCUS_SCALE, FOCUS_SPOT } from './constants'
import { buildCoverAtlas, glowTexture, woodPanelTexture } from '../textures'

const HOVER_LIFT = 0.16 // metres a hovered book slides forward off the shelf
const HOVER_SCALE = 1.15
import { playSFX } from '../../../utils/AudioManager'

// Cabinet layout: each cabinet stands at `origin` (room-local), rotated by
// `rotY`, with books face-out along its width on each shelf.
function slotsFor(cabinets, book) {
  const slots = []
  for (const cab of cabinets) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), cab.rotY)
    // `cols`: explicit x of each column; otherwise spread evenly over `span`
    // (which defaults to the whole shelf)
    const span = cab.span ?? cab.width
    const step = span / cab.perShelf
    const colX = (k) => cab.cols?.[k] ?? -span / 2 + step * (k + 0.5)
    for (const y of cab.shelves) {
      for (let k = 0; k < cab.perShelf; k++) {
        const local = new THREE.Vector3(colX(k), y + book[1] / 2, 0.05).applyQuaternion(q)
        slots.push({ position: local.add(new THREE.Vector3(...cab.origin)), quaternion: q.clone() })
      }
    }
  }
  return slots
}

// `ledYs`: heights of recessed LED strips (each lighting the tier below it,
// with a warm wash down the back panel). Without it, a thin light line runs
// along the back of every shelf.
// `walnut`: dark polished walnut boards with a gold front edge (the Books
// room); otherwise light shelves on a wood back (the Braille room).
const Cabinet = memo(function Cabinet({ origin, rotY, width, shelves, height, ledYs, walnut, wood }) {
  // a strip tucked under a shelf that is already drawn needs no board of its own
  const underShelf = (y) => shelves.some((s) => Math.abs(s - y) < 0.1)
  const board = walnut ? <meshStandardMaterial color="#2a1a10" roughness={0.3} metalness={0.1} /> : <meshStandardMaterial color="#f1ece4" roughness={0.35} />
  const goldEdge = (y) =>
    walnut && (
      <mesh position={[0, y, 0.155]}>
        <boxGeometry args={[width, 0.02, 0.012]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.9} roughness={0.25} />
      </mesh>
    )
  return (
    <group position={origin} rotation-y={rotY}>
      <mesh position={[0, height / 2, -0.22]}>
        <boxGeometry args={[width + 0.2, height, 0.06]} />
        <meshStandardMaterial map={wood} color={walnut ? '#7a5236' : '#ffffff'} roughness={walnut ? 0.35 : 0.55} />
      </mesh>
      {shelves.map((y) => (
        <group key={y}>
          <mesh position={[0, y - 0.025, -0.05]}>
            <boxGeometry args={[width, 0.05, 0.4]} />
            {board}
          </mesh>
          {goldEdge(y - 0.01)}
          {!ledYs && <Strip position={[0, y + 0.55, -0.18]} size={[width - 0.1, 0.012, 0.012]} />}
        </group>
      ))}
      {ledYs?.map((y) => (
        <group key={`led-${y}`}>
          {/* board the strip is recessed into, and the strip on its underside */}
          {!underShelf(y) && (
            <>
              <mesh position={[0, y + 0.03, -0.05]}>
                <boxGeometry args={[width, 0.05, 0.4]} />
                {board}
              </mesh>
              {goldEdge(y + 0.04)}
            </>
          )}
          <Strip position={[0, y, 0.1]} size={[width - 0.1, 0.018, 0.03]} color={new THREE.Color(1, 0.84, 0.56)} />
          <mesh position={[0, y - 0.42, -0.185]}>
            <planeGeometry args={[width, 0.9]} />
            <meshBasicMaterial map={glowTexture()} color={[1, 0.7, 0.38]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (width / 2 + 0.06), height / 2, -0.05]}>
          <boxGeometry args={[0.08, height, 0.46]} />
          <meshStandardMaterial color={walnut ? '#2a1a10' : '#5e4128'} metalness={walnut ? 0.1 : 0.75} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, height, -0.05]}>
        <boxGeometry args={[width + 0.2, 0.08, 0.46]} />
        <meshStandardMaterial color={walnut ? '#2a1a10' : '#5e4128'} metalness={walnut ? 0.1 : 0.75} roughness={0.35} />
      </mesh>
      {/* glass front (open shelves in the walnut style) */}
      {!walnut && (
        <mesh position={[0, height / 2, 0.19]}>
          <planeGeometry args={[width + 0.1, height]} />
          <meshStandardMaterial color="#eef5fa" transparent opacity={0.1} roughness={0.05} metalness={0.8} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
})

// Gold metal display stands under every book: a base plate and a front lip.
function Stands({ slots, bookSize }) {
  const plates = useRef()
  const lips = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3(1, 1, 1)
    slots.forEach(({ position, quaternion }, i) => {
      const base = position.y - bookSize[1] / 2
      p.set(0, 0, 0.02).applyQuaternion(quaternion).add(position).setY(base + 0.012)
      plates.current.setMatrixAt(i, m.compose(p, quaternion, s))
      p.set(0, 0, 0.075).applyQuaternion(quaternion).add(position).setY(base + 0.05)
      lips.current.setMatrixAt(i, m.compose(p, quaternion, s))
    })
    plates.current.instanceMatrix.needsUpdate = true
    lips.current.instanceMatrix.needsUpdate = true
  }, [slots, bookSize])
  const gold = <meshStandardMaterial color="#e2b04a" metalness={0.9} roughness={0.25} />
  return (
    <group>
      <instancedMesh ref={plates} args={[undefined, undefined, slots.length]}>
        <boxGeometry args={[bookSize[0] + 0.12, 0.024, 0.24]} />
        {gold}
      </instancedMesh>
      <instancedMesh ref={lips} args={[undefined, undefined, slots.length]}>
        <boxGeometry args={[bookSize[0] * 0.8, 0.07, 0.016]} />
        {gold}
      </instancedMesh>
    </group>
  )
}

// A soft gold glow and a thin gold outline behind the hovered book, at its
// lifted position; fades in.
function HoverGlow({ slot, bookSize }) {
  const halo = useRef()
  const frame = useRef()
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, 0.7, 8, dt)
    for (const m of frame.current.children) m.material.opacity = halo.current.opacity
  })
  const [w, h] = bookSize.map((v) => v * HOVER_SCALE)
  const p = new THREE.Vector3(0, 0, HOVER_LIFT - 0.06).applyQuaternion(slot.quaternion).add(slot.position)
  return (
    <group position={p} quaternion={slot.quaternion}>
      <mesh position-z={-0.02}>
        <planeGeometry args={[w * 1.9, h * 1.6]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.74, 0.36]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={frame}>
        {[
          [0, h / 2 + 0.02, w + 0.06, 0.012],
          [0, -h / 2 - 0.02, w + 0.06, 0.012],
          [-w / 2 - 0.03, 0, 0.012, h + 0.04],
          [w / 2 + 0.03, 0, 0.012, h + 0.04],
        ].map(([x, y, fw, fh], i) => (
          <mesh key={i} position={[x, y, 0.01]}>
            <planeGeometry args={[fw, fh]} />
            <meshBasicMaterial color={[1, 0.86, 0.55]} transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// Shows each book's own cover via a per-instance rectangle into the atlas.
function makeCoverMaterial(map, glow = 0) {
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.55, ...(glow && { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow }) })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 coverRect;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = coverRect.xy + uv * coverRect.zw;\n#endif\n#ifdef USE_EMISSIVEMAP\n  vEmissiveMapUv = coverRect.xy + uv * coverRect.zw;\n#endif')
  }
  material.customProgramCacheKey = () => 'book-cover-atlas'
  return material
}

const UP = new THREE.Vector3(0, 1, 0)
const FACE_CAMERA = new THREE.Quaternion() // books face +z, towards the camera
// scratch objects for the per-frame matrix updates
const tmp = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), m: new THREE.Matrix4(), bob: new THREE.Quaternion() }

/**
 * `books`: [{ id, label, cover? }]. Covers come from an atlas, built from
 * `coverUrls` or ready-made as `coverAtlas`; otherwise every book uses
 * `coverMap`. `coverGlow`: how much the covers light themselves.
 * Hovering slides a book forward and enlarges it; `renderTip(book)` replaces
 * the plain title tooltip with a richer card. Clicking focuses the book (it
 * flies to `focusSpot`) and calls `onActivate(book)` if given.
 */
export default function BookShelves({
  books,
  cabinets,
  bookSize = [0.32, 0.44, 0.05],
  coverUrls,
  coverAtlas,
  coverGlow,
  coverMap,
  edgeColor = '#efe6d4',
  spineColor = '#3a2a1e',
  focusId,
  onFocus,
  onActivate,
  renderTip,
  focusSpot = FOCUS_SPOT,
  focusScale = FOCUS_SCALE,
  atlasCell, // [w, h] pixels per cover in the atlas; larger for big books
  stands = false, // gold display stands under the books
  hoverGlow = false, // gold glow behind the hovered book (always on with stands)
  interactive,
}) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(null)
  const [loadedAtlas, setAtlas] = useState(null)
  const atlas = coverAtlas ?? loadedAtlas
  const wood = useMemo(() => woodPanelTexture(2), [])
  const slots = useMemo(() => slotsFor(cabinets, bookSize), [cabinets, bookSize])
  const count = Math.min(books.length, slots.length)
  useCursor(hovered !== null && interactive)

  useEffect(() => {
    if (!coverUrls) return
    let alive = true
    let made = null
    buildCoverAtlas(coverUrls.slice(0, count), atlasCell ? { cell: atlasCell } : undefined).then((result) => {
      if (!alive) return result.texture.dispose()
      made = result
      setAtlas(result)
    })
    return () => {
      alive = false
      made?.texture.dispose()
    }
  }, [coverUrls, count, atlasCell])

  const geometry = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1)
    g.setAttribute('coverRect', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(count, 1) * 4), 4))
    return g
  }, [count])
  const materials = useMemo(() => {
    const pages = new THREE.MeshStandardMaterial({ color: edgeColor, roughness: 0.8 })
    const spine = new THREE.MeshStandardMaterial({ color: spineColor, roughness: 0.6 })
    const cover = coverUrls || coverAtlas ? (atlas ? makeCoverMaterial(atlas.texture, coverGlow) : new THREE.MeshStandardMaterial({ color: '#6e5440' })) : new THREE.MeshStandardMaterial({ map: coverMap, roughness: 0.6 })
    // BoxGeometry faces: +x, −x (spine), +y, −y, +z (front cover), −z
    return [pages, spine, pages, pages, cover, spine]
  }, [atlas, coverUrls, coverAtlas, coverGlow, coverMap, edgeColor, spineColor])

  useEffect(() => {
    if (!atlas) return
    const attr = geometry.getAttribute('coverRect')
    atlas.rects.forEach((r, i) => attr.setXYZW(i, ...(r ?? [0, 0, 0, 0])))
    attr.needsUpdate = true
  }, [atlas, geometry])

  // resting matrices, and per-book animation state: `f` progress towards the
  // focus spot, `h` progress of the hover lift
  const rest = useMemo(() => slots.slice(0, count).map(({ position, quaternion }) => new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(...bookSize))), [slots, count, bookSize])
  const anim = useRef(new Map())
  useLayoutEffect(() => {
    rest.forEach((m, i) => meshRef.current.setMatrixAt(i, m))
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [rest])

  const focusIndex = books.findIndex((b) => b.id === focusId)
  const spot = useMemo(() => new THREE.Vector3(...focusSpot), [focusSpot])
  const hoverIndex = interactive ? hovered : null

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1)
    for (const i of [focusIndex, hoverIndex]) if (i !== null && i >= 0 && i < count && !anim.current.has(i)) anim.current.set(i, { f: 0, h: 0 })
    let changed = false
    for (const [i, a] of anim.current) {
      const fTarget = i === focusIndex ? 1 : 0
      const hTarget = i === hoverIndex && i !== focusIndex ? 1 : 0
      a.f = THREE.MathUtils.damp(a.f, fTarget, 4, dt)
      a.h = THREE.MathUtils.damp(a.h, hTarget, 10, dt)
      const slot = slots[i]
      const e = a.f * a.f * (3 - 2 * a.f)
      // hover: slide forward along the shelf's facing direction and grow
      tmp.p.set(0, 0, HOVER_LIFT * a.h).applyQuaternion(slot.quaternion).add(slot.position)
      tmp.p.lerp(spot, e)
      tmp.p.y += Math.sin(clock.elapsedTime * 1.2) * 0.03 * e
      tmp.bob.setFromAxisAngle(UP, Math.sin(clock.elapsedTime * 0.6) * 0.12 * e)
      tmp.q.copy(slot.quaternion).slerp(FACE_CAMERA, e).multiply(tmp.bob)
      tmp.s.set(...bookSize).multiplyScalar((1 + a.h * (HOVER_SCALE - 1)) * (1 + e * (focusScale - 1)))
      tmp.m.compose(tmp.p, tmp.q, tmp.s)
      meshRef.current.setMatrixAt(i, tmp.m)
      changed = true
      if (!fTarget && !hTarget && a.f < 0.002 && a.h < 0.002) {
        meshRef.current.setMatrixAt(i, rest[i])
        anim.current.delete(i)
      }
    }
    if (changed) meshRef.current.instanceMatrix.needsUpdate = true
  })

  const hoveredBook = hovered !== null ? books[hovered] : null
  return (
    <group>
      {/* `hidden` cabinets only lay out the slots (the shelf is drawn elsewhere) */}
      {cabinets.map((cab, i) => !cab.hidden && <Cabinet key={i} {...cab} wood={wood} />)}
      {stands && <Stands slots={slots.slice(0, count)} bookSize={bookSize} />}
      {(stands || hoverGlow) && hoverIndex !== null && hoverIndex !== focusIndex && hoverIndex < count && <HoverGlow key={hoverIndex} slot={slots[hoverIndex]} bookSize={bookSize} />}
      {/* materials go on the `material` prop, not in `args`, so loading the
          cover atlas swaps them on the existing mesh instead of rebuilding it */}
      <instancedMesh
        ref={meshRef}
        args={[geometry, undefined, count]}
        material={materials}
        onPointerMove={(e) => {
          e.stopPropagation()
          if (e.instanceId !== hovered) {
            setHovered(e.instanceId)
            if (interactive) playSFX('click', { soft: true })
          }
        }}
        onPointerOut={() => setHovered(null)}
        onClick={(e) => {
          e.stopPropagation()
          if (!interactive || e.delta > 6 || e.instanceId == null) return
          playSFX('click')
          onFocus(books[e.instanceId].id)
          onActivate?.(books[e.instanceId])
        }}
      />
      {hoveredBook && interactive && hovered !== focusIndex &&
        (renderTip ? (
          // anchored just above the lifted book; the card itself is offset upward in CSS
          <Html position={[slots[hovered].position.x, slots[hovered].position.y + bookSize[1] * 0.62, slots[hovered].position.z + HOVER_LIFT]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            {renderTip(hoveredBook)}
          </Html>
        ) : (
          <Tooltip position={[slots[hovered].position.x, slots[hovered].position.y + bookSize[1] * 0.75, slots[hovered].position.z]}>{hoveredBook.label}</Tooltip>
        ))}
    </group>
  )
}
