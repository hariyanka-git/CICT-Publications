import { useEffect, useState } from 'react'

// The narration tracks ([{ lang, src }]) whose files actually load, so a card
// shows no player until its recordings are in public/. Each file's header is
// probed once (preload="metadata"); a missing file, or the dev server's HTML
// fallback for one, fails to decode and is left out.
export default function useAvailableTracks(tracks) {
  const [found, setFound] = useState({ tracks: null, ok: [] })
  useEffect(() => {
    if (!tracks.length) return
    let alive = true
    const probes = tracks.map(
      (track) =>
        new Promise((resolve) => {
          const el = new Audio()
          el.preload = 'metadata'
          const settle = (ok) => {
            el.removeAttribute('src')
            el.load()
            resolve(ok && track)
          }
          el.addEventListener('loadedmetadata', () => settle(true), { once: true })
          el.addEventListener('error', () => settle(false), { once: true })
          el.src = track.src
        }),
    )
    Promise.all(probes).then((results) => alive && setFound({ tracks, ok: results.filter(Boolean) }))
    return () => {
      alive = false
    }
  }, [tracks])
  return found.tracks === tracks ? found.ok : []
}
