import fs from 'node:fs'
import { looksLikeJunk, coverScore } from './lib/cover-quality.mjs'

// Data health check for covers: one cover per game everywhere, no logos, few holes.
const SHOWS = ['tga', 'goldenjoystick', 'gdc', 'steam']
const MAX_MISSING = 20
// reviewed by hand: no better art exists (no Steam page) or the file name only looks like a logo
const ACCEPTED_LOGOS = new Set(['bravely-default', 'league-of-legends', 'nintendo-labo', 'valorant', 'metroid-dread', 'witcher-4'])

const byGame = new Map()
for (const s of SHOWS) {
  const d = JSON.parse(fs.readFileSync(`src/data/${s}.json`, 'utf8'))
  for (const y of d.years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) {
    const g = byGame.get(it.id) ?? { title: it.title, covers: new Set(), missing: 0, where: new Set() }
    byGame.set(it.id, g)
    if (it.cover) g.covers.add(it.cover)
    else g.missing++
    g.where.add(s)
  }
}

const problems = []
const warnings = []
let missing = 0
for (const [id, g] of byGame) {
  if (g.covers.size > 1) problems.push(`"${g.title}" (${id}) has ${g.covers.size} different covers`)
  if (g.covers.size === 1 && g.missing) problems.push(`"${g.title}" has a cover in some places but not in ${g.missing} other(s)`)
  if (!g.covers.size) missing++
  for (const u of g.covers) if (looksLikeJunk(g.title, u) && coverScore(g.title, u) < 0.5) warnings.push(`"${g.title}": logo/poster-like image ${decodeURIComponent(u.split('?')[0].split('/').pop())}`)
  const logo = [...g.covers].some((u) => looksLikeJunk(g.title, u))
  if (logo && g.where.size > 1 && !ACCEPTED_LOGOS.has(id)) problems.push(`"${g.title}" is in ${g.where.size} shows but only has a logo-like cover`)
}
if (missing > MAX_MISSING) problems.push(`${missing} games have no cover (limit ${MAX_MISSING})`)

console.log(`${byGame.size} games · ${missing} without cover · ${warnings.length} logo-like covers (warning only) · ${problems.length} problem(s)`)
for (const p of problems.slice(0, 40)) console.error('✗', p)
process.exit(problems.length ? 1 : 0)
