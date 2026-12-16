import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { years, coverOf, groupColor, groupLabels, groupIds } from '../lib/data.js'

export default function CategoriesView({ openGame, openYear }) {
  const present = useMemo(() => groupIds.filter((g) => years.some((y) => y.categories.some((c) => c.group === g))), [])
  const [group, setGroup] = useState('goty')
  const rows = years
    .map((y) => ({ year: y.year, cats: y.categories.filter((c) => c.group === group) }))
    .filter((r) => r.cats.length)
    .reverse()

  return (
    <div>
      <div className="chips big">
        {present.map((g) => (
          <button key={g} className={`chip ${group === g ? 'on' : ''}`} style={{ '--c': groupColor(g) }} onClick={() => setGroup(g)}>
            {groupLabels[g]}
          </button>
        ))}
      </div>

      <div className="timeline" style={{ '--c': groupColor(group) }}>
        {rows.map((r, i) => (
          <motion.div key={group + r.year} className="t-row" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <button className="t-year" onClick={() => openYear(r.year)}>{r.year}</button>
            <div className="t-body">
              {r.cats.map((c) => (
                <div key={c.name} className="t-card">
                  {r.cats.length > 1 && <small className="muted">{c.name}</small>}
                  <button className="winner big" onClick={() => openGame(c.winner.id)}>
                    <Cover title={c.winner.title} src={coverOf(c.winner)} />
                    <div>
                      <span className="trophy">🏆 Winner</span>
                      <strong>{c.winner.title}</strong>
                    </div>
                  </button>
                  <div className="nom-chips">
                    {c.nominees.map((n) => (
                      <button key={n.id} className="nom-chip" onClick={() => openGame(n.id)}>{n.title}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
