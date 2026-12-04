import { createContext } from 'react'
import type { Lang, Messages } from './messages'

export type I18nValue = {
  lang: Lang
  /** the copy of the active language */
  m: Messages
  setLang: (lang: Lang) => void
}

export const I18nContext = createContext<I18nValue | null>(null)
