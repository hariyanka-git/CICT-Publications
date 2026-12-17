import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ABOUT_LINKS, ABOUT_WALL, TEAM, TEAM_PLAQUE } from '../data/aboutRoom'
import { useLanguage } from '../context/LanguageContext'
import ListenButtons from './ListenButtons'
import './AboutRoomView.css'

// The page side of the About Us room: a team member's popup, and the walls' content as
// real text and links. Over the 3D room that text stays out of sight, there for
// keyboards and screen readers (the scene itself is hidden from them), and each link
// shows when it has focus. Without WebGL it is the room.

// a heading or line in the site's language, with the Tamil under it in Tamil & English
function Pair({ v, as: Tag = 'p' }) {
  const { pair } = useLanguage()
  const [main, ta] = pair(v)
  return (
    <>
      <Tag>{main}</Tag>
      {ta && <p lang="ta">{ta}</p>}
    </>
  )
}

function MemberPopup({ member, onClose }) {
  const { t, tr } = useLanguage()
  const closeRef = useRef(null)
  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      opener?.focus?.({ preventScroll: true })
    }
  }, [onClose])
  return (
    <div className="modal-layer ar-layer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="ar-popup" role="dialog" aria-modal="true" aria-labelledby="ar-member-name">
        <button ref={closeRef} type="button" className="ar-close" onClick={onClose} aria-label={t('common.close')}>
          <X size={20} aria-hidden="true" />
        </button>
        <img src={`/ui/team/${member.photo}`} alt={t('about.portraitOf', { name: member.name })} decoding="async" />
        <div className="ar-popup-text">
          <p className="ar-group">{tr(member.group)}</p>
          <h2 id="ar-member-name">{member.name}</h2>
          <p className="ar-role">{tr(member.role)}</p>
        </div>
      </section>
    </div>
  )
}

export default function AboutRoomView({ flat, selectedId, onSelect, onClose }) {
  const { tr, bilingual, lang } = useLanguage()
  // the institute's text: both in Tamil & English, the Tamil alone in Tamil, else the English translated
  const showEn = lang !== 'ta'
  const showTa = bilingual || lang === 'ta'
  const member = TEAM.find((m) => m.id === selectedId)
  return (
    <>
      <div className={flat ? 'ar-page' : 'ar-hidden'}>
        <article className="ar-article">
          <header>
            <Pair v={ABOUT_WALL.plaque} as="h2" />
          </header>
          <Pair v={ABOUT_WALL.name} as="h3" />
          <ListenButtons kind="about" id="wall" />
          <p>{tr(ABOUT_WALL.status)}</p>
          {showEn && ABOUT_WALL.en.paragraphs.map((text) => (
            <p key={text}>{tr(text)}</p>
          ))}
          {showTa && ABOUT_WALL.ta.paragraphs.map((text) => (
            <p key={text} lang="ta">
              {text}
            </p>
          ))}
          <ul className="ar-links">
            {ABOUT_LINKS.map((link) => (
              <li key={link.id}>
                <strong>{tr(link.label)}: </strong>
                {link.href ? (
                  <a href={link.href} {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {link.value}
                  </a>
                ) : (
                  link.value
                )}
              </li>
            ))}
          </ul>
          <header>
            <Pair v={TEAM_PLAQUE} as="h2" />
          </header>
          <ul className="ar-team">
            {TEAM.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onSelect(m.id)}>
                  <img src={flat ? `/ui/team/${m.photo}` : undefined} alt="" />
                  <strong>{m.name}</strong>
                  <span>{tr(m.role)}</span>
                </button>
              </li>
            ))}
          </ul>
        </article>
      </div>
      {member && <MemberPopup member={member} onClose={onClose} />}
    </>
  )
}
