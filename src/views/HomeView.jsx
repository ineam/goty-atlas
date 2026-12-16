import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { SHOWS } from '../lib/shows.js'
import { buildShow, gotyOf } from '../lib/data.js'
import { crossGames } from '../lib/compare.js'

const shows = SHOWS.map((s) => buildShow(s))

export default function HomeView({ onOpen }) {
  const multi = crossGames.filter((g) => g.winShows >= 2).length
  const totalGames = crossGames.length

  return (
    <main className="home">
      <motion.p className="home-lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        Pick an award show to explore its winners and nominees, or compare them all.
      </motion.p>

      <div className="home-grid">
        {shows.map((s, i) => {
          const last = s.years[s.years.length - 1]
          const goty = gotyOf(s, last.year)
          const cover = goty ? goty.winner.cover || s.gameById.get(goty.winner.id)?.cover : null
          return (
            <motion.button
              key={s.id}
              className="home-card"
              data-card={s.id}
              data-show={s.id}
              onClick={() => onOpen(s.id)}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6 }}
            >
              {cover && <div className="home-card-bg" style={{ backgroundImage: `url(${cover})` }} />}
              <div className="home-card-body">
                <span className="home-icon">{s.icon}</span>
                <h2>{s.name}</h2>
                <p className="muted">{s.tagline}</p>
                <div className="home-stats">
                  <span><b>{s.years[0].year}–{last.year}</b> years</span>
                  <span><b>{s.stats.games}</b> games</span>
                  <span><b>{s.stats.wins}</b> winners</span>
                </div>
                {goty && (
                  <div className="home-goty">
                    <Cover title={goty.winner.title} src={cover} />
                    <div>
                      <small>{last.year} {goty.name.replace(/\s*\(.*\)/, '')}</small>
                      <strong>{goty.winner.title}</strong>
                    </div>
                  </div>
                )}
                <span className="home-go">Explore →</span>
              </div>
            </motion.button>
          )
        })}

        <motion.button
          className="home-card compare-card"
          data-card="compare"
          data-show="compare"
          onClick={() => onOpen('compare')}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: shows.length * 0.07 }}
          whileHover={{ y: -6 }}
        >
          <div className="home-card-body">
            <span className="home-icon">🔀</span>
            <h2>Compare all shows</h2>
            <p className="muted">who agrees on the Game of the Year?</p>
            <div className="home-stats">
              <span><b>{totalGames}</b> games</span>
              <span><b>{multi}</b> won at 2+ shows</span>
            </div>
            <span className="home-go">Compare →</span>
          </div>
        </motion.button>
      </div>
    </main>
  )
}
