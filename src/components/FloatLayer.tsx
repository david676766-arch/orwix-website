import { useRef, type CSSProperties, type ReactNode } from 'react'

/**
 * A layer of floating panels with depth-based parallax. Each child declares its depth
 * via the `--depth` custom property (0 = fixed, 1 = closest). Pointer position inside
 * the layer drives --px / --py, so panels drift at different speeds.
 */
export function FloatLayer({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3))
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3))
  }
  const onLeave = () => {
    ref.current?.style.setProperty('--px', '0')
    ref.current?.style.setProperty('--py', '0')
  }
  return (
    <div ref={ref} className={`float-layer ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  )
}

export function FloatPanel({ depth, className = '', style, children }: { depth: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`float-panel ${className}`} style={{ '--depth': depth, ...style } as CSSProperties}>
      <div className="float-panel__inner">{children}</div>
    </div>
  )
}
