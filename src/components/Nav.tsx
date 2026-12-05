import { lazy, Suspense, useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { Magnetic } from './Magnetic'
import { LanguageSwitcher } from './LanguageSwitcher'
import { NAV_LINKS } from './navLinks'

const MobileSheet = lazy(() => import('./MobileSheet'))

export function Nav() {
  const { m } = useI18n()
  const n = m.nav
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="site-nav">
      <a className="site-nav__wordmark" href="#top" aria-label={n.home} onClick={close}>
        ORWIX
      </a>

      <div className="site-nav__end">
        <nav className="site-nav__links" aria-label={n.primary}>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a href={l.href}>{n.links[l.id]}</a>
              </li>
            ))}
          </ul>
          <Magnetic className="site-nav__cta" href="#contact">{n.cta}</Magnetic>
        </nav>

        <LanguageSwitcher />

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? n.close : n.open}</span>
          <span className="site-nav__bars" data-open={open} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <Suspense fallback={null}>
          <MobileSheet onNavigate={close} />
        </Suspense>
      )}
    </header>
  )
}
