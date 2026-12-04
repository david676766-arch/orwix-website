import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/useI18n'
import { NAV_LINKS } from './navLinks'

/** Full-screen mobile menu. Loaded on demand, so the animation library stays out of the first load. */
export default function MobileSheet({ onNavigate }: { onNavigate: () => void }) {
  const { m } = useI18n()
  return (
    <AnimatePresence>
      <motion.div
        id="mobile-menu"
        className="site-nav__sheet"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <ul>
          {NAV_LINKS.map((l, i) => (
            <motion.li
              key={l.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <a href={l.href} onClick={onNavigate}>{m.nav.links[l.id]}</a>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </AnimatePresence>
  )
}
