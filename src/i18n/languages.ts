import { LANGS, type Lang } from './messages'

/** The switch, in the order the visitor sees it. `name` is the language's own name, for the tooltip. */
export const LANGUAGE_OPTIONS: { code: Lang; short: string; name: string }[] = [
  { code: 'uk', short: 'UA', name: 'Українська' },
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
]

export const DEFAULT_LANG: Lang = 'en'

const STORAGE_KEY = 'orvix-lang'

function isLang(value: unknown): value is Lang {
  return (LANGS as readonly unknown[]).includes(value)
}

/** The saved choice; otherwise the first browser language the site supports; otherwise English. */
export function readInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    // storage can be blocked (private browsing, strict settings): fall back to the browser language
  }
  for (const tag of navigator.languages) {
    const code = tag.slice(0, 2).toLowerCase()
    if (isLang(code)) return code
  }
  return DEFAULT_LANG
}

export function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // not remembered when storage is blocked; the switch still works for this visit
  }
}
