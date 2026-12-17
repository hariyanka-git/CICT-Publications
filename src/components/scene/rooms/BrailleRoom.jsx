import { useMemo } from 'react'
import BookShelves from './BookShelves'
import { RoomShell, RoomSign, Strip } from './shared'
import RoomDecor from './RoomDecor'
import { brailleCoverAtlas } from '../textures'
import { BRAILLE_ENGLISH } from '../../../data/brailleTitles'
import { usePublications } from '../../../data/publications'

// A calm, high-contrast room: white walls, black signage with yellow edges,
// and a dark walnut wall of Braille volumes in jewel-toned covers, each lit by
// a warm strip under the shelf above. The room's camera stands close enough to
// read them (ROOM_VIEWS in geometry.js).
const YELLOW = '#ffd23f'
const SHELVES = [2.04, 1.22, 0.4] // top first, so the list reads from the top left
const SHELF_LEDS = [1.165, 1.985, 2.8]
const CABINETS = [{ origin: [0, 0, -14.6], rotY: 0, width: 8.6, perShelf: 13, shelves: SHELVES, height: 2.95, ledYs: SHELF_LEDS, walnut: true }]
const BOOK_SIZE = [0.54, 0.7, 0.09]
const FOCUS = [-1.5, 1.9, -11] // clear of the panel that opens on the right
// every title in the list ends with this ("text and commentary"); the shelf
// shows the work's own name
const COMMENTARY = /\s*மூலமும் உரையும்$/

export default function BrailleRoom({ focusId, onFocus, interactive, pillar }) {
  const { data } = usePublications()
  const books = useMemo(
    () =>
      data?.braille.map((b) => ({
        id: `braille-${b.no}`,
        label: `${b.title ?? `Braille title no. ${b.no}`} (${BRAILLE_ENGLISH[b.no] ?? ''})${b.volumes ? ` · ${b.volumes} vol.` : ''}`,
      })) ?? [],
    [data],
  )
  const coverAtlas = useMemo(
    () =>
      data &&
      brailleCoverAtlas(
        data.braille.map((b) => ({
          tamil: (b.title ?? `Braille ${b.no}`).replace(COMMENTARY, '').split(', '),
          english: (BRAILLE_ENGLISH[b.no] ?? `Braille title no. ${b.no}`).split(', '),
        })),
      ),
    [data],
  )
  return (
    <group>
      <RoomShell floorDark={false} ceilingColor="#ffffff" />
      <RoomDecor posterZ={-11.5} pillar={pillar} />
      <RoomSign en="Braille Books" ta="பிரெய்லி நூல்கள்" accent={YELLOW} plate="rgba(10,10,12,0.96)" y={3.85} width={4.6} />
      {/* high-contrast guide line on the floor leading to the shelves */}
      <Strip position={[0, 0.01, -9.4]} size={[0.12, 0.01, 10]} color={YELLOW} />
      {books.length > 0 && (
        <BookShelves
          books={books}
          cabinets={CABINETS}
          bookSize={BOOK_SIZE}
          coverAtlas={coverAtlas}
          coverGlow={0.42}
          edgeColor="#f4e9d0"
          spineColor="#1b1410"
          focusSpot={FOCUS}
          focusScale={1.25}
          hoverGlow
          focusId={focusId}
          onFocus={onFocus}
          interactive={interactive}
        />
      )}
    </group>
  )
}
