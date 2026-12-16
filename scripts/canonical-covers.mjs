import fs from 'node:fs'
import { canonicalizeCovers } from './lib/canonical.mjs'

const SHOWS = ['tga', 'goldenjoystick', 'gdc', 'steam']
const write = process.argv.includes('--write')
const data = Object.fromEntries(SHOWS.map((s) => [s, JSON.parse(fs.readFileSync(`src/data/${s}.json`, 'utf8'))]))

const { updated, conflicts, weak, games } = canonicalizeCovers(data)
const name = (u) => decodeURIComponent(u.split('?')[0].split('/').pop())

console.log(`${games} games · ${conflicts.length} had several different covers`)
for (const c of conflicts) console.log(`  ${c.title}: kept ${name(c.kept)}  ⟵  ${c.dropped.map(name).join(' | ')}`)
console.log(`\n${weak.length} games whose only cover looks doubtful (file name does not resemble the title – usually just abbreviated names)`)
for (const w of weak) console.log(`  ${w.title} → ${name(w.url)}`)

if (write) {
  for (const s of SHOWS) fs.writeFileSync(`src/data/${s}.json`, JSON.stringify(data[s]))
  console.log(`\nupdated ${updated} occurrences: every game now uses a single cover everywhere`)
} else {
  console.log(`\n(dry run – ${updated} occurrences would change; add --write to apply)`)
}
