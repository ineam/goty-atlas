import data2026 from '../data-2026.mjs'
import { getWikitext, parseBulletTables, toCategories } from '../lib/common.mjs'
import { groupOf } from '../groups.mjs'

function parseYear(text) {
  let start = text.search(/====?\s*Video games/)
  if (start < 0) start = text.search(/===\s*Awards/)
  if (start < 0) start = 0
  const rest = text.slice(start)
  const endRel = rest.search(/\n==+\s*(Multiple awards|Presenters|Performers|Ceremony|Reception|Notes)/)
  const region = endRel > 0 ? rest.slice(0, endRel) : rest
  return toCategories(parseBulletTables(region))
}

export default async function tga() {
  const years = []
  for (let y = 2014; y <= 2025; y++) {
    const cats = parseYear(await getWikitext(`The Game Awards ${y}`))
    console.log(`[tga] ${y}: ${cats.length} categories`)
    years.push({ year: y, categories: cats })
  }
  years.push({
    year: 2026,
    categories: data2026.map(([name, w, noms]) => ({
      name,
      group: groupOf(name).id,
      winner: { title: w, wiki: null },
      nominees: noms.filter((n) => n !== w).map((t) => ({ title: t, wiki: null })),
    })),
  })
  return { years, meta: {} }
}
