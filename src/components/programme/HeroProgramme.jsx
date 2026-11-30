import { motion } from 'motion/react'
import FondEtoile from '../decor/FondEtoile.jsx'
import FondPacman from '../decor/FondPacman.jsx'
import Fantome from '../decor/Fantome.jsx'
import Bandeau from '../ui/Bandeau.jsx'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'

// fantômes « qui tombent » le long du labyrinthe
const FANTOMES = [
  { left: '73%', top: '20%', taille: 'clamp(70px,10vw,130px)', rot: 20, delai: 0 },
  { left: '61%', top: '52%', taille: 'clamp(70px,9vw,115px)', rot: -14, delai: 0.15 },
  { left: '87%', top: '72%', taille: 'clamp(70px,9vw,115px)', rot: 0, delai: 0.3 },
]

export default function HeroProgramme() {
  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden pt-32">
      <FondEtoile graine={21} />
      <FondPacman variante="programme" />

      {FANTOMES.map((f, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: f.left, top: f.top, width: f.taille }}
          initial={{ y: -300, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 12, delay: 0.3 + f.delai }}
        >
          <div className="animate-flotte" style={{ animationDelay: `${i * -2}s` }}>
            <Fantome degrade="violet" renverse style={{ transform: `rotate(${f.rot}deg)` }} />
          </div>
        </motion.div>
      ))}

      <div className="conteneur relative">
        <motion.h1
          className="font-titre text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[1.05] font-bold uppercase"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Le <LettresDecoupees texte="PROGRAMME" depart={1} className="text-[0.9em]" />
          <br />a suivre.
        </motion.h1>

        <motion.p
          className="mt-12 max-w-2xl bg-rose px-12 py-12 font-texte text-xl font-bold text-jaune md:px-16 md:py-14 md:text-2xl"
          style={{ clipPath: 'polygon(6% 0, 100% 6%, 92% 100%, 0 90%)' }}
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Des premières idées aux derniers défis, retrouvez les temps forts de la journée.
        </motion.p>
      </div>

      <div className="relative mt-auto pt-16 pb-6">
        <Bandeau rotation={1.2} />
      </div>
    </section>
  )
}
