import { palette } from '../design/tokens'

/*
 * Procedural "website interfaces" drawn onto monitor screens.
 * Each scene represents one ORWIX service: web development, digital
 * advertising, video production. Drawn on a 2D canvas, uploaded as a texture.
 */

export const SCENE_KINDS = ['web', 'ads', 'video'] as const
export type SceneKind = (typeof SCENE_KINDS)[number]

const font = (weight: number, size: number) => `${weight} ${size}px Archivo, ui-sans-serif, system-ui, sans-serif`

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawChrome(ctx: CanvasRenderingContext2D, w: number, h: number, label: string) {
  ctx.fillStyle = palette.ink900
  ctx.fillRect(0, 0, w, h)
  // top bar
  const bar = h * 0.085
  ctx.fillStyle = palette.ink800
  ctx.fillRect(0, 0, w, bar)
  ctx.fillStyle = palette.bone100
  ctx.font = font(800, bar * 0.42)
  ctx.textBaseline = 'middle'
  ctx.fillText('ORWIX', w * 0.03, bar / 2)
  ctx.fillStyle = palette.slate500
  ctx.font = font(500, bar * 0.34)
  ctx.textAlign = 'right'
  ctx.fillText(label, w * 0.97, bar / 2)
  ctx.textAlign = 'left'
  ctx.fillStyle = palette.ion400
  ctx.fillRect(w * 0.03, bar - 2, w * 0.035, 2)
  return bar
}

function drawWeb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const top = drawChrome(ctx, w, h, 'Website development')
  const pad = w * 0.04
  // headline
  ctx.fillStyle = palette.bone100
  ctx.font = font(800, h * 0.105)
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Sites that', pad, top + h * 0.2)
  ctx.fillText('ship fast.', pad, top + h * 0.31)
  // body bars
  ctx.fillStyle = palette.slate500
  roundRect(ctx, pad, top + h * 0.36, w * 0.36, h * 0.022, 2)
  ctx.fill()
  roundRect(ctx, pad, top + h * 0.40, w * 0.28, h * 0.022, 2)
  ctx.fill()
  // CTA
  ctx.fillStyle = palette.ion400
  roundRect(ctx, pad, top + h * 0.47, w * 0.14, h * 0.07, 3)
  ctx.fill()
  ctx.fillStyle = palette.ink950
  ctx.font = font(700, h * 0.03)
  ctx.textBaseline = 'middle'
  ctx.fillText('Start a build', pad + w * 0.012, top + h * 0.505)
  // project cards with a scanning highlight
  const cardsY = top + h * 0.62
  const cardH = h * 0.27
  const gap = w * 0.02
  const cardW = (w - pad * 2 - gap * 2) / 3
  const scan = (t * 0.22) % 1
  for (let i = 0; i < 3; i++) {
    const x = pad + i * (cardW + gap)
    ctx.fillStyle = palette.ink800
    roundRect(ctx, x, cardsY, cardW, cardH, 6)
    ctx.fill()
    const g = ctx.createLinearGradient(x, cardsY, x + cardW, cardsY + cardH)
    g.addColorStop(0, `rgba(124,245,255,${0.10 + i * 0.05})`)
    g.addColorStop(1, 'rgba(124,245,255,0)')
    ctx.fillStyle = g
    roundRect(ctx, x, cardsY, cardW, cardH, 6)
    ctx.fill()
    ctx.fillStyle = palette.bone100
    ctx.font = font(700, h * 0.03)
    ctx.fillText(['Atlas Bank', 'Northwind', 'Pale Studio'][i], x + cardW * 0.08, cardsY + cardH * 0.25)
    ctx.fillStyle = palette.slate500
    ctx.font = font(500, h * 0.024)
    ctx.fillText('Launch · 2026', x + cardW * 0.08, cardsY + cardH * 0.4)
    // scanning line across the card
    const sy = cardsY + ((scan + i * 0.2) % 1) * cardH
    ctx.fillStyle = 'rgba(124,245,255,0.7)'
    ctx.fillRect(x, sy, cardW, 1.5)
  }
}

function drawAds(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const top = drawChrome(ctx, w, h, 'Digital advertising')
  const pad = w * 0.04
  const kpis = [
    { label: 'Return on spend', base: 4.8, suffix: 'x', decimals: 1 },
    { label: 'Qualified leads', base: 12840, suffix: '', decimals: 0 },
    { label: 'Cost per lead', base: 3.2, suffix: '€', decimals: 2 },
  ]
  const kw = (w - pad * 2 - w * 0.04) / 3
  kpis.forEach((k, i) => {
    const x = pad + i * (kw + w * 0.02)
    const y = top + h * 0.06
    ctx.fillStyle = palette.ink800
    roundRect(ctx, x, y, kw, h * 0.2, 6)
    ctx.fill()
    const v = k.base * (1 + 0.04 * Math.sin(t * 0.9 + i))
    ctx.fillStyle = i === 0 ? palette.ion400 : palette.bone100
    ctx.font = font(800, h * 0.08)
    ctx.textBaseline = 'alphabetic'
    const txt = k.suffix === '€' ? `€${v.toFixed(k.decimals)}` : `${v.toFixed(k.decimals)}${k.suffix}`
    ctx.fillText(txt, x + kw * 0.07, y + h * 0.1)
    ctx.fillStyle = palette.slate500
    ctx.font = font(500, h * 0.028)
    ctx.fillText(k.label, x + kw * 0.07, y + h * 0.16)
  })
  // bar chart
  const chartTop = top + h * 0.36
  const chartH = h * 0.5
  const bars = 16
  const bw = (w - pad * 2) / bars
  for (let i = 0; i < bars; i++) {
    const phase = t * 1.4 - i * 0.35
    const hh = chartH * (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(phase)) * (0.6 + 0.4 * (i / bars)))
    ctx.fillStyle = i === bars - 1 ? palette.ion400 : 'rgba(239,235,227,0.18)'
    roundRect(ctx, pad + i * bw + bw * 0.22, chartTop + chartH - hh, bw * 0.56, hh, 2)
    ctx.fill()
  }
  // baseline
  ctx.fillStyle = palette.ink700
  ctx.fillRect(pad, chartTop + chartH, w - pad * 2, 1)
}

function drawVideo(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const top = drawChrome(ctx, w, h, 'Video production')
  const pad = w * 0.04
  // program monitor with a moving light
  const vx = pad
  const vy = top + h * 0.05
  const vw = w - pad * 2
  const vh = h * 0.56
  const cx = vx + vw * (0.5 + 0.25 * Math.sin(t * 0.3))
  const grad = ctx.createRadialGradient(cx, vy + vh * 0.4, 10, cx, vy + vh * 0.4, vw * 0.6)
  grad.addColorStop(0, 'rgba(124,245,255,0.55)')
  grad.addColorStop(0.5, 'rgba(47,201,221,0.12)')
  grad.addColorStop(1, palette.ink950)
  ctx.fillStyle = grad
  roundRect(ctx, vx, vy, vw, vh, 6)
  ctx.fill()
  ctx.strokeStyle = palette.ink700
  ctx.lineWidth = 1
  roundRect(ctx, vx, vy, vw, vh, 6)
  ctx.stroke()
  ctx.fillStyle = palette.bone100
  ctx.font = font(800, h * 0.07)
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('The reel.', vx + vw * 0.05, vy + vh * 0.85)
  // timeline
  const ty = vy + vh + h * 0.07
  const tracks = [
    { x: 0.0, w: 0.34, c: 'rgba(124,245,255,0.55)' },
    { x: 0.36, w: 0.22, c: 'rgba(239,235,227,0.28)' },
    { x: 0.6, w: 0.38, c: 'rgba(124,245,255,0.35)' },
  ]
  for (let row = 0; row < 3; row++) {
    const y = ty + row * h * 0.075
    tracks.forEach((tr, i) => {
      if ((i + row) % 2 === 1 && row === 1) return
      ctx.fillStyle = tr.c
      roundRect(ctx, vx + vw * tr.x, y, vw * tr.w, h * 0.05, 3)
      ctx.fill()
    })
  }
  // playhead
  const ph = vx + vw * ((t * 0.08) % 1)
  ctx.fillStyle = palette.ion400
  ctx.fillRect(ph, ty - h * 0.03, 2, h * 0.28)
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  kind: SceneKind,
  t: number,
) {
  const { width: w, height: h } = ctx.canvas
  ctx.save()
  ctx.clearRect(0, 0, w, h)
  if (kind === 'web') drawWeb(ctx, w, h, t)
  else if (kind === 'ads') drawAds(ctx, w, h, t)
  else drawVideo(ctx, w, h, t)
  ctx.restore()
}

/* ---------- generic draw functions for any screen ---------- */

export type ScreenDraw = (ctx: CanvasRenderingContext2D, t: number) => void

/** A ScreenDraw for one of the three hero services, with an optional phase shift. */
export function sceneDraw(kind: SceneKind): ScreenDraw {
  return (ctx, t) => drawScene(ctx, kind, t)
}

/** Advertising banner artwork: three distinct campaign compositions. */
export function bannerDraw(variant: 0 | 1 | 2): ScreenDraw {
  return (ctx, t) => {
    const { width: w, height: h } = ctx.canvas
    ctx.save()
    if (variant === 0) {
      // launch campaign: headline plus a glowing product plane
      ctx.fillStyle = palette.ink950
      ctx.fillRect(0, 0, w, h)
      const g = ctx.createRadialGradient(w * 0.78, h * 0.5, 4, w * 0.78, h * 0.5, w * 0.5)
      g.addColorStop(0, 'rgba(124,245,255,0.45)')
      g.addColorStop(1, 'rgba(6,7,9,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = palette.bone100
      ctx.font = font(900, h * 0.2)
      ctx.textBaseline = 'alphabetic'
      ctx.fillText('LAUNCH', w * 0.06, h * 0.5)
      ctx.fillStyle = palette.ion400
      ctx.font = font(700, h * 0.09)
      ctx.fillText('WEEK 01', w * 0.06, h * 0.7)
      ctx.strokeStyle = palette.ion400
      ctx.lineWidth = 3
      roundRect(ctx, w * 0.7, h * 0.22 + Math.sin(t) * 6, w * 0.22, h * 0.56, 18)
      ctx.stroke()
    } else if (variant === 1) {
      // performance campaign: KPI and a rising line
      ctx.fillStyle = palette.bone100
      ctx.fillRect(0, 0, w, h)
      // type scales with the shorter side so the copy fits any frame shape
      const unit = Math.min(h * 0.16, w * 0.12)
      ctx.fillStyle = palette.ink950
      ctx.font = font(800, unit)
      ctx.textBaseline = 'alphabetic'
      ctx.fillText('4.9x ROAS', w * 0.06, h * 0.42)
      ctx.fillStyle = '#2fc9dd'
      ctx.font = font(600, unit * 0.45)
      ctx.fillText('Paid social, Q3', w * 0.06, h * 0.6)
      ctx.strokeStyle = palette.ink950
      ctx.lineWidth = 4
      ctx.beginPath()
      for (let i = 0; i <= 40; i++) {
        const x = w * 0.55 + (w * 0.4 * i) / 40
        const y = h * 0.8 - (h * 0.5 * i) / 40 - Math.sin(t * 2 + i * 0.4) * 4
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    } else {
      // brand film: split frame with a moving bar
      ctx.fillStyle = palette.ink900
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = palette.ion600
      ctx.fillRect(0, 0, w * 0.42, h)
      ctx.fillStyle = palette.ink950
      ctx.font = font(900, h * 0.14)
      ctx.textBaseline = 'middle'
      ctx.fillText('MOTION', w * 0.46, h * 0.4)
      ctx.fillStyle = palette.bone100
      ctx.fillText('STUDIO', w * 0.46, h * 0.64)
      const bx = ((t * 0.15) % 1) * w
      ctx.fillStyle = 'rgba(124,245,255,0.85)'
      ctx.fillRect(bx, 0, 3, h)
    }
    ctx.restore()
  }
}

/** A video-editor timeline: preview pane, ruler, tracks with clips and a moving playhead. */
export function timelineDraw(): ScreenDraw {
  return (ctx, t) => {
    const { width: w, height: h } = ctx.canvas
    ctx.save()
    ctx.fillStyle = '#0d0e12'
    ctx.fillRect(0, 0, w, h)
    // toolbar
    ctx.fillStyle = palette.ink800
    ctx.fillRect(0, 0, w, h * 0.07)
    ctx.fillStyle = palette.bone100
    ctx.font = font(800, h * 0.045)
    ctx.textBaseline = 'middle'
    ctx.fillText('ORWIX  ·  Sequence 01', w * 0.02, h * 0.035)
    ctx.fillStyle = palette.ion400
    ctx.fillRect(w * 0.78, h * 0.02, w * 0.06, h * 0.03)
    // preview pane with a moving light
    const px = w * 0.03, py = h * 0.1, pw = w * 0.94, ph = h * 0.46
    const g = ctx.createRadialGradient(px + pw * (0.5 + 0.22 * Math.sin(t * 0.4)), py + ph * 0.45, 8, px + pw * 0.5, py + ph * 0.5, pw * 0.6)
    g.addColorStop(0, 'rgba(124,245,255,0.5)')
    g.addColorStop(1, palette.ink950)
    ctx.fillStyle = g
    ctx.fillRect(px, py, pw, ph)
    ctx.strokeStyle = palette.ink700
    ctx.strokeRect(px, py, pw, ph)
    ctx.fillStyle = palette.bone100
    ctx.font = font(800, h * 0.08)
    ctx.fillText('The reel.', px + pw * 0.04, py + ph * 0.84)
    // timecode
    const secs = (t * 2) % 60
    ctx.fillStyle = palette.ion400
    ctx.font = font(600, h * 0.045)
    ctx.fillText(`00:00:${secs.toFixed(1).padStart(4, '0')}`, px + pw * 0.04, py + ph * 0.1)
    // ruler
    const ry = h * 0.6
    ctx.fillStyle = palette.slate500
    for (let i = 0; i <= 24; i++) {
      const x = w * 0.03 + (w * 0.94 * i) / 24
      ctx.fillRect(x, ry, 1, i % 4 === 0 ? h * 0.045 : h * 0.02)
    }
    // tracks
    const tracks: Array<Array<[number, number, string]>> = [
      [[0.03, 0.34, 'rgba(124,245,255,0.6)'], [0.39, 0.2, 'rgba(239,235,227,0.35)'], [0.61, 0.36, 'rgba(124,245,255,0.4)']],
      [[0.03, 0.2, 'rgba(239,235,227,0.3)'], [0.25, 0.5, 'rgba(47,201,221,0.55)'], [0.77, 0.2, 'rgba(239,235,227,0.3)']],
      [[0.03, 0.9, 'rgba(124,245,255,0.22)']],
    ]
    tracks.forEach((row, r) => {
      const y = h * (0.67 + r * 0.1)
      row.forEach(([x, cw, c]) => {
        ctx.fillStyle = c
        roundRect(ctx, w * x, y, w * cw, h * 0.075, 3)
        ctx.fill()
      })
    })
    // playhead
    const ph2 = w * 0.03 + w * 0.94 * ((t * 0.06) % 1)
    ctx.fillStyle = palette.ion400
    ctx.fillRect(ph2, h * 0.58, 2, h * 0.36)
    ctx.restore()
  }
}
