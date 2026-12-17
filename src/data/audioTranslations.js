// Audio translations: a content item's narration per language, set from the admin
// dashboard (public/data/admin/audio.json → translations) on top of the ElevenLabs
// narrations that scripts/generate-audio.mjs lists in audioManifest.js.
//
//   translations: { "<kind>:<id>": { "<lang>": { src, status, note, updated } } }
//
// `kind` and `id` are the manifest's (rooms:timeline, videos:cict-intro, books:pub-2 …);
// `lang` any language code of the site (en, ta, hi, fr …). `status`: 'missing' (to be
// made), 'draft' (a file to review: not shown to visitors) or 'ready' (shown: its Listen
// button plays `src`, a file in public/ or a URL). A ready entry for en or ta takes the
// place of the generated narration, and the generator leaves that language alone.

import { NARRATIONS } from './audioManifest'
import { isNarrated } from './roomAudio'

export const AUDIO_STATUSES = [
  { value: 'missing', label: 'Missing' },
  { value: 'draft', label: 'Draft — not shown' },
  { value: 'ready', label: 'Ready — live' },
]

// the kinds a narration can belong to (as in generate-audio.mjs), News & Events excepted
export const NARRATION_KINDS = [
  { id: 'rooms', label: 'Room guides' },
  { id: 'welcomes', label: 'Room welcomes' },
  { id: 'videos', label: 'Video Archive films' },
  { id: 'timeline', label: 'Timeline milestones' },
  { id: 'achievements', label: 'Achievements wall' },
  { id: 'records', label: 'Record sections' },
  { id: 'newsletters', label: 'Newsletter volumes' },
  { id: 'about', label: 'About Us' },
  { id: 'instruments', label: 'Instruments' },
  { id: 'books', label: 'Books' },
]

export const translationKey = (kind, id) => `${kind}:${id}`

/** Lays the ready translations over the manifest's narrations, in place (siteOverrides.js). */
export function applyAudioTranslations(translations = {}) {
  for (const [key, langs] of Object.entries(translations)) {
    const [kind, ...rest] = key.split(':')
    const id = rest.join(':')
    if (!NARRATION_KINDS.some((k) => k.id === kind) || !isNarrated(kind, id)) continue
    for (const [lang, entry] of Object.entries(langs ?? {})) {
      if (entry?.status !== 'ready' || !entry.src) continue
      NARRATIONS[kind] ??= {}
      NARRATIONS[kind][id] ??= {}
      NARRATIONS[kind][id][lang] = entry.src.startsWith('http') ? entry.src : encodeURI(decodeURI(entry.src))
    }
  }
}
