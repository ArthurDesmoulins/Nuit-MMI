import { AnimatePresence, motion } from 'motion/react'
import { DEBUT_NUIT } from '../../config.js'
import { deuxChiffres, useCompteARebours } from '../../lib/useCompteARebours.js'

// Les 4 blocs découpés de la maquette (forme, couleurs, décalage vertical).
const BLOCS = [
  { cle: 'jours', label: 'jours', fond: 'bg-violet', texte: 'text-white', forme: 'polygon(14% 0, 100% 12%, 100% 100%, 0 96%)', decal: 'md:translate-y-2' },
  { cle: 'heures', label: 'heures', fond: 'bg-marine', texte: 'text-rose', forme: 'polygon(0 0, 100% 4%, 92% 100%, 14% 88%)', decal: 'md:-translate-y-3' },
  { cle: 'minutes', label: 'minutes', fond: 'bg-jaune', texte: 'text-marine', forme: 'polygon(0 0, 100% 6%, 76% 76%, 6% 100%)', decal: 'md:translate-y-5' },
  { cle: 'secondes', label: 'secondes', fond: 'bg-bleu', texte: 'text-jaune', forme: 'polygon(14% 14%, 100% 0, 100% 100%, 0 100%)', decal: 'md:translate-y-3' },
]

function Chiffre({ valeur }) {
  // le nombre « tombe » à chaque changement
  return (
    <span className="relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={valeur}
          initial={{ y: '-70%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '70%', opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.3, 1.4, 0.5, 1] }}
          className="tabular-nums"
        >
          {valeur}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Bande rose avec le compte à rebours jusqu'au début de la Nuit MMI. */
// cible : la date visée (par défaut le début de la Nuit MMI)
export default function CompteARebours({ className = '', penche = false, grand = false, cible = DEBUT_NUIT }) {
  const t = useCompteARebours(cible)
  return (
    <div
      className={`relative bg-rose ${grand ? 'py-12 md:py-20' : 'py-10 md:py-14'} ${penche ? 'chrono-penche' : ''} ${className}`}
      role="timer"
      aria-label={`${t.jours} jours, ${t.heures} heures, ${t.minutes} minutes et ${t.secondes} secondes avant la Nuit MMI`}
    >
      <div className={`conteneur grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-4 ${grand ? 'md:gap-10' : 'md:gap-8'}`} aria-hidden="true">
        {BLOCS.map((b) => (
          <div key={b.cle} className={`flex flex-col items-center ${b.decal}`}>
            <div
              className={`${b.fond} ${b.texte} flex aspect-[1.5] w-full items-center justify-center font-titre leading-none font-bold ${grand ? 'text-[clamp(3rem,12vw,10rem)]' : 'text-[clamp(2.6rem,10vw,7rem)]'}`}
              style={{ clipPath: b.forme }}
            >
              <Chiffre valeur={b.cle === 'jours' ? t.jours : deuxChiffres(t[b.cle])} />
            </div>
            <span className={`mt-2 font-titre font-bold text-white ${grand ? 'text-xl md:text-3xl' : 'text-lg md:text-2xl'}`}>{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
