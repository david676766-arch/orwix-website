import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'

/** A link that gently follows the cursor, with a premium magnetic pull. Disabled for reduced motion and touch. */
export function Magnetic({ children, strength = 0.28, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const canMagnet = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!canMagnet || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * strength
    const y = (e.clientY - (r.top + r.height / 2)) * strength
    ref.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <a ref={ref} {...rest} className={`magnetic ${rest.className ?? ''}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </a>
  )
}

/** Magnetic pull for buttons, same behaviour as MagneticLink. */
export function MagneticButton({ children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const canMagnet = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!canMagnet || !ref.current || rest.disabled) return
    const r = ref.current.getBoundingClientRect()
    ref.current.style.transform = `translate3d(${((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * 0.22).toFixed(1)}px, 0)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }
  return (
    <button ref={ref} {...rest} className={`magnetic ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </button>
  )
}
