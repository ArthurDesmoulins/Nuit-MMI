import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Fantome from './Fantome.jsx'
import { opaciteNav } from '../layout/visibiliteNav.js'

const DEGRADES = ['violet', 'rose', 'roseInverse', 'marine']
const hasard = (min, max) => min + Math.random() * (max - min)

function nouveauPassage(n) {
  const versDroite = Math.random() > 0.5
  const yDepart = hasard(10, 75)
  const yArrivee = Math.min(85, Math.max(5, yDepart + hasard(-30, 30)))
  const ondule = hasard(4, 9)
  return {
    id: n,
    versDroite,
    degrade: DEGRADES[n % DEGRADES.length],
    taille: hasard(90, 170),
    duree: hasard(7, 11),
    // trajet en vw / vh : il entre d'un côté, ondule et ressort de l'autre
    x: versDroite ? ['-25vw', '30vw', '70vw', '125vw'] : ['125vw', '70vw', '30vw', '-25vw'],
    y: [`${yDepart}vh`, `${yDepart - ondule}vh`, `${yArrivee + ondule}vh`, `${yArrivee}vh`],
    rot: versDroite ? [8, -6, 10, -4] : [-8, 6, -10, 4],
  }
}

/**
 * De temps en temps, un fantôme traverse l'écran devant le contenu, le temps de le traverser.
 * Couche fixe, ne bloque jamais les clics. Rien pendant l'intro (nav cachée).
 */
export default function FantomesDePassage() {
  const reduit = useReducedMotion()
  const [passage, setPassage] = useState(null)
  const [n, setN] = useState(0)

  useEffect(() => {
    if (reduit || passage) return
    const t = setTimeout(
      () => {
        if (opaciteNav.get() < 0.5 || document.hidden) {
          setN((k) => k + 1) // on réessaie plus tard
          return
        }
        setPassage(nouveauPassage(n))
      },
      n === 0 ? hasard(2500, 4500) : hasard(6000, 12000),
    )
    return () => clearTimeout(t)
  }, [reduit, passage, n])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <AnimatePresence>
        {passage && (
          <motion.div
            key={passage.id}
            className="absolute top-0 left-0"
            style={{ width: passage.taille, marginLeft: -passage.taille / 2, marginTop: -passage.taille / 2 }}
            initial={{ x: passage.x[0], y: passage.y[0] }}
            animate={{ x: passage.x, y: passage.y, rotate: passage.rot }}
            transition={{ duration: passage.duree, ease: 'linear' }}
            onAnimationComplete={() => {
              setPassage(null)
              setN((k) => k + 1)
            }}
          >
            <Fantome degrade={passage.degrade} regard={passage.versDroite ? 7 : -7} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
