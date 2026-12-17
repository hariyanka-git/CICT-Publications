import * as THREE from 'three'

// World layout.
//
//   Atrium: the Main Atrium, after public/ui/atrium-design/v3/reference.png, a round
//   hall with the floating book on its stand at the origin. Angles (phi) run around the
//   y axis; phi = 0 is the visitor's side (−z), phi = π the Hall of Knowledge portal
//   (+z) that opens into the hallway.
//
//   Hall of Knowledge: a straight corridor from the arch (z = HALL.z0) to the lotus
//   shrine at its far end (z = HALL.z1), the Achievements room behind it, with four
//   doors on each side (SIDE_DOOR_Z, DOORS).
//
//   Rooms: each room is built in its door's local frame — x to the right as
//   seen from the hallway, y up, −z leading through the door into the room.

export const polar = (phi, r, y = 0) => [Math.sin(phi) * r, y, -Math.cos(phi) * r]

// The atrium's plan, seen from above (public/ui/atrium-design/v5/reference.png): a
// bright round hall of warm marble about the book, one tall storey under the lotus
// skylight ceiling. Ahead, in a flat bay (its face at z = back), the layered ogee arch
// of the Hall of Knowledge, open onto the hallway. Round the wall on each side: a vase
// at the arch's foot, a gold-framed mural on a crimson bay, a teal banner, a crimson
// alcove of lit shelves and another vase. Behind the visitor
// the round wall is glass from floor to high up, onto the institute.
export const ATRIUM = {
  radius: 10.5, // the round wall
  back: 10.2, // the arch bay's face
  bayHalf: 4.8, // its half-width
  ceiling: 8.2, // the walls' height
  domeR: 8.4, // the skylight ceiling's radius
  windowHalf: 0.85, // the rear glass, phi −0.85…0.85
  thickness: 0.3, // of the bay's wall: the hallway starts behind it
}
// where the bay meets the round wall (from +z)
ATRIUM.bayAngle = Math.asin(ATRIUM.bayHalf / ATRIUM.radius)
ATRIUM.bayCorner = Math.sqrt(ATRIUM.radius ** 2 - ATRIUM.bayHalf ** 2) // its z

// A grand corridor, starting right behind the atrium's portal bay (its first
// stretch is seen through the doorway). Four 13 m door bays: the fourth, added for the
// Video Archive, ends at z1.
export const HALL = { halfWidth: 4.4, height: 8.4, z0: ATRIUM.back + ATRIUM.thickness, z1: 75 }
// Door positions along each side wall (the same on both). Walking in from the atrium
// (towards +z), the visitor's left is +x and their right is −x.
// Each 12 m wide room spans its door's z ± 6, so neighbours never overlap.
export const SIDE_DOOR_Z = { left: [24, 37, 50, 63], right: [24, 37, 50, 63] }
// every bay, for the features both walls share (floor inlays, fins)
export const BAY_Z = [...new Set([...SIDE_DOOR_Z.left, ...SIDE_DOOR_Z.right])].sort((a, b) => a - b)
// height of the hallway's inner archway just behind the atrium's doorway (Hallway.jsx)
export const ARCH_TOP = 8.1

// The visitor's first view, as in the design: from the visitor's side of the hall,
// square-on to the arch; the book over its dais on the lotus medallion, the arch and
// the corridor behind, and on each side the vases, the mural, the banner, the alcove
// (the columns were taken out at the user's request); the skylight and its halo ring overhead.
export const ATRIUM_HOME = { angle: 0, radius: 9.1, y: 2.6 }
export const ATRIUM_LOOK = [0, 3.6, 0]

// The free orbit's bounds (Scene3D's OrbitControls): 5.5–9.3 m from the book and a
// gently limited tilt, all the way round the hall (the user asked for the full 360°,
// the window onto the CICT building included).
export const ATRIUM_ORBIT = { minDistance: 5.5, maxDistance: 9.3, minPolarAngle: 1.25, maxPolarAngle: 1.66 }
// Where the camera may stand while the visitor looks around: within 9.3 m of the book
// on the visitor's side (the window's), drawing in to 8.2 m on the arch's side, which
// keeps it clear of the vases, the alcoves and the arch (a = the angle
// from the visitor's side, 0…π).
export const ATRIUM_REACH = (a) => 9.3 - 1.1 * Math.min(1, Math.max(0, (a - 1.4) / 0.35))
// Pulls the camera (a Vector3) in towards the look target `look` until it is inside
// ATRIUM_REACH. Returns whether it moved.
export function keepInAtrium(position, look) {
  const inside = (x, z) => Math.hypot(x, z) <= ATRIUM_REACH(Math.abs(Math.atan2(x, -z)))
  if (inside(position.x, position.z)) return false
  // bisect along the line to the target (which is inside)
  let [lo, hi] = [0, 1]
  for (let i = 0; i < 20; i++) {
    const t = (lo + hi) / 2
    if (inside(look.x + (position.x - look.x) * t, look.z + (position.z - look.z) * t)) lo = t
    else hi = t
  }
  position.x = look.x + (position.x - look.x) * lo
  position.z = look.z + (position.z - look.z) * lo
  return true
}
// Whether a point is inside the atrium (rather than in the hallway behind its wall).
export const inAtrium = (p) => p.z < HALL.z0 - 0.05 && Math.hypot(p.x, p.z) < ATRIUM.radius + 1.5

// Round the wall, each side mirrored (phi > 0 is the visitor's left, +x), measured as
// an angle `a` from the arch's axis (phi = π − a) outwards.
const PORTAL_SIDE = Math.PI // phi of the arch
const both = (a) => [1, -1].map((s) => s * (PORTAL_SIDE - a))
// (the alcove beside the arch, then the banner and the mural: the user had the alcove
// moved to the arch's side of the mural, and made larger)
export const ALCOVES = both(0.72)
export const BANNERS = both(0.94)
export const MURALS = both(1.12) // gopuram on the left, Nataraja on the right
// the gold vases with white blossoms: at the arch's foot and beyond the alcoves
export const VASES = [...both(0.5).map((phi) => polar(phi, 9.1)), ...both(1.33).map((phi) => polar(phi, 9.55))]
// low gold bowls of pink lotuses in the foreground, either side of the first view
export const LOTUS_BOWLS = [[5.7, 0, -1.6], [-5.7, 0, -1.6]]

// A point in an alcove's frame: x across (to the visitor's right as they face it), y up,
// z out from the wall's face towards the middle of the hall.
export function alcovePoint(phi, x, y, z) {
  const [px, , pz] = polar(phi, ALCOVE.back - z)
  return [px + x * Math.cos(phi), y, pz + x * Math.sin(phi)]
}
// The alcoves' shelves (Atrium.jsx), the top of each shelf: the manuscripts and a lamp
// on the lowest, the instrument on the middle (a tall compartment), the horse or the
// wheel on the top; `depth` how far the shelves stand out from the wall.
export const ALCOVE = { halfW: 1.42, top: 5.5, shelves: [1.05, 2.2, 3.85], depth: 0.58 }
// The alcove is flat and the wall curves away from it, so its back stands in from the
// wall's face by the curve's depth across its frame (0.3 m each side of the opening):
// the wall then stays behind it right out to the frame's edges, never across the opening.
ALCOVE.back = ATRIUM.radius - (ALCOVE.halfW + 0.3) ** 2 / (2 * ATRIUM.radius) - 0.01

// The instruments (GlassShowcase.jsx), on the middle shelf of each alcove, facing the
// middle of the hall: the yazh on the left as the visitor faces the arch, the veena on
// the right.
export const SHOWCASES = [
  { id: 'yazh-ground', art: 'yazh', phi: ALCOVES[0], r: ALCOVE.back - ALCOVE.depth / 2, y: ALCOVE.shelves[1], scale: 1, display: 'shelf' },
  { id: 'veena-ground', art: 'veena', phi: ALCOVES[1], r: ALCOVE.back - ALCOVE.depth / 2, y: ALCOVE.shelves[1], scale: 1, display: 'shelf' },
]
// The brass lamps (KuthuVilakku.jsx). In the hallway a pair stands on marble
// pedestals either side of each door, clear of its carved arch (±2.35 m) and of the
// visitor's walking lane. Each
// crest faces its partner.
export const LAMP_WICK = 0.8 // height of the wick dish at scale 1
const PEDESTAL_H = 0.76
const SIDE_LAMP_X = HALL.halfWidth - 0.42
const SIDE_DOOR_LAMP_DZ = 2.9
const faceIn = (x) => (x > 0 ? Math.PI : 0)


// a pair of lamps either side of every side door
const flank = (s, zs) => zs.flatMap((z) => [-1, 1].map((dz) => [s * SIDE_LAMP_X, z + dz * SIDE_DOOR_LAMP_DZ]))
// (none at the far end, where the Achievements shrine has its own plants)
export const HALL_PEDESTALS = [...flank(-1, SIDE_DOOR_Z.left), ...flank(1, SIDE_DOOR_Z.right)]
export const HALL_PEDESTAL_H = PEDESTAL_H
export const HALL_LAMPS = HALL_PEDESTALS.map(([x, z]) => ({ position: [x, PEDESTAL_H, z], scale: 1, yaw: faceIn(x) }))
// where a real light can stand in for each lamp's flames: see LightRig
export const LAMP_LIGHTS = HALL_LAMPS.map(({ position: [x, y, z], scale }) => [x, y + (LAMP_WICK + 0.08) * scale, z])

const LEFT = Math.PI / 2 // door on the −x wall, room extends towards −x
const RIGHT = -Math.PI / 2
// As in the user's design for the Hall of Knowledge (public/ui/hall-design/reference.png):
// on the visitor's left (+x), front to back, CICT's Timeline, Books, Audio Books and
// Braille Books; on their right (−x), About Us, the Video Archive, News & Events and
// the Newsletter; and Achievements behind the lotus shrine at the far end.
export const DOORS = {
  timeline: { x: HALL.halfWidth, z: 24, yaw: RIGHT },
  books: { x: HALL.halfWidth, z: 37, yaw: RIGHT },
  audio: { x: HALL.halfWidth, z: 50, yaw: RIGHT },
  braille: { x: HALL.halfWidth, z: 63, yaw: RIGHT },
  about: { x: -HALL.halfWidth, z: 24, yaw: LEFT },
  videos: { x: -HALL.halfWidth, z: 37, yaw: LEFT },
  news: { x: -HALL.halfWidth, z: 50, yaw: LEFT },
  newsletter: { x: -HALL.halfWidth, z: 63, yaw: LEFT },
  achievements: { x: 0, z: HALL.z1, yaw: Math.PI },
}
// the room behind the far end's shrine
export const END_ROOM = 'achievements'
// Converts a point in a door's local frame to world space.
export function frameToWorld(frame, [x, y, z], target = new THREE.Vector3()) {
  const c = Math.cos(frame.yaw)
  const s = Math.sin(frame.yaw)
  return target.set(frame.x + x * c + z * s, y, frame.z - x * s + z * c)
}

// How far a world point is along a frame's −z (into its room): its local z.
export function localZ(frame, p) {
  const dx = p.x - frame.x
  const dz = p.z - frame.z
  return dx * Math.sin(frame.yaw) + dz * Math.cos(frame.yaw)
}

// Room dimensions in the door's local frame: a short vestibule (z 0 → −3.2)
// opening into a 12 m wide room.
export const ROOM = { w: 12, h: 6, z0: -3.2, z1: -15 }

// The Video Archive's stage screen (rooms/VideosRoom.jsx), in its room's
// frame: 16:9, at the back of the 0.5 m stage, inside the proscenium arch
// (whose lotus plaque comes down to about 4.06 m and whose inner pillars stand
// at ±4.5 m), 12 cm in front of the back wall.
export const VIDEO_SCREEN = { w: 6, bottom: 0.58, z: ROOM.z1 + 0.12 }
VIDEO_SCREEN.h = (VIDEO_SCREEN.w * 9) / 16
VIDEO_SCREEN.y = VIDEO_SCREEN.bottom + VIDEO_SCREEN.h / 2

// Where the camera stands inside a room. The look target sits a little to the
// right so the room's centrepiece stays clear of the side panel.
export const ROOM_VIEW = { position: [0, 2, -5.4], target: [2.2, 1.8, -15] }
// Rooms that want a different stance. Books: square-on to the full-wall shelf,
// just far enough back that its whole width fills the view (its side panel
// starts collapsed to leave the wall clear).
// Braille: close enough to read the titles on the covers, with the panel
// folded the same way.
export const ROOM_VIEWS = {
  // CICT's Timeline: square-on to its flat back wall, level, close enough that the
  // wall's whole width just fills the view (the title above, both rows of milestone
  // cards below, clear of the page's bars)
  timeline: { position: [0, 3.3, -7.4], target: [0, 3.3, -15], fit: { wall: -15, w: 12.4, h: 6.5 } },
  books: { position: [0, 3, -5.6], target: [0, 3, -15] },
  braille: { position: [0, 1.9, -8.2], target: [0, 1.9, -14.6] },
  // close enough to read the 30 titles on the back wall, square-on to its arched panel
  // (the standee and the pedestal come into view by looking round); `fit`: the panel's
  // width and the height to show round it (the page's bars over the view allowed for),
  // so a narrower view stands back far enough to show the whole panel
  achievements: { position: [0, 2.95, -6.95], target: [0, 2.95, -15], fit: { wall: -13.3, w: 8.8, h: 6.35 } },
  // News: square-on from just inside the door, the whole back wall in view (the alcove
  // and sign, the wood panels, the pilasters and their lamps), as in its design
  news: { position: [0, 2.3, -3.6], target: [0, 2.35, -15] },
  // About Us: turned a little right, so the wall ahead fills the view with the team's
  // wall coming into sight beside it; looking right from here brings all of it round
  about: { position: [-1, 1.85, -5.4], target: [1.55, 2.25, -12.4] },
  // Video Archive (the theatre, with no side panel): looking straight at the
  // centre of the big screen, so it sits dead centre in the view, from just
  // above the middle rows: the nearer seat backs show along the very bottom of
  // the view, and none reaches the screen's lower edge
  videos: { position: [0, 2.5, -7.2], target: [0, VIDEO_SCREEN.y, VIDEO_SCREEN.z] },
  // Audio Books: from just inside the door, near the centre of the shrine wall's curve, so
  // the wall, the pills, the tray of cards and the pedestal all face the visitor
  audio: { position: [0, 2.3, -4.3], target: [0, 2.35, -15] },
  // Newsletter: square-on to the gallery mural on the back wall (its page opens over it)
  newsletter: { position: [0, 3, -5.4], target: [0, 3, -15] },
}
// A room's view; one with a `fit` stands as close to its wall as shows the width and
// height asked for, for a view of this `aspect` (the rooms' lens: 53°, Director.jsx).
const ROOM_FOV_TAN = Math.tan(THREE.MathUtils.degToRad(53) / 2)
export function roomViewFor(id, aspect = 16 / 9) {
  const view = ROOM_VIEWS[id] ?? ROOM_VIEW
  if (!view.fit) return view
  const { wall, w, h } = view.fit
  const d = Math.max(h / (2 * ROOM_FOV_TAN), w / (2 * ROOM_FOV_TAN * aspect))
  return { ...view, position: [view.position[0], view.position[1], wall + d] }
}

// Where the camera pauses in the hallway, facing a door before it opens.
export function doorApproach(id) {
  const d = DOORS[id]
  if (id === END_ROOM) return { pos: [0, 1.9, HALL.z1 - 6], look: [0, 2.4, HALL.z1] }
  // stand a little across the corridor so the door is seen nearly head-on
  return { pos: [-Math.sign(d.x) * 0.9, 1.9, d.z], look: [d.x, 2.3, d.z] }
}
