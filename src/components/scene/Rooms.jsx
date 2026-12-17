import { Suspense, memo, useCallback } from 'react'
import ErrorBoundary from '../ErrorBoundary'
import { RoomShell } from './rooms/shared'
import TimelineRoom from './rooms/TimelineRoom'
import BooksRoom from './rooms/BooksRoom'
import AudioRoom from './rooms/AudioRoom'
import BrailleRoom from './rooms/BrailleRoom'
import AchievementsRoom from './rooms/AchievementsRoom'
import NewsRoom from './rooms/NewsRoom'
import AboutRoom from './rooms/AboutRoom'
import VideosRoom from './rooms/VideosRoom'
import NewsletterRoom from './rooms/NewsletterRoom'
import { DOORS } from './geometry'

const ROOM_SCENES = {
  timeline: TimelineRoom,
  books: BooksRoom,
  audio: AudioRoom,
  braille: BrailleRoom,
  achievements: AchievementsRoom,
  news: NewsRoom,
  about: AboutRoom,
  videos: VideosRoom,
  newsletter: NewsletterRoom,
}

// Rooms are mounted only while visible (being entered, occupied or left), so
// their geometry and textures are created lazily and released on exit. If one
// fails, its bare walls stand in, the side panel still works, and the rest of the
// world carries on.
const Room = memo(function Room({ id, focusId, interactive, onFocus, onRead, onExhibit, onNavigate, pillar }) {
  const Scene = ROOM_SCENES[id]
  const frame = DOORS[id]
  const focusHere = useCallback((itemId) => onFocus(id, itemId), [id, onFocus])
  return (
    <group position={[frame.x, 0, frame.z]} rotation-y={frame.yaw}>
      <ErrorBoundary name={`The ${id} room`} fallback={<RoomShell />}>
        <Suspense fallback={null}>
          <Scene focusId={focusId} onFocus={focusHere} onRead={onRead} onExhibit={onExhibit} onNavigate={onNavigate} interactive={interactive} pillar={pillar} />
        </Suspense>
      </ErrorBoundary>
    </group>
  )
})

export default function Rooms({ visible, active, focus, onFocus, onRead, onExhibit, onNavigate, pillar }) {
  return visible.map((id) => (
    <Room key={id} id={id} focusId={focus?.room === id ? focus.id : null} interactive={active === id} onFocus={onFocus} onRead={onRead} onExhibit={onExhibit} onNavigate={onNavigate} pillar={pillar} />
  ))
}
