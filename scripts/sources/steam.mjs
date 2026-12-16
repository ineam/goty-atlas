import { getWikitext, parseBulletTables, toCategories } from '../lib/common.mjs'

// "The 'Labor of Love' Award" -> "Labor of Love"; community/GOTY markers are folded into the name
function cleanName(raw) {
  let n = raw.trim()
  const goty = /\(Game of the Year\)/i.test(n)
  n = n.replace(/\(Game of the Year\)/gi, '').replace(/\(community created\)/gi, '')
  n = n.replace(/\s+Award\s*$/i, '').replace(/^The\s+/i, '')
  n = n.replace(/^['"“‘]+|['"”’]+$/g, '').replace(/\s+Award\s*$/i, '').replace(/^The\s+/i, '').trim()
  n = n.replace(/^['"“‘]+|['"”’]+$/g, '').trim()
  return goty ? `Game of the Year (${n})` : n
}

export default async function steam() {
  const text = (await getWikitext('The Steam Awards')).replace(/\{\{efn\|name=GOTY\}\}/g, ' (Game of the Year)')
  const re = /^===\s*(\d{4})\s*===\s*$/gm
  const idx = []
  let m
  while ((m = re.exec(text))) idx.push([Number(m[1]), m.index])
  const end = text.search(/\n==\s*Notes/)
  const years = []
  for (let i = 0; i < idx.length; i++) {
    const [year, a] = idx[i]
    const sec = text.slice(a, i + 1 < idx.length ? idx[i + 1][1] : end)
    const raw = parseBulletTables(sec).map((c) => ({ ...c, name: c.name && cleanName(c.name) }))
    const categories = toCategories(raw)
    console.log(`[steam] ${year}: ${categories.length} categories`)
    years.push({ year, categories })
  }
  return { years, meta: {} }
}
