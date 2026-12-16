import fs from 'node:fs'

const dir = 'src/i18n'
const langs = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''))
const load = (l) => JSON.parse(fs.readFileSync(`${dir}/${l}.json`, 'utf8'))
const PLURAL = /_(zero|one|two|few|many|other)$/
const base = (k) => k.replace(PLURAL, '')
const holders = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(',')

const en = load('en')
const enBase = new Map()
for (const [k, v] of Object.entries(en)) enBase.set(base(k), [...(enBase.get(base(k)) || []), v])

let problems = 0
const fail = (msg) => { console.error('✗', msg); problems++ }

for (const l of langs) {
  if (l === 'en') continue
  const d = load(l)
  const bases = new Map()
  for (const [k, v] of Object.entries(d)) bases.set(base(k), [...(bases.get(base(k)) || []), v])
  for (const k of enBase.keys()) if (!bases.has(k)) fail(`${l}: missing key "${k}"`)
  for (const k of bases.keys()) if (!enBase.has(k)) fail(`${l}: unknown key "${k}"`)
  for (const [k, vals] of bases) {
    const ref = enBase.get(k)
    if (!ref) continue
    const want = holders(ref.join(' '))
    for (const v of vals) {
      const got = holders(v)
      // plural forms may drop {count} ("one" → "a single game"), anything else must match
      if (got !== want && !(want.split(',').includes('count') && got === want.split(',').filter((x) => x !== 'count').join(','))) {
        fail(`${l}: placeholders of "${k}" differ (${got || '∅'} vs ${want || '∅'})`)
      }
    }
    if (vals.some((v) => !v.trim())) fail(`${l}: empty value for "${k}"`)
  }
  // every group label must exist for every group id
  const groupIds = [...enBase.keys()].filter((k) => k.startsWith('group.'))
  if (!groupIds.every((k) => bases.has(k))) fail(`${l}: incomplete group labels`)
}

console.log(`${langs.length} languages checked (${enBase.size} keys each): ${problems ? problems + ' problem(s)' : 'all good ✓'}`)
process.exit(problems ? 1 : 0)
