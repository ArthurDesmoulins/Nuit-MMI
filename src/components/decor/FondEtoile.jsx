import { useMemo } from 'react'
import { rng } from '../../lib/aleatoire.js'

/** Ciel étoilé (poussière grise de la maquette). Se place dans un parent `relative`. */
export default function FondEtoile({ nombre = 260, graine = 7, className = '', style }) {
  const etoiles = useMemo(() => {
    const r = rng(graine)
    return Array.from({ length: nombre }, () => ({ x: r() * 1440, y: r() * 900, t: r() < 0.08 ? 2.6 : 0.6 + r() * 1.2, o: 0.35 + r() * 0.55 }))
  }, [nombre, graine])

  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} style={style} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      {etoiles.map((e, i) => (
        <rect key={i} x={e.x} y={e.y} width={e.t} height={e.t} fill="#cfd0dc" opacity={e.o} transform={`rotate(45 ${e.x} ${e.y})`} />
      ))}
    </svg>
  )
}
