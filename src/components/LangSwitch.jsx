import { LANGS, useI18n } from '../i18n/index.jsx'

export default function LangSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <label className="lang-switch" title={t('lang.label')}>
      <span aria-hidden>🌐</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t('lang.label')}>
        {LANGS.map((l) => (
          <option key={l.id} value={l.id}>{l.native}</option>
        ))}
      </select>
    </label>
  )
}
