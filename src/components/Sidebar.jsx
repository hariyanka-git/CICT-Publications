import { useEffect, useRef } from 'react'
import { Building2, DoorOpen, X } from 'lucide-react'
import { ROOM_ICONS } from '../data/roomIcons'
import { PLACES, ROOMS } from '../data/rooms'
import { useLanguage } from '../context/LanguageContext'
import { playSFX } from '../utils/AudioManager'

const ICONS = ROOM_ICONS

/**
 * The primary navigation. On wide screens it is a permanent rail beside the
 * 3D view; below 1024px it becomes a drawer opened from the top bar.
 * `current` is the room the visitor is in or heading to.
 */
export default function Sidebar({ open, current, onSelect, onHallway, onAtrium, onClose }) {
  const { t, tPair, pair, tr, bilingual, textLang } = useLanguage()
  const [heading, headingTa] = tPair('sidebar.heading')
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector('.sb-item')?.focus({ preventScroll: true })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      <div className={`sb-scrim${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside ref={panelRef} className={`sb${open ? ' is-open' : ''}`} id="site-nav" aria-label={t('sidebar.rooms')}>
        <div className="sb-brand">
          <img src="/cict-logo.png" alt="" width="40" height="40" />
          <span>
            <span className="sb-brand-name">CICT Publications</span>
            <span className="sb-brand-ta" lang={bilingual ? 'ta' : textLang}>
              {bilingual ? 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' : t('brand.institute')}
            </span>
          </span>
          <button type="button" className="sb-close" onClick={onClose} aria-label={t('sidebar.close')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="sb-heading">
          {heading}
          {headingTa && <span lang="ta"> · {headingTa}</span>}
        </p>
        <nav>
          <ul className="sb-list">
            {ROOMS.map((room) => {
              const Icon = ICONS[room.id]
              const here = current === room.id
              const [name, nameTa] = pair(room)
              return (
                <li key={room.id}>
                  <button
                    type="button"
                    className={`sb-item${here ? ' is-current' : ''}`}
                    aria-current={here ? 'location' : undefined}
                    onClick={() => {
                      playSFX('click')
                      onSelect(room.id)
                    }}
                  >
                    <span className="sb-icon">
                      <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="sb-label">
                      <span className="sb-en" lang={textLang}>{name}</span>
                      {nameTa && (
                        <span className="sb-ta" lang="ta">
                          {nameTa}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="sb-foot">
          <button type="button" className={`sb-link${current === 'hallway' ? ' is-current' : ''}`} onClick={onHallway}>
            <DoorOpen size={16} aria-hidden="true" /> {tr(PLACES.hallway)}
          </button>
          <button type="button" className={`sb-link${current === 'atrium' ? ' is-current' : ''}`} onClick={onAtrium}>
            <Building2 size={16} aria-hidden="true" /> {tr(PLACES.atrium)}
          </button>
        </div>
      </aside>
    </>
  )
}
