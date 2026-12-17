import { Accessibility, BookOpen, BookOpenText, Clapperboard, Headphones, History, Info, Newspaper, Trophy } from 'lucide-react'

// Each room's icon (lucide-react), shared by the sidebar and the Hall of Knowledge's
// signboards.
export const ROOM_ICONS = {
  timeline: History,
  videos: Clapperboard,
  books: BookOpen,
  audio: Headphones,
  braille: Accessibility,
  achievements: Trophy,
  news: Newspaper,
  newsletter: BookOpenText,
  about: Info,
}
