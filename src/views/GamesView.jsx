import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'

const SORTS = {
  wins: ['Most wins', (a, b) => b.wins - a.wins || b.noms - a.noms || a.title.localeCompare(b.title)],
  noms: ['Most nominations', (a, b) => b.noms - a.noms || b.wins - a.wins],
  recent: ['Newest', (a, b) => b.lastYear - a.lastYear || b.wins - a.wins],
  old: ['Oldest', (a, b) => a.firstYear - b.firstYear || b.wins - a.wins],
  az: ['A → Z', (a, b) => a.title.localeCompare(b.title)],
}

export default function GamesView({ show, query, setQuery, openGame }) {
  const [sort, setSort] = useState('wins')
  const [onlyWinners, setOnlyWinners] = useState(false)
  const [limit, setLimit] = useState(60)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return show.games
      .filter((g) => (!q || g.title.toLowerCase().includes(q)) && (!onlyWinners || g.wins > 0))
      .sort(SORTS[sort][1])
  }, [show, query, sort, onlyWinners])

  return (
    <div>
      <div className="toolbar">
        <input className="search" placeholder="Search among all games…" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(60) }} autoFocus />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
        </select>
        {show.hasNominees && (
          <label className="switch">
            <input type="checkbox" checked={onlyWinners} onChange={(e) => setOnlyWinners(e.target.checked)} />
            <span /> Winners only
          </label>
        )}
        <span className="muted">{list.length} games</span>
      </div>

      <div className="poster-grid">
        {list.slice(0, limit).map((g, i) => (
          <motion.button
            key={show.id + g.id}
            className="poster"
            onClick={() => openGame(g.id)}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(i % 24, 12) * 0.02 }}
            whileHover={{ y: -6 }}
          >
            <Cover title={g.title} src={g.cover} />
            <div className="poster-badges">
              {g.wins > 0 && <span className="badge gold">🏆 {g.wins}</span>}
              {show.hasNominees && <span className="badge">★ {g.noms}</span>}
            </div>
            <div className="poster-title">{g.title}</div>
          </motion.button>
        ))}
      </div>
      {limit < list.length && (
        <div className="center"><button className="btn" onClick={() => setLimit(limit + 90)}>Show more ({list.length - limit} left)</button></div>
      )}
    </div>
  )
}
