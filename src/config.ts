/**
 * Runtime configuration.
 *
 * Official contact details (provided by the studio). Do not add other contact
 * channels here until they are confirmed.
 */
export const CONTACT_DETAILS = {
  email: 'orvixvip@gmail.com',
  phoneDisplay: '+380 97 847 01 58',
  /** tel: link without spaces, for click-to-call */
  phoneHref: 'tel:+380978470158',
} as const

/**
 * Form delivery endpoint. Set VITE_CONTACT_ENDPOINT at build time to an https URL
 * (see docs/CONTACT_BACKEND.md). Without it, the form stays disabled and never pretends to send.
 */
export const CONTACT_ENDPOINT: string = import.meta.env.VITE_CONTACT_ENDPOINT ?? ''
export const CONTACT_CONFIGURED: boolean = /^https:\/\/.+/.test(CONTACT_ENDPOINT)
