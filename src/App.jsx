import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import YearsView from './views/YearsView.jsx'
import CategoriesView from './views/CategoriesView.jsx'
import GamesView from './views/GamesView.jsx'
import LeaderboardView from './views/LeaderboardView.jsx'
import CompareView from './views/CompareView.jsx'
import HomeView from './views/HomeView.jsx'
import GameModal from './components/GameModal.jsx'
import LangSwitch from './components/LangSwitch.jsx'
import ThemeSwitch from './components/ThemeSwitch.jsx'
import { SHOWS } from './lib/shows.js'
import { buildShow } from './lib/data.js'
import SearchPalette from './components/SearchPalette.jsx'
import { parseRoute, formatRoute } from './lib/route.js'
import { useI18n } from './i18n/index.jsx'

const TABS = [
  ['years', '🗓', 'tabs.years'],
  ['cats', '🏷', 'tabs.cats'],
  ['games', '🎮', 'tabs.games'],
  ['board', '📊', 'tabs.board'],
]

const lastYear = (show) => show.years[show.years.length - 1].year

export default function App() {
  const { t, n } = useI18n()
  // the URL hash is the source of truth: #/  #/compare  #/<show>[/<year|tab>][/game/<id>]
  const [route, setRoute] = useState(parseRoute)
  const [lastShowId, setLastShowId] = useState(SHOWS.some((s) => s.id === route.mode) ? route.mode : SHOWS[0].id)
  const mode = route.mode
  const showId = SHOWS.some((s) => s.id === mode) ? mode : lastShowId
  const show = useMemo(() => buildShow(SHOWS.find((s) => s.id === showId)), [showId])
  const isShow = mode === showId && SHOWS.some((s) => s.id === mode)

  const tab = route.tab
  const year = show.years.some((y) => y.year === route.year) ? route.year : lastYear(show)
  const gameId = route.game
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.show = mode
    if (SHOWS.some((s) => s.id === mode)) setLastShowId(mode)
  }, [mode])

  const go = (next) => {
    const hash = formatRoute(next)
    if (window.location.hash === hash) setRoute(next)
    else window.location.hash = hash
  }
  const base = { mode: showId, tab, year: route.year, game: null }
  const setTab = (id) => go({ ...base, tab: id })
  const setYear = (y) => go({ ...base, tab: 'years', year: y })
  const setGameId = (id) => go({ ...base, game: id })
  const openShow = (id, { game = null, y = null, t: tabId = 'years' } = {}) => go({ mode: id, tab: tabId, year: y, game })
  const openYear = (y) => openShow(showId, { y })
  const goMode = (m) => (SHOWS.some((s) => s.id === m) ? openShow(m) : go({ mode: m, tab: 'years', year: null, game: null }))

  const title = isShow ? t(`show.${show.id}.name`) : mode === 'compare' ? t('header.compare.title') : t('header.home.title')
  const sub = isShow
      ? t(show.hasNominees ? 'header.show.subNoms' : 'header.show.sub', {
        from: `\u2066${show.years[0].year}\u2069`,
        to: `\u2066${lastYear(show)}\u2069`,
        tagline: t(`show.${show.id}.tagline`),
      })
    : mode === 'compare'
      ? t('header.compare.sub')
      : t('header.home.sub')
  const icon = isShow ? show.icon : mode === 'compare' ? '🔀' : '🏆'

  return (
    <>
      <div className="aurora" />
      <header className="top">
        <button className="brand" onClick={() => goMode('home')} title={t('nav.back')}>
          <span className="logo">{icon}</span>
          <div>
            <h1>{title} <b>{t('brand.explorer')}</b></h1>
            <p>{sub}</p>
          </div>
        </button>
        <div className="top-tools">
          {isShow && (
            <input
              className="search global"
              placeholder={t('search.global')}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setTab('games') }}
            />
          )}
          <button className="search-btn" onClick={() => setSearchOpen(true)} aria-label={t('search.open')} title={`${t('search.open')} (Ctrl+K)`}>🔎</button>
          <LangSwitch />
          <ThemeSwitch />
        </div>
      </header>

      <nav className="show-switch" aria-label={t('nav.menu')}>
        <button className={mode === 'home' ? 'active home' : 'home'} onClick={() => goMode('home')}>
          <span>🏠</span> {t('nav.home')}
        </button>
        {SHOWS.map((s) => (
          <button key={s.id} className={s.id === mode ? 'active' : ''} data-show-btn={s.id} onClick={() => goMode(s.id)}>
            <span>{s.icon}</span> {t(`show.${s.id}.short`)}
          </button>
        ))}
        <button className={mode === 'compare' ? 'active compare' : 'compare'} data-show-btn="compare" onClick={() => goMode('compare')}>
          <span>🔀</span> {t('nav.compare')}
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
              [show.stats.ceremonies, t('stats.ceremonies')],
              [show.stats.categories, t('stats.categories')],
              [show.stats.games, t('stats.games')],
              show.hasNominees ? [show.stats.entries, t('stats.nominationsWins')] : [show.stats.wins, t('stats.winners')],
            ].map(([num, l]) => (
              <div key={l}><strong>{n(num)}</strong><span>{l}</span></div>
            ))}
          </div>

          <nav className="tabs">
            {TABS.map(([id, ico, key]) => (
              <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
                {ico}  {t(key)}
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
        {t('footer.data')} ·{' '}
        <a href="https://github.com/ineam/goty-atlas" target="_blank" rel="noreferrer">{t('footer.star')}</a>
      </footer>
      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={(id, game) => { setSearchOpen(false); openShow(id, { game }) }}
      />
      {isShow && <GameModal show={show} gameId={gameId} onClose={() => setGameId(null)} onYear={openYear} />}
    </>
  )
}
