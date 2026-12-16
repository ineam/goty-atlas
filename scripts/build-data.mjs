import fs from 'node:fs'
import path from 'node:path'
import data2026 from './data-2026.mjs'
import { pool, searchTitle, coversByTitles, saveCache } from './covers.mjs'

const UA = { 'User-Agent': 'GameAwardsExplorer/1.0 (personal project)' }
const OUT = path.resolve('src/data/awards.json')

const SKIP = /performance|creator|athlete|coach|team|host|event|moment|trending|icon|citizen|developer of the year|student|\bplayer\b(?!.s voice)/i

const GROUPS = [
  [/game of the year/i, 'goty', 'Game of the Year'],
  [/game direction/i, 'direction', 'Game Direction'],
  [/narrative/i, 'narrative', 'Narrative'],
  [/art direction/i, 'art', 'Art Direction'],
  [/score|music|soundtrack/i, 'music', 'Score & Music'],
  [/audio design/i, 'audio', 'Audio Design'],
  [/impact|for change/i, 'impact', 'Games for Impact'],
  [/accessib/i, 'access', 'Accessibility'],
  [/ongoing/i, 'ongoing', 'Ongoing'],
  [/community/i, 'community', 'Community Support'],
  [/debut|fresh indie/i, 'debut', 'Debut Indie'],
  [/indie|independent/i, 'indie', 'Independent'],
  [/mobile|handheld/i, 'mobile', 'Mobile'],
  [/vr|ar game/i, 'vr', 'VR / AR'],
  [/action\s*\/\s*adventure/i, 'actionadv', 'Action / Adventure'],
  [/action/i, 'action', 'Action'],
  [/role/i, 'rpg', 'Role Playing'],
  [/fighting/i, 'fighting', 'Fighting'],
  [/family/i, 'family', 'Family'],
  [/strategy|sim/i, 'sim', 'Sim / Strategy'],
  [/esports game/i, 'esports', 'Esports Game'],
  [/sports|racing/i, 'sports', 'Sports / Racing'],
  [/multiplayer|online experience/i, 'multi', 'Multiplayer'],
  [/adaptation/i, 'adaptation', 'Adaptation'],
  [/anticipated/i, 'anticipated', 'Most Anticipated'],
  [/player.s voice/i, 'voice', "Players' Voice"],
  [/remaster/i, 'remaster', 'Remaster'],
  [/shooter/i, 'shooter', 'Shooter'],
  [/user creation/i, 'usercreation', 'User Creation'],
]
const groupOf = (name) => {
  for (const [re, id, label] of GROUPS) if (re.test(name)) return { id, label }
  return null
}

const stripMarkup = (s) =>
  s
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\{\{color\|[^|]*\|([^}]*)\}\}/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/<ref[^>]*>.*?<\/ref>/g, '')
    .replace(/<\/?s>/g, '')
    .replace(/‡/g, '')
    .replace(/'''/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/''/g, '')
    .replace(/\s+/g, ' ')
    .trim()

function parseItem(line) {
  const raw = line.replace(/^\*+/, '').trim()
  const link = raw.match(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/)
  let title = stripMarkup(raw).split(/\s+[–—]\s+/)[0].trim()
  title = title.replace(/\s*\((?:[^)]*(?:series|film|movie)[^)]*)\)\s*$/i, '').trim()
  return { title, wiki: link ? link[1].trim() : null }
}

async function getWikitext(year) {
  const r = await fetch(`https://en.wikipedia.org/w/index.php?title=The_Game_Awards_${year}&action=raw`, { headers: UA })
  if (!r.ok) throw new Error('wiki ' + year + ' ' + r.status)
  return r.text()
}

function parseYear(text) {
  let start = text.search(/====?\s*Video games/)
  if (start < 0) start = text.search(/===\s*Awards/)
  if (start < 0) start = 0
  const rest = text.slice(start)
  const endRel = rest.search(/\n==+\s*(Multiple awards|Presenters|Performers|Ceremony|Reception|Notes)/)
  const region = endRel > 0 ? rest.slice(0, endRel) : rest
  const queue = []
  const cats = []
  let cur = null
  for (const l of region.split('\n')) {
    if (l.startsWith('!')) {
      queue.push(stripMarkup(l.replace(/^!\s*(?:[a-z-]+="[^"]*"\s*)*\|?/i, '').replace(/^!\s*/, '')))
      continue
    }
    if (/^\|\s*(valign|style|colspan|rowspan)/.test(l) || /^\|\s*$/.test(l)) {
      cur = { name: queue.shift(), items: [] }
      cats.push(cur)
      continue
    }
    if (!cur) continue
    if (/^\*/.test(l)) {
      const it = parseItem(l)
      if (!it.title) continue
      it.winner = /^\*(?!\*)/.test(l)
      cur.items.push(it)
    }
  }
  const out = []
  for (const c of cats) {
    if (!c.name || SKIP.test(c.name)) continue
    const g = groupOf(c.name)
    if (!g || !c.items.length) continue
    const items = []
    for (const it of c.items) {
      if (it.winner && items.length) { // a new winner marker inside same cell means cell boundary lost
        break
      }
      items.push(it)
    }
    const winner = items.find((i) => i.winner) || items[0]
    out.push({
      name: stripMarkup(c.name).replace(/\s*\/\s*/g, '/').replace(/Best Action\/Adventure Game/, 'Best Action/Adventure'),
      group: g.id,
      winner: { title: winner.title, wiki: winner.wiki },
      nominees: items.filter((i) => i !== winner).map((i) => ({ title: i.title, wiki: i.wiki })),
    })
  }
  return out
}

const slugKey = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

async function main() {
  const years = []
  for (let y = 2014; y <= 2025; y++) {
    process.stdout.write(`Parsing ${y}… `)
    const cats = parseYear(await getWikitext(y))
    console.log(cats.length + ' categories')
    years.push({ year: y, categories: cats })
  }
  years.push({
    year: 2026,
    categories: data2026.map(([name, w, noms]) => ({
      name, group: groupOf(name).id,
      winner: { title: w, wiki: null },
      nominees: noms.filter((n) => n !== w).map((t) => ({ title: t, wiki: null })),
    })),
  })

  const entries = new Map() // key -> {title, wiki}
  const all = years.flatMap((y) => y.categories.flatMap((c) => [c.winner, ...c.nominees]))
  for (const it of all) {
    const key = it.wiki ? 'w:' + it.wiki : 't:' + slugKey(it.title)
    it.key = key
    if (!entries.has(key)) entries.set(key, { title: it.title, wiki: it.wiki })
  }
  console.log('unique entries', entries.size)

  const unlinked = [...entries.values()].filter((e) => !e.wiki)
  console.log('searching article titles for', unlinked.length)
  let done = 0
  await pool(unlinked, 4, async (e) => {
    e.resolved = await searchTitle(e.title)
    if (++done % 25 === 0) process.stdout.write('\r  search ' + done + '/' + unlinked.length)
  })
  console.log()
  const wikiOf = (e) => e.wiki || e.resolved || null
  const wikiTitles = [...new Set([...entries.values()].map(wikiOf).filter(Boolean))]
  const byWiki = await coversByTitles(wikiTitles)
  const covers = new Map()
  for (const [key, e] of entries) {
    const cv = byWiki.get(wikiOf(e))
    if (cv) covers.set(key, cv)
  }
  saveCache()

  // name -> id for game identity (case-insensitive title)
  for (const y of years) {
    for (const c of y.categories) {
      for (const it of [c.winner, ...c.nominees]) {
        it.cover = covers.get(it.key) || null
        it.id = slugKey(it.title).replace(/ /g, '-').replace(/^helldivers-ii$/, 'helldivers-2')
        delete it.key
        delete it.wiki
      }
    }
  }
  const labels = Object.fromEntries(GROUPS.map(([, id, label]) => [id, label]))
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString(), groups: labels, years }))
  const withCover = [...entries.keys()].filter((k) => covers.has(k)).length
  console.log(`Saved ${OUT} · covers ${withCover}/${entries.size}`)
}

main()
