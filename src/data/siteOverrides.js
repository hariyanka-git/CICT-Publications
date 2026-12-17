// What the admin dashboard (/admin) has changed, read once as the site starts,
// before the museum itself loads (main.jsx), so every room sees it:
//
//   /data/admin/content.json   entries added, edited or deleted (contentRegistry.js)
//   /data/admin/settings.json  interface settings (siteSettings.js)
//   /data/admin/audio.json     music, room welcomes and audio translations
//
// Each is optional: a missing file, a slow network (it waits at most
// OVERRIDES_TIMEOUT) or a broken entry leaves the site exactly as built.

import { applyContent } from './contentRegistry'
import { applySettings } from './siteSettings'
import { applyAudioTranslations } from './audioTranslations'
import { ROOM_ENTER_AUDIO } from './roomAudio'
import { configureAudio } from '../utils/AudioManager'

const OVERRIDES_TIMEOUT = 2500

async function fetchStore(name, signal) {
  try {
    const res = await fetch(`/data/admin/${name}.json`, { cache: 'no-cache', signal })
    // a host that answers a missing file with the page is not a store
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return null
    return await res.json()
  } catch {
    return null
  }
}

/** The room welcomes from audio.json → welcomes: { [room]: { src, titleEn, titleTa, enabled } }. */
function applyWelcomes(welcomes = {}) {
  for (const [room, w] of Object.entries(welcomes)) {
    if (!w) continue
    if (w.enabled === false) delete ROOM_ENTER_AUDIO[room]
    else if (w.src) ROOM_ENTER_AUDIO[room] = { ...ROOM_ENTER_AUDIO[room], src: w.src, titleEn: w.titleEn ?? ROOM_ENTER_AUDIO[room]?.titleEn ?? '', titleTa: w.titleTa ?? ROOM_ENTER_AUDIO[room]?.titleTa ?? '' }
  }
}

export async function loadSiteOverrides() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), OVERRIDES_TIMEOUT)
  const [content, settings, audio] = await Promise.all(['content', 'settings', 'audio'].map((name) => fetchStore(name, controller.signal)))
  clearTimeout(timer)
  const steps = [
    () => content && applyContent(content),
    () => applySettings(settings ?? {}),
    () => configureAudio(audio?.music ?? {}),
    () => audio?.welcomes && applyWelcomes(audio.welcomes),
    () => audio?.translations && applyAudioTranslations(audio.translations),
  ]
  for (const step of steps) {
    try {
      step()
    } catch (error) {
      console.error('Could not apply a saved admin change', error)
    }
  }
}
