import { useTheme } from '../lib/theme.js'
import { useI18n } from '../i18n/index.jsx'

const ICON = { system: '🖥️', light: '☀️', dark: '🌙' }

export default function ThemeSwitch() {
  const { pref, cycle } = useTheme()
  const { t } = useI18n()
  const label = `${t('theme.label')}: ${t(`theme.${pref}`)}`
  return (
    <button className="theme-switch" onClick={cycle} title={label} aria-label={label} data-theme-pref={pref}>
      <span aria-hidden>{ICON[pref]}</span>
    </button>
  )
}
