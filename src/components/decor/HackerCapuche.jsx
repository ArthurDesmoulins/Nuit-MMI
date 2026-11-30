import { useId } from 'react'
import { CAPUCHE, ORDI, VISAGE } from './formes.js'
import { Yeux } from './Fantome.jsx'

export function DegradeCapuche({ id }) {
  return (
    <defs>
      <linearGradient id={id} x1="0.3" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#f8f08a" />
        <stop offset="0.22" stopColor="#e8a5cb" />
        <stop offset="0.5" stopColor="#5e509c" />
        <stop offset="1" stopColor="#2b2c66" />
      </linearGradient>
      <radialGradient id={`${id}-v`} cx="0.5" cy="0.45" r="0.6">
        <stop offset="0.6" stopColor="#000" />
        <stop offset="1" stopColor="#0b0c1d" />
      </radialGradient>
    </defs>
  )
}

/**
 * Le hacker : fantôme à capuche.
 * @param avecOrdi  ordinateur devant lui (intro)
 * @param mains     deux petites mains posées sur un bord (page de validation)
 */
export default function HackerCapuche({ avecOrdi = true, mains = false, className = '', style }) {
  const id = useId()
  return (
    <svg viewBox="0 0 400 440" className={className} style={style} aria-hidden="true" overflow="visible">
      <DegradeCapuche id={id} />
      <path d={CAPUCHE} fill={`url(#${id})`} />
      <path d={VISAGE} fill={`url(#${id}-v)`} />
      <Yeux />
      {avecOrdi && (
        <path d={ORDI} fill="#23214a" />
      )}
      {mains && (
        <g>
          <rect x="70" y="300" width="58" height="80" rx="26" fill="#3a3477" />
          <rect x="272" y="300" width="58" height="80" rx="26" fill="#c99ad0" />
        </g>
      )}
    </svg>
  )
}
