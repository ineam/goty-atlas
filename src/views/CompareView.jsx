import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { compareShows, crossGames, gotyMatrix } from '../lib/compare.js'
import { useI18n } from '../i18n/index.jsx'

function ShowPills({ game, onJump }) {
  const { t, n } = useI18n()
  return (
    <div className="cmp-pills">
      {compareShows.map((s) => {
        const e = game.byShow[s.id]
        if (!e) return null
        return (
          <button
            key={s.id}
            className={`cmp-pill ${e.wins ? 'won' : ''}`}
            data-show-pill={s.id}
            title={t('compare.pill', { show: t(`show.${s.id}.name`), wins: n(e.wins), noms: n(e.noms) })}
            onClick={(ev) => { ev.stopPropagation(); onJump(s.id, game.id) }}
          >
            <span>{s.icon}</span>
            {e.wins > 0 ? `🏆 ${n(e.wins)}` : `★ ${n(e.noms)}`}
          </button>
        )
      })}
    </div>
  )
}

export default function CompareView({ onJump, onYear }) {
  const { t, n } = useI18n()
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
        <h3>🎯 {t('compare.gotyTitle')}</h3>
        <p className="muted">{t('compare.gotySub')}</p>
        <div className="matrix-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>{t('compare.year')}</th>
                {compareShows.map((s) => <th key={s.id}>{s.icon} {t(`show.${s.id}.short`)}</th>)}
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
        <h3>🔀 {t('compare.honoured')}</h3>
        <div className="toolbar">
          <input className="search" placeholder={t('compare.filter')} value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="chips">
            {[['win', t('compare.wonAt')], ['any', t('compare.appearedAt')]].map(([k, label]) => (
              <button key={k} className={`chip ${mode === k ? 'on' : ''}`} onClick={() => setMode(k)}>{label}</button>
            ))}
            {[1, 2, 3, 4].filter((c) => c <= compareShows.length).map((c) => (
              <button key={c} className={`chip ${minShows === c ? 'on' : ''}`} onClick={() => setMinShows(c)}>{t('compare.minShows', { count: c })}</button>
            ))}
          </div>
          <span className="muted">{t('games.count', { count: list.length })}</span>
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
        {list.length > 120 && <p className="muted center">{t('compare.first', { count: 120 })}</p>}
      </section>
    </div>
  )
}
