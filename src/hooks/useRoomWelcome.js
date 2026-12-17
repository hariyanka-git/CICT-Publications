import { useEffect, useRef, useSyncExternalStore } from 'react'
import { getRoomEnterCaption, playRoomEnterAudio, stopRoomEnterAudio, subscribeRoomEnter } from '../utils/AudioManager'
import { usePlayer } from '../utils/player'
import { getSettings } from '../data/siteSettings'

// Plays a room's spoken welcome once the visitor has arrived in it (`place`
// reached `destination` and the camera has `settled`), once per visit. It stops
// the moment they set off anywhere else (`destination` changes), not when they
// get there. It stays quiet while an audio book is playing. Returns the
// caption ({ en, ta }) while it speaks, else null.
export default function useRoomWelcome(place, destination, settled) {
  const { playing: audiobookPlaying } = usePlayer()
  const audiobook = useRef(audiobookPlaying)
  const welcomed = useRef(null)

  useEffect(() => {
    audiobook.current = audiobookPlaying
  }, [audiobookPlaying])

  useEffect(() => {
    // heading somewhere else: the room greets afresh on the next visit
    if (welcomed.current !== destination) welcomed.current = null
    // the camera can be busy again inside a room (focusing an item); that is not a new visit
    if (!settled || place !== destination || welcomed.current === place) return
    welcomed.current = place
    // (the admin dashboard can turn the spoken welcomes off: siteSettings.js)
    if (!audiobook.current && getSettings().display.roomWelcome) playRoomEnterAudio(place)
  }, [place, destination, settled])

  // cut the greeting off as soon as the visitor heads out
  useEffect(() => () => stopRoomEnterAudio(), [destination])

  return useSyncExternalStore(subscribeRoomEnter, getRoomEnterCaption)
}
