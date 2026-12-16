const STOP = new Set(['the', 'of', 'and', 'a', 'an', 'for', 'to', 'in', 'on'])
const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10', xi: '11', xii: '12', xiii: '13', xiv: '14', xv: '15', xvi: '16' }
const JUNK = /(logo|poster|movie|film|montage|portrait|screenshot|trailer|collage|banner|wordmark|cropped|album|\.svg)/i

const clean = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')

export const words = (s) =>
  clean(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => ROMAN[w] ?? w)
    .filter((w) => !STOP.has(w))

export const fileName = (url) => {
  try {
    const p = decodeURIComponent(url.split('?')[0].split('/').pop() || '')
    return p.replace(/^\d+px-/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ')
  } catch {
    return ''
  }
}

const squash = (s) => clean(s).replace(/[^a-z0-9]/g, '')
const numberRuns = (s) =>
  new Set(
    clean(s)
      .split(/[^a-z0-9]+/)
      .map((w) => ROMAN[w] ?? w)
      .flatMap((w) => (w.match(/\d+/g) || []))
      .filter((n) => n.length <= 2),
  )

/** Logos, wordmarks, portraits… that are not cover art (unless the title itself says so). */
export const looksLikeJunk = (title, url) => {
  const raw = decodeURIComponent((url.split('?')[0].split('/').pop() || '').replace(/^\d+px-/, ''))
  return JUNK.test(raw) && !JUNK.test(title)
}

/** 0..1 — how plausible is it that this image is the cover of this game? */
export function coverScore(title, url) {
  if (!url) return 0
  // store art is matched by game name before it is ever saved
  if (/steamstatic\.com|mzstatic\.com/.test(url)) return 0.8
  const t = words(title)
  const rawFile = decodeURIComponent((url.split('?')[0].split('/').pop() || '').replace(/^\d+px-/, ''))
  const f = squash(fileName(url))
  if (!t.length || !f) return 0.5

  const tNums = t.filter((w) => /^\d{1,2}$/.test(w))
  const tWords = t.filter((w) => !/^\d{1,2}$/.test(w))
  const hit = tWords.filter((w) => f.includes(w)).length
  let score = tWords.length ? hit / tWords.length : 0.5

  const fNums = numberRuns(rawFile)
  if (tNums.some((n) => !fNums.has(n))) score -= 0.6 // wanted "4" but the file says something else
  else if (tNums.length) score += 0.1
  if ([...fNums].some((n) => !tNums.includes(n))) score -= 0.35 // the file has a number the title does not

  // "CS2_Cover_Art" for "Counter-Strike 2", "Hw2_coverart" for "Halo Wars 2"
  const initials = tWords.map((w) => w[0]).join('')
  if (initials.length >= 2 && f.startsWith(initials) && hit < tWords.length) score += 0.4

  if (JUNK.test(rawFile) && !JUNK.test(title)) score -= 0.4
  return Math.max(0, Math.min(1, score))
}

/** Picks one cover out of several candidates for the same game. */
export function pickCover(title, candidates) {
  // candidates: Map<url, count>
  let best = null
  for (const [url, count] of candidates) {
    const s = coverScore(title, url)
    if (!best || s > best.score + 0.001 || (Math.abs(s - best.score) <= 0.001 && count > best.count)) best = { url, score: s, count }
  }
  return best
}
