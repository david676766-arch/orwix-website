import { LANGUAGE_OPTIONS } from '../i18n/languages'
import { useI18n } from '../i18n/useI18n'

/** The UA · EN · DE switch. Changes the language at once, with no reload. */
export function LanguageSwitcher() {
  const { lang, setLang, m } = useI18n()
  return (
    <div className="lang" role="group" aria-label={m.nav.language}>
      {LANGUAGE_OPTIONS.map((option) => (
        <button
          key={option.code}
          type="button"
          lang={option.code}
          title={option.name}
          className="lang__btn"
          aria-pressed={lang === option.code}
          onClick={() => setLang(option.code)}
        >
          {option.short}
        </button>
      ))}
    </div>
  )
}
