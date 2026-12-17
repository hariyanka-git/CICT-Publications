import * as THREE from 'three'
import { TIMELINE } from '../../../data/timeline'
import { ROOM } from '../geometry'

// The Timeline room's layout, in its door's frame (x right, −z into the room),
// shared by the room itself (TimelineRoom.jsx), its paintings (timelineArt.js) and
// the Director, which flies the camera to a milestone's card when it is opened.
//
// The room is a plain box: the milestones hang on its flat back wall, square to the
// visitor. The institute's title is high in the middle of the wall; below it one
// straight rail of light runs from wall to wall, and the milestones' cards sit
// alternately above and below it (the first above), each joined to its node on the
// rail by a short gilt stem, left to right in time.

// the back wall's face (the paintings hang just in front of the room's own wall)
export const WALL = { z: ROOM.z1 + 0.012, w: ROOM.w, h: ROOM.h }

// The rail: its height, its ends (just inside the side walls) and its depth off the wall.
export const RAIL = { y: 2.5, x0: -(ROOM.w / 2) + 0.22, x1: ROOM.w / 2 - 0.22, z: WALL.z + 0.07 }

// The cards: landscape, as wide as their spacing allows (each row's cards are two steps
// apart, so they may be wider than one step), at most 1.66 m; always 1.66 : 1.2, the
// shape their art is painted at. `gap` is from the rail to the card's edge, `z` the
// card's face off the wall.
const N = TIMELINE.length
const STEP = Math.min(1, 10 / Math.max(N - 1, 1))
const CARD_W = Math.min(1.66, Math.round((2 * STEP - 0.34) * 100) / 100)
export const CARD = { w: CARD_W, h: Math.round(CARD_W * (1.2 / 1.66) * 1000) / 1000, gap: 0.24, z: WALL.z + 0.12, depth: 0.04 }
export const CARD_ASPECT = 1.66 / 1.2

// Milestones left to right, one step apart, centred; even ones above the rail.
export const NODES = TIMELINE.map((m, i) => {
  const x = (i - (N - 1) / 2) * STEP
  const up = i % 2 === 0
  const cardY = up ? RAIL.y + CARD.gap + CARD.h / 2 : RAIL.y - CARD.gap - CARD.h / 2
  return { id: m.id, index: i, x, up, y: RAIL.y, cardY }
})
export const nodeById = (id) => NODES.find((n) => n.id === id) ?? null
// where a node sits along the rail, 0 at its left end and 1 at its right
export const railT = (x) => (x - RAIL.x0) / (RAIL.x1 - RAIL.x0)

// The title block at the top of the wall, between the murals (heights in metres).
export const HEADER = { top: ROOM.h, bottom: RAIL.y + CARD.gap + CARD.h + 0.12 }

export function railCurve() {
  return new THREE.LineCurve3(new THREE.Vector3(RAIL.x0, RAIL.y, RAIL.z), new THREE.Vector3(RAIL.x1, RAIL.y, RAIL.z))
}

// Where the camera stands to look at a milestone: square in front of its card, with
// the card a little left of centre so the showcase beside it leaves it in view. The
// camera stays inside the room; near the right-hand wall it turns a little instead.
export function timelineFocusView(id) {
  const n = nodeById(id)
  if (!n) return null
  const dist = 3.6 * (CARD.h / 1.2)
  const shift = 1.0 * (CARD.h / 1.2)
  const limit = ROOM.w / 2 - 0.6
  const x = THREE.MathUtils.clamp(n.x + shift, -limit, limit)
  return {
    position: [x, n.cardY, WALL.z + dist],
    target: [n.x + shift, n.cardY, WALL.z],
  }
}
