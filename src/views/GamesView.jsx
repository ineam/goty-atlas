import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { useI18n } from '../i18n/index.jsx'

const SORTS = {
  wins: (a, b) => b.wins - a.wins || b.noms - a.noms || a.title.localeCompare(b.title),
  noms: (a, b) => b.noms - a.noms || b.wins - a.wins,
  recent: (a, b) => b.lastYear - a.lastYear || b.wins - a.wins,
  old: (a, b) => a.firstYear - b.firstYear || b.wins - a.wins,
  az: (a, b) => a.title.localeCompare(b.title),
}

export default function GamesView({ show, query, setQuery, openGame }) {
  const { t, n } = useI18n()
  const [sort, setSort] = useState('wins')
  const [onlyWinners, setOnlyWinners] = useState(false)
  const [limit, setLimit] = useState(60)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return show.games
      .filter((g) => (!q || g.title.toLowerCase().includes(q)) && (!onlyWinners || g.wins > 0))
      .sort(SORTS[sort])
  }, [show, query, sort, onlyWinners])

  return (
    <div>
      <div className="toolbar">
        <input className="search" placeholder={t('search.games')} value={query} onChange={(e) => { setQuery(e.target.value); setLimit(60) }} autoFocus />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.keys(SORTS).map((k) => <option key={k} value={k}>{t(`games.sort.${k}`)}</option>)}
        </select>
        {show.hasNominees && (
          <label className="switch">
            <input type="checkbox" checked={onlyWinners} onChange={(e) => setOnlyWinners(e.target.checked)} />
            <span /> {t('years.winnersOnly')}
          </label>
        )}
        <span className="muted">{t('games.count', { count: list.length })}</span>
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
              {g.wins > 0 && <span className="badge gold">🏆 {n(g.wins)}</span>}
              {show.hasNominees && <span className="badge">★ {n(g.noms)}</span>}
            </div>
            <div className="poster-title">{g.title}</div>
          </motion.button>
        ))}
      </div>
      {limit < list.length && (
        <div className="center"><button className="btn" onClick={() => setLimit(limit + 90)}>{t('games.showMore', { count: list.length - limit })}</button></div>
      )}
    </div>
  )
}
