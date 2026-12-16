import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import en from './en.json'
import es from './es.json'
import zh from './zh.json'
import hi from './hi.json'
import ar from './ar.json'

export const LANGS = [
  { id: 'en', native: 'English', dir: 'ltr', locale: 'en' },
  { id: 'ar', native: 'العربية', dir: 'rtl', locale: 'ar-u-nu-latn', font: 'Noto+Sans+Arabic:wght@400;600;700' },
  { id: 'es', native: 'Español', dir: 'ltr', locale: 'es' },
  { id: 'zh', native: '中文', dir: 'ltr', locale: 'zh-Hans', font: 'Noto+Sans+SC:wght@400;600;700' },
  { id: 'hi', native: 'हिन्दी', dir: 'ltr', locale: 'hi', font: 'Noto+Sans+Devanagari:wght@400;600;700' },
]

const DICTS = { en, es, zh, hi, ar }

function detect() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (q && DICTS[q]) return q
    const saved = localStorage.getItem('lang')
    if (saved && DICTS[saved]) return saved
    for (const l of navigator.languages || [navigator.language]) {
      const base = (l || '').slice(0, 2).toLowerCase()
      if (DICTS[base]) return base
    }
  } catch {}
  return 'en'
}

const loadedFonts = new Set()
function loadFont(spec) {
  if (!spec || loadedFonts.has(spec)) return
  loadedFonts.add(spec)
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`
  document.head.appendChild(link)
}

const Ctx = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(detect)
  const meta = LANGS.find((l) => l.id === lang) || LANGS[0]

  const nf = useMemo(() => new Intl.NumberFormat(meta.locale), [meta.locale])
  const pr = useMemo(() => new Intl.PluralRules(meta.locale), [meta.locale])

  useEffect(() => {
    try { localStorage.setItem('lang', lang) } catch {}
    const root = document.documentElement
    root.lang = lang
    root.dir = meta.dir
    loadFont(meta.font)
    document.title = (DICTS[lang]['app.title'] ?? en['app.title'])
  }, [lang, meta])

  const t = useCallback(
    (key, params = {}) => {
      const dict = DICTS[lang]
      let s
      if (typeof params.count === 'number') {
        const cat = pr.select(params.count)
        s = dict[`${key}_${cat}`] ?? dict[`${key}_other`] ?? en[`${key}_${cat}`] ?? en[`${key}_other`]
      }
      s ??= dict[key] ?? en[key] ?? key
      return s.replace(/\{(\w+)\}/g, (_, k) => {
        const v = params[k]
        if (v === undefined) return `{${k}}`
        return k === 'count' && typeof v === 'number' ? nf.format(v) : String(v)
      })
    },
    [lang, pr, nf],
  )

  const value = useMemo(() => ({ lang, setLang, t, n: (x) => nf.format(x), dir: meta.dir }), [lang, t, nf, meta.dir])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
export const useT = () => useContext(Ctx).t
