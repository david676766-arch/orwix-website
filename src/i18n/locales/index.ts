import type { Lang, Messages } from '../messages'
import { de } from './de'
import { en } from './en'
import { uk } from './uk'

export const MESSAGES: Record<Lang, Messages> = { uk, en, de }
