import { useCallback, useEffect, useState } from 'react'

export const THEME_PREFS = ['system', 'light', 'dark']

const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true

export function resolveTheme(pref) {
  return pref === 'dark' || (pref !== 'light' && systemDark()) ? 'dark' : 'light'
}

const read = () => {
  try {
    const v = localStorage.getItem('theme')
    return THEME_PREFS.includes(v) ? v : 'system'
  } catch {
    return 'system'
  }
}

/** pref: 'system' | 'light' | 'dark' (saved); theme: the resolved 'light' | 'dark'. */
export function useTheme() {
  const [pref, setPref] = useState(read)
  const [theme, setTheme] = useState(() => resolveTheme(read()))

  useEffect(() => {
    const apply = () => {
      const t = resolveTheme(pref)
      setTheme(t)
      document.documentElement.dataset.theme = t
    }
    apply()
    try { localStorage.setItem('theme', pref) } catch {}
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    mq?.addEventListener?.('change', apply)
    return () => mq?.removeEventListener?.('change', apply)
  }, [pref])

  const cycle = useCallback(() => setPref((p) => THEME_PREFS[(THEME_PREFS.indexOf(p) + 1) % THEME_PREFS.length]), [])
  return { pref, theme, setPref, cycle }
}
