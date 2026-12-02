import { useId } from 'react'
import { CORPS_FANTOME, DEGRADES, YEUX } from './formes.js'

export function Yeux({ regard = 6 }) {
  return (
    <g>
      {YEUX.map((o) => (
        <g key={o.cx}>
          <ellipse cx={o.cx} cy={o.cy} rx="23" ry="33" fill="#fff" />
          <ellipse cx={o.cx + regard} cy={o.cy + 2} rx="10" ry="19" fill="#2b3489" />
        </g>
      ))}
    </g>
  )
}

/**
 * Fantôme Pac-Man classique.
 * @param degrade  violet | rose | roseInverse | marine
 * @param renverse vagues en haut (fantômes « qui tombent » de la page programme)
 */
export default function Fantome({ degrade = 'violet', renverse = false, regard = 6, className = '', style }) {
  const id = useId()
  const [haut, bas] = DEGRADES[degrade] ?? DEGRADES.violet
  return (
    <svg viewBox="0 0 400 440" className={className} style={style} aria-hidden="true" data-fantome>
      <defs>
        <linearGradient id={id} x1="0" y1={renverse ? 1 : 0} x2="0" y2={renverse ? 0 : 1}>
          <stop offset="0" stopColor={haut} />
          <stop offset="1" stopColor={bas} />
        </linearGradient>
      </defs>
      <path d={CORPS_FANTOME} fill={`url(#${id})`} transform={renverse ? 'rotate(180 200 231)' : undefined} />
      <g transform={renverse ? 'translate(0 105)' : undefined}>
        <Yeux regard={regard} />
      </g>
    </svg>
  )
}
