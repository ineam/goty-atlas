import { SHOWS } from './shows.js'

export const TAB_IDS = ['years', 'cats', 'games', 'board']

/** Hash routes: #/  #/compare  #/<show>  #/<show>/<year|cats|games|board>  …/game/<id> */
export function parseRoute(hash = window.location.hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const route = { mode: 'home', tab: 'years', year: null, game: null }
  if (!parts.length) return route
  const [head, ...rest] = parts
  if (head === 'compare') return { ...route, mode: 'compare' }
  if (!SHOWS.some((s) => s.id === head)) return route
  route.mode = head
  const gi = rest.indexOf('game')
  if (gi !== -1) {
    route.game = rest[gi + 1] ?? null
    rest.splice(gi, 2)
  }
  const [seg] = rest
  if (seg && TAB_IDS.includes(seg)) route.tab = seg
  else if (seg && /^\d{4}$/.test(seg)) route.year = Number(seg)
  return route
}

export function formatRoute({ mode, tab, year, game }) {
  if (mode === 'home') return '#/'
  if (mode === 'compare') return '#/compare'
  const parts = [mode]
  if (tab !== 'years') parts.push(tab)
  else if (year) parts.push(String(year))
  if (game) parts.push('game', encodeURIComponent(game))
  return `#/${parts.join('/')}`
}
