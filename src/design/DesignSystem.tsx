import type { CSSProperties } from 'react'
import { palette } from './tokens'

const swatches: Array<{ name: string; token: string; hex: string }> = [
  { name: 'Ink 950', token: '--ink-950', hex: palette.ink950 },
  { name: 'Ink 900', token: '--ink-900', hex: palette.ink900 },
  { name: 'Ink 800', token: '--ink-800', hex: palette.ink800 },
  { name: 'Ink 700', token: '--ink-700', hex: palette.ink700 },
  { name: 'Slate 500', token: '--slate-500', hex: palette.slate500 },
  { name: 'Slate 300', token: '--slate-300', hex: palette.slate300 },
  { name: 'Bone 100', token: '--bone-100', hex: palette.bone100 },
  { name: 'Ion 400 (signal)', token: '--ion-400', hex: palette.ion400 },
]

const scale: Array<{ name: string; css: string }> = [
  { name: 'Display', css: 'var(--text-display)' },
  { name: '3XL', css: 'var(--text-3xl)' },
  { name: '2XL', css: 'var(--text-2xl)' },
  { name: 'XL', css: 'var(--text-xl)' },
  { name: 'LG', css: 'var(--text-lg)' },
  { name: 'Base', css: 'var(--text-base)' },
  { name: 'SM', css: 'var(--text-sm)' },
  { name: 'XS', css: 'var(--text-xs)' },
]

const space = ['1', '2', '3', '4', '6', '8', '12', '16', '24', '32'] as const

const section: CSSProperties = {
  padding: 'var(--space-16) var(--gutter)',
  borderTop: '1px solid var(--color-line)',
  maxWidth: 'var(--max-width)',
  margin: '0 auto',
}

const label: CSSProperties = {
  margin: '0 0 var(--space-6)',
  fontSize: 'var(--text-sm)',
  color: 'var(--color-text-subtle)',
  fontWeight: 500,
}

export function DesignSystem() {
  return (
    <main style={{ background: 'var(--color-bg)', minHeight: '100svh', color: 'var(--color-text)' }}>
      <header style={{ ...section, borderTop: 'none', paddingBottom: 'var(--space-8)' }}>
        <a href="/" style={{ fontWeight: 800, fontStretch: '125%', fontSize: 'var(--text-lg)' }}>
          ORWIX
        </a>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 900, fontStretch: '118%', margin: 'var(--space-8) 0 0', letterSpacing: 'var(--tracking-display)' }}>
          Design system
        </h1>
        <p style={{ color: 'var(--color-text-muted)', maxWidth: '56ch', fontSize: 'var(--text-lg)' }}>
          Ink and Ion. One signal colour, one typeface, and motion that is used only to show a change.
        </p>
      </header>

      <section style={section} aria-labelledby="ds-colour">
        <h2 id="ds-colour" style={label}>Colour</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
          {swatches.map((s) => (
            <div key={s.token}>
              <div style={{ height: 96, background: s.hex, border: '1px solid var(--color-line)' }} />
              <p style={{ margin: 'var(--space-2) 0 0', fontSize: 'var(--text-sm)', fontWeight: 600 }}>{s.name}</p>
              <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-subtle)' }}>
                {s.hex} · {s.token}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section style={section} aria-labelledby="ds-type">
        <h2 id="ds-type" style={label}>Typography · Archivo, width as a display axis</h2>
        {scale.map((t) => (
          <div key={t.name} style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-6)', borderBottom: '1px solid var(--color-line)', padding: 'var(--space-4) 0' }}>
            <span style={{ width: 120, flexShrink: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-subtle)' }}>{t.name}</span>
            <span style={{ fontSize: t.css, fontWeight: 800, fontStretch: t.name === 'Display' ? '118%' : '100%', lineHeight: 1.05, letterSpacing: 'var(--tracking-display)' }}>
              Digital futures
            </span>
          </div>
        ))}
        <p style={{ marginTop: 'var(--space-8)', maxWidth: '62ch', fontSize: 'var(--text-base)', lineHeight: 'var(--leading-body)', color: 'var(--color-text-muted)' }}>
          Body text sits at 16px with 1.6 leading and a line length kept under 70 characters. Headlines use weight 800 to 900 with tight tracking.
        </p>
      </section>

      <section style={section} aria-labelledby="ds-space">
        <h2 id="ds-space" style={label}>Space · 8px base</h2>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          {space.map((s) => (
            <div key={s} style={{ textAlign: 'center' }}>
              <div style={{ width: `var(--space-${s})`, height: `var(--space-${s})`, background: 'var(--ion-400)', minWidth: 4, minHeight: 4 }} />
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-subtle)' }}>{s}</span>
            </div>
          ))}
        </div>
      </section>

      <section style={section} aria-labelledby="ds-components">
        <h2 id="ds-components" style={label}>Components</h2>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
          <a href="#" style={{ display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 var(--space-6)', background: 'var(--ion-400)', color: 'var(--ink-950)', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
            Start a project
          </a>
          <a href="#" style={{ display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 var(--space-6)', border: '1px solid var(--color-line)', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
            See the work
          </a>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-subtle)' }}>Focus ring: ion, 2px, 4px offset</span>
        </div>
      </section>

      <section style={{ ...section, paddingBottom: 'var(--space-24)' }} aria-labelledby="ds-motion">
        <h2 id="ds-motion" style={label}>Motion</h2>
        <p style={{ margin: 0, color: 'var(--color-text-muted)', maxWidth: '62ch' }}>
          Ease-out 160ms for hover, 420ms for surfaces, 1.1s for reveals. One orchestrated load sequence per page. Reduced motion collapses every duration.
        </p>
      </section>
    </main>
  )
}
