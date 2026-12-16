import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { SHOWS } from '../lib/shows.js'
import { buildShow, gotyOf } from '../lib/data.js'
import { crossGames } from '../lib/compare.js'
import { useI18n } from '../i18n/index.jsx'

const shows = SHOWS.map((s) => buildShow(s))

export default function HomeView({ onOpen }) {
  const { t, n } = useI18n()
  const multi = crossGames.filter((g) => g.winShows >= 2).length
  const totalGames = crossGames.length

  return (
    <main className="home">
      <motion.p className="home-lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {t('home.lead')}
      </motion.p>

      <div className="home-grid">
        {shows.map((s, i) => {
          const last = s.years[s.years.length - 1]
          const goty = gotyOf(s, last.year)
          const cover = goty ? goty.winner.cover || s.gameById.get(goty.winner.id)?.cover : null
          return (
            <motion.button
              key={s.id}
              className={`home-card${cover ? ' covered' : ''}`}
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
                <h2>{t(`show.${s.id}.name`)}</h2>
                <p className="muted">{t(`show.${s.id}.tagline`)}</p>
                <div className="home-stats">
                  <span><b><bdi>{s.years[0].year}–{last.year}</bdi></b> {t('home.years')}</span>
                  <span><b>{n(s.stats.games)}</b> {t('home.games')}</span>
                  <span><b>{n(s.stats.wins)}</b> {t('home.winners')}</span>
                </div>
                {goty && (
                  <div className="home-goty">
                    <Cover title={goty.winner.title} src={cover} />
                    <div>
                      <small>{last.year} {t(`group.${goty.group}`)}</small>
                      <strong>{goty.winner.title}</strong>
                    </div>
                  </div>
                )}
                <span className="home-go">{t('home.explore')}</span>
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
            <h2>{t('home.compareTitle')}</h2>
            <p className="muted">{t('home.compareTag')}</p>
            <div className="home-stats">
              <span><b>{n(totalGames)}</b> {t('home.games')}</span>
              <span><b>{n(multi)}</b> {t('home.wonAt2')}</span>
            </div>
            <span className="home-go">{t('home.compare')}</span>
          </div>
        </motion.button>
      </div>
    </main>
  )
}
