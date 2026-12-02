import { motion, useMotionValue, useTransform } from 'motion/react'
import FondEtoile from '../decor/FondEtoile.jsx'
import FondPacman from '../decor/FondPacman.jsx'
import Fantome from '../decor/Fantome.jsx'
import Bandeau from '../ui/Bandeau.jsx'
import LogoNuitMMI from '../ui/LogoNuitMMI.jsx'
import { FANTOMES_HERO, SLOT_PRINCIPAL } from '../../data/fantomesHero.js'


/**
 * Le fantôme « avance vers l'avant » : il grossit en se penchant vers nous (comme s'il venait vers l'écran),
 * puis recule doucement. Chaque fantôme a son propre rythme (décalage).
 */
// Étapes d'un cycle (loin → approche en se penchant → recule). La 1re étape est répétée à la fin.
const ETAPES = {
  scale: [0.82, 0.95, 1.35, 1.12],
  rotate: [-7, 3, -4, 6],
  rotateX: [10, 2, -14, -4], // se penche vers l'avant quand il approche
  y: [0, -10, 25, 10],
}
// décale le cycle de `n` étapes pour que les fantômes n'approchent pas tous en même temps
const cycle = (valeurs, n, plus = 0) => {
  const v = valeurs.map((_, i) => valeurs[(i + n) % valeurs.length] + plus)
  return [...v, v[0]]
}

function Approche({ duree, decalage = 0, rot = 0, children }) {
  return (
    <motion.div
      style={{ transformPerspective: 900 }}
      animate={{
        scale: cycle(ETAPES.scale, decalage),
        rotate: cycle(ETAPES.rotate, decalage, rot),
        rotateX: cycle(ETAPES.rotateX, decalage),
        y: cycle(ETAPES.y, decalage),
      }}
      transition={{ duration: duree, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}

function FantomeHero({ f, progress, index }) {
  const opacite = useTransform(progress, [0.6, 0.85], [0, 1])
  const x = useTransform(progress, [0.6, 0.9], [`${f.entree[0]}vw`, '0vw'])
  const y = useTransform(progress, [0.6, 0.9], [`${f.entree[1]}vh`, '0vh'])
  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${f.left}%`, top: `${f.top}%`, width: `${f.taille}vmin`, opacity: opacite, x, y }}
    >
      {/* dérive lente dans l'écran (les fantômes « se déplacent ») */}
      <motion.div animate={{ x: [0, f.derive[0] * 3, -f.derive[0] * 1.5, 0], y: [0, f.derive[1] * 2.5, f.derive[1] * 1.2, 0] }} transition={{ duration: f.duree * 1.6, repeat: Infinity, ease: 'easeInOut' }}>
        <Approche duree={f.duree * 1.3} decalage={index} rot={f.rot}>
          <div className="animate-flotte" style={{ animationDuration: `${f.duree / 2}s` }}>
            <Fantome degrade={f.degrade} regard={f.regard} />
          </div>
        </Approche>
      </motion.div>
    </motion.div>
  )
}

/**
 * Le décor du hero : étoiles, labyrinthe + Pac-Man, fantômes en mouvement, bandeau.
 * @param progress   (optionnel) avancée de l'intro 0 → 1. Sans lui, tout est affiché.
 * @param principal  le fantôme principal (fourni par l'intro), sinon un fantôme classique
 */
export default function HeroScene({ progress, principal }) {
  const defaut = useMotionValue(1)
  const p = progress ?? defaut
  const opaciteDecor = useTransform(p, [0.5, 0.8], [0.35, 1])
  const bandeauY = useTransform(p, [0.75, 0.92], ['150%', '0%'])
  const bandeauOp = useTransform(p, [0.75, 0.85], [0, 1])
  // le logo arrive à la fin de l'intro, une fois le hero en place (toujours visible sans intro)
  const logoOp = useTransform(p, [0.84, 0.96], [0, 1])
  const logoEchelle = useTransform(p, [0.84, 0.96], [0.85, 1])

  return (
    <div className="relative h-svh w-full overflow-hidden bg-nuit">
      <FondEtoile />
      <motion.div className="absolute inset-0" style={{ opacity: opaciteDecor }}>
        <FondPacman variante="hero" />
      </motion.div>

      {FANTOMES_HERO.map((f, i) => (
        <FantomeHero key={f.id} f={f} progress={p} index={i} />
      ))}

      {principal ?? (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${SLOT_PRINCIPAL.left}%`, top: `${SLOT_PRINCIPAL.top}%`, width: `${SLOT_PRINCIPAL.taille}vmin` }}
        >
          <motion.div animate={{ x: [0, -140, 90, 0], y: [0, 80, -60, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}>
            <Approche duree={16} decalage={2} rot={SLOT_PRINCIPAL.rot}>
              <div className="animate-flotte">
                <Fantome />
              </div>
            </Approche>
          </motion.div>
        </div>
      )}

      {/* Logo Nuit MMI au centre, AU-DESSUS des fantômes. Le halo bleu nuit derrière lui assombrit
          les fantômes qui passent dessous : le logo reste lisible quoi qu'il arrive. */}
      <motion.h1
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        style={{ opacity: logoOp, scale: logoEchelle }}
      >
        <span className="relative w-[min(72vw,clamp(240px,36vw,560px))]">
          <span
            aria-hidden="true"
            className="absolute -inset-[45%]"
            style={{ background: 'radial-gradient(closest-side, rgba(11,12,29,0.92) 35%, rgba(11,12,29,0.6) 65%, rgba(11,12,29,0) 100%)' }}
          />
          <LogoNuitMMI className="relative w-full text-white" titre="La Nuit MMI 2027 — 24 heures pour créer" />
        </span>
      </motion.h1>

      <div className="absolute inset-x-0 bottom-10">
        <motion.div style={{ y: bandeauY, opacity: bandeauOp }}>
          <Bandeau rotation={-2} />
        </motion.div>
      </div>
    </div>
  )
}
