import { useEffect, useRef } from 'react'
import { gsap } from '../lib/smooth'
import { useI18n } from '../i18n/useI18n'
import type { StepId } from '../i18n/messages'

const STEP_ORDER: StepId[] = ['discover', 'strategy', 'design', 'development', 'launch']

/** Five-step creative process. The gold line fills, and each step lights up as it is reached. */
export function Process() {
  const { m } = useI18n()
  const p = m.process
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const horizontal = window.matchMedia('(min-width: 1101px)').matches
    const axis = horizontal ? 'scaleX' : 'scaleY'
    const tween = gsap.fromTo('.process__progress', { [axis]: 0 }, {
      [axis]: 1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
    })
    // each step lights up when the visitor reaches it
    const dots = gsap.utils.toArray<HTMLElement>('.process__step')
    const lit = dots.map((step) =>
      gsap.fromTo(step, { '--lit': 0 }, {
        '--lit': 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: step, start: 'top 75%', once: true },
      }),
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      lit.forEach((t) => { t.scrollTrigger?.kill(); t.kill() })
    }
  }, [])

  return (
    <section className="process" id="process" data-section="process" aria-labelledby="process-title">
      <header className="section-head">
        <p className="process__kicker" data-reveal="fade">{p.kicker}</p>
        <h2 id="process-title" className="section-head__title">
          <span className="section-head__mask"><span data-reveal="line">{p.title}</span></span>
        </h2>
      </header>
      <div ref={ref} className="process__timeline">
        <div className="process__line" aria-hidden="true" />
        <div className="process__progress" aria-hidden="true" />
        <ol className="process__steps">
          {STEP_ORDER.map((id, i) => (
            <li key={id} className="process__step" data-reveal="fade">
              <span className="process__index">{String(i + 1).padStart(2, '0')} —</span>
              <h3 className="process__title">{p.steps[id].title.toUpperCase()}</h3>
              <p className="process__body">{p.steps[id].body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
