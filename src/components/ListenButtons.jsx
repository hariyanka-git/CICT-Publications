import { useEffect } from 'react'
import NarrationButton from './NarrationButton'
import { narrationPair } from '../data/audioManifest'
import { isNarrated } from '../data/roomAudio'
import { getSettings } from '../data/siteSettings'
import { stopNarration } from '../utils/audioPlayer'
import { useLanguage } from '../context/LanguageContext'
import { languageByCode } from '../data/languages'
import './ListenButtons.css'

// "Listen in English" and "Listen in Tamil": an item's two ElevenLabs narrations
// (scripts/generate-audio.mjs, listed in audioManifest.js by `kind` and `id`), played
// by the museum's one narration player, so starting one stops whatever else is
// playing. A language not yet recorded has no button; an item with neither shows
// nothing. Closing the card or panel that holds the buttons stops its narration.
//
// Audio translations from the admin dashboard (audioTranslations.js) can give an item
// a narration in another language too: a visitor reading the site in that language
// gets a third button, "Listen in <their language>".

// a short mark on the compact pills, which show no words on a phone
const BADGE = { en: 'EN', ta: 'த', hi: 'हि' }
// Hindi has its own narrations for some items (the atrium's floating book: see
// HINDI_SCOPE in generate-audio.mjs): wherever one exists its button shows, in any language
const ALWAYS_SHOWN = ['hi']

export default function ListenButtons({ kind, id, compact = false, className = '', labels = { en: 'listen.en', ta: 'listen.ta' } }) {
  const { t, tPair, lang: siteLang, info } = useLanguage()
  // (a room without narration, NO_NARRATION, offers none, whatever files there are;
  // the admin dashboard can hide them all)
  const silent = !isNarrated(kind, id) || !getSettings().display.listenButtons
  const pair = silent ? null : narrationPair(kind, id)
  // beyond English and Tamil: Hindi where it was recorded, and the visitor's own
  // language when the item has a narration in it
  const extras = pair ? [...new Set([...ALWAYS_SHOWN, siteLang])].filter((l) => l !== 'en' && l !== 'ta' && l !== 'ta-en' && pair[l]) : []
  const extrasKey = extras.join(',')
  useEffect(
    () => () => ['en', 'ta', ...extrasKey.split(',')].filter(Boolean).forEach((l) => stopNarration(`${kind}:${id}:${l}`)),
    [kind, id, extrasKey],
  )
  if (!pair?.en && !pair?.ta && !extras.length) return null
  const button = (lang) => {
    const [label, labelTa] = tPair(labels[lang])
    return <NarrationButton compact={compact} narrationKey={`${kind}:${id}:${lang}`} src={pair[lang]} label={label} labelTa={labelTa} badge={compact ? BADGE[lang] : null} />
  }
  return (
    <div className={`listen-pair${compact ? ' is-compact' : ''} ${className}`} role="group" aria-label={t('listen.group')}>
      {button('en')}
      {button('ta')}
      {extras.map((l) => (
        <NarrationButton key={l} compact={compact} narrationKey={`${kind}:${id}:${l}`} src={pair[l]} label={t('listen.other', { language: l === siteLang ? (info?.nativeName ?? l) : (languageByCode(l)?.nativeName ?? l) })} badge={compact ? (BADGE[l] ?? l.toUpperCase()) : null} />
      ))}
    </div>
  )
}
