import { getWikitext, parseWinnerTable, parseBulletTables, toCategories, parseGameCell, stripMarkup } from '../lib/common.mjs'

const gotyName = (year) => (year >= 2005 ? 'Ultimate Game of the Year' : 'Game of the Year')

export default async function goldenJoystick() {
  const main = await getWikitext('Golden Joystick Awards')
  const end = main.indexOf('\n== References')
  const re = /^===\s*(?:\[\[[^\]|]*\|)?(\d{4})[^\n]*$/gm
  const idx = []
  let m
  while ((m = re.exec(main))) idx.push([Number(m[1]), m.index])

  // Game of the Year by year, from the summary table
  const gotyByYear = new Map()
  const gotyPage = (await getWikitext('Golden Joystick Award for Game of the Year')) || ''
  const winnersTable = gotyPage.slice(gotyPage.indexOf('{|'))
  for (const row of winnersTable.split(/\n\|-/)) {
    const lines = row.split('\n').filter((l) => /^[|!]/.test(l))
    const head = lines.find((l) => l.startsWith('!') && /\d{4}/.test(l))
    const cell = lines.find((l) => l.startsWith('|') && !/^\|[}+-]/.test(l))
    if (!head || !cell) continue
    const year = Number(head.match(/\d{4}/)[0])
    const g = parseGameCell(cell.slice(1).trim())
    if (g.title) gotyByYear.set(year, g)
  }

  const years = []
  for (let i = 0; i < idx.length; i++) {
    const [year, a] = idx[i]
    const b = i + 1 < idx.length ? idx[i + 1][1] : end
    const sec = main.slice(a, b)
    const rows = parseWinnerTable(sec)
    const cats = toCategories(
      rows.map((r) => ({ name: r.name, items: [{ ...r.winner, winner: true }] })),
    )
    years.push({ year, categories: cats })
  }

  // Years that have a dedicated page with full nominee lists
  for (const y of years) {
    const text = await getWikitext(`${y.year} Golden Joystick Awards`)
    if (!text || text.length < 3000) continue
    const full = toCategories(parseBulletTables(text.slice(text.indexOf('{|'))))
    if (full.length >= 5) {
      console.log(`[goldenjoystick] ${y.year}: nominees page (${full.length} categories)`)
      y.categories = full
    }
  }

  for (const y of years) {
    if (!y.categories.some((c) => c.group === 'goty') && gotyByYear.has(y.year)) {
      const g = gotyByYear.get(y.year)
      y.categories.unshift({
        name: gotyName(y.year), group: 'goty', winner: { title: g.title, wiki: g.wiki }, nominees: [],
      })
    }
    console.log(`[goldenjoystick] ${y.year}: ${y.categories.length} categories`)
  }
  const out = years.filter((y) => y.categories.length)
  await (await import('./gj-nominees.mjs')).enrichGoldenJoystick(out)
  return { years: out, meta: { winnersOnlyYears: true } }
}
