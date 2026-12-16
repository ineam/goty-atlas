import { getWikitext, parseHeadedBullets, toCategories, parseGameCell, stripMarkup, SKIP } from '../lib/common.mjs'

const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')

// Winner cell of the historical lists. Pre-2008 "Best Debut" winners are studios: "Studio (for ''Game'')".
function winnerFromText(text) {
  const forPart = text.match(/\(for\s+(.*)\)\s*(?:<ref.*)?$/)
  return parseGameCell(forPart ? forPart[1] : text)
}

function parseMainPage(text) {
  const start = text.search(/==\s*List of winners/)
  const end = text.search(/\n==\s*Game Developers Choice Online Awards/)
  const body = text.slice(start, end > start ? end : undefined)
  const out = [] // {name, gameYear, winners:[...]}
  let name = null
  let inTable = false
  for (const l of body.split('\n')) {
    const h = l.match(/^={3,4}\s*(.+?)\s*={3,4}\s*$/)
    if (h) { name = stripMarkup(h[1]); inTable = false; continue }
    if (/^\|\}/.test(l)) inTable = false
    if (/^\{\|/.test(l)) inTable = true
    if (!name) continue
    let m = l.match(/^\*\s*(?:\[\[[^\]|]*\|)?(\d{4})\]?\]?\s*:\s*(.+)$/)
    if (m) {
      const parts = m[2].split(/\s*;\s+(?=''|\[\[)/).filter(Boolean)
      out.push({ name, gameYear: Number(m[1]), winners: parts.map(winnerFromText) })
      continue
    }
    m = inTable && l.match(/^\|\s*(\d{4})\s*\|\|\s*(.+)$/)
    if (m) {
      const cells = m[2].split('||')
      out.push({ name, gameYear: Number(m[1]), winners: [parseGameCell(cells[0])] })
    }
  }
  return out
}

export default async function gdc() {
  const byYear = new Map()
  const add = (year, cat) => {
    if (!byYear.has(year)) byYear.set(year, [])
    byYear.get(year).push(cat)
  }

  // 2017-2026: ceremony pages with nominees
  for (let n = 17; n <= 26; n++) {
    const year = 2000 + n
    const text = await getWikitext(`${ord(n)} Game Developers Choice Awards`)
    if (!text) { console.log(`[gdc] ${year}: page missing`); continue }
    const from = text.search(/==\s*Winners/)
    const cats = toCategories(parseHeadedBullets(text.slice(from)))
    console.log(`[gdc] ${year}: ${cats.length} categories (nominees)`)
    for (const c of cats) add(year, c)
  }

  // 2001-2016: winners only, from the main page lists (game year + 1 = ceremony year)
  const main = await getWikitext('Game Developers Choice Awards')
  const { groupOf } = await import('../groups.mjs')
  for (const e of parseMainPage(main)) {
    const year = e.gameYear + 1
    if (year > 2016 || SKIP.test(e.name)) continue
    const g = groupOf(e.name)
    for (const w of e.winners) {
      if (!w.title) continue
      add(year, { name: e.name, group: g.id, winner: { title: w.title, wiki: w.wiki }, nominees: [] })
    }
  }

  const years = [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, categories]) => ({ year, categories }))
  for (const y of years) console.log(`[gdc] ${y.year}: total ${y.categories.length}`)
  return { years, meta: {} }
}
