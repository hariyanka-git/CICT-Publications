import { useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, Building2, ChevronRight, Compass, DoorOpen, Menu, Music, Pause, Play, RotateCcw, Search, Volume2, VolumeX, Wind } from 'lucide-react'
import { narrationPair } from '../data/audioManifest'
import RoomGuide from './RoomGuide'
import { NO_NARRATION, ROOM_ENTER_AUDIO } from '../data/roomAudio'
import { getSettings } from '../data/siteSettings'
import { placeLabel } from '../data/rooms'
import { isMusicAvailable, isMusicOn, isMuted, playSFX, setMusicOn, setMuted, subscribeMusic, subscribeMute } from '../utils/AudioManager'
import { togglePlay, usePlayer } from '../utils/player'
import NarrationButton from './NarrationButton'
import LanguageMenu from './LanguageMenu'
import { useLanguage } from '../context/LanguageContext'

function useMuted() {
  return useSyncExternalStore(subscribeMute, isMuted)
}

// the visitor's music switch, and whether the site has music at all (admin → Music & audio)
function useMusic() {
  const on = useSyncExternalStore(subscribeMusic, isMusicOn)
  const available = useSyncExternalStore(subscribeMusic, isMusicAvailable)
  return [on, available]
}

function NowPlaying() {
  const { t } = useLanguage()
  const { track, playing } = usePlayer()
  if (!track) return null
  return (
    <button type="button" className="now-playing" onClick={togglePlay} aria-label={`${playing ? t('player.pause') : t('player.play')} ${track.title}`}>
      <span className={`np-bars${playing ? ' is-playing' : ''}`} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="np-title">{track.title}</span>
      {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
    </button>
  )
}

// Where the visitor is: Main Atrium › Hall of Knowledge › Room, and then
// `detail` when there is one (the film showing in the Video Archive's theatre).
// Every room, the Video Archive included, opens straight off the hallway.
function Breadcrumb({ place, detail }) {
  const { t, tr } = useLanguage()
  const trail = ['atrium']
  if (place && place !== 'atrium' && place !== 'intro') trail.push('hallway')
  if (place && placeLabel(place) && !trail.includes(place)) trail.push(place)
  const labels = trail.map((id) => tr(placeLabel(id)))
  if (detail) labels.push(detail)
  return (
    <ol className="crumbs" aria-label={t('header.location')}>
      {labels.map((label, i) => (
        <li key={label} aria-current={i === labels.length - 1 ? 'location' : undefined} title={label}>
          {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
          <span className="crumb-text">{label}</span>
        </li>
      ))}
    </ol>
  )
}

function Tool({ label, pressed, onClick, disabled, className = '', children }) {
  return (
    <button type="button" className={`tool ${className}`} onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label} title={label}>
      {children}
    </button>
  )
}

export default function Header({ place, detail, onBackToVideos, menuOpen, onMenu, onHallway, onAtrium, onReset, guided, onGuided, reducedMotion, onReducedMotion, onSearch, has3D }) {
  const { t } = useLanguage()
  const muted = useMuted()
  const [musicOn, musicAvailable] = useMusic()
  const { display } = getSettings() // the admin dashboard's display settings
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const inRoom = place && place !== 'atrium' && place !== 'hallway' && place !== 'intro'

  const submit = (e) => {
    e.preventDefault()
    if (!searchOpen) {
      setSearchOpen(true)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (query.trim()) {
      onSearch(query.trim())
      setSearchOpen(false)
    } else {
      setSearchOpen(false)
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="tool menu-btn" onClick={onMenu} aria-label={t('header.openMenu')} aria-expanded={menuOpen} aria-controls="site-nav">
          <Menu size={20} aria-hidden="true" />
        </button>
        <Breadcrumb place={place} detail={detail} />
      </div>

      <div className="topbar-tools">
        {/* the spoken guide to wherever the visitor is, only when asked for (it stops on setting
            off elsewhere): the ElevenLabs guide, else the room's recorded welcome */}
        {NO_NARRATION.has(place) || !display.roomGuide ? null : place && placeLabel(place) && narrationPair('rooms', place) ? (
          // the ElevenLabs guide: one control, in the visitor's language (RoomGuide.jsx)
          <RoomGuide key={place} place={place} />
        ) : (
          place &&
          placeLabel(place) && (
            <NarrationButton compact className="room-guide" narrationKey={`rooms:${place}`} src={ROOM_ENTER_AUDIO[place] && encodeURI(ROOM_ENTER_AUDIO[place].src)} label={t('header.roomGuide')} />
          )
        )}
        <LanguageMenu variant={place === 'atrium' ? 'full' : 'compact'} />
        <NowPlaying />
        {onBackToVideos && (
          <button type="button" className="pill-btn" onClick={onBackToVideos}>
            <ArrowLeft size={16} aria-hidden="true" /> <span>{t('header.backToVideos')}</span>
          </button>
        )}
        {inRoom && (
          <button type="button" className="pill-btn" onClick={onHallway}>
            <DoorOpen size={16} aria-hidden="true" /> <span>{t('header.backToHallway')}</span>
          </button>
        )}
        {place !== 'atrium' && (
          <Tool label={t('header.toAtrium')} onClick={onAtrium}>
            <Building2 size={18} aria-hidden="true" />
          </Tool>
        )}
        {has3D && (
          <>
            {(display.guidedTour || guided) && (
              <Tool label={guided ? t('header.stopTour') : t('header.tour')} pressed={guided} onClick={onGuided}>
                <Compass size={18} aria-hidden="true" />
              </Tool>
            )}
            <Tool label={t('header.resetView')} onClick={onReset}>
              <RotateCcw size={18} aria-hidden="true" />
            </Tool>
            <Tool label={t('header.reduceMotion')} pressed={reducedMotion} onClick={onReducedMotion}>
              <Wind size={18} aria-hidden="true" />
            </Tool>
          </>
        )}
        <form role="search" className={`top-search${searchOpen ? ' is-open' : ''}`} onSubmit={submit}>
          <input
            ref={inputRef}
            type="search"
            placeholder={t('header.searchBooksPlaceholder')}
            aria-label={t('header.searchBooks')}
            value={query}
            tabIndex={searchOpen ? 0 : -1}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
          />
          <button type="submit" className="tool" aria-label={searchOpen ? t('header.search') : t('header.openSearch')}>
            <Search size={18} aria-hidden="true" />
          </button>
        </form>
        <Tool
          className="tool-sound"
          label={muted ? t('header.unmute') : t('header.mute')}
          pressed={muted}
          onClick={() => {
            setMuted(!muted)
            if (muted) playSFX('click')
          }}
        >
          {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </Tool>
        {/* the soft background piano: on or off, apart from mute (and remembered) */}
        {musicAvailable && (
          <Tool className={`tool-music${musicOn ? '' : ' is-off'}`} label={musicOn ? t('header.musicOff') : t('header.musicOn')} pressed={musicOn} onClick={() => setMusicOn(!musicOn)}>
            <Music size={18} aria-hidden="true" />
          </Tool>
        )}
      </div>
    </header>
  )
}
