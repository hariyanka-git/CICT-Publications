import { useEffect, useState } from 'react'
import NarrationButton from './NarrationButton'
import { narrationPair } from '../data/audioManifest'
import { playNarration, stopNarration, useNarration } from '../utils/audioPlayer'
import { useLanguage } from '../context/LanguageContext'
import './RoomGuide.css'

// One Room Guide control per room, in the top bar: it plays the room's guide in the
// visitor's language (English, Tamil, or another language the admin dashboard has
// given it). In Tamil & English a small switch inside the control chooses which of
// the two; switching while it plays carries straight on in the other language.

const MARK = { en: 'EN', ta: 'த' }

export default function RoomGuide({ place }) {
  const { t, lang, bilingual } = useLanguage()
  const n = useNarration()
  const pair = narrationPair('rooms', place) ?? {}
  const both = ['en', 'ta'].filter((l) => pair[l])
  const [chosen, setChosen] = useState('ta')
  const current = bilingual ? (both.includes(chosen) ? chosen : both[0]) : pair[lang] ? lang : pair.en ? 'en' : both[0]
  const key = (l) => `rooms:${place}:${l}`

  // leaving the place stops its guide
  useEffect(() => () => ['en', 'ta', lang].forEach((l) => stopNarration(`rooms:${place}:${l}`)), [place, lang])

  if (!current) return null
  const other = current === 'ta' ? 'en' : 'ta'
  const switchLanguage = () => {
    const playing = n.key === key(current) && n.playing
    setChosen(other)
    if (playing) playNarration(key(other), pair[other])
  }
  return (
    <div className="room-guide-control">
      <NarrationButton compact narrationKey={key(current)} src={pair[current]} label={t('header.roomGuide')} badge={MARK[current] ?? current.toUpperCase()} />
      {bilingual && both.length > 1 && (
        <button type="button" className="rg-switch" onClick={switchLanguage} aria-label={t('listen.switchTo', { language: other === 'ta' ? 'தமிழ்' : 'English' })} title={t('listen.switchTo', { language: other === 'ta' ? 'தமிழ்' : 'English' })}>
          <span className={current === 'en' ? 'is-on' : undefined}>EN</span>
          <span className={current === 'ta' ? 'is-on' : undefined} lang="ta">
            த
          </span>
        </button>
      )}
    </div>
  )
}
