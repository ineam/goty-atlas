/** Languages the UI is translated into. */
export const SUPPORTED = ['en', 'ar', 'es', 'zh', 'hi']

const isSupported = (l) => typeof l === 'string' && SUPPORTED.includes(l)

/** "es-MX" -> "es", "zh_TW" -> "zh", "AR" -> "ar" */
export const baseOf = (tag) => String(tag || '').toLowerCase().split(/[-_]/)[0]

/**
 * Chooses the UI language.
 *   1. explicit ?lang= in the URL
 *   2. the language saved on a previous visit (first visit result or manual choice)
 *   3. the first language of the browser's preference list that we translate
 *      (all Chinese variants map to Simplified Chinese)
 *   4. English
 * No location, IP address or timezone is used.
 */
export function pickLanguage({ query = null, saved = null, browser = [] } = {}) {
  const q = baseOf(query)
  if (isSupported(q)) return q
  if (isSupported(saved)) return saved
  for (const tag of browser) {
    const b = baseOf(tag)
    if (isSupported(b)) return b
  }
  return 'en'
}
