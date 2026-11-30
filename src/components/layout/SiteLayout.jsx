import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import FantomesDePassage from '../decor/FantomesDePassage.jsx'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import { LIENS } from '../../data/liens.js'

// Rideau joué à chaque changement de page : il recouvre l'écran avec le nom de la page puis remonte.
// Indispensable pour « Le jour J » et « L'après » qui ont le même contenu : on voit qu'on a changé de page.
function Rideau({ pathname }) {
  const titre = LIENS.find((l) => l.to === pathname)?.label
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-violet"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 0.6, delay: 0.45, ease: [0.7, 0, 0.3, 1] }}
    >
      {titre && (
        <motion.span
          className="text-[clamp(2.4rem,7vw,6rem)]"
          initial={{ opacity: 0, y: 30, rotate: -3 }}
          animate={{ opacity: [0, 1, 1], y: [30, 0, -40], rotate: [-3, 0, 0] }}
          transition={{ duration: 1, times: [0, 0.3, 1] }}
        >
          <LettresDecoupees texte={titre.toUpperCase()} depart={pathname.length} retourLigne={false} />
        </motion.span>
      )}
    </motion.div>
  )
}

// Gabarit commun des pages du site (une fois le code trouvé).
export default function SiteLayout() {
  const { pathname, state } = useLocation()
  // pas de rideau quand on arrive de « Découvrir le site » : l'intro du fantôme prend le relais
  const avecRideau = !state?.intro
  return (
    <>
      <Navbar />
      {/* la clé force le remontage complet : la page « se recharge » visiblement */}
      <main key={pathname}>
        <Outlet />
      </main>
      <Footer />
      {avecRideau && <Rideau key={`rideau-${pathname}`} pathname={pathname} />}
      <FantomesDePassage />
    </>
  )
}
