import { RoomShell } from './shared'
import { useImageTexture } from './useImageTexture'
import { ROOM } from '../geometry'

// The Newsletter room in 3D: the visitor walks in towards the gallery, painted
// across the back wall (public/ui/newsletter/mural.jpg, the design reference;
// npm run extract:newsletter). Once they arrive, the room's page opens over it
// (components/NewsletterRoom.jsx) with the shelf, search and reader.
const MURAL = '/ui/newsletter/mural.jpg'
const ASPECT = 1671 / 941
const MURAL_H = ROOM.h - 0.2
const MURAL_W = Math.min(ROOM.w - 0.3, MURAL_H * ASPECT)

export default function NewsletterRoom() {
  const map = useImageTexture(MURAL)
  return (
    <group>
      <RoomShell />
      {map && (
        <mesh position={[0, ROOM.h / 2, ROOM.z1 + 0.04]}>
          <planeGeometry args={[MURAL_W, MURAL_W / ASPECT]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}
