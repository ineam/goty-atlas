import { motion, AnimatePresence } from 'framer-motion'
import Cover from './Cover.jsx'
import { groupColor } from '../lib/data.js'
import { useI18n } from '../i18n/index.jsx'

export default function GameModal({ show, gameId, onClose, onYear }) {
  const { t } = useI18n()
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
            <button className="modal-close" onClick={onClose} aria-label={t('modal.close')}>✕</button>
            <div className="modal-head">
              <Cover title={g.title} src={g.cover} className="modal-cover" />
              <div>
                <p className="eyebrow">{t(`show.${show.id}.short`)} · {g.firstYear === g.lastYear ? g.firstYear : `${g.firstYear} – ${g.lastYear}`}</p>
                <h2>{g.title}</h2>
                <div className="badges">
                  <span className="badge gold">🏆 {t('modal.wins', { count: g.wins })}</span>
                  {show.hasNominees && <span className="badge">★ {t('modal.noms', { count: g.noms })}</span>}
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
                        <i>{t(`group.${e.group}`)}</i>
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
