import { useEffect, useRef, type CSSProperties } from 'react'
import { gsap, ScrollTrigger } from '../lib/smooth'
import { useI18n } from '../i18n/useI18n'
import type { Messages, ServiceCopy, ServiceId } from '../i18n/messages'
import { Photo } from './Photo'
import { FloatLayer, FloatPanel } from './FloatLayer'

type Floats = Messages['services']['floats']

/** Layout and photography for one service. Its words come from the active language. */
type ServiceLayout = {
  id: ServiceId
  number: string
  field: string
  main: string
  inset: string
}

// Photography from Unsplash (Unsplash License). See docs/PHOTO_CREDITS.md.
const SERVICES: ServiceLayout[] = [
  {
    id: 'web',
    number: '01',
    field: '#7cf5ff',
    main: '/images/services/web-01-dark-imac-website',
    inset: '/images/services/web-02-landing-pages-imac-ipad',
  },
  {
    id: 'ads',
    number: '02',
    field: '#ff6a3d',
    main: '/images/services/ads-01-adobe-creative-keyboard',
    inset: '/images/services/ads-02-design-sketches-tablet',
  },
  {
    id: 'video',
    number: '03',
    field: '#b9a6ff',
    main: '/images/services/video-01-timeline-screen',
    inset: '/images/services/video-02-clapboard-set',
  },
  {
    id: 'ai',
    number: '04',
    field: '#7cf5ff',
    main: '/images/services/video-03-creative-station-monitors',
    inset: '/images/services/video-01-timeline-screen',
  },
  {
    id: 'design',
    number: '05',
    field: '#ff8a5c',
    main: '/images/services/ads-02-design-sketches-tablet',
    inset: '/images/work/campaign-brand-swatches-tablet',
  },
]

/** The small UI panels that float around each service. Their words follow the active language. */
function ServiceFloats({ id, f }: { id: ServiceId; f: Floats }) {
  if (id === 'ai' || id === 'design') {
    return (
      <FloatLayer className="svc__floats">
        <FloatPanel depth={0.6} style={{ right: '6%', top: '14%' }}>
          <div className="glass glass-chip">
            {id === 'ai' ? (
              <>
                <span>{f.kind}</span>
                <b>4K</b>
              </>
            ) : (
              <>
                <span>{f.brand}</span>
                <b>{f.assets}</b>
              </>
            )}
          </div>
        </FloatPanel>
      </FloatLayer>
    )
  }
  if (id === 'web') {
    return (
      <FloatLayer className="svc__floats">
        <FloatPanel depth={0.55} style={{ left: 0, top: '4%' }}>
          <div className="glass browser">
            <div className="glass__bar"><i /><i /><i /><span>atlas.bank</span></div>
            <div className="browser__page">
              <div className="browser__nav"><b /><span /></div>
              <div className="browser__hero">{f.browserHero}</div>
              <div className="browser__cards"><span /><span /><span /></div>
            </div>
          </div>
        </FloatPanel>
        <FloatPanel depth={1} style={{ right: '4%', top: '30%' }}>
          <div className="phone"><div className="phone__screen"><i /><i /><b /><i /><i /></div></div>
        </FloatPanel>
        <FloatPanel depth={0.8} style={{ left: '34%', top: '58%' }}>
          <div className="glass code-panel" aria-hidden="true">
            <div className="glass__bar"><i /><i /><i /><span>index.tsx</span></div>
            <pre className="code-panel__body"><code>
              <span className="c1">{'<Hero />'}</span>{'\n'}
              <span className="c2">{'const site = build({'}</span>{'\n'}
              <span className="c3">{'  motion: "cinematic",'}</span>{'\n'}
              <span className="c4">{'  speed: "< 1s",'}</span>{'\n'}
              <span className="c2">{'})'}</span>
            </code></pre>
          </div>
        </FloatPanel>
      </FloatLayer>
    )
  }
  if (id === 'ads') {
    return (
      <FloatLayer className="svc__floats svc__floats--ads">
        <FloatPanel depth={0.45} style={{ left: 0, top: '0%' }}>
          <div className="banner banner--gold glass-free"><span className="banner__kicker">{f.launch}</span><span className="banner__big">Northwind</span><span className="banner__cta">{f.shopNow}</span></div>
        </FloatPanel>
        <FloatPanel depth={0.8} style={{ left: '46%', top: '22%' }}>
          <div className="banner banner--ion"><span className="banner__kicker">{f.paidSocial}</span><span className="banner__big">{f.campaign}</span><span className="banner__cta">{f.seeWork}</span></div>
        </FloatPanel>
        <FloatPanel depth={1.1} style={{ right: 0, top: '44%' }}>
          <div className="banner banner--ember"><span className="banner__kicker">{f.brandFilm}</span><span className="banner__big">{f.motion}</span><span className="banner__cta">{f.watch}</span></div>
        </FloatPanel>
      </FloatLayer>
    )
  }
  return (
    <FloatLayer className="svc__floats svc__floats--video">
      <FloatPanel depth={0.6} style={{ right: 0, top: '0%' }}>
        <div className="glass frame">
          <div className="frame__screen"><span className="frame__rec">● REC</span><span className="frame__title">{f.reel}</span></div>
        </div>
      </FloatPanel>
      <FloatPanel depth={0.95} style={{ left: 0, bottom: '0%' }}>
        <div className="glass timeline" style={{ width: 'min(44vw, 560px)' }}>
          <div className="timeline__track"><span style={{ left: '0%', width: '34%' }} /><span style={{ left: '36%', width: '22%' }} /><span style={{ left: '60%', width: '38%' }} /><i className="timeline__head" /></div>
          <div className="timeline__track"><span style={{ left: '0%', width: '22%' }} /><span style={{ left: '24%', width: '50%' }} /></div>
        </div>
      </FloatPanel>
    </FloatLayer>
  )
}

function ServiceBlock({ service, copy, floats }: { service: ServiceLayout; copy: ServiceCopy; floats: Floats }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // gentle scroll-linked parallax on the main photograph
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.6,
      onUpdate: (self) => {
        gsap.to(el.querySelector('.svc__main img'), { yPercent: (self.progress - 0.5) * -8, duration: 0.5, overwrite: true })
      },
    })
    return () => trigger.kill()
  }, [])

  const style = { '--field': service.field } as CSSProperties

  return (
    <article ref={ref} className="svc" style={style} data-section={service.id}>
      <div className="svc__main">
        <Photo source={{ base: service.main, alt: copy.mainAlt }} sizes="100vw" className="svc__photo" />
        <div className="svc__shade" aria-hidden="true" />
      </div>
      <div className="svc__inset" aria-hidden="true">
        <Photo source={{ base: service.inset, alt: copy.insetAlt }} sizes="28vw" className="svc__photo" />
      </div>
      <ServiceFloats id={service.id} f={floats} />
      <div className="svc__type">
        <p className="svc__meta" data-reveal="fade">{service.number} — {copy.label}</p>
        <h2 className="svc__title">
          <span className="svc__line"><span data-reveal="line">{copy.title[0]}</span></span>
          <span className="svc__line"><span data-reveal="line">{copy.title[1]}</span></span>
        </h2>
        <p className="svc__body" data-reveal="fade">{copy.body}</p>
        <a className="svc__cta magnetic" href="#contact" data-reveal="fade">{copy.cta}</a>
      </div>
    </article>
  )
}

export function Services() {
  const { m } = useI18n()
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = ref.current
    const track = section?.querySelector<HTMLElement>('.svc-track')
    if (!section || !track) return
    const mq = window.matchMedia('(min-width: 1101px) and (prefers-reduced-motion: no-preference)')
    // desktop: pin the section and move the three services sideways as the visitor scrolls
    const ctx = gsap.context(() => {
      if (!mq.matches) return
      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + (track.scrollWidth - window.innerWidth),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="services" id="services" aria-label={m.services.label}>
      <div className="svc-track">
        {SERVICES.map((s) => (
          <ServiceBlock key={s.id} service={s} copy={m.services.items[s.id]} floats={m.services.floats} />
        ))}
      </div>
    </section>
  )
}
