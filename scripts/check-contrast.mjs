import fs from 'node:fs'

// WCAG 2.x contrast audit of the theme palettes defined in src/styles.css
const css = fs.readFileSync('src/styles.css', 'utf8')

const hex = (h) => {
  h = h.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const lum = ([r, g, b]) => {
  const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const mix = (fg, bg, a) => fg.map((v, i) => Math.round(v * a + bg[i] * (1 - a)))

const block = (re) => {
  const m = css.match(re)
  if (!m) throw new Error('block not found: ' + re)
  return m[1]
}
const vars = (body) => Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))

const dark = vars(block(/:root \{([\s\S]*?)\n\}/))
const light = { ...dark, ...vars(block(/:root\[data-theme='light'\] \{([\s\S]*?)\n\}/)) }
const lightGold = Object.fromEntries(
  [...css.matchAll(/:root\[data-theme='light'\] \[data-show='(\w+)'\][^{]*\{ --gold-text: (#[0-9a-f]{6}); \}/gi)].map((m) => [m[1], m[2]]),
)
const darkGold = Object.fromEntries([...css.matchAll(/\[data-show='(\w+)'\] \{[^}]*?--gold: (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]))
darkGold.tga ??= dark.gold

const rows = []
const check = (theme, what, fg, bg, min) => {
  const r = ratio(fg, bg)
  rows.push({ theme, what, ratio: r, min, ok: r >= min })
}

for (const [theme, v, golds] of [['dark', dark, darkGold], ['light', light, lightGold]]) {
  const bg = hex(v.bg)
  const panel = (() => {
    const m = v.panel.match(/rgba\(([\d, ]+),\s*([\d.]+)\)/)
    const [r, g, b] = m[1].split(',').map(Number)
    return mix([r, g, b], bg, Number(m[2]))
  })()
  for (const k of ['text', 'text-2', 'text-3', 'muted']) {
    check(theme, `--${k} on page`, hex(v[k]), bg, 4.5)
    check(theme, `--${k} on panel`, hex(v[k]), panel, 4.5)
  }
  for (const [show, g] of Object.entries(golds)) check(theme, `accent text "${show}" on page`, hex(g), bg, 4.5)
}

// light show cards / hero: pale wash (90% – 96% of the page colour) over the blurred cover, worst case = black photo
const lbg = hex(light.bg)
const washWorst = mix(lbg, [0, 0, 0], 0.9)
for (const k of ['text', 'text-2', 'muted']) check('light', `--${k} on show card (worst case)`, hex(light[k]), washWorst, 4.5)
for (const [show, g] of Object.entries(lightGold)) check('light', `accent text "${show}" on show card (worst case)`, hex(g), washWorst, 4.5)
const heroWorst = mix(lbg, [0, 0, 0], 0.78)
for (const k of ['text', 'text-2']) check('light', `--${k} on hero (worst case)`, hex(light[k]), heroWorst, 4.5)

let bad = 0
for (const r of rows) {
  if (!r.ok) bad++
  console.log(`${r.ok ? '✓' : '✗'} ${r.theme.padEnd(5)} ${r.ratio.toFixed(2).padStart(5)}:1 (≥ ${r.min})  ${r.what}`)
}
console.log(bad ? `\n${bad} contrast problem(s)` : `\nall ${rows.length} contrast checks passed ✓`)
process.exit(bad ? 1 : 0)
