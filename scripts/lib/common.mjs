import fs from 'node:fs'
import path from 'node:path'
import { groupOf, groupLabels } from '../groups.mjs'
import { pool, searchTitle, coversByTitles, saveCache } from '../covers.mjs'

export const UA = { 'User-Agent': 'GameAwardsExplorer/1.0 (personal project)' }

export const SKIP = new RegExp(
  [
    'performance', 'performer', 'actor', 'actress', 'creator', 'streamer', 'personality', 'athlete', '\\bplayer\\b(?!.s voice)',
    'coach', '\\bteam\\b', '\\bhost\\b', '\\bevent\\b', 'moment', 'trending', '\\bicon\\b', 'citizen', 'developer of the year', 'studio of the year',
    'publisher', 'student', 'hardware', 'company', 'magazine', 'website', 'lifetime', 'contribution', 'ambassador',
    'pioneer', 'breakthrough', 'newcomer', 'person', 'special', 'best developer', 'maverick', 'ceremony',
    'software house', 'retailer', 'writer', 'pages', 'scoop', 'character', '^(hero|villain) of', 'youtube', 'trailer',
    '^best ad$', 'innovation of the year', 'rising star', 'comeback', 'programmer', 'services to', 'promotional', 'advert', 'play of the year', 'fan creation', 'fan game',
  ].join('|'),
  'i',
)

export const slugKey = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Stable game identity across shows/sources (title-based). */
const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10', xi: '11', xii: '12', xiii: '13', xiv: '14', xv: '15', xvi: '16' }
// same game, different titles across shows (id → canonical id)
export const ID_ALIASES = {
  'helldivers-ii': 'helldivers-2',
  'fall-guys-ultimate-knockout': 'fall-guys',
  'schedule-one': 'schedule-i',
}
export const gameId = (title) => {
  const id = slugKey(title.replace(/[™®©]/g, ''))
    .split(' ')
    .map((w, i) => (i > 0 && ROMAN[w] ? ROMAN[w] : w))
    .join(' ')
    .replace(/^the /, '')
    .replace(/ /g, '-')
  return ID_ALIASES[id] ?? id
}

export const stripMarkup = (s) =>
  s
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\{\{color\|[^|]*\|([^}]*)\}\}/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/<ref[^>]*>.*?<\/ref>/g, '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<\/?(?:s|small|span)[^>]*>/g, '')
    .replace(/‡/g, '')
    .replace(/'''/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/''/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const cleanTitle = (t) =>
  t.replace(/\s*\((?:[^)]*(?:series|film|movie)[^)]*)\)\s*$/i, '').trim()

export async function getWikitext(title, depth = 0) {
  const r = await fetch(`https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(title.replace(/ /g, '_'))}&action=raw`, { headers: UA })
  if (!r.ok) return null
  const text = await r.text()
  const red = text.match(/^#REDIRECT\s*\[\[([^\]#|]+)/i)
  if (red && depth < 3) return getWikitext(red[1], depth + 1)
  return text
}

/** Parses a list item line ("* ''[[Game]]'' – dev") into {title, wiki} */
export function parseItem(line, { linkTitle = false } = {}) {
  const raw = line.replace(/^\*+/, '').trim()
  const link = raw.match(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/)
  if (linkTitle && link) {
    const t = cleanTitle(stripMarkup(link[2] ?? link[1]).replace(/\s*\((?:video game|computer game|\d{4} video game)\)\s*$/i, ''))
    return { title: t, wiki: link[1].trim() }
  }
  const title = cleanTitle(stripMarkup(raw).split(/\s+[–—]\s+/)[0].trim())
  return { title, wiki: link ? link[1].trim() : null }
}

/** Parses a table cell like "''[[Game]]'' ([[Dev]])" into {title, wiki} */
export function parseGameCell(cell) {
  const link = cell.match(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/)
  let title
  if (link) {
    title = stripMarkup(link[2] ?? link[1])
  } else {
    title = stripMarkup(cell).replace(/\s*\([^)]*\)\s*$/, '')
  }
  title = cleanTitle(title.replace(/\s*\((?:video game|\d{4} video game)\)\s*$/i, ''))
  return { title, wiki: link ? link[1].trim() : null }
}

/**
 * Parses TGA-style tables: header rows (! Category) followed by cells whose bullets are
 * "* winner" / "** nominee".
 */
export function parseBulletTables(region) {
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
  return cats
}

/** Parses "=== Category ===" headed sections followed by * winner / ** nominee bullets. */
export function parseHeadedBullets(text) {
  const cats = []
  let cur = null
  for (const l of text.split('\n')) {
    const h = l.match(/^={3,4}\s*(.+?)\s*={3,4}\s*$/)
    if (h) {
      cur = { name: stripMarkup(h[1]), items: [] }
      cats.push(cur)
      continue
    }
    if (/^==[^=]/.test(l)) cur = null
    if (!cur || !/^\*/.test(l)) continue
    const it = parseItem(l, { linkTitle: true })
    if (!it.title) continue
    it.winner = /^\*(?!\*)/.test(l)
    cur.items.push(it)
  }
  return cats
}

export function toCategories(cats, { skip = SKIP } = {}) {
  const out = []
  for (const c of cats) {
    if (!c.name || skip.test(c.name) || !c.items.length) continue
    const g = groupOf(c.name)
    const items = []
    for (const it of c.items) {
      if (it.winner && items.length) break
      items.push(it)
    }
    const winner = items.find((i) => i.winner) || items[0]
    out.push({
      name: c.name.replace(/\s*\/\s*/g, '/').replace(/Best Action\/Adventure Game/, 'Best Action/Adventure'),
      group: g.id,
      winner: { title: winner.title, wiki: winner.wiki },
      nominees: items.filter((i) => i !== winner).map((i) => ({ title: i.title, wiki: i.wiki })),
    })
  }
  return out
}

/** Parses "| Award | Winner" wikitables into [{name, winner}] */
export function parseWinnerTable(text) {
  const rows = text.split(/\n\|-/)
  const out = []
  for (const row of rows) {
    const lines = row.split('\n').filter((l) => /^[|!]/.test(l) && !/^\|[}+]/.test(l) && !/^\{\|/.test(l))
    if (!lines.length || lines[0].startsWith('!')) continue
    const cells = []
    for (const l of lines) {
      if (!l.startsWith('|')) continue
      for (const part of l.slice(1).split('||')) cells.push(part.replace(/^\s*[a-z-]+="[^"]*"\s*\|(?!\|)/i, ''))
    }
    if (cells.length < 2) continue
    const name = stripMarkup(cells[0])
    const winner = parseGameCell(cells[1])
    if (!name || !winner.title) continue
    out.push({ name, winner })
  }
  return out
}

export async function finalize(showId, years, meta = {}) {
  const stripDev = (t) => t.replace(/\s*\((?![^)]*(?:season|remaster|remake|edition|part|episode|\bvr\b|mobile|\bpc\b|\d))[^)]+\)\s*$/i, '')
  for (const y of years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) it.title = stripDev(it.title)
  const entries = new Map()
  const all = years.flatMap((y) => y.categories.flatMap((c) => [c.winner, ...c.nominees]))
  for (const it of all) {
    const key = it.wiki ? 'w:' + it.wiki : 't:' + slugKey(it.title)
    it.key = key
    if (!entries.has(key)) entries.set(key, { title: it.title, wiki: it.wiki })
  }
  console.log(`[${showId}] unique entries`, entries.size)

  const unlinked = [...entries.values()].filter((e) => !e.wiki)
  console.log(`[${showId}] searching article titles for`, unlinked.length)
  let done = 0
  await pool(unlinked, 2, async (e) => {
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

  for (const y of years) {
    for (const c of y.categories) {
      for (const it of [c.winner, ...c.nominees]) {
        it.cover = covers.get(it.key) || null
        it.id = gameId(it.title)
        delete it.key
        delete it.wiki
      }
    }
  }
  const used = [...new Set(years.flatMap((y) => y.categories.map((c) => c.group)))]
  const groups = Object.fromEntries(used.map((g) => [g, groupLabels[g]]))
  const out = path.resolve(`src/data/${showId}.json`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify({ show: showId, generated: new Date().toISOString(), ...meta, groups, years }))
  const withCover = [...entries.keys()].filter((k) => covers.has(k)).length
  console.log(`[${showId}] saved ${out} · covers ${withCover}/${entries.size}`)
}
