import { groupLabels, groupIds } from '../../scripts/groups.mjs'

export { groupLabels, groupIds }

export const groupColor = (id) => {
  const i = Math.max(0, groupIds.indexOf(id))
  return `hsl(${Math.round((i * 137.5 + 20) % 360)} 72% 62%)`
}

const cache = new Map()

export function buildShow(def) {
  if (cache.has(def.id)) return cache.get(def.id)
  const years = def.data.years
  const map = new Map()
  for (const y of years) {
    for (const c of y.categories) {
      ;[c.winner, ...c.nominees].forEach((it, i) => {
        let g = map.get(it.id)
        if (!g) {
          g = { id: it.id, title: it.title, cover: null, covers: new Map(), entries: [] }
          map.set(it.id, g)
        }
        if (it.cover) g.covers.set(it.cover, (g.covers.get(it.cover) || 0) + 1)
        g.entries.push({ year: y.year, cat: c.name, group: c.group, won: i === 0 })
      })
    }
  }
  const games = [...map.values()].map(({ covers, ...g }) => ({
    ...g,
    // one cover per game: the most used one, so every view agrees
    cover: [...covers.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    wins: g.entries.filter((e) => e.won).length,
    noms: g.entries.length,
    firstYear: Math.min(...g.entries.map((e) => e.year)),
    lastYear: Math.max(...g.entries.map((e) => e.year)),
  }))
  const nomineeYears = years.filter((y) => y.categories.some((c) => c.nominees.length)).map((y) => y.year)
  const show = {
    ...def,
    years,
    games,
    gameById: new Map(games.map((g) => [g.id, g])),
    nomineeYears,
    hasNominees: nomineeYears.length >= 3,
    stats: {
      ceremonies: years.length,
      categories: new Set(years.flatMap((y) => y.categories.map((c) => c.group))).size,
      games: games.length,
      entries: games.reduce((a, g) => a + g.noms, 0),
      wins: games.reduce((a, g) => a + g.wins, 0),
    },
  }
  cache.set(def.id, show)
  return show
}

export const coverOf = (it, show) => show.gameById.get(it.id)?.cover ?? it.cover ?? null
export const gotyOf = (show, year) => show.years.find((y) => y.year === year)?.categories.find((c) => c.group === 'goty')
export const yearHasNominees = (show, year) => show.nomineeYears.includes(year)
