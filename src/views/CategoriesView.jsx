import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { coverOf, groupColor, groupIds } from '../lib/data.js'
import { useI18n } from '../i18n/index.jsx'

export default function CategoriesView({ show, openGame, openYear }) {
  const { t } = useI18n()
  const present = useMemo(
    () => groupIds.filter((g) => show.years.some((y) => y.categories.some((c) => c.group === g))),
    [show],
  )
  const [group, setGroup] = useState('goty')
  const active = present.includes(group) ? group : present[0]
  const rows = show.years
    .map((y) => ({ year: y.year, cats: y.categories.filter((c) => c.group === active) }))
    .filter((r) => r.cats.length)
    .reverse()

  return (
    <div>
      <div className="chips big">
        {present.map((g) => (
          <button key={g} className={`chip ${active === g ? 'on' : ''}`} style={{ '--c': groupColor(g) }} onClick={() => setGroup(g)}>
            {t(`group.${g}`)}
          </button>
        ))}
      </div>

      <div className="timeline" style={{ '--c': groupColor(active) }}>
        {rows.map((r, i) => (
          <motion.div key={show.id + active + r.year} className="t-row" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 12) * 0.04 }}>
            <button className="t-year" onClick={() => openYear(r.year)}>{r.year}</button>
            <div className="t-body">
              {r.cats.map((c) => (
                <div key={c.name} className="t-card">
                  {r.cats.length > 1 && <small className="muted">{c.name}</small>}
                  <button className="winner big" onClick={() => openGame(c.winner.id)}>
                    <Cover title={c.winner.title} src={coverOf(c.winner, show)} />
                    <div>
                      <span className="trophy">🏆 {t('years.winner')}</span>
                      <strong>{c.winner.title}</strong>
                    </div>
                  </button>
                  {c.nominees.length > 0 && (
                    <div className="nom-chips">
                      {c.nominees.map((n) => (
                        <button key={n.id} className="nom-chip" onClick={() => openGame(n.id)}>{n.title}</button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
