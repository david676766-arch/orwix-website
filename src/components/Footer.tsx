import { CONTACT_DETAILS } from '../config'
import { useI18n } from '../i18n/useI18n'
import { NAV_LINKS } from './navLinks'

export function Footer() {
  const { m } = useI18n()
  const f = m.footer
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div className="site-footer__brand">
          <a className="site-footer__logo" href="#top" aria-label={f.logo}>ORWIX</a>
          <p className="site-footer__studio">{f.studio}</p>
          <p className="site-footer__tagline">{f.tagline}</p>
        </div>

        <div className="site-footer__contact">
          <a href={`mailto:${CONTACT_DETAILS.email}`}>{CONTACT_DETAILS.email}</a>
          <a href={CONTACT_DETAILS.phoneHref}>{CONTACT_DETAILS.phoneDisplay}</a>
        </div>

        <nav aria-label={f.navLabel}>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.id}><a href={l.href}>{m.nav.links[l.id]}</a></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="site-footer__bottom">
        <p>{f.copyright}</p>
        <a href="#top">{f.top}</a>
      </div>

      <p className="site-footer__credits">{f.credits}</p>
    </footer>
  )
}
