import { cache, saveCache, coversByTitles } from './covers.mjs'
import { looksLikeJunk } from './lib/cover-quality.mjs'
import { gameId } from './lib/common.mjs'

const UA = { 'User-Agent': 'GameAwardsExplorer/1.0 (personal project)' }
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

const tokens = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => ({ ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7' }[w] ?? w))
    .filter((w) => w && !['the', 'of', 'and', 'a'].includes(w))

const lev = (a, b) => {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) m[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return m[a.length][b.length]
}

const approx = (a, b) => {
  const x = tokens(a)
  const y = tokens(b)
  if (!x.length || !y.length) return false
  const jx = x.join('')
  const jy = y.join('')
  const nums = (t) => t.filter((w) => /^\d+$/.test(w)).join(',')
  if (nums(x) !== nums(y)) return false
  if (jx === jy) return true
  if (Math.min(jx.length, jy.length) > 8 && lev(jx, jy) <= 2) return true
  const [s, l] = x.length <= y.length ? [x, y] : [y, x]
  if (s.length === 1) return l[0] === s[0] && l.length <= 3 && s[0].length >= 5
  const setL = new Set(l)
  const inter = s.filter((w) => setL.has(w)).length
  return inter / s.length >= 0.99 && s.length / l.length >= 0.6
}

async function getJson(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA })
      if (r.ok) return await r.json()
      if (r.status !== 429 && r.status < 500) return null
    } catch {}
    await delay(1200 * (i + 1))
  }
  return null
}

async function exists(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: UA })
    return r.ok
  } catch {
    return false
  }
}

/** Steam store: public search, portrait capsule art. */
async function steam(title) {
  const j = await getJson(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(title)}&l=english&cc=US`)
  const hit = (j?.items || []).find((i) => approx(i.name.replace(/[™®]/g, ''), title))
  if (!hit) return null
  for (const f of ['library_600x900.jpg', 'header.jpg']) {
    const url = `https://cdn.akamai.steamstatic.com/steam/apps/${hit.id}/${f}`
    if (await exists(url)) return url
  }
  return null
}

/** Wikidata: video-game items with an image (P18) or logo (P154) hosted on Wikimedia Commons. */
async function wikidata(title) {
  const s = await getJson(
    `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(title)}&language=en&type=item&limit=6&format=json&origin=*`,
  )
  const cands = (s?.search || []).filter((e) => approx(e.label || '', title) && /game|software|franchise|series/i.test(e.description || ''))
  if (!cands.length) return null
  const ent = await getJson(
    `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${cands.map((c) => c.id).join('|')}&props=claims&format=json&origin=*`,
  )
  for (const c of cands) {
    const claims = ent?.entities?.[c.id]?.claims || {}
    const file = claims.P18?.[0]?.mainsnak?.datavalue?.value || claims.P154?.[0]?.mainsnak?.datavalue?.value
    if (file) return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=420`
  }
  return null
}

/** Apple iTunes Search API: artwork for mobile games. */
async function itunes(title) {
  const j = await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=software&limit=5&country=us`)
  const hit = (j?.results || []).find((r) => approx(r.trackName.split(/\s[-–:]\s/)[0], title) || approx(r.trackName, title))
  return hit?.artworkUrl512 || null
}

/** Wikipedia again, with a looser title match (catches "Pokemon Sun" -> "Pokémon Sun and Moon"). */
async function wikipedia(title) {
  const j = await getJson(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(title + ' video game')}&srlimit=5&srnamespace=0&format=json&origin=*`,
  )
  const hit = (j?.query?.search || []).find((p) => approx(p.title.replace(/\s*\(.*?\)\s*/g, ''), title))
  if (!hit) return null
  const res = await coversByTitles([hit.title])
  return res.get(hit.title) || null
}

const ALIASES = {
  'Gears of War 3': 'Gears of War 3',
  'NHL 12': 'NHL 12',
  'Tiger Woods PGA Tour 13': 'Tiger Woods PGA Tour 13',
  'FIFA Street': 'FIFA Street (2012 video game)',
  'FIFA Soccer 13': 'FIFA 13',
  'Monster Hunter 3 Ultimate': 'Monster Hunter 3 Ultimate',
  'Animal Crossing: New Leaf': 'Animal Crossing: New Leaf',
  'Game of Thrones A Telltale Games Series': 'Game of Thrones (2014 video game)',
  'God of War III: Remastered': 'God of War III Remastered',
  'Xenoblade Chronicles 3D': 'Xenoblade Chronicles 3D',
  'Tales from the Borderlands: A Telltale Game Series': 'Tales from the Borderlands',
  'Gravity Rush Remastered': 'Gravity Rush Remastered',
  'Snipperclips - Cut it out, together!': 'Snipperclips',
  'Yakuza 0': 'Yakuza 0',
  'DOOM Eternal: The Ancient Gods - Part Two': 'Doom Eternal',
  'DAVE THE DIVER - In the Jungle Content Pack': 'Dave the Diver',
  'Trails in the Sky 2nd Chapter': 'The Legend of Heroes: Trails in the Sky SC',
  'Johann Sebastian Joust': 'Johann Sebastian Joust',
  'Pokemon Sun': 'Pokémon Sun and Moon',
  'Pokemon X': 'Pokémon X and Y',
  'Pokemon Sword + Pokemon Sword Expansion Pass': 'Pokémon Sword and Shield',
  'Marvel Spiderman': "Marvel's Spider-Man (2018 video game)",
  'Fire Emblem: Awakening': 'Fire Emblem Awakening',
  'Soul Sacrifice': 'Soul Sacrifice',
  'Tokyo Mirage Sessions #FE': 'Tokyo Mirage Sessions ♯FE',
  'Pokémon Pokopia': 'Pokémon Pokopia',
  'Marvel Tōkon: Fighting Souls': 'Marvel Tōkon: Fighting Souls',
  'Rainbow Six Siege X': "Tom Clancy's Rainbow Six Siege",
  'Twitch Plays Pokémon': 'Twitch Plays Pokémon',
  'I Love Bees': 'I Love Bees',
  'Brutal Doom 64': 'Brutal Doom',
  'Splinter Cell: Deathwatch': 'Tom Clancy’s Splinter Cell: Deathwatch',
  'Stickman Madness': 'Stickman Madness',
  'Sovereign Tower': 'Sovereign Tower',
}

/** Hand-picked Wikipedia article for titles the sources spell differently. */
async function alias(title) {
  const a = ALIASES[title]
  if (!a) return null
  const res = await coversByTitles([a])
  return res.get(a) || null
}

export const SOURCES = { alias, steam, wikipedia, wikidata, itunes }

/** Tries each open source in turn. Results (including misses) are cached per title. */
export async function findExtraCover(title, { retryMisses = false } = {}) {
  cache.extra ||= {}
  const hit = cache.extra[title]
  if (hit && (hit.url || !retryMisses)) return hit
  for (const [name, fn] of Object.entries(SOURCES)) {
    const url = await fn(title)
    await delay(150)
    if (url && !looksLikeJunk(title, url)) return (cache.extra[title] = { url, source: name })
  }
  return (cache.extra[title] = { url: null, source: null })
}

export { saveCache }
