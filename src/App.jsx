import { useState } from 'react'
import { motion } from 'framer-motion'
import YearsView from './views/YearsView.jsx'
import CategoriesView from './views/CategoriesView.jsx'
import GamesView from './views/GamesView.jsx'
import LeaderboardView from './views/LeaderboardView.jsx'
import GameModal from './components/GameModal.jsx'
import { stats, years } from './lib/data.js'

const TABS = [
  ['years', '🗓  Ceremonies'],
  ['cats', '🏷  Categories'],
  ['games', '🎮  Games'],
  ['board', '📊  Leaderboard'],
]

export default function App() {
  const [tab, setTab] = useState('years')
  const [year, setYear] = useState(years[years.length - 1].year)
  const [query, setQuery] = useState('')
  const [gameId, setGameId] = useState(null)

  const openYear = (y) => { setYear(y); setTab('years'); setGameId(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <>
      <div className="aurora" />
      <header className="top">
        <div className="brand">
          <span className="logo">🏆</span>
          <div>
            <h1>The Game Awards <b>Explorer</b></h1>
            <p>Every winner &amp; nominee · 2014 → {years[years.length - 1].year}</p>
          </div>
        </div>
        <input
          className="search global"
          placeholder="Search any game…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setTab('games') }}
        />
      </header>

      <div className="stats">
        {[
          [stats.ceremonies, 'ceremonies'],
          [stats.categories, 'category types'],
          [stats.games, 'games'],
          [stats.nominations, 'nominations'],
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
        {tab === 'years' && <YearsView year={year} setYear={setYear} openGame={setGameId} />}
        {tab === 'cats' && <CategoriesView openGame={setGameId} openYear={openYear} />}
        {tab === 'games' && <GamesView query={query} setQuery={setQuery} openGame={setGameId} />}
        {tab === 'board' && <LeaderboardView openGame={setGameId} openYear={openYear} />}
      </main>

      <footer>Data: thegameawards.com &amp; Wikipedia · Cover art: Wikipedia / Wikimedia Commons · Unofficial fan project</footer>
      <GameModal gameId={gameId} onClose={() => setGameId(null)} onYear={openYear} />
    </>
  )
}
