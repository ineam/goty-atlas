import fs from 'node:fs'
import { SOURCES } from './extra-covers.mjs'
import { ID_ALIASES } from './lib/common.mjs'
import { canonicalizeCovers } from './lib/canonical.mjs'
import { looksLikeJunk } from './lib/cover-quality.mjs'

// Replaces logo / wordmark covers with real art (Steam, then iTunes, then Wikipedia/Wikidata) and merges alias ids.
const SHOWS = ['tga', 'goldenjoystick', 'gdc', 'steam']
const write = process.argv.includes('--write')
const data = Object.fromEntries(SHOWS.map((s) => [s, JSON.parse(fs.readFileSync(`src/data/${s}.json`, 'utf8'))]))
const items = function* (d) {
  for (const y of d.years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) yield it
}

for (const d of Object.values(data)) for (const it of items(d)) if (ID_ALIASES[it.id]) it.id = ID_ALIASES[it.id]

const logos = new Map()
for (const d of Object.values(data))
  for (const it of items(d)) if (it.cover && looksLikeJunk(it.title, it.cover)) logos.set(it.id, it.title)

const found = new Map()
const delay = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [id, title] of logos) {
  let url = null
  for (const name of ['steam', 'itunes', 'wikipedia']) {
    try {
      url = await SOURCES[name](title)
    } catch {}
    await delay(150)
    if (url && !looksLikeJunk(title, url)) break
    url = null
  }
  console.log(url ? '✓' : '✗', title, url ? `← ${url}` : '(kept logo)')
  if (url) found.set(id, url)
}

for (const d of Object.values(data)) for (const it of items(d)) if (found.has(it.id)) it.cover = found.get(it.id)
const { updated } = canonicalizeCovers(data)
console.log(`\n${logos.size} logo games · ${found.size} replaced · ${updated} occurrences aligned`)
if (write) for (const s of SHOWS) fs.writeFileSync(`src/data/${s}.json`, JSON.stringify(data[s]))
else console.log('(dry run, add --write to apply)')
