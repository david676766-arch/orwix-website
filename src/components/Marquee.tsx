import { useI18n } from '../i18n/useI18n'

/** A kinetic type band between sections. Pauses for reduced motion via CSS. */
export function Marquee() {
  const { m } = useI18n()
  const line = m.marquee.map((word, i) => <span key={i}>{word}<i aria-hidden="true">✳</i></span>)
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        <div className="marquee__group">{line}</div>
        <div className="marquee__group">{line}</div>
      </div>
    </div>
  )
}
