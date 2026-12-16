import { useEffect, useMemo, useState } from 'react'

const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

export default function Cover({ title, src, className = '', onClick }) {
  const [tries, setTries] = useState(0)
  const failed = tries > 1
  useEffect(() => setTries(0), [src])
  const url = src && tries === 1 ? src.split('?')[0] : src
  const bg = useMemo(() => {
    const h = hash(title) % 360
    return `linear-gradient(145deg, hsl(${h} 55% 28%), hsl(${(h + 50) % 360} 60% 14%))`
  }, [title])
  const initials = title
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return (
    <div className={`cover ${className}`} style={{ background: bg }} onClick={onClick}>
      {url && !failed ? (
        <img src={url} alt={title} loading="lazy" onError={() => setTries((n) => n + 1)} />
      ) : (
        <span className="cover-fallback">{initials}</span>
      )}
    </div>
  )
}
