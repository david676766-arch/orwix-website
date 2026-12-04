import { useState, type FormEvent } from 'react'
import { CONTACT_CONFIGURED, CONTACT_DETAILS, CONTACT_ENDPOINT } from '../config'
import { useI18n } from '../i18n/useI18n'
import type { BudgetId, FieldErrorId, NoticeId, ProjectTypeId } from '../i18n/messages'
import { MagneticButton } from './Magnetic'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const TIMEOUT_MS = 15000

/*
 * What reaches the endpoint is always English, whatever the page language is, so every enquiry
 * arrives in one format. Only the labels a visitor reads are translated.
 */
const PROJECT_TYPES: { id: ProjectTypeId; value: string }[] = [
  { id: 'web', value: 'Website development' },
  { id: 'ads', value: 'Digital advertising' },
  { id: 'video', value: 'Video production' },
  { id: 'ai', value: 'AI video & 3D' },
  { id: 'design', value: 'Creative design' },
  { id: 'unsure', value: 'Not sure yet' },
]

const BUDGETS: { id: BudgetId; value: string }[] = [
  { id: 'under5k', value: 'Under €5k' },
  { id: 'mid5to15k', value: '€5k – €15k' },
  { id: 'mid15to40k', value: '€15k – €40k' },
  { id: 'over40k', value: '€40k +' },
  { id: 'unsure', value: 'Not sure yet' },
]

/** Premium contact section: official contact channels plus a validated project inquiry form. */
export function Contact() {
  const { m } = useI18n()
  const c = m.contact
  const [status, setStatus] = useState<Status>('idle')
  // ids, not text: the words are read on render, so they always match the current language
  const [notice, setNotice] = useState<NoticeId | null>(null)
  const [errors, setErrors] = useState<FieldErrorId[]>([])
  const fieldError = (id: FieldErrorId) => errors.includes(id)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const values = Object.fromEntries(data.entries()) as Record<string, string>

    // honeypot: humans leave this empty; bots fill it. Report success but send nothing.
    if (values.website) {
      setStatus('sent')
      form.reset()
      return
    }

    const next: FieldErrorId[] = []
    if (!values.name?.trim()) next.push('name')
    if (!/^\S+@\S+\.\S+$/.test(values.email ?? '')) next.push('email')
    if ((values.message ?? '').trim().length < 20) next.push('message')
    if (!data.get('consent')) next.push('consent')
    setErrors(next)
    if (next.length) return

    // validation passed; without a configured endpoint nothing is sent, and we say so
    if (!CONTACT_CONFIGURED) {
      setStatus('idle')
      setNotice(null)
      return
    }

    // field names match docs/CONTACT_BACKEND.md, which the endpoint is built against
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company?.trim() ?? '',
      service: values.projectType,
      brief: values.message.trim(),
      budget: values.budget,
      consent: true,
      submittedAt: new Date().toISOString(),
      source: window.location.pathname,
    }

    setStatus('sending')
    setNotice(null)
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
      if (!res.ok || !body?.ok) throw new Error(body?.error ?? `HTTP ${res.status}`)
      setStatus('sent')
      setNotice('sent')
      form.reset()
    } catch (err) {
      setStatus('error')
      const aborted = err instanceof DOMException && err.name === 'AbortError'
      setNotice(aborted ? 'timeout' : 'failed')
    } finally {
      window.clearTimeout(timer)
    }
  }

  // the not-connected line holds the mail link in the middle of its sentence
  const [beforeEmail, afterEmail = ''] = c.notConnected.split('{email}')

  return (
    <section className="contact" id="contact" data-section="contact" aria-labelledby="contact-title">
      <div className="contact__glow" aria-hidden="true" />

      <header className="contact__head">
        <p className="contact__kicker" data-reveal="fade">{c.kicker}</p>
        <h2 id="contact-title" className="contact__title">
          <span className="section-head__mask"><span data-reveal="line">{c.title[0]}</span></span>
          <span className="section-head__mask"><span data-reveal="line">{c.title[1]}</span></span>
        </h2>
      </header>

      <div className="contact__body">
        <aside className="contact__channels" aria-label={c.channels}>
          <p className="contact__lede" data-reveal="fade">{c.lede}</p>

          <a className="contact__channel" href={`mailto:${CONTACT_DETAILS.email}`} data-reveal="fade">
            <span className="contact__channel-label">{c.email}</span>
            <span className="contact__channel-value">{CONTACT_DETAILS.email}</span>
            <span className="contact__channel-arrow" aria-hidden="true">→</span>
          </a>

          <a className="contact__channel" href={CONTACT_DETAILS.phoneHref} data-reveal="fade">
            <span className="contact__channel-label">{c.phone}</span>
            <span className="contact__channel-value">{CONTACT_DETAILS.phoneDisplay}</span>
            <span className="contact__channel-arrow" aria-hidden="true">→</span>
          </a>
        </aside>

        <form className="contact__form" onSubmit={onSubmit} noValidate data-reveal="fade" aria-describedby="contact-status">
          <div className="field">
            <label htmlFor="name">{c.fields.name} <span aria-hidden="true">*</span></label>
            <input id="name" name="name" autoComplete="name" required aria-invalid={fieldError('name')} aria-describedby={fieldError('name') ? 'name-err' : undefined} />
            {fieldError('name') && <p id="name-err" className="field__error">{c.errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="email">{c.fields.email} <span aria-hidden="true">*</span></label>
            <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={fieldError('email')} aria-describedby={fieldError('email') ? 'email-err' : undefined} />
            {fieldError('email') && <p id="email-err" className="field__error">{c.errors.email}</p>}
          </div>
          <div className="field">
            <label htmlFor="company">{c.fields.company}</label>
            <input id="company" name="company" autoComplete="organization" />
          </div>
          <div className="field">
            <label htmlFor="projectType">{c.fields.projectType}</label>
            <select id="projectType" name="projectType" defaultValue="Website development">
              {PROJECT_TYPES.map((p) => (
                <option key={p.id} value={p.value}>{c.projectTypes[p.id]}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="budget">{c.fields.budget}</label>
            <select id="budget" name="budget" defaultValue="Not sure yet">
              {BUDGETS.map((b) => (
                <option key={b.id} value={b.value}>{c.budgets[b.id]}</option>
              ))}
            </select>
          </div>
          <div className="field field--wide">
            <label htmlFor="message">{c.fields.message} <span aria-hidden="true">*</span></label>
            <textarea id="message" name="message" rows={5} required aria-invalid={fieldError('message')} aria-describedby={fieldError('message') ? 'message-err' : undefined} />
            {fieldError('message') && <p id="message-err" className="field__error">{c.errors.message}</p>}
          </div>

          {/* honeypot: hidden from people and assistive tech */}
          <div className="field-trap" aria-hidden="true">
            <label htmlFor="website">{c.fields.website}</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="field field--wide field--check">
            <label className="check">
              <input type="checkbox" name="consent" aria-invalid={fieldError('consent')} aria-describedby={fieldError('consent') ? 'consent-err' : undefined} />
              <span>{c.consent}</span>
            </label>
            {fieldError('consent') && <p id="consent-err" className="field__error">{c.errors.consent}</p>}
          </div>

          <div className="contact__submit">
            <MagneticButton type="submit" className="contact__button" disabled={status === 'sending'}>
              {status === 'sending' ? c.sending : c.submit}
            </MagneticButton>
            <p id="contact-status" className="contact__status" role="status" aria-live="polite">
              {!CONTACT_CONFIGURED && (
                <>
                  {beforeEmail}
                  <a href={`mailto:${CONTACT_DETAILS.email}`}>{CONTACT_DETAILS.email}</a>
                  {afterEmail}
                </>
              )}
              {CONTACT_CONFIGURED && notice && c.notices[notice]}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
