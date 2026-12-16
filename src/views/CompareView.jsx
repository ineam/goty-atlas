import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { compareShows, crossGames, gotyMatrix } from '../lib/compare.js'

function ShowPills({ game, onJump }) {
  return (
    <div className="cmp-pills">
      {compareShows.map((s) => {
        const e = game.byShow[s.id]
        if (!e) return null
        return (
          <button key={s.id} className={`cmp-pill ${e.wins ? 'won' : ''}`} data-show-pill={s.id} title={`${s.name}: ${e.wins} wins, ${e.noms} entries`} onClick={(ev) => { ev.stopPropagation(); onJump(s.id, game.id) }}>
            <span>{s.icon}</span>
            {e.wins > 0 ? `🏆 ${e.wins}` : `★ ${e.noms}`}
          </button>
        )
      })}
    </div>
  )
}

export default function CompareView({ onJump, onYear }) {
  const [minShows, setMinShows] = useState(2)
  const [mode, setMode] = useState('win')
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return crossGames
      .filter((g) => (!q || g.title.toLowerCase().includes(q)) && (mode === 'win' ? g.winShows : g.shows) >= minShows)
      .sort((a, b) => b.winShows - a.winShows || b.shows - a.shows || b.wins - a.wins || b.noms - a.noms)
  }, [minShows, mode, query])

  return (
    <div className="cmp">
      <section className="panel">
        <h3>🎯 Game of the Year — who agrees?</h3>
        <p className="muted">Each show's top prize per year. Highlighted rows have at least two shows crowning the same game.</p>
        <div className="matrix-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Year</th>
                {compareShows.map((s) => <th key={s.id}>{s.icon} {s.short}</th>)}
              </tr>
            </thead>
            <tbody>
              {gotyMatrix.map((r) => (
                <tr key={r.year} className={r.consensus ? 'consensus' : ''}>
                  <td><button className="t-year small" onClick={() => onYear(r.year)}>{r.year}</button></td>
                  {compareShows.map((s) => {
                    const c = r.cells[s.id]
                    if (!c) return <td key={s.id} className="empty">—</td>
                    const agree = r.consensus && r.consensus.id === c.id
                    return (
                      <td key={s.id} className={agree ? 'agree' : ''}>
                        <button className="m-cell" onClick={() => onJump(s.id, c.id)}>
                          <Cover title={c.title} src={c.cover} />
                          <span>{c.title}</span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h3>🔀 Games honoured across several shows</h3>
        <div className="toolbar">
          <input className="search" placeholder="Filter by title…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="chips">
            {[['win', 'Won at'], ['any', 'Appeared at']].map(([k, label]) => (
              <button key={k} className={`chip ${mode === k ? 'on' : ''}`} onClick={() => setMode(k)}>{label}</button>
            ))}
            {[1, 2, 3, 4].filter((n) => n <= compareShows.length).map((n) => (
              <button key={n} className={`chip ${minShows === n ? 'on' : ''}`} onClick={() => setMinShows(n)}>{n}+ shows</button>
            ))}
          </div>
          <span className="muted">{list.length} games</span>
        </div>
        <div className="poster-grid cmp-grid">
          {list.slice(0, 120).map((g, i) => (
            <motion.div key={g.id} className="poster cmp-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i, 14) * 0.02 }}>
              <Cover title={g.title} src={g.cover} />
              <div className="poster-title">{g.title}</div>
              <ShowPills game={g} onJump={onJump} />
            </motion.div>
          ))}
        </div>
        {list.length > 120 && <p className="muted center">Showing the first 120 — narrow the filters to see the rest.</p>}
      </section>
    </div>
  )
}
