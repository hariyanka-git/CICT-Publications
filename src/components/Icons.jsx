const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const Icon = ({ size = 20, children, ...rest }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...stroke} {...rest}>
    {children}
  </svg>
)

export const SearchIcon = () => (
  <Icon size={21}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
)

export const MenuIcon = () => (
  <Icon size={22}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon strokeWidth={2}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)

export const ArrowLeftIcon = () => (
  <Icon>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
)

export const ArrowRightIcon = () => (
  <Icon>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
)

export const ChevronLeftIcon = () => (
  <Icon strokeWidth={2}>
    <path d="m15 6-6 6 6 6" />
  </Icon>
)

export const ChevronRightIcon = () => (
  <Icon strokeWidth={2}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
)

export const DownloadIcon = () => (
  <Icon size={18}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Icon>
)

export const ExternalIcon = () => (
  <Icon size={15}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Icon>
)

export const ZoomInIcon = () => (
  <Icon size={18}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5M8 11h6M11 8v6" />
  </Icon>
)

export const ZoomOutIcon = () => (
  <Icon size={18}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5M8 11h6" />
  </Icon>
)

export const ExpandIcon = () => (
  <Icon size={18}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </Icon>
)

export const SoundOnIcon = () => (
  <Icon size={21}>
    <path d="M4 10v4h4l5 4V6L8 10Z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </Icon>
)

export const SoundOffIcon = () => (
  <Icon size={21}>
    <path d="M4 10v4h4l5 4V6L8 10Z" />
    <path d="m17 9 5 5M22 9l-5 5" />
  </Icon>
)

export const PlayIcon = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />
  </svg>
)

export const PauseIcon = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
    <rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
  </svg>
)

export const PrevIcon = () => (
  <Icon>
    <path d="M6 5v14M19 6l-9 6 9 6Z" fill="currentColor" />
  </Icon>
)

export const NextIcon = () => (
  <Icon>
    <path d="M18 5v14M5 6l9 6-9 6Z" fill="currentColor" />
  </Icon>
)

/* ---------- topics ---------- */

export const LibraryIcon = () => (
  <Icon>
    <path d="M4 20V5M8 20V5M12 20l3-15M17 20l3-14M3 20h18" />
  </Icon>
)

export const BookIcon = () => (
  <Icon>
    <path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5Z" />
    <path d="M12 6v13.5" />
  </Icon>
)

export const HeadphonesIcon = () => (
  <Icon>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4" height="6" rx="1.5" />
    <rect x="17" y="14" width="4" height="6" rx="1.5" />
  </Icon>
)

export const BrailleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
    {[
      [7, 5],
      [7, 12],
      [12, 5],
      [17, 12],
      [12, 19],
      [17, 19],
    ].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" />
    ))}
  </svg>
)

export const TrophyIcon = () => (
  <Icon>
    <path d="M7 4h10v5a5 5 0 0 1-10 0Z" />
    <path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3M8 20h8M9.5 17h5" />
  </Icon>
)

export const NewsIcon = () => (
  <Icon>
    <rect x="3" y="5" width="15" height="14" rx="2" />
    <path d="M18 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4" />
  </Icon>
)

export const InfoIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.5" />
  </Icon>
)
