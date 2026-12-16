import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Cover from '../components/Cover.jsx'
import { coverOf, gotyOf, groupColor, yearHasNominees } from '../lib/data.js'
import { useI18n } from '../i18n/index.jsx'

export default function YearsView({ show, year, setYear, openGame }) {
  const { t } = useI18n()
  const [group, setGroup] = useState('all')
  const [winnersOnly, setWinnersOnly] = useState(false)
  const stripRef = useRef(null)
  const y = show.years.find((v) => v.year === year) || show.years[show.years.length - 1]
  const goty = gotyOf(show, y.year)
  const groupsHere = useMemo(() => [...new Set(y.categories.map((c) => c.group))], [y])
  const cats = y.categories.filter((c) => group === 'all' || c.group === group)
  const nominees = yearHasNominees(show, y.year)

  useEffect(() => {
    stripRef.current?.querySelector('.active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [y.year, show.id])

  return (
    <div>
      <div className="year-strip" ref={stripRef}>
        {show.years.map((v) => (
          <button key={v.year} className={v.year === y.year ? 'active' : ''} onClick={() => { setYear(v.year); setGroup('all') }}>
            {v.year}
          </button>
        ))}
      </div>

      {goty && (
        <motion.section key={show.id + y.year} className="hero" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          {coverOf(goty.winner, show) && <div className="hero-bg" style={{ backgroundImage: `url(${coverOf(goty.winner, show)})` }} />}
          <div className="hero-inner">
            <Cover title={goty.winner.title} src={coverOf(goty.winner, show)} className="hero-cover" onClick={() => openGame(goty.winner.id)} />
            <div className="hero-text">
              <p className="eyebrow">🏆 {t(`group.${goty.group}`)} · {y.year}</p>
              <h1 onClick={() => openGame(goty.winner.id)}>{goty.winner.title}</h1>
              {goty.nominees.length > 0 && (
                <>
                  <p className="muted">{t('years.alsoNominated')}</p>
                  <div className="hero-noms">
                    {goty.nominees.map((n) => (
                      <button key={n.id} className="mini" onClick={() => openGame(n.id)} title={n.title}>
                        <Cover title={n.title} src={coverOf(n, show)} />
                        <span>{n.title}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {!nominees && <div className="notice">{t('years.noNominees', { year: y.year })}</div>}

      <div className="toolbar">
        <div className="chips">
          <button className={`chip ${group === 'all' ? 'on' : ''}`} onClick={() => setGroup('all')}>{t('years.all', { count: y.categories.length })}</button>
          {groupsHere.map((g) => (
            <button key={g} className={`chip ${group === g ? 'on' : ''}`} style={{ '--c': groupColor(g) }} onClick={() => setGroup(g)}>
              {t(`group.${g}`)}
            </button>
          ))}
        </div>
        {nominees && (
          <label className="switch">
            <input type="checkbox" checked={winnersOnly} onChange={(e) => setWinnersOnly(e.target.checked)} />
            <span /> {t('years.winnersOnly')}
          </label>
        )}
      </div>

      <div className="cat-grid">
        {cats.map((c, i) => (
          <motion.article
            key={show.id + y.year + c.name + i}
            className="cat-card"
            style={{ '--c': groupColor(c.group) }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.025, 0.4) }}
          >
            <h3>{c.name}</h3>
            <button className="winner" onClick={() => openGame(c.winner.id)}>
              <Cover title={c.winner.title} src={coverOf(c.winner, show)} />
              <div>
                <span className="trophy">🏆 {t('years.winner')}</span>
                <strong>{c.winner.title}</strong>
              </div>
            </button>
            {!winnersOnly && c.nominees.length > 0 && (
              <ul className="noms">
                {c.nominees.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => openGame(n.id)}>
                      <Cover title={n.title} src={coverOf(n, show)} />
                      <span>{n.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.article>
        ))}
      </div>
    </div>
  )
}
