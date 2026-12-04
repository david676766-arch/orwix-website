import type { SectionId } from '../i18n/messages'

/** The page sections in menu order. The labels come from the active language. Shared by the bar, the mobile menu and the footer. */
export const NAV_LINKS: { id: SectionId; href: string }[] = [
  { id: 'services', href: '#services' },
  { id: 'work', href: '#work' },
  { id: 'process', href: '#process' },
  { id: 'about', href: '#about' },
  { id: 'contact', href: '#contact' },
]
