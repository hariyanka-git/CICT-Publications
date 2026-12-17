// Small illustrative previews for the section kiosks (stand-ins for photography).

const COVERS = ['#8a5a36', '#e9dfc8', '#d6ccb2', '#1e3b63', '#a5713f', '#f1e8d4']

export function BooksArt() {
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <defs>
        <linearGradient id="books-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c1a0d" />
          <stop offset="1" stopColor="#120a05" />
        </linearGradient>
      </defs>
      <rect width="200" height="130" fill="url(#books-bg)" />
      {[0, 1].map((row) =>
        COVERS.map((c, i) => {
          const x = 10 + i * 31
          const y = 8 + row * 60
          const dark = c === '#1e3b63' || c === '#8a5a36' || c === '#a5713f'
          return (
            <g key={`${row}-${i}`}>
              <rect x={x} y={y} width="26" height="50" rx="2" fill={COVERS[(i + row * 3) % COVERS.length]} />
              <rect x={x + 5} y={y + 10} width="16" height="2" fill={dark ? '#e7c27c' : '#7a5a30'} />
              <circle cx={x + 13} cy={y + 26} r="5" fill="none" stroke={dark ? '#e7c27c' : '#7a5a30'} strokeWidth="1" />
              <rect x={x + 7} y={y + 40} width="12" height="1.5" fill={dark ? '#e7c27c' : '#7a5a30'} />
            </g>
          )
        }),
      )}
      <rect x="4" y="58" width="192" height="2.5" fill="#ffb66a" opacity="0.9" />
      <rect x="4" y="118" width="192" height="2.5" fill="#ffb66a" opacity="0.9" />
    </svg>
  )
}

function Trophy({ x, scale = 1 }) {
  return (
    <g transform={`translate(${x} 18) scale(${scale})`} fill="url(#trophy-gold)">
      <path d="M-16 0h32v14c0 12-7 20-16 20s-16-8-16-20Z" />
      <path d="M-16 4h-7c0 8 4 13 9 14M16 4h7c0 8-4 13-9 14" fill="none" stroke="url(#trophy-gold)" strokeWidth="3" />
      <rect x="-3" y="34" width="6" height="14" />
      <rect x="-12" y="48" width="24" height="6" rx="1" />
      <rect x="-15" y="54" width="30" height="10" rx="1.5" fill="#2a2d36" stroke="url(#trophy-gold)" />
    </g>
  )
}

export function TrophiesArt() {
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <defs>
        <linearGradient id="trophy-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2412" />
          <stop offset="1" stopColor="#120a06" />
        </linearGradient>
        <linearGradient id="trophy-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe3a6" />
          <stop offset="0.5" stopColor="#d9a24c" />
          <stop offset="1" stopColor="#8f5e22" />
        </linearGradient>
        <radialGradient id="trophy-spot" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="130" fill="url(#trophy-bg)" />
      <rect width="200" height="130" fill="url(#trophy-spot)" />
      <Trophy x={55} scale={0.9} />
      <Trophy x={100} scale={1.15} />
      <Trophy x={145} scale={0.9} />
      <rect x="10" y="112" width="180" height="2" fill="#ffd9a0" opacity="0.7" />
    </svg>
  )
}

export function EventArt() {
  const heads = []
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 14 + row * 2; i++) {
      const spread = 200 / (14 + row * 2)
      heads.push([spread / 2 + i * spread, 84 + row * 12, 3.4 + row * 0.8])
    }
  }
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <defs>
        <linearGradient id="event-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a160c" />
          <stop offset="1" stopColor="#0f0805" />
        </linearGradient>
        <radialGradient id="event-screen" cx="0.5" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#fff1d0" />
          <stop offset="1" stopColor="#e0a24e" />
        </radialGradient>
      </defs>
      <rect width="200" height="130" fill="url(#event-bg)" />
      <path d="M40 0 70 70H50ZM160 0l-30 70h20Z" fill="#ffd9a0" opacity="0.18" />
      <rect x="62" y="20" width="76" height="40" rx="2" fill="url(#event-screen)" />
      <rect x="40" y="64" width="120" height="6" fill="#7a4a1e" />
      {heads.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#140b05" stroke="#e0ad5c" strokeOpacity="0.35" strokeWidth="0.8" />
      ))}
    </svg>
  )
}

export function HallArt() {
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <defs>
        <linearGradient id="hall-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2c14" />
          <stop offset="0.55" stopColor="#1e110a" />
          <stop offset="1" stopColor="#c9a77a" />
        </linearGradient>
      </defs>
      <rect width="200" height="130" fill="url(#hall-bg)" />
      <path d="M0 130 85 62h30l85 68Z" fill="#f0dcb8" opacity="0.35" />
      <path d="M0 0 85 50h30L200 0" fill="none" stroke="#e8c27c" strokeWidth="1.5" opacity="0.8" />
      <path d="M30 0 90 48M170 0l-60 48M100 0v48" stroke="#ffffff" strokeWidth="1.2" opacity="0.5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={6 + i * 16} y={56 - i * 2} width="10" height={44 - i * 8} fill="#2e1a0d" stroke="#e8c27c" strokeOpacity="0.4" />
          <rect x={184 - i * 16} y={56 - i * 2} width="10" height={44 - i * 8} fill="#2e1a0d" stroke="#e8c27c" strokeOpacity="0.4" />
        </g>
      ))}
      <rect x="85" y="50" width="30" height="12" fill="#fff3d6" />
    </svg>
  )
}
