import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import Logo from '../ui/Logo.jsx'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import FondEtoile from '../decor/FondEtoile.jsx'
import Fantome from '../decor/Fantome.jsx'
import { opaciteNav } from './visibiliteNav.js'
import { LIENS } from '../../data/liens.js'
import BoutonRelancer from './BoutonRelancer.jsx'

function Lien({ to, label }) {
  return (
    <NavLink to={to} className="group relative py-2 font-titre text-[18px] font-medium">
      {({ isActive }) => (
        <>
          <span className={isActive ? 'text-rose' : 'text-white transition-colors group-hover:text-rose'}>{label}</span>
          <span className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-rose transition-transform duration-300 ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
        </>
      )}
    </NavLink>
  )
}

/** Bouton burger : 3 barres qui deviennent une croix. */
function Burger({ ouvert, onClick }) {
  const barre = 'absolute left-1/2 block h-[3px] w-8 -translate-x-1/2 rounded-full bg-white'
  return (
    <button
      type="button"
      className="relative z-[80] size-12 cursor-pointer md:hidden"
      onClick={onClick}
      aria-expanded={ouvert}
      aria-controls="menu-mobile"
      aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
    >
      <motion.span className={barre} style={{ top: 14 }} animate={ouvert ? { top: 22, rotate: 45 } : { top: 14, rotate: 0 }} transition={{ duration: 0.25 }} />
      <motion.span className={barre} style={{ top: 22 }} animate={{ opacity: ouvert ? 0 : 1 }} transition={{ duration: 0.15 }} />
      <motion.span className={barre} style={{ top: 30 }} animate={ouvert ? { top: 22, rotate: -45 } : { top: 30, rotate: 0 }} transition={{ duration: 0.25 }} />
    </button>
  )
}

/** Menu mobile plein écran (rendu dans <body> pour ne pas être coincé dans le header). */
function MenuMobile({ fermer }) {
  const { pathname } = useLocation()
  return (
    <motion.div
      id="menu-mobile"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-nuit md:hidden"
      initial={{ clipPath: 'circle(0% at calc(100% - 40px) 40px)' }}
      animate={{ clipPath: 'circle(150% at calc(100% - 40px) 40px)' }}
      exit={{ clipPath: 'circle(0% at calc(100% - 40px) 40px)' }}
      transition={{ duration: 0.5, ease: [0.7, 0, 0.3, 1] }}
    >
      <FondEtoile graine={3} nombre={120} />
      <Fantome degrade="rose" className="pointer-events-none absolute -right-10 bottom-16 w-40 animate-flotte opacity-90" regard={-6} />

      <div className="flex items-center px-4 py-4">
        <NavLink to="/evenement" onClick={fermer} className="text-[26px]" aria-label="Nuit MMI — accueil">
          <Logo />
        </NavLink>
      </div>

      <ul className="relative flex flex-1 flex-col items-center justify-center gap-8 px-6 pb-24">
        {LIENS.map((l, i) => {
          const actif = pathname === l.to
          return (
            <motion.li key={l.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07, duration: 0.35 }}>
              <NavLink to={l.to} onClick={fermer} className="block text-center" aria-current={actif ? 'page' : undefined}>
                {actif ? (
                  <span className="text-[2.4rem]">
                    <LettresDecoupees texte={l.label.toUpperCase()} depart={i * 2} retourLigne={false} />
                  </span>
                ) : (
                  <span className="font-titre text-[2.4rem] leading-none font-bold text-white uppercase">{l.label}</span>
                )}
              </NavLink>
            </motion.li>
          )
        })}
      </ul>
    </motion.div>
  )
}

export default function Navbar() {
  const [ouvert, setOuvert] = useState(false)
  const [visible, setVisible] = useState(opaciteNav.get() > 0.5)
  const { scrollY } = useScroll()
  const fond = useTransform(scrollY, [0, 120], ['rgba(11,12,29,0)', 'rgba(11,12,29,0.92)'])
  const y = useTransform(opaciteNav, [0, 1], [-30, 0])

  useMotionValueEvent(opaciteNav, 'change', (v) => setVisible(v > 0.5))

  // bloquer le scroll + fermer avec Échap quand le menu est ouvert
  useEffect(() => {
    if (!ouvert) return
    document.body.style.overflow = 'hidden'
    const echap = (e) => e.key === 'Escape' && setOuvert(false)
    window.addEventListener('keydown', echap)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', echap)
    }
  }, [ouvert])

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 backdrop-blur-sm ${visible ? '' : 'pointer-events-none'}`}
        style={{ opacity: opaciteNav, y, backgroundColor: fond }}
        aria-hidden={!visible}
      >
        <nav className="conteneur flex items-center justify-between py-4" aria-label="Navigation principale">
          <NavLink to="/evenement" className="text-[26px]" aria-label="Nuit MMI — accueil">
            <Logo />
          </NavLink>

          <div className="flex items-center gap-3 md:gap-12">
            <ul className="hidden items-center gap-12 md:flex">
              {LIENS.map((l) => (
                <li key={l.to}>
                  <Lien {...l} />
                </li>
              ))}
            </ul>

            <BoutonRelancer />

            {/* place réservée : le vrai bouton est au-dessus du menu (portail) */}
            <span className="size-12 md:hidden" aria-hidden="true" />
          </div>
        </nav>
      </motion.header>

      {createPortal(
        <>
          <AnimatePresence>{ouvert && <MenuMobile fermer={() => setOuvert(false)} />}</AnimatePresence>
          <motion.div
            className={`fixed top-0 right-0 z-[80] px-[clamp(1rem,3vw,3rem)] py-4 md:hidden ${visible ? '' : 'pointer-events-none'}`}
            style={{ opacity: opaciteNav, y }}
          >
            <Burger ouvert={ouvert} onClick={() => setOuvert((o) => !o)} />
          </motion.div>
        </>,
        document.body,
      )}
    </>
  )
}
