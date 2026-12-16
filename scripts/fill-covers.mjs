import fs from 'node:fs'
import { SKIP } from './lib/common.mjs'
import { findExtraCover, saveCache } from './extra-covers.mjs'
import { pool } from './covers.mjs'
import { canonicalizeCovers } from './lib/canonical.mjs'

const SHOWS = ['tga', 'goldenjoystick', 'gdc', 'steam']
const files = Object.fromEntries(SHOWS.map((s) => [s, `src/data/${s}.json`]))
const data = Object.fromEntries(SHOWS.map((s) => [s, JSON.parse(fs.readFileSync(files[s], 'utf8'))]))

const items = function* (d) {
  for (const y of d.years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) yield it
}

// 1. drop people / non-game categories that slipped through older parses
for (const s of SHOWS) {
  let dropped = 0
  for (const y of data[s].years) {
    const before = y.categories.length
    y.categories = y.categories.filter((c) => !SKIP.test(c.name))
    dropped += before - y.categories.length
  }
  data[s].years = data[s].years.filter((y) => y.categories.length)
  if (dropped) console.log(`[${s}] removed ${dropped} non-game categories`)
}

// 1b. entries that are companies / hardware, not games
const NOT_GAMES = new Set(['HandyGames', 'PlayStation 3'])
for (const s of SHOWS) {
  for (const y of data[s].years) {
    y.categories = y.categories.filter((c) => !NOT_GAMES.has(c.winner.title))
    for (const c of y.categories) c.nominees = c.nominees.filter((n) => !NOT_GAMES.has(n.title))
  }
  data[s].years = data[s].years.filter((y) => y.categories.length)
}

// 1c. covers that are obviously not game art (portraits, studio logos, montages) or known wrong matches
const JUNK = /^500px-|logo|portrait|montage|cropped|firmenlogo|album|consoles/i
const FORCE_REFILL = new Set(['the-light-keeps-us-safe'])
let dropped = 0
for (const s of SHOWS) {
  for (const it of items(data[s])) {
    if (!it.cover) continue
    const file = decodeURIComponent(it.cover.split('?')[0].split('/').pop() || '')
    const nameWords = it.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2)
    const related = nameWords.some((w) => file.toLowerCase().replace(/[^a-z0-9]/g, '').includes(w))
    if (FORCE_REFILL.has(it.id) || (JUNK.test(file) && !related && !/steamstatic|mzstatic/.test(it.cover))) {
      it.cover = null
      dropped++
    }
  }
}
console.log(`dropped ${dropped} wrong covers`)

// 2. cover table by game id (a cover found for one show is shared with every other)
const best = new Map()
for (const s of SHOWS) for (const it of items(data[s])) if (it.cover && !best.has(it.id)) best.set(it.id, it.cover)

const missing = new Map()
for (const s of SHOWS) for (const it of items(data[s])) if (!best.has(it.id)) missing.set(it.id, it.title)
console.log(`games without a cover: ${missing.size}`)

// 3. open-source fallbacks (Steam store, Wikidata/Commons, iTunes)
const sourceCount = {}
let n = 0
await pool([...missing.entries()], 3, async ([id, title]) => {
  const r = await findExtraCover(title, { retryMisses: process.argv.includes('--retry') })
  if (r.url) {
    best.set(id, r.url)
    sourceCount[r.source] = (sourceCount[r.source] || 0) + 1
  }
  if (++n % 20 === 0) {
    process.stdout.write(`\r  ${n}/${missing.size}`)
    saveCache()
  }
})
console.log('\nfilled by source:', sourceCount)
saveCache()

// 4. one cover per game, everywhere, then write back
for (const s of SHOWS) {
  for (const it of items(data[s])) if (!it.cover && best.has(it.id)) it.cover = best.get(it.id)
}
const canon = canonicalizeCovers(data)
console.log(`canonicalised covers: ${canon.conflicts.length} games had several covers, ${canon.updated} occurrences aligned`)
for (const s of SHOWS) fs.writeFileSync(files[s], JSON.stringify(data[s]))

const still = [...missing.entries()].filter(([id]) => !best.has(id)).map(([, t]) => t)
fs.writeFileSync('scripts/cover-audit.json', JSON.stringify({ stillMissing: still }, null, 2))
console.log(`still missing: ${still.length}`)
console.log(still.join(' | '))
