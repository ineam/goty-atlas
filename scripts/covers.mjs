import fs from 'node:fs'
import path from 'node:path'
import { words } from './lib/cover-quality.mjs'

const UA = { 'User-Agent': 'GameAwardsExplorer/1.0 (personal project)' }
const CACHE = path.resolve('scripts/.cache.json')
export const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : { search: {}, files: {} }
export const saveCache = () => fs.writeFileSync(CACHE, JSON.stringify(cache))

const slugKey = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const squashWords = (t) => words(t).join('')

export async function api(params) {
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', origin: '*', ...params })
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { headers: UA })
      if (r.ok) return await r.json()
    } catch {}
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)))
  }
  return null
}

export async function pool(items, size, fn) {
  let i = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const k = i++
        await fn(items[k], k)
      }
    }),
  )
}

export async function searchTitle(title) {
  if (title in cache.search) return cache.search[title]
  const j = await api({ action: 'query', list: 'search', srsearch: title + ' video game', srlimit: '3', srnamespace: '0' })
  if (!j) return null
  const need = words(title.replace(/\s*\(.*?\)\s*/g, ' '))
  let found = null
  for (const p of j?.query?.search || []) {
    // every meaningful word AND number of the title must be in the article title ("Dark Souls II" ≠ "Dark Souls")
    const have = squashWords(p.title.replace(/\s*\(.*?\)\s*/g, ' '))
    if (need.length && need.every((w) => have.includes(w))) {
      found = p.title
      break
    }
  }
  cache.search[title] = found
  return found
}

const imgRe = /\|\s*(?:image|cover|logo|poster)\s*=\s*([^\n|]+)/i
function fileFromWikitext(t) {
  const m = t.match(imgRe)
  if (!m) return null
  let f = m[1].trim().replace(/<!--.*?-->/g, '').replace(/^\[\[/, '').replace(/\]\]$/, '')
  f = f.replace(/^(?:File|Image):/i, '').split('|')[0].trim()
  return f && /\.(jpe?g|png|gif|webp|svg)$/i.test(f) ? f : null
}

export async function coversByTitles(titles) {
  cache.articles ||= {}
  for (const size of [10, 4, 1]) {
    const todo = titles.filter((t) => !(t in cache.articles))
    if (!todo.length) break
    console.log(`  pass size=${size}: ${todo.length} articles to resolve`)
    const batches = []
    for (let i = 0; i < todo.length; i += size) batches.push(todo.slice(i, i + size))
    let n = 0
    await pool(batches, 1, async (b) => {
      const j = await api({
        action: 'query', prop: 'pageimages|revisions', piprop: 'thumbnail', pithumbsize: '420',
        rvprop: 'content', rvslots: 'main', redirects: '1', titles: b.join('|'),
      })
      if (++n % 5 === 0) process.stdout.write(`\r  batch ${n}/${batches.length}`)
      if (!j?.query?.pages) return
      const map = new Map(b.map((t) => [t, t]))
      for (const x of j.query.normalized || []) map.set(x.from, x.to)
      for (const x of j.query.redirects || []) for (const [k, v] of map) if (v === x.from) map.set(k, x.to)
      const pages = new Map(Object.values(j.query.pages).map((p) => [p.title, p]))
      for (const [orig, fin] of map) {
        const p = pages.get(fin)
        if (!p) continue
        if (p.thumbnail) { cache.articles[orig] = { thumb: p.thumbnail.source }; continue }
        const slot = p.revisions?.[0]?.slots?.main
        if (!slot) continue
        cache.articles[orig] = { file: fileFromWikitext(slot['*'] || slot.content || '') }
      }
    })
    console.log()
    saveCache()
  }
  const files = [...new Set(titles.map((t) => cache.articles[t]?.file).filter(Boolean))].filter((f) => !(f in cache.files))
  const fb = []
  for (let i = 0; i < files.length; i += 40) fb.push(files.slice(i, i + 40))
  await pool(fb, 1, async (b) => {
    const j = await api({ action: 'query', prop: 'imageinfo', iiprop: 'url', iiurlwidth: '420', titles: b.map((f) => 'File:' + f).join('|') })
    if (!j) return
    const map = new Map(b.map((f) => ['File:' + f, f]))
    for (const x of j.query?.normalized || []) if (map.has(x.from)) map.set(x.to, map.get(x.from))
    for (const p of Object.values(j.query?.pages || {})) {
      const f = map.get(p.title)
      if (f) cache.files[f] = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || null
    }
    for (const f of b) if (!(f in cache.files)) cache.files[f] = null
  })
  saveCache()
  const out = new Map()
  for (const t of titles) {
    const a = cache.articles[t]
    out.set(t, a?.thumb || (a?.file ? cache.files[a.file] : null) || null)
  }
  const missing = titles.filter((t) => !(t in cache.articles))
  console.log(`  unresolved articles: ${missing.length}`, missing.slice(0, 8))
  return out
}

async function coversByTitlesOld(titles) {
  const toFile = new Map()
  const thumbs = new Map()
  const batches = []
  for (let i = 0; i < titles.length; i += 20) batches.push(titles.slice(i, i + 20))
  let n = 0
  await pool(batches, 1, async (b) => {
    const j = await api({
      action: 'query', prop: 'pageimages|revisions', piprop: 'thumbnail', pithumbsize: '420',
      rvprop: 'content', rvslots: 'main', redirects: '1', titles: b.join('|'),
    })
    n++
    process.stdout.write(`\r  articles ${n}/${batches.length}`)
    if (!j?.query) {
      console.log('\n  batch failed:', b[0])
      return
    }
    const map = new Map(b.map((t) => [t, t]))
    for (const x of j.query.normalized || []) map.set(x.from, x.to)
    for (const x of j.query.redirects || []) for (const [k, v] of map) if (v === x.from) map.set(k, x.to)
    const pages = new Map(Object.values(j.query.pages).map((p) => [p.title, p]))
    for (const [orig, fin] of map) {
      const p = pages.get(fin)
      if (!p) continue
      if (p.thumbnail) thumbs.set(orig, p.thumbnail.source)
      else {
        const slot = p.revisions?.[0]?.slots?.main
        const f = fileFromWikitext(slot?.['*'] || slot?.content || '')
        if (f) toFile.set(orig, f)
      }
    }
  })
  console.log()
  const files = [...new Set(toFile.values())].filter((f) => !(f in cache.files))
  const fb = []
  for (let i = 0; i < files.length; i += 40) fb.push(files.slice(i, i + 40))
  let m = 0
  await pool(fb, 1, async (b) => {
    const j = await api({ action: 'query', prop: 'imageinfo', iiprop: 'url', iiurlwidth: '420', titles: b.map((f) => 'File:' + f).join('|') })
    m++
    process.stdout.write(`\r  files ${m}/${fb.length}`)
    const map = new Map(b.map((f) => ['File:' + f, f]))
    for (const x of j?.query?.normalized || []) if (map.has(x.from)) map.set(x.to, map.get(x.from))
    for (const p of Object.values(j?.query?.pages || {})) {
      const f = map.get(p.title)
      if (f) cache.files[f] = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || null
    }
    if (j) for (const f of b) if (!(f in cache.files)) cache.files[f] = null
  })
  console.log()
  const result = new Map()
  for (const t of titles) result.set(t, thumbs.get(t) || (toFile.has(t) ? cache.files[toFile.get(t)] : null) || null)
  return result
}
