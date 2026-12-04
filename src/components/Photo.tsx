export type PhotoSource = {
  /** path without the -1200.webp / -2000.webp suffix, e.g. /images/services/web-01 */
  base: string
  alt: string
}

/**
 * Responsive, lazily loaded WebP photograph. Each source ships at two widths.
 * Decorative images pass alt="" from the caller.
 */
export function Photo({ source, sizes, className, eager = false }: { source: PhotoSource; sizes: string; className?: string; eager?: boolean }) {
  // resolve against Vite's base so the same build works at / and inside a relative preview
  const base = `${import.meta.env.BASE_URL}${source.base.replace(/^\//, '')}`
  const srcSet = `${base}-1200.webp 1200w, ${base}-2000.webp 2000w`
  return (
    <img
      className={className}
      src={`${base}-1200.webp`}
      srcSet={srcSet}
      sizes={sizes}
      alt={source.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
    />
  )
}
