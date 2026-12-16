import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import YearsView from './views/YearsView.jsx'
import CategoriesView from './views/CategoriesView.jsx'
import GamesView from './views/GamesView.jsx'
import LeaderboardView from './views/LeaderboardView.jsx'
import CompareView from './views/CompareView.jsx'
import GameModal from './components/GameModal.jsx'
import { SHOWS } from './lib/shows.js'
import { buildShow } from './lib/data.js'

const TABS = [
  ['years', '🗓  Ceremonies'],
  ['cats', '🏷  Categories'],
  ['games', '🎮  Games'],
  ['board', '📊  Leaderboard'],
  ['compare', '🔀  Compare'],
]

export default function App() {
  const [showId, setShowId] = useState(() => localStorage.getItem('show') || SHOWS[0].id)
  const show = useMemo(() => buildShow(SHOWS.find((s) => s.id === showId) || SHOWS[0]), [showId])
  const [tab, setTab] = useState('years')
  const [year, setYear] = useState(show.years[show.years.length - 1].year)
  const [query, setQuery] = useState('')
  const [gameId, setGameId] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.show = show.id
    localStorage.setItem('show', show.id)
  }, [show.id])

  const switchShow = (id) => {
    if (id === show.id) return
    const next = buildShow(SHOWS.find((s) => s.id === id))
    setShowId(id)
    setYear(next.years[next.years.length - 1].year)
    setGameId(null)
  }
  const jump = (id, gameId) => {
    const next = buildShow(SHOWS.find((x) => x.id === id))
    setShowId(id)
    setYear(next.years[next.years.length - 1].year)
    setGameId(gameId)
  }
  const openYear = (y) => { setYear(y); setTab('years'); setGameId(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const first = show.years[0].year
  const last = show.years[show.years.length - 1].year

  return (
    <>
      <div className="aurora" />
      <header className="top">
        <div className="brand">
          <span className="logo">{show.icon}</span>
          <div>
            <h1>{show.name} <b>Explorer</b></h1>
            <p>Every winner{show.hasNominees ? ' & nominee' : ''} · {first} → {last} · {show.tagline}</p>
          </div>
        </div>
        <input
          className="search global"
          placeholder="Search any game…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setTab('games') }}
        />
      </header>

      <div className="show-switch">
        {SHOWS.map((s) => (
          <button key={s.id} className={s.id === show.id ? 'active' : ''} data-show-btn={s.id} onClick={() => switchShow(s.id)}>
            <span>{s.icon}</span> {s.short}
          </button>
        ))}
      </div>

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
        {tab === 'compare' && <CompareView onJump={jump} onYear={openYear} />}
      </main>

      <footer>Data: Wikipedia &amp; official award sites · Cover art: Wikipedia / Wikimedia Commons · Unofficial fan project</footer>
      <GameModal show={show} gameId={gameId} onClose={() => setGameId(null)} onYear={openYear} />
    </>
  )
}
