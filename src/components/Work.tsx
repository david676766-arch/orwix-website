import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/smooth'
import { useI18n } from '../i18n/useI18n'
import type { CaseId, Messages } from '../i18n/messages'
import { Photo } from './Photo'

/** Layout and photography for one case study. Its words come from the active language. */
type CaseLayout = {
  id: CaseId
  name: string
  year: string
  base: string
}

/*
 * IMPORTANT: these are FICTIONAL DEMONSTRATION PROJECTS. Brands, clients and outcomes
 * are invented to show how case studies are presented. Replace before publishing.
 * No results or metrics are claimed.
 */
const CASES: CaseLayout[] = [
  { id: 'apex', name: 'Apex Motors', year: '2026', base: '/images/services/video-03-creative-station-monitors' },
  { id: 'pale', name: 'Pale Studio', year: '2025', base: '/images/work/film-camera-studio' },
  { id: 'nexa', name: 'Nexa Systems', year: '2026', base: '/images/work/site-laptop-code-desk' },
  { id: 'kestrel', name: 'Kestrel Shop', year: '2026', base: '/images/services/ads-01-adobe-creative-keyboard' },
  { id: 'halden', name: 'Halden Brand', year: '2025', base: '/images/work/campaign-brand-swatches-tablet' },
]

/** One full-bleed project showcase: parallax photograph, large title, hover reveal, case-study panel. */
function Showcase({ layout, index, w }: { layout: CaseLayout; index: number; w: Messages['work'] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const copy = w.cases[layout.id]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const img = el.querySelector('.showcase__photo')
    const title = el.querySelector('.showcase__name')
    const ctx = gsap.context(() => {
      // parallax: the photograph moves slower than the page
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      })
      // title rises through the frame as the showcase enters
      gsap.fromTo(title, { yPercent: 40, opacity: 0 }, {
        yPercent: 0,
        opacity: 1,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 75%', once: true },
      })
      // cinematic mask reveal of the photograph
      gsap.fromTo(el.querySelector('.showcase__media'), { clipPath: 'inset(14% 6% 14% 6%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.8,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <article ref={ref} className={`showcase ${index % 2 ? 'showcase--flip' : ''}`} data-section={`case-${index}`}>
      <div className="showcase__media">
        <Photo source={{ base: layout.base, alt: copy.alt }} sizes="100vw" className="showcase__photo" />
        <div className="showcase__shade" aria-hidden="true" />
      </div>
      <span className="showcase__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div className={open ? 'showcase__copy showcase__copy--open' : 'showcase__copy'}>
        <p className="showcase__discipline">{copy.discipline} · {w.conceptTag}</p>
        <h3 className="showcase__name"><span>{layout.name}</span></h3>
        <p className="showcase__summary">{copy.summary}</p>
        <button type="button" className="showcase__toggle magnetic" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? w.close : w.open}
        </button>
      </div>
      <div className="showcase__drawer" hidden={!open}>
        <dl>
          <div><dt>{w.labels.challenge}</dt><dd>{copy.challenge}</dd></div>
          <div><dt>{w.labels.approach}</dt><dd>{copy.approach}</dd></div>
          <div><dt>{w.labels.deliverables}</dt><dd>{copy.deliverables.join(' · ')}</dd></div>
        </dl>
      </div>
    </article>
  )
}

export function Work() {
  const { m } = useI18n()
  const w = m.work
  useEffect(() => () => ScrollTrigger.getAll().forEach((t) => t.kill()), [])
  return (
    <section className="work" id="work" data-section="work" aria-labelledby="work-title">
      <header className="work__head">
        <p className="work__kicker" data-reveal="fade">{w.kicker}</p>
        <h2 id="work-title" className="work__title">
          <span className="section-head__mask"><span data-reveal="line">{w.title[0]}</span></span>
          <span className="section-head__mask"><span data-reveal="line">{w.title[1]}</span></span>
        </h2>
        <p className="work__note" data-reveal="fade">{w.note}</p>
      </header>
      {CASES.map((c, i) => (
        <Showcase key={c.id} layout={c} index={i} w={w} />
      ))}
    </section>
  )
}
