import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { PROGRAMME } from '../../data/programme.js'

// L'horloge va de 9h00 (jeudi) à 9h00 (vendredi) = 1440 minutes, UNIQUEMENT selon le scroll.
// Elle ne tient pas compte des créneaux du programme.
const DUREE = 24 * 60
const deux = (n) => String(n).padStart(2, '0')
const HEURES = Array.from({ length: 25 }, (_, k) => deux((9 + k) % 24)) // 09 → 09
const MINUTES = Array.from({ length: 61 }, (_, k) => deux(k % 60)) // 00 → 59 → 00

const limiter = (v) => Math.min(1, Math.max(0, v))
const adoucir = (t) => t * t * (3 - 2 * t)

/** Une colonne de chiffres qui roule (compteur mécanique). */
function Rouleau({ valeurs, position, className = '' }) {
  const y = useTransform(position, (v) => `${-v}em`)
  return (
    <span className={`relative inline-block h-[1em] overflow-hidden leading-none ${className}`}>
      <motion.span className="flex flex-col will-change-transform" style={{ y }}>
        {valeurs.map((v, i) => (
          <span key={i} className="block h-[1em] tabular-nums">
            {v}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

function Horloge({ minutes }) {
  // heures : la colonne reste sur l'heure puis roule vers la suivante sur la fin de l'heure
  const posH = useTransform(minutes, (m) => {
    const i = m / 60
    return Math.floor(i) + adoucir(limiter((i % 1 - 0.85) / 0.15))
  })
  // minutes : roulent une par une
  const posM = useTransform(minutes, (m) => {
    const i = m % 60
    return Math.floor(i) + adoucir(limiter((i % 1 - 0.7) / 0.3))
  })
  const [jour, setJour] = useState('Jeudi 7 janvier')
  const [label, setLabel] = useState('09h00')
  useMotionValueEvent(minutes, 'change', (m) => {
    setJour(m >= 15 * 60 ? 'Vendredi 8 janvier' : 'Jeudi 7 janvier')
    const t = Math.round(m)
    setLabel(`${deux((9 + Math.floor(t / 60)) % 24)}h${deux(t % 60)}`)
  })

  return (
    <div>
      <p className="font-titre text-lg font-bold text-rose md:text-xl">{jour}</p>
      <p className="mt-2 flex items-end font-titre text-[clamp(4.5rem,19vw,11rem)] leading-none font-bold" role="timer" aria-label={label}>
        <Rouleau valeurs={HEURES} position={posH} />
        <span className="mx-[0.04em] mb-[0.08em] text-[0.55em] leading-none text-rose">h</span>
        <Rouleau valeurs={MINUTES} position={posM} className="text-jaune" />
      </p>
    </div>
  )
}

/**
 * Programme : la section est épinglée, le scroll de la page fait défiler les créneaux à droite
 * et l'horloge à gauche roule de 9h00 à 9h00. Même fonctionnement en mobile (horloge en haut).
 */
export default function Timeline() {
  const section = useRef(null)
  const fenetre = useRef(null)
  const liste = useRef(null)
  const items = useRef([])
  const [distance, setDistance] = useState(0)
  const [actif, setActif] = useState(0)

  // distance à parcourir = hauteur de la liste - un peu moins que la fenêtre visible
  useLayoutEffect(() => {
    const mesurer = () => {
      const h = liste.current?.offsetHeight ?? 0
      const f = fenetre.current?.clientHeight ?? 0
      setDistance(Math.max(0, h - f * 0.45))
    }
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(liste.current)
    ro.observe(fenetre.current)
    return () => ro.disconnect()
  }, [])

  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const y = useTransform(p, (v) => -v * distance)
  const minutes = useTransform(p, (v) => limiter(v) * DUREE)
  const barre = useTransform(p, [0, 1], ['0%', '100%'])

  // créneau surligné = celui qui passe au niveau du repère (vers le milieu de la fenêtre)
  useMotionValueEvent(y, 'change', (dy) => {
    const repere = -dy + (fenetre.current?.clientHeight ?? 0) * 0.42
    let meilleur = 0
    let ecart = Infinity
    items.current.forEach((el, i) => {
      if (!el) return
      const d = Math.abs(el.offsetTop + el.offsetHeight / 2 - repere)
      if (d < ecart) {
        ecart = d
        meilleur = i
      }
    })
    setActif(meilleur)
  })

  return (
    <section ref={section} className="relative" style={{ height: `calc(100svh + ${distance}px)` }} aria-label="Programme heure par heure">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="conteneur grid h-full grid-rows-[auto_1fr] gap-6 pt-24 md:grid-cols-[1fr_1.4fr] md:grid-rows-1 md:gap-16 md:pt-0">
          {/* Horloge (fixe) */}
          <div className="flex flex-col justify-center">
            <Horloge minutes={minutes} />
            <p className="mt-6 hidden max-w-sm text-lg text-white/85 md:block">On crée, on échange, on joue… et on recharge les batteries.</p>
            <div className="mt-5 h-1.5 w-full max-w-sm bg-white/15 md:mt-8" aria-hidden="true">
              <motion.div className="h-full bg-jaune" style={{ width: barre }} />
            </div>
          </div>

          {/* Créneaux : ils défilent avec le scroll de la page */}
          <div ref={fenetre} className="relative h-full overflow-hidden [mask-image:linear-gradient(transparent,#000_12%,#000_85%,transparent)]">
            <motion.ol ref={liste} style={{ y }} className="absolute inset-x-0 top-[22%] will-change-transform md:top-[28%]">
              {PROGRAMME.map((item, i) => (
                <li
                  key={i}
                  ref={(el) => (items.current[i] = el)}
                  className={`relative border-b border-white/70 px-6 py-6 transition-colors duration-500 last:border-0 md:px-10 md:py-8 ${i === actif ? 'bg-bleu' : ''}`}
                >
                  <p className="text-lg font-bold text-rose">{item.heure}</p>
                  <h2 className="mt-1 font-titre text-[clamp(1.6rem,3vw,2.6rem)] leading-tight font-bold uppercase">{item.titre}</h2>
                  {item.texte && <p className="mt-2 text-lg">{item.texte}</p>}
                </li>
              ))}
            </motion.ol>
          </div>
        </div>
      </div>
    </section>
  )
}
