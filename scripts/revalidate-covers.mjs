import fs from 'node:fs'
import { cache } from './covers.mjs'
import { words } from './lib/cover-quality.mjs'

const SHOWS = ['tga', 'goldenjoystick', 'gdc', 'steam']
const write = process.argv.includes('--write')
const data = Object.fromEntries(SHOWS.map((s) => [s, JSON.parse(fs.readFileSync(`src/data/${s}.json`, 'utf8'))]))
const items = function* (d) {
  for (const y of d.years) for (const c of y.categories) for (const it of [c.winner, ...c.nominees]) yield it
}

const strictOk = (title, article) => {
  const need = words(title.replace(/\s*\(.*?\)\s*/g, ' '))
  const have = words(article.replace(/\s*\(.*?\)\s*/g, ' ')).join('')
  return need.length > 0 && need.every((w) => have.includes(w))
}
const articleCover = (a) => {
  const e = cache.articles?.[a]
  return e?.thumb || (e?.file ? cache.files?.[e.file] : null) || null
}

// searches that picked an article which does not contain every word / number of the title
const bad = new Map() // title -> cover url produced by the wrong article
for (const [title, article] of Object.entries(cache.search || {})) {
  if (!article || strictOk(title, article)) continue
  const url = articleCover(article)
  if (url) bad.set(title, { article, url })
}

let dropped = 0
const list = []
for (const s of SHOWS) {
  for (const it of items(data[s])) {
    const b = bad.get(it.title)
    if (b && it.cover === b.url) {
      list.push(`${it.title}  ✗  ${b.article}`)
      if (write) it.cover = null
      dropped++
    }
  }
}
console.log(`${bad.size} searches matched the wrong article; ${dropped} covers came from them`)
console.log([...new Set(list)].slice(0, 60).join('\n'))
if (write) for (const s of SHOWS) fs.writeFileSync(`src/data/${s}.json`, JSON.stringify(data[s]))
