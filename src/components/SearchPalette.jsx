import { useEffect, useMemo, useRef, useState } from 'react'
import Cover from './Cover.jsx'
import { crossGames } from '../lib/compare.js'
import { useI18n } from '../i18n/index.jsx'

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const INDEX = crossGames.map((g) => ({ ...g, key: norm(g.title) }))

/** Show where a game won most (then appeared most), used when a result is opened. */
export const bestShow = (g) =>
  [...g.showIds].sort((a, b) => g.byShow[b].wins - g.byShow[a].wins || g.byShow[b].noms - g.byShow[a].noms)[0]

export default function SearchPalette({ open, onClose, onPick }) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const [cur, setCur] = useState(0)
  const input = useRef(null)

  useEffect(() => {
    if (open) {
      setQ('')
      setCur(0)
      setTimeout(() => input.current?.focus(), 0)
    }
  }, [open])

  const results = useMemo(() => {
    const k = norm(q.trim())
    if (!k) return []
    const words = k.split(/\s+/)
    return INDEX.filter((g) => words.every((w) => g.key.includes(w)))
      .sort((a, b) => Number(b.key.startsWith(k)) - Number(a.key.startsWith(k)) || b.wins - a.wins || b.noms - a.noms)
      .slice(0, 12)
  }, [q])

  if (!open) return null
  const pick = (g) => g && onPick(bestShow(g), g.id)

  const onKey = (e) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') { e.preventDefault(); setCur((c) => Math.min(c + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCur((c) => Math.max(c - 1, 0)) }
    else if (e.key === 'Enter') pick(results[cur])
  }

  return (
    <div className="modal-back pal-back" onClick={onClose}>
      <div className="pal" role="dialog" aria-label={t('search.open')} onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <input
          ref={input}
          className="pal-input"
          placeholder={t('search.palette')}
          value={q}
          onChange={(e) => { setQ(e.target.value); setCur(0) }}
        />
        <ul className="pal-list">
          {results.map((g, i) => (
            <li key={g.id}>
              <button className={`pal-item ${i === cur ? 'on' : ''}`} onMouseEnter={() => setCur(i)} onClick={() => pick(g)}>
                <Cover title={g.title} src={g.cover} />
                <span className="pal-title">{g.title}</span>
                <span className="pal-shows">{g.showIds.map((id) => t(`show.${id}.short`)).join(' · ')}</span>
              </button>
            </li>
          ))}
          {q.trim() && !results.length && <li className="pal-empty">{t('search.empty')}</li>}
        </ul>
      </div>
    </div>
  )
}
