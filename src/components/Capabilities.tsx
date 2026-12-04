import { useI18n } from '../i18n/useI18n'

// Technology names are the same in every language.
const stack = ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GSAP', 'Motion', 'Lenis', 'WebGL']

export function Capabilities() {
  const { m } = useI18n()
  const c = m.capabilities
  return (
    <section className="capabilities" data-section="capabilities" aria-labelledby="cap-title">
      <header className="section-head">
        <h2 id="cap-title" className="section-head__title">
          <span className="section-head__mask"><span data-reveal="line">{c.title}</span></span>
        </h2>
      </header>
      <div className="capabilities__grid">
        <ul className="capabilities__list" data-reveal="fade">
          {c.items.map((item, i) => (
            <li key={i} className="cap-row" tabIndex={0}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
        <div className="capabilities__stack" data-reveal="fade">
          <p className="capabilities__label">{c.stackLabel}</p>
          <ul>
            {stack.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
