import { useContext } from 'react'
import { I18nContext, type I18nValue } from './I18nContext'

/** The active language and its copy. A component re-renders when the language changes. */
export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}
