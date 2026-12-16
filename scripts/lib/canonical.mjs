import { pickCover } from './cover-quality.mjs'

// hand-picked winners when file names alone cannot tell (id → part of the preferred file name)
const OVERRIDES = {
  'tony-hawk-s-pro-skater-1-2': 'Remaster_cover',
}

// forced covers (id → URL) for games whose Wikipedia image is not usable
const FORCED = {
  'witcher-3-wild-hunt': 'https://cdn.akamai.steamstatic.com/steam/apps/292030/library_600x900.jpg',
  'witcher-3-wild-hunt-remastered': 'https://cdn.akamai.steamstatic.com/steam/apps/292030/library_600x900.jpg',
  'fall-guys': 'https://cdn.akamai.steamstatic.com/steam/apps/1097150/library_600x900.jpg',
  'disco-elysium': 'https://cdn.akamai.steamstatic.com/steam/apps/632470/library_600x900.jpg',
  'schedule-i': 'https://cdn.akamai.steamstatic.com/steam/apps/3164500/library_600x900.jpg',
  'sonic-the-hedgehog-2': 'https://cdn.akamai.steamstatic.com/steam/apps/71163/library_600x900.jpg',
}

const items = function* (d) {
  for (const y of d.years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) yield it
}

/**
 * Makes sure a game shows the SAME cover everywhere (every show, every category, hero and cards).
 * Several candidates for one game (e.g. from different search results) are scored by how well the image
 * file name matches the title, ties are won by the most used one.
 * `data` is { showId: { years: [...] } } and is updated in place.
 */
export function canonicalizeCovers(data) {
  const games = new Map()
  for (const d of Object.values(data)) {
    for (const it of items(d)) {
      const g = games.get(it.id) ?? { title: it.title, covers: new Map() }
      games.set(it.id, g)
      if (it.cover) g.covers.set(it.cover, (g.covers.get(it.cover) || 0) + 1)
    }
  }
  const chosen = new Map()
  const conflicts = []
  const weak = []
  for (const [id, g] of games) {
    if (!g.covers.size) continue
    let best = pickCover(g.title, g.covers)
    const pin = OVERRIDES[id] && [...g.covers.keys()].find((u) => u.includes(OVERRIDES[id]))
    if (pin) best = { url: pin, score: 1, count: g.covers.get(pin) }
    if (FORCED[id]) best = { url: FORCED[id], score: 1, count: 1 }
    chosen.set(id, best.url)
    if (g.covers.size > 1) conflicts.push({ title: g.title, kept: best.url, dropped: [...g.covers.keys()].filter((u) => u !== best.url), score: best.score })
    if (best.score < 0.3) weak.push({ title: g.title, url: best.url, score: best.score })
  }
  let updated = 0
  for (const d of Object.values(data)) {
    for (const it of items(d)) {
      const url = chosen.get(it.id)
      if (url && it.cover !== url) {
        it.cover = url
        updated++
      }
    }
  }
  return { updated, conflicts, weak, games: games.size }
}
