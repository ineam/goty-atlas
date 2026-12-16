import assert from 'node:assert/strict'
import { pickLanguage, SUPPORTED } from '../src/i18n/detect.js'

const cases = [
  ['first visit, Spanish (Mexico) browser', { browser: ['es-MX', 'en'] }, 'es'],
  ['first visit, Arabic (Egypt)', { browser: ['ar-EG'] }, 'ar'],
  ['first visit, Hindi (India) before English', { browser: ['hi-IN', 'en-IN'] }, 'hi'],
  ['Traditional Chinese (Taiwan) maps to Simplified', { browser: ['zh-TW'] }, 'zh'],
  ['Traditional Chinese (Hong Kong) maps to Simplified', { browser: ['zh-Hant-HK', 'en'] }, 'zh'],
  ['Simplified Chinese', { browser: ['zh-CN'] }, 'zh'],
  ['unsupported language falls back to English', { browser: ['fr-FR'] }, 'en'],
  ['skips unsupported first entry, uses next supported', { browser: ['fr-FR', 'es-ES'] }, 'es'],
  ['underscore tags are understood', { browser: ['ar_SA'] }, 'ar'],
  ['empty browser list gives English', { browser: [] }, 'en'],
  ['no arguments gives English', undefined, 'en'],
  ['saved choice beats the browser', { saved: 'hi', browser: ['es-ES'] }, 'hi'],
  ['URL parameter beats saved choice', { query: 'ar', saved: 'es', browser: ['hi'] }, 'ar'],
  ['URL parameter is case-insensitive', { query: 'ES' }, 'es'],
  ['unknown URL parameter is ignored', { query: 'de', saved: 'zh' }, 'zh'],
  ['unknown saved value is ignored', { saved: 'xx', browser: ['ar'] }, 'ar'],
  ['saved English is respected', { saved: 'en', browser: ['ar'] }, 'en'],
]

let failed = 0
for (const [name, input, expected] of cases) {
  try {
    assert.equal(pickLanguage(input), expected)
    console.log('✓', name)
  } catch (e) {
    failed++
    console.error('✗', name, '→', e.message)
  }
}
assert.deepEqual(SUPPORTED, ['en', 'ar', 'es', 'zh', 'hi'])
console.log(failed ? `\n${failed} test(s) failed` : `\n${cases.length} language detection tests passed ✓`)
process.exit(failed ? 1 : 0)
