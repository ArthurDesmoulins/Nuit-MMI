import LogoNuitMMI from '../ui/LogoNuitMMI.jsx'
import { glitch } from '../../lib/glitch.js'

// Effets « site piraté » de la page du code. Tout est en CSS (voir index.css, section Glitch) :
// de courtes salves sur des cycles de durées différentes, coupées si « animations réduites ».

/** Logo Nuit MMI qui bugue : deux copies colorées décalées par tranches + secousses. */
export function LogoGlitch({ className = '' }) {
  return (
    <div className={className}>
      <div className="relative">
        <LogoNuitMMI className="glitch-saccade relative w-full text-white" style={glitch(2.3, 0.3)} titre="Nuit MMI 2027 — site piraté" />
        <LogoNuitMMI aria-hidden className="glitch-tranche-a absolute inset-0 w-full text-rose" style={glitch(2.3, 0.3)} />
        <LogoNuitMMI aria-hidden className="glitch-tranche-b absolute inset-0 w-full text-jaune" style={glitch(3.1, 0.7)} />
      </div>
    </div>
  )
}

// Bandes de couleur qui sautent (mix-blend : elles « cassent » ce qui est dessous)
const BANDES = [
  { top: '12%', h: '6%', c: 'bg-rose', duree: 2.6, premiere: 0.5 },
  { top: '37%', h: '3%', c: 'bg-jaune', duree: 3.4, premiere: 1.1 },
  { top: '58%', h: '9%', c: 'bg-bleu', duree: 2.9, premiere: 0.8 },
  { top: '81%', h: '4%', c: 'bg-violet', duree: 3.8, premiere: 1.4 },
]

/** Bandes de glitch à poser dans un parent `relative` (cartes, fond). */
export function BandesGlitch({ decalage = 0, className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {BANDES.map((b, i) => (
        <span
          key={i}
          className={`glitch-bande absolute inset-x-0 ${b.c} opacity-0 mix-blend-difference`}
          style={{ top: b.top, height: b.h, ...glitch(b.duree, b.premiere + decalage) }}
        />
      ))}
    </div>
  )
}

/** Fond de la page piratée : lignes de balayage, barre lumineuse qui descend, bandes qui sautent. */
export function FondGlitch() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* lignes de balayage fines */}
      <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 4px)' }} />
      {/* barre claire qui descend */}
      <div className="glitch-balayage absolute inset-x-0 top-0 h-[18vh]" style={{ background: 'linear-gradient(transparent, rgba(232,165,203,0.06), transparent)' }} />
      <BandesGlitch decalage={0.4} className="opacity-60" />
    </div>
  )
}
