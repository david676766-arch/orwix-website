/*
 * The site's copy in three languages. This file is the contract: every locale must provide
 * exactly these keys, so a missing or extra string fails the type check instead of reaching
 * the live site as a blank or as English left behind in another language.
 *
 * Soft hyphens (\u00AD) inside a few display headings mark where a long word may break on a narrow
 * phone. They are invisible unless a line actually breaks there.
 */

export const LANGS = ['uk', 'en', 'de'] as const
export type Lang = (typeof LANGS)[number]

export type SectionId = 'services' | 'work' | 'process' | 'about' | 'contact'
export type ServiceId = 'web' | 'ads' | 'video' | 'ai' | 'design'
export type CaseId = 'apex' | 'pale' | 'nexa' | 'kestrel' | 'halden'
export type StepId = 'discover' | 'strategy' | 'design' | 'development' | 'launch'
export type ProjectTypeId = 'web' | 'ads' | 'video' | 'ai' | 'design' | 'unsure'
export type BudgetId = 'under5k' | 'mid5to15k' | 'mid15to40k' | 'over40k' | 'unsure'
export type NoticeId = 'sent' | 'timeout' | 'failed'
export type FieldErrorId = 'name' | 'email' | 'message' | 'consent'

export type ServiceCopy = {
  label: string
  title: [string, string]
  body: string
  cta: string
  mainAlt: string
  insetAlt: string
}

export type CaseCopy = {
  discipline: string
  summary: string
  challenge: string
  approach: string
  deliverables: [string, string, string]
  alt: string
}

export type Messages = {
  meta: { title: string; description: string }
  nav: {
    home: string
    primary: string
    open: string
    close: string
    cta: string
    language: string
    links: Record<SectionId, string>
  }
  hero: {
    title: [string, string, string]
    lede: string
    primary: string
    secondary: string
    servicesLabel: string
    services: [string, string, string, string, string]
    caption: string
    scrollLabel: string
    scroll: string
  }
  marquee: [string, string, string, string, string, string]
  services: {
    label: string
    items: Record<ServiceId, ServiceCopy>
    floats: {
      kind: string
      brand: string
      assets: string
      browserHero: string
      launch: string
      shopNow: string
      paidSocial: string
      campaign: string
      seeWork: string
      brandFilm: string
      motion: string
      watch: string
      reel: string
    }
  }
  process: {
    kicker: string
    title: string
    steps: Record<StepId, { title: string; body: string }>
  }
  work: {
    kicker: string
    title: [string, string]
    note: string
    conceptTag: string
    open: string
    close: string
    labels: { challenge: string; approach: string; deliverables: string }
    cases: Record<CaseId, CaseCopy>
  }
  about: {
    kicker: string
    title: [string, string]
    lead: string
    pillars: [{ label: string; text: string }, { label: string; text: string }, { label: string; text: string }]
    nodes: { web: string; ads: string; film: string; ai: string }
  }
  capabilities: {
    title: string
    items: [
      { name: string; detail: string },
      { name: string; detail: string },
      { name: string; detail: string },
      { name: string; detail: string },
      { name: string; detail: string },
    ]
    stackLabel: string
  }
  contact: {
    kicker: string
    title: [string, string]
    lede: string
    channels: string
    email: string
    phone: string
    fields: {
      name: string
      email: string
      company: string
      projectType: string
      budget: string
      message: string
      website: string
    }
    projectTypes: Record<ProjectTypeId, string>
    budgets: Record<BudgetId, string>
    consent: string
    submit: string
    sending: string
    errors: Record<FieldErrorId, string>
    /** contains the placeholder {email}, which is replaced by the mail link */
    notConnected: string
    notices: Record<NoticeId, string>
  }
  footer: {
    logo: string
    studio: string
    tagline: string
    navLabel: string
    copyright: string
    top: string
    credits: string
  }
}
