import * as THREE from 'three'

export const WARM = new THREE.Color(1, 0.78, 0.46)
export const VESTIBULE = { w: 3.6, h: 4.4, d: 3.2 }

// Where a selected book floats for a close look, in the room's local frame:
// a few metres in front of the camera, left of centre (clear of the panel).
export const FOCUS_SPOT = new THREE.Vector3(-0.9, 2.0, -9.2)
export const FOCUS_SCALE = 2.2
