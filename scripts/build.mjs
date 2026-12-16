import fs from 'node:fs'
import { finalize } from './lib/common.mjs'

const SOURCES = {
  tga: () => import('./sources/tga.mjs'),
  goldenjoystick: () => import('./sources/goldenjoystick.mjs'),
  gdc: () => import('./sources/gdc.mjs'),
  steam: () => import('./sources/steam.mjs'),
}

const arg = process.argv[2] || 'all'
const ids = arg === 'all' ? Object.keys(SOURCES).filter((k) => fs.existsSync(`scripts/sources/${k}.mjs`)) : [arg]

for (const id of ids) {
  if (!SOURCES[id]) throw new Error('Unknown show ' + id)
  const mod = await SOURCES[id]()
  const { years, meta } = await mod.default()
  await finalize(id, years, meta)
}
