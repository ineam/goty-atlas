import { toCategories, stripMarkup, slugKey, gameId } from '../lib/common.mjs'
import { groupOf } from '../groups.mjs'

const BROWSER = { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' } }

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&#0?39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, ' ')
    .trim()

/** 1me.com lists every nominee per category for 2012-2025: <h3>category</h3><ul><li><a>game</a> [Winner badge]</li>… */
async function fromOneMe(year) {
  const r = await fetch(`https://1me.com/awards/golden-joystick-awards-${year}`, BROWSER)
  if (!r.ok) return null
  const html = await r.text()
  const blocks = html.split('<h3 class="text-sm font-black text-ink">').slice(1)
  const cats = []
  for (const b of blocks) {
    const name = decode(b.split('</h3>')[0])
    const ul = b.split('</ul>')[0]
    const items = []
    for (const m of ul.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
      const li = m[1]
      const a = li.match(/<a[^>]*>([\s\S]*?)<\/a>/)
      const title = decode(a ? a[1] : li.replace(/<span[\s\S]*?<\/span>/g, ''))
      if (!title) continue
      items.push({ title, wiki: null, winner: /title="Won /.test(li) })
    }
    if (name && items.length) cats.push({ name, items })
  }
  return cats
}

/** Pulls headings/lists out of an article page (used for the 2026 nomination list). */
async function textLines(url) {
  const r = await fetch(url, BROWSER)
  if (!r.ok) return null
  const html = await r.text()
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<\/(p|li|h\d|div|br|tr|td)>/gi, '\n')
    .split('\n')
    .map(decode)
    .map((l) => l.replace(/:$/, '').trim())
    .filter(Boolean)
}

const norm = (s) => slugKey(s.replace(/\s*\(.*?\)\s*/g, ' '))
const catKey = (name) => {
  const q = (name.match(/nintendo|playstation|xbox|\bpc\b|console|mobile|handheld|portable|self.published|\bvr\b|early access|esports|e-sports/i) || [''])[0].toLowerCase()
  return groupOf(name).id + '|' + q
}
const approx = (a, b) => {
  const x = gameId(a)
  const y = gameId(b)
  return x === y || x.startsWith(y + '-') || y.startsWith(x + '-')
}

/** Re-uses a known title/wiki link (from Wikipedia) when the same game appears in the nominee source. */
function reuse(known, item) {
  const hit = known.get(gameId(item.title))
  return hit ? { title: hit.title, wiki: hit.wiki } : { title: item.title, wiki: null }
}

export async function enrichGoldenJoystick(years) {
  const byYear = new Map(years.map((y) => [y.year, y]))

  // 2012-2025: complete nominee lists from 1me.com (except years where Wikipedia already has a nominee page).
  // Wikipedia winners stay authoritative; 1me only supplies the nominees.
  for (let year = 2012; year <= 2025; year++) {
    const y = byYear.get(year)
    if (!y || y.categories.some((c) => c.nominees.length)) continue
    const raw = await fromOneMe(year)
    if (!raw) { console.log(`[goldenjoystick] ${year}: 1me unavailable`); continue }
    const cats = toCategories(raw)
    if (cats.length < 6) { console.log(`[goldenjoystick] ${year}: 1me gave only ${cats.length} categories, skipped`); continue }

    const known = new Map()
    for (const c of y.categories) known.set(gameId(c.winner.title), c.winner)
    const used = new Set()
    let matched = 0
    let mismatch = 0
    for (const c of y.categories) {
      const m =
        cats.find((x) => !used.has(x) && norm(x.name) === norm(c.name)) ??
        cats.find((x) => !used.has(x) && catKey(x.name) === catKey(c.name) && catKey(c.name).split('|')[0] !== 'other')
      if (!m) continue
      used.add(m)
      matched++
      if (!approx(m.winner.title, c.winner.title)) mismatch++
      const seen = new Set()
      c.nominees = [m.winner, ...m.nominees]
        .filter((n) => !approx(n.title, c.winner.title))
        .map((n) => reuse(known, n))
        .filter((n) => !seen.has(gameId(n.title)) && seen.add(gameId(n.title)))
    }
    // categories that only the nominee source has
    for (const m of cats) {
      if (used.has(m)) continue
      y.categories.push({ ...m, winner: reuse(known, m.winner), nominees: m.nominees.map((n) => reuse(known, n)) })
    }
    console.log(`[goldenjoystick] ${year}: nominees for ${matched}/${y.categories.length} categories (1me), winner differences: ${mismatch}`)
  }

  // 2026: nominations article on GamesRadar
  const y26 = byYear.get(2026)
  if (y26 && !y26.categories.some((c) => c.nominees.length)) {
    const lines = await textLines('https://www.gamesradar.com/games/007-first-light-big-walk-and-resident-evil-requiem-lead-the-golden-joystick-awards-nominations')
    if (lines) {
      const headings = new Map(y26.categories.map((c) => [norm(c.name), c]))
      const aliases = { 'best audio design': 'best audio design', 'best game adaptation': 'best game adaptation' }
      const known = new Map(y26.categories.map((c) => [gameId(c.winner.title), c.winner]))
      let cur = null
      const lists = new Map()
      for (const l of lines) {
        if (/^best\s|\bof the year$|^studio of|choice award$/i.test(l) && !headings.has(norm(l))) { cur = null; continue }
        const h = headings.get(norm(l)) ?? headings.get(aliases[norm(l)] ?? '')
        if (h && l.length < 60) { cur = []; lists.set(h, cur); continue }
        if (!cur) continue
        if (l.length > 70 || /image credit|weekly digests|newsletter|vote|read more|©|^categories$|^pc gaming$/i.test(l)) { if (cur.length) cur = null; continue }
        if (cur.length < 14) cur.push(l)
      }
      let filled = 0
      for (const [c, items] of lists) {
        const ids = items.map(gameId)
        if (!ids.includes(gameId(c.winner.title))) continue
        c.nominees = items.filter((t) => gameId(t) !== gameId(c.winner.title)).map((t) => ({ title: t, wiki: null }))
        filled++
      }
      console.log(`[goldenjoystick] 2026: nominees added to ${filled}/${y26.categories.length} categories`)
    }
  }
  return years
}
