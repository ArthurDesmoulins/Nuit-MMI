// Bande jaune penchée qui défile en boucle (« CRÉER ✦ SANS DORMIR ✦ 24 HEURES… »).
const MOTS = ['Créer', 'Sans dormir', '24 heures', 'En équipe', 'Du brief au pitch']

export default function Bandeau({ className = '', rotation = -2 }) {
  const suite = [...MOTS, ...MOTS, ...MOTS]
  return (
    <div className={`relative -mx-[5vw] overflow-hidden bg-jaune py-2.5 text-nuit ${className}`} style={{ transform: `rotate(${rotation}deg)` }} aria-hidden="true">
      <div className="flex w-max animate-defile">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {suite.map((m, i) => (
              <span key={i} className="flex items-center gap-6 pr-6 font-titre text-sm font-bold whitespace-nowrap uppercase md:text-base">
                <span>✦</span>
                {m}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
