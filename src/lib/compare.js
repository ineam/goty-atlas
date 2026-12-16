import { SHOWS } from './shows.js'
import { buildShow } from './data.js'

const shows = SHOWS.map((s) => buildShow(s))

const index = new Map()
for (const s of shows) {
  for (const g of s.games) {
    let e = index.get(g.id)
    if (!e) {
      e = { id: g.id, title: g.title, cover: null, byShow: {} }
      index.set(g.id, e)
    }
    if (!e.cover && g.cover) e.cover = g.cover
    e.byShow[s.id] = { wins: g.wins, noms: g.noms, entries: g.entries }
  }
}

export const compareShows = shows
export const crossGames = [...index.values()].map((e) => {
  const ids = Object.keys(e.byShow)
  return {
    ...e,
    showIds: ids,
    shows: ids.length,
    winShows: ids.filter((id) => e.byShow[id].wins > 0).length,
    wins: ids.reduce((a, id) => a + e.byShow[id].wins, 0),
    noms: ids.reduce((a, id) => a + e.byShow[id].noms, 0),
  }
})

const gotyOfYear = (show, year) => {
  const y = show.years.find((v) => v.year === year)
  const cats = y?.categories.filter((c) => c.group === 'goty') || []
  return cats.find((c) => /ultimate|^game of the year$/i.test(c.name)) || cats[0] || null
}

/** One row per year: each show's Game of the Year winner and how many shows agree. */
export const gotyMatrix = (() => {
  const allYears = [...new Set(shows.flatMap((s) => s.years.map((y) => y.year)))].sort((a, b) => b - a)
  return allYears.map((year) => {
    const cells = Object.fromEntries(
      shows.map((s) => {
        const c = gotyOfYear(s, year)
        return [s.id, c ? { id: c.winner.id, title: c.winner.title, cover: index.get(c.winner.id)?.cover ?? s.gameById.get(c.winner.id)?.cover ?? c.winner.cover ?? null, cat: c.name } : null]
      }),
    )
    const counts = {}
    for (const c of Object.values(cells)) if (c) counts[c.id] = (counts[c.id] || 0) + 1
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return { year, cells, consensus: top && top[1] >= 2 ? { id: top[0], n: top[1] } : null, total: Object.values(cells).filter(Boolean).length }
  }).filter((r) => r.total > 0)
})()
