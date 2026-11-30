import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import { ETAPES } from '../../data/sommaire.js'

function Carte({ etape, index, actif }) {
  return (
    <motion.article
      className={`${etape.fond} relative px-8 py-14 md:px-24 md:py-20`}
      style={{ clipPath: etape.forme }}
      animate={{ scale: actif ? 1 : 0.92, opacity: actif ? 1 : 0.45, rotate: actif ? 0 : index % 2 ? 2 : -2 }}
      transition={{ type: 'spring', stiffness: 160, damping: 20 }}
      aria-current={actif ? 'step' : undefined}
    >
      <h3 className="text-[clamp(1.8rem,4vw,3.4rem)]">
        <LettresDecoupees texte={etape.titre.toUpperCase()} depart={index * 3 + 1} />
      </h3>
      <p className="mt-8 flex max-w-xl gap-3 text-lg leading-relaxed">
        <span className={`mt-2 size-1.5 shrink-0 rounded-full ${index % 2 ? 'bg-rose' : 'bg-jaune'}`} aria-hidden="true" />
        {etape.texte}
      </p>
    </motion.article>
  )
}

/**
 * Sommaire épinglé : la section reste fixe, seules les cartes défilent vers le haut.
 * Une fois la dernière carte passée, le scroll de la page reprend normalement.
 */
export default function Sommaire() {
  const section = useRef(null)
  const colonne = useRef(null)
  const [distance, setDistance] = useState(0)
  const [actif, setActif] = useState(0)

  // distance que doivent parcourir les cartes = hauteur de la colonne - partie visible
  useLayoutEffect(() => {
    const mesurer = () => {
      const h = colonne.current?.offsetHeight ?? 0
      setDistance(Math.max(0, h - window.innerHeight * 0.62))
    }
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(colonne.current)
    window.addEventListener('resize', mesurer)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', mesurer)
    }
  }, [])

  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const y = useTransform(p, (v) => -v * distance)
  useMotionValueEvent(p, 'change', (v) => setActif(Math.min(ETAPES.length - 1, Math.round(v * (ETAPES.length - 1)))))

  const allerA = (i) => {
    const haut = section.current.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: haut + (i / (ETAPES.length - 1)) * distance, behavior: 'smooth' })
  }

  return (
    <section ref={section} className="relative" style={{ height: `calc(100svh + ${distance}px)` }} aria-labelledby="titre-sommaire">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="conteneur grid h-full grid-rows-1 gap-10 md:grid-cols-[260px_1fr] lg:gap-16">
          {/* colonne de gauche : ne bouge pas */}
          <nav className="hidden self-center md:block" aria-label="Sommaire">
            <h2 id="titre-sommaire" className="font-texte text-xl font-bold tracking-[0.15em] text-rose uppercase">
              Sommaire
            </h2>
            <ol className="relative mt-8 space-y-7 border-l border-white/40 pl-6">
              {ETAPES.map((e, i) => (
                <li key={e.titre} className="relative">
                  <span
                    className={`absolute top-1/2 -left-[29px] -translate-y-1/2 rounded-full transition-all duration-300 ${i === actif ? 'size-3 bg-jaune' : 'size-2 border border-jaune bg-nuit'}`}
                    aria-hidden="true"
                  />
                  <button type="button" onClick={() => allerA(i)} className="flex cursor-pointer items-baseline gap-5 text-left font-titre text-xl">
                    <span className="font-bold text-rose">{String(i + 1).padStart(2, '0')}</span>
                    <span className={`transition-colors duration-300 ${i === actif ? 'font-bold text-white' : 'text-white/55 hover:text-white'}`}>{e.titre}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <h2 className="sr-only md:hidden">Sommaire</h2>

          {/* colonne de droite : les cartes défilent */}
          <div className="relative h-full">
            <motion.div ref={colonne} style={{ y }} className="absolute inset-x-0 top-[18svh] space-y-[6vh] will-change-transform">
              {ETAPES.map((e, i) => (
                <Carte key={e.titre} etape={e} index={i} actif={i === actif} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
