import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { coverOf } from '../lib/data.js'
import { useI18n } from '../i18n/index.jsx'

function Bars({ title, items, valueKey, color, openGame }) {
  const { n } = useI18n()
  if (!items.length) return null
  const max = Math.max(...items.map((g) => g[valueKey]))
  return (
    <section className="panel">
      <h3>{title}</h3>
      {items.map((g, i) => (
        <button key={g.id} className="bar-row" onClick={() => openGame(g.id)}>
          <span className="rank">{n(i + 1)}</span>
          <Cover title={g.title} src={g.cover} />
          <div className="bar-main">
            <div className="bar-label"><b>{g.title}</b><em>{n(g[valueKey])}</em></div>
            <div className="bar-track">
              <motion.div className="bar-fill" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${(g[valueKey] / max) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.04 }} />
            </div>
          </div>
        </button>
      ))}
    </section>
  )
}

export default function LeaderboardView({ show, openGame, openYear }) {
  const { t } = useI18n()
  const { games, years } = show
  const byWins = [...games].sort((a, b) => b.wins - a.wins || b.noms - a.noms).slice(0, 12)
  const byNoms = [...games].sort((a, b) => b.noms - a.noms || b.wins - a.wins).slice(0, 12)
  const snubbed = games.filter((g) => g.wins === 0).sort((a, b) => b.noms - a.noms).slice(0, 12).map((g) => ({ ...g, v: g.noms }))

  const sweeps = [...years].reverse().map((y) => {
    const tally = new Map()
    for (const c of y.categories) {
      const id = c.winner.id
      tally.set(id, { title: c.winner.title, cover: coverOf(c.winner, show), n: (tally.get(id)?.n || 0) + 1, id })
    }
    const top = [...tally.values()].sort((a, b) => b.n - a.n)[0]
    return { year: y.year, ...top }
  })

  return (
    <div className="lb">
      <Bars title={`🏆 ${t('board.mostWins')}`} items={byWins} valueKey="wins" color="linear-gradient(90deg,var(--gold),var(--gold2))" openGame={openGame} />
      {show.hasNominees && (
        <>
          <Bars title={`★ ${t('board.mostNoms')}`} items={byNoms} valueKey="noms" color="linear-gradient(90deg,#7c8cff,#b06bff)" openGame={openGame} />
          <Bars title={`💔 ${t('board.never')}`} items={snubbed} valueKey="v" color="linear-gradient(90deg,#ff6b81,#ff9a6b)" openGame={openGame} />
        </>
      )}
      {!show.hasNominees && (
        <section className="panel">
          <h3>ℹ️ {t('board.winnersOnlyTitle')}</h3>
          <p className="muted">{t('board.winnersOnlyText', { years: show.nomineeYears.join(', ') || t('board.noYears') })}</p>
        </section>
      )}

      <section className="panel wide">
        <h3>👑 {t('board.sweep')}</h3>
        <div className="sweeps">
          {sweeps.map((s) => (
            <div key={s.year} className="sweep">
              <button className="t-year" onClick={() => openYear(s.year)}>{s.year}</button>
              <button className="sweep-game" onClick={() => openGame(s.id)}>
                <Cover title={s.title} src={s.cover} />
                <b>{s.title}</b>
                <em>{t('board.win', { count: s.n })}</em>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
