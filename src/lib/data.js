import raw from '../data/awards.json'

export const years = raw.years
export const groupLabels = raw.groups
export const groupIds = Object.keys(groupLabels)

export const groupColor = (id) => {
  const i = Math.max(0, groupIds.indexOf(id))
  return `hsl(${(i * 47 + 20) % 360} 75% 62%)`
}

const map = new Map()
for (const y of years) {
  for (const c of y.categories) {
    ;[c.winner, ...c.nominees].forEach((it, i) => {
      let g = map.get(it.id)
      if (!g) {
        g = { id: it.id, title: it.title, cover: null, entries: [] }
        map.set(it.id, g)
      }
      if (!g.cover && it.cover) g.cover = it.cover
      g.entries.push({ year: y.year, cat: c.name, group: c.group, won: i === 0 })
    })
  }
}
export const games = [...map.values()].map((g) => ({
  ...g,
  wins: g.entries.filter((e) => e.won).length,
  noms: g.entries.length,
  firstYear: Math.min(...g.entries.map((e) => e.year)),
  lastYear: Math.max(...g.entries.map((e) => e.year)),
}))
export const gameById = new Map(games.map((g) => [g.id, g]))

export const coverOf = (it) => it.cover || gameById.get(it.id)?.cover || null

export const stats = {
  ceremonies: years.length,
  categories: new Set(years.flatMap((y) => y.categories.map((c) => c.group))).size,
  games: games.length,
  nominations: games.reduce((a, g) => a + g.noms, 0),
}

export const gotyOf = (year) => years.find((y) => y.year === year)?.categories.find((c) => c.group === 'goty')
