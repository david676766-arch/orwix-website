import { useI18n } from '../i18n/useI18n'

/** About ORWIX: a bold statement, a technology orbit, and three pillars. No invented clients or figures. */
export function About() {
  const { m } = useI18n()
  const a = m.about
  return (
    <section className="about" id="about" data-section="about" aria-labelledby="about-title">
      <div className="about__inner">
        <div className="about__copy">
          <p className="about__kicker" data-reveal="fade">{a.kicker}</p>
          <h2 id="about-title" className="about__title">
            <span className="section-head__mask"><span data-reveal="line">{a.title[0]}</span></span>
            <span className="section-head__mask"><span data-reveal="line">{a.title[1]}</span></span>
          </h2>
          <p className="about__lead" data-reveal="fade">{a.lead}</p>
          <ul className="about__pillars" data-reveal="fade">
            {a.pillars.map((p, i) => (
              <li key={i}><b>{p.label}</b><span>{p.text}</span></li>
            ))}
          </ul>
        </div>
        <div className="about__visual" aria-hidden="true" data-reveal="fade">
          <div className="orbit">
            <span className="orbit__ring orbit__ring--a" />
            <span className="orbit__ring orbit__ring--b" />
            <span className="orbit__core">ORWIX</span>
            <span className="orbit__node n1">{a.nodes.web}</span>
            <span className="orbit__node n2">{a.nodes.ads}</span>
            <span className="orbit__node n3">{a.nodes.film}</span>
            <span className="orbit__node n4">{a.nodes.ai}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
