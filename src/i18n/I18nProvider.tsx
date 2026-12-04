import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ScrollTrigger } from '../lib/smooth'
import { I18nContext, type I18nValue } from './I18nContext'
import { readInitialLang, saveLang } from './languages'
import { MESSAGES } from './locales'
import type { Lang } from './messages'

/** Holds the active language, applies it to the document, and remembers it between visits. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    saveLang(next)
  }, [])

  const m = MESSAGES[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = m.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.meta.description)
    // the new copy changes the page height, so the scroll positions are measured again
    ScrollTrigger.refresh()
  }, [lang, m])

  const value = useMemo<I18nValue>(() => ({ lang, m, setLang }), [lang, m, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
