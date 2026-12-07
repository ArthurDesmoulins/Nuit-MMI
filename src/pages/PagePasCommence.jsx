import { useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import FondEtoile from '../components/decor/FondEtoile.jsx'
import FondPacman from '../components/decor/FondPacman.jsx'
import CompteARebours from '../components/ui/CompteARebours.jsx'
import LettresDecoupees from '../components/ui/LettresDecoupees.jsx'
import { LIENS } from '../data/liens.js'

// Pages « Le jour J » et « L'après » : la nuit n'a pas encore commencé.
// Le nom de la page est rappelé en haut pour qu'on voie bien qu'on a changé de page.
export default function PagePasCommence() {
  const { pathname } = useLocation()
  const nomPage = LIENS.find((l) => l.to === pathname)?.label ?? ''

  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden pt-28 pb-20">
      <FondEtoile graine={pathname === '/apres' ? 77 : 42} />
      <FondPacman variante="simple" className="hidden md:block" />

      <motion.p
        className="relative font-titre text-xl font-bold tracking-[0.2em] text-rose uppercase md:text-2xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        {nomPage}
      </motion.p>

      <motion.h1
        className="conteneur relative mt-4 text-center font-texte text-[clamp(2.6rem,7.5vw,7rem)] leading-[1.05] font-bold"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
      >
        La <LettresDecoupees texte="nuit" depart={0} className="text-[0.9em]" /> n'a pas encore
        <br />
        commencé
      </motion.h1>

      <motion.div
        className="relative mt-12 w-full md:mt-16"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 14, delay: 1.05 }}
      >
        <CompteARebours penche grand />
      </motion.div>
    </section>
  )
}
