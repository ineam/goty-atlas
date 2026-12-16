import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import YearsView from './views/YearsView.jsx'
import CategoriesView from './views/CategoriesView.jsx'
import GamesView from './views/GamesView.jsx'
import LeaderboardView from './views/LeaderboardView.jsx'
import CompareView from './views/CompareView.jsx'
import HomeView from './views/HomeView.jsx'
import GameModal from './components/GameModal.jsx'
import { SHOWS } from './lib/shows.js'
import { buildShow } from './lib/data.js'

const TABS = [
  ['years', '🗓  Ceremonies'],
  ['cats', '🏷  Categories'],
  ['games', '🎮  Games'],
  ['board', '📊  Leaderboard'],
]

const lastYear = (show) => show.years[show.years.length - 1].year

export default function App() {
  // mode: 'home' (landing) | a show id | 'compare'
  const [mode, setMode] = useState('home')
  const [lastShowId, setLastShowId] = useState(SHOWS[0].id)
  const showId = SHOWS.some((s) => s.id === mode) ? mode : lastShowId
  const show = useMemo(() => buildShow(SHOWS.find((s) => s.id === showId)), [showId])
  const isShow = mode === showId && SHOWS.some((s) => s.id === mode)

  const [tab, setTab] = useState('years')
  const [year, setYear] = useState(lastYear(show))
  const [query, setQuery] = useState('')
  const [gameId, setGameId] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.show = mode
  }, [mode])

  const openShow = (id, { game = null, y = null, t = 'years' } = {}) => {
    const next = buildShow(SHOWS.find((s) => s.id === id))
    setMode(id)
    setLastShowId(id)
    setYear(y ?? lastYear(next))
    setTab(t)
    setGameId(game)
    window.scrollTo({ top: 0 })
  }
  const openYear = (y) => openShow(showId, { y })
  const goMode = (m) => {
    if (SHOWS.some((s) => s.id === m)) return openShow(m)
    setMode(m)
    setGameId(null)
    window.scrollTo({ top: 0 })
  }

  const title = isShow ? show.name : mode === 'compare' ? 'Compare all shows' : 'GOTY Atlas'
  const sub = isShow
    ? `Every winner${show.hasNominees ? ' & nominee' : ''} · ${show.years[0].year} → ${lastYear(show)} · ${show.tagline}`
    : mode === 'compare'
      ? 'Game of the Year agreement and games honoured across several shows'
      : 'Four shows · winners, nominees and cover art in one place'
  const icon = isShow ? show.icon : mode === 'compare' ? '🔀' : '🏆'

  return (
    <>
      <div className="aurora" />
      <header className="top">
        <button className="brand" onClick={() => goMode('home')} title="Back to the main menu">
          <span className="logo">{icon}</span>
          <div>
            <h1>{title} <b>Explorer</b></h1>
            <p>{sub}</p>
          </div>
        </button>
        {isShow && (
          <input
            className="search global"
            placeholder="Search any game…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setTab('games') }}
          />
        )}
      </header>

      <nav className="show-switch" aria-label="Main menu">
        <button className={mode === 'home' ? 'active home' : 'home'} onClick={() => goMode('home')}>
          <span>🏠</span> Home
        </button>
        {SHOWS.map((s) => (
          <button key={s.id} className={s.id === mode ? 'active' : ''} data-show-btn={s.id} onClick={() => goMode(s.id)}>
            <span>{s.icon}</span> {s.short}
          </button>
        ))}
        <button className={mode === 'compare' ? 'active compare' : 'compare'} data-show-btn="compare" onClick={() => goMode('compare')}>
          <span>🔀</span> Compare
        </button>
      </nav>

      {mode === 'home' && <HomeView onOpen={goMode} />}

      {mode === 'compare' && (
        <main>
          <CompareView onJump={(id, game) => openShow(id, { game })} onYear={(y) => openShow(lastShowId, { y })} />
        </main>
      )}

      {isShow && (
        <>
          <div className="stats">
            {[
              [show.stats.ceremonies, 'ceremonies'],
              [show.stats.categories, 'category types'],
              [show.stats.games, 'games'],
              show.hasNominees ? [show.stats.entries, 'nominations & wins'] : [show.stats.wins, 'winners'],
            ].map(([n, l]) => (
              <div key={l}><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>

          <nav className="tabs">
            {TABS.map(([id, label]) => (
              <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
                {label}
                {tab === id && <motion.i layoutId="tabline" />}
              </button>
            ))}
          </nav>

          <main>
            {tab === 'years' && <YearsView show={show} year={year} setYear={setYear} openGame={setGameId} />}
            {tab === 'cats' && <CategoriesView show={show} openGame={setGameId} openYear={openYear} />}
            {tab === 'games' && <GamesView show={show} query={query} setQuery={setQuery} openGame={setGameId} />}
            {tab === 'board' && <LeaderboardView show={show} openGame={setGameId} openYear={openYear} />}
          </main>
        </>
      )}

      <footer>
        Data: Wikipedia &amp; official award sites · Cover art: Wikipedia, Wikimedia Commons, Steam, Apple · Unofficial fan project ·{' '}
        <a href="https://github.com/ineam/goty-atlas" target="_blank" rel="noreferrer">⭐ Star on GitHub</a>
      </footer>
      {isShow && <GameModal show={show} gameId={gameId} onClose={() => setGameId(null)} onYear={openYear} />}
    </>
  )
}

