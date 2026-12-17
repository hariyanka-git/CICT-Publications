import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DOORS, HALL, LAMP_LIGHTS, SHOWCASES, frameToWorld, inAtrium, polar } from './geometry'

// All the scene's local light comes from six point lights and three spotlights,
// which move to wherever the visitor is. The count never changes, so every
// material keeps one compiled shader: adding or removing a light would recompile
// them all, which is what used to freeze the page on entering a room.
// Two of the point lights are lamp flames, flickering at whichever brass lamps are
// closest; a light for every lamp would slow every surface in the building.
const LAMP_LIGHT = { color: '#ffaa00', intensity: 1.2, distance: 3 }

function nearestLamps(p) {
  let [first, second] = [-1, -1]
  let [d1, d2] = [Infinity, Infinity]
  LAMP_LIGHTS.forEach(([x, y, z], i) => {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2
    if (d < d1) {
      ;[second, d2] = [first, d1]
      ;[first, d1] = [i, d]
    } else if (d < d2) {
      ;[second, d2] = [i, d]
    }
  })
  return [first, second]
}

// [x, y, z, colour, intensity, distance]
const ATRIUM = [
  [0, 6.6, -1.2, '#ffe9c4', 32, 19], // under the halo ring, over the floating book
  [0, 4.6, 7.2, '#ffd27d', 18, 10], // before the portal
  [6.8, 3.8, 4.4, '#ffd27d', 15, 9], // the left side: the yazh's niche and the columns
  [-6.8, 3.8, 4.4, '#ffd27d', 15, 9], // the right side: the veena's
]
// spread along the corridor from the atrium's arch past the four door bays (the
// count must stay at four: see above)
const HALL_LIGHTS = [11, 28, 45, 63].map((z) => [0, 5.4, z, '#ffe2b8', 17, 18])

// Room lights are given in the door's frame. Each room's own key light, from
// when rooms had lights of their own.
const ROOM_KEY = {
  timeline: [0, 4.8, -9.5, '#ffd9a0', 22, 16],
  audio: [0, 4.4, -10.8, '#ffd6a0', 12, 12],
  braille: [0, 4.6, -10, '#ffffff', 14, 14],
  achievements: [0, 4.6, -10, '#ffe1b0', 18, 14],
  news: [0, 5, -10, '#ffd9a8', 26, 16],
  about: [-1, 4.4, -10, '#ffe6c4', 14, 13],
  // the auditorium: warm and low over the seats, like house lights at half
  videos: [0, 4.8, -8.5, '#ffd29a', 16, 15],
  newsletter: [0, 4.6, -10, '#ffe1b0', 16, 14],
}
const VESTIBULE = [0, 3.2, -1.8, '#ffe6c4', 10, 8]
const POSTER_LEFT = [-3.6, 4.4, -12.5, '#ffd9a0', 14, 8]
const POSTER_RIGHT = [3.6, 4.4, -12.5, '#ffd9a0', 14, 8]
// The spotlights hang over each room's two posters, at each room's posterZ
// (see its RoomDecor). No falloff with distance, so `SPOT_INTENSITY` is what
// reaches the poster.
// (in the Video Archive they light its two carved wall panels)
const POSTER_Z = { timeline: -11.6, books: -11.3, audio: -11.5, braille: -11.5, achievements: -13.6, news: -12.4, about: -13.7, videos: -9.45, newsletter: -12.5 }
const SPOT_INTENSITY = 2
const SPOT = { x: 2.8, y: 5.85, targetX: 5.98, targetY: 2.95 }
const toWorld = (id, p) => frameToWorld(DOORS[id], p, new THREE.Vector3())
// In the atrium they shine down inside the two ground-floor glass cases. (Each
// case's other downlights are drawn: a real light per lamp would be a dozen more.)
const CASE_SPOT = { intensity: 2.5, angle: Math.PI / 5, penumbra: 0.3, distance: 5 }
const POSTER_SPOT = { intensity: SPOT_INTENSITY, angle: 0.95, penumbra: 0.5, distance: 14 }
// In the News room they light the newspaper and the calendar instead.
const NEWS_SPOT = { x: 2.1, y: 5.85, targetX: 2.1, targetY: 1.7 }
const NEWS_SPOT_LOOK = { intensity: 0.9, angle: 0.42, penumbra: 0.7, distance: 9 }
const NEWS_ACCENT = [[-2.1, 3.9, -10.4, '#ffd29a', 11, 7], [2.1, 3.9, -10.4, '#ffd29a', 11, 7]]
// the instruments in the atrium (on its alcoves' shelves): a spot from in front and above each
const GROUND_CASES = SHOWCASES
// A soft pool on the manuscript's pages by the window, while in the atrium.
const BOOK_SPOT = { intensity: 0.9, position: polar(0, 8.8, 4.4), target: polar(0, 9.95, 1.55) }
const roomLights = (id) =>
  id === 'books'
    ? [[-3.6, 3, -12.6, '#ffd9a8', 14, 9], [0, 3, -12.6, '#ffd9a8', 14, 9], [3.6, 3, -12.6, '#ffd9a8', 14, 9], VESTIBULE]
    : id === 'news'
      ? [ROOM_KEY[id], ...NEWS_ACCENT, VESTIBULE]
      : [ROOM_KEY[id], POSTER_LEFT, POSTER_RIGHT, VESTIBULE]

const inFrame = (id, list) => list.map(([x, y, z, ...rest]) => [...frameToWorld(DOORS[id], [x, y, z], new THREE.Vector3()).toArray(), ...rest])

// The door whose room the camera is in, if any: the nearest hallway door.
function roomAt(p) {
  if (Math.abs(p.x) <= HALL.halfWidth && p.z <= HALL.z1) return null
  let best = null
  let bestD = Infinity
  for (const [id, d] of Object.entries(DOORS)) {
    const dist = (p.x - d.x) ** 2 + (p.z - d.z) ** 2
    if (dist < bestD) {
      bestD = dist
      best = id
    }
  }
  return best
}

// What the visitor can see from where they stand. Walking through a door, the
// room ahead is lit before they reach it, along with the stretch of hallway
// behind them.
function zoneFor(camera, openDoor) {
  const p = camera.position
  if (inAtrium(p)) return { key: 'atrium', lights: () => ATRIUM }
  const room = roomAt(p)
  if (room) return { key: `room:${room}`, lights: () => inFrame(room, roomLights(room)) }
  if (!openDoor) return { key: 'hall', lights: () => HALL_LIGHTS }
  return {
    key: `hall:${openDoor}`,
    lights: () => {
      const near = [...HALL_LIGHTS].sort((a, b) => Math.abs(a[2] - DOORS[openDoor].z) - Math.abs(b[2] - DOORS[openDoor].z))
      const [key, , , vestibule] = inFrame(openDoor, roomLights(openDoor))
      return [near[0], near[1], key, vestibule]
    },
  }
}

export default function LightRig({ openDoor }) {
  const spots = useRef([])
  const spotGoal = useRef(0)
  const targets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], [])
  const bookSpot = useRef()
  const bookGoal = useRef(0)
  const bookTarget = useMemo(() => {
    const target = new THREE.Object3D()
    target.position.set(...BOOK_SPOT.target)
    return target
  }, [])
  const lights = useRef([])
  const zone = useRef(null)
  const goal = useRef([0, 0, 0, 0])
  const flames = useRef([])
  const flameAt = useRef([-1, -1])
  useFrame(({ camera, clock }, delta) => {
    const next = zoneFor(camera, openDoor)
    if (next.key !== zone.current) {
      zone.current = next.key
      next.lights().forEach(([x, y, z, color, intensity, distance], i) => {
        const l = lights.current[i]
        l.position.set(x, y, z)
        l.color.set(color)
        l.distance = distance
        goal.current[i] = intensity
      })
      const room = next.key.startsWith('room:') ? next.key.slice(5) : null
      const look = room === 'news' ? NEWS_SPOT_LOOK : room ? POSTER_SPOT : CASE_SPOT
      spotGoal.current = room || next.key === 'atrium' ? look.intensity : 0
      bookGoal.current = next.key === 'atrium' ? BOOK_SPOT.intensity : 0      ;[-1, 1].forEach((side, i) => {
        const spot = spots.current[i]
        spot.angle = look.angle
        spot.penumbra = look.penumbra
        spot.distance = look.distance
        if (room) {
          const aim = room === 'news' ? NEWS_SPOT : SPOT
          spot.position.copy(toWorld(room, [side * aim.x, aim.y, POSTER_Z[room]]))
          targets[i].position.copy(toWorld(room, [side * aim.targetX, aim.targetY, POSTER_Z[room]]))
        } else {
          const { phi, r, y } = GROUND_CASES[i]
          spot.position.set(...polar(phi, r - 1.6, y + 2.2))
          targets[i].position.set(...polar(phi, r, y + 0.5))
        }
      })
    }
    const dt = Math.min(delta, 0.1)
    lights.current.forEach((l, i) => {
      l.intensity = THREE.MathUtils.damp(l.intensity, goal.current[i], 6, dt)
    })
    for (const s of spots.current) s.intensity = THREE.MathUtils.damp(s.intensity, spotGoal.current, 6, dt)
    bookSpot.current.intensity = THREE.MathUtils.damp(bookSpot.current.intensity, bookGoal.current, 6, dt)    // each flame's light fades out before moving on to another lamp; rooms have none
    const wanted = zone.current?.startsWith('room:') ? [-1, -1] : nearestLamps(camera.position)
    flames.current.forEach((light, i) => {
      const t = clock.elapsedTime + i * 2.1
      const flicker = LAMP_LIGHT.intensity * (0.86 + 0.1 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1 + 1.7))
      const moving = flameAt.current[i] !== wanted[i]
      light.intensity = THREE.MathUtils.damp(light.intensity, moving ? 0 : flicker, 8, dt)
      if (moving && light.intensity < 0.05) {
        flameAt.current[i] = wanted[i]
        if (wanted[i] >= 0) light.position.set(...LAMP_LIGHTS[wanted[i]])
      }
    })
  })
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <pointLight
          key={i}
          ref={(l) => {
            lights.current[i] = l
          }}
          intensity={0}
        />
      ))}
      {[0, 1].map((i) => (
        <pointLight
          key={i}
          ref={(l) => {
            flames.current[i] = l
          }}
          color={LAMP_LIGHT.color}
          distance={LAMP_LIGHT.distance}
          castShadow={false}
          intensity={0}
        />
      ))}
      <primitive object={bookTarget} />
      <spotLight ref={bookSpot} target={bookTarget} position={BOOK_SPOT.position} color="#ffd9a0" intensity={0} angle={0.38} penumbra={0.8} distance={7} decay={0} />
      {targets.map((target, i) => (
        <group key={i}>
          <primitive object={target} />
          <spotLight
            ref={(l) => {
              spots.current[i] = l
            }}
            target={target}
            color="#ffb830"
            intensity={0}
            angle={0.95}
            penumbra={0.5}
            distance={14}
            decay={0}
          />
        </group>
      ))}
    </>
  )
}
