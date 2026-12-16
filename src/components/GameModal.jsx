import { motion, AnimatePresence } from 'framer-motion'
import Cover from './Cover.jsx'
import { groupColor, groupLabels } from '../lib/data.js'

export default function GameModal({ show, gameId, onClose, onYear }) {
  const g = gameId ? show.gameById.get(gameId) : null
  const byYear = g
    ? [...g.entries].sort((a, b) => a.year - b.year || Number(b.won) - Number(a.won)).reduce((acc, e) => {
        ;(acc[e.year] ||= []).push(e)
        return acc
      }, {})
    : {}
  return (
    <AnimatePresence>
      {g && (
        <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="modal"
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.97, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            {g.cover && <div className="modal-glow" style={{ backgroundImage: `url(${g.cover})` }} />}
            <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
            <div className="modal-head">
              <Cover title={g.title} src={g.cover} className="modal-cover" />
              <div>
                <p className="eyebrow">{show.short} · {g.firstYear === g.lastYear ? g.firstYear : `${g.firstYear} – ${g.lastYear}`}</p>
                <h2>{g.title}</h2>
                <div className="badges">
                  <span className="badge gold">🏆 {g.wins} {g.wins === 1 ? 'win' : 'wins'}</span>
                  {show.hasNominees && <span className="badge">★ {g.noms} {g.noms === 1 ? 'nomination' : 'nominations'}</span>}
                </div>
              </div>
            </div>
            <div className="modal-body">
              {Object.entries(byYear).map(([year, list]) => (
                <div key={year} className="m-year">
                  <button className="m-year-label" onClick={() => onYear(Number(year))}>{year}</button>
                  <div className="m-cats">
                    {list.map((e, i) => (
                      <span key={i} className={`m-cat ${e.won ? 'won' : ''}`} style={{ '--c': groupColor(e.group) }}>
                        {e.won ? '🏆' : '•'} {e.cat}
                        <i>{groupLabels[e.group]}</i>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
