import { motion } from 'motion/react'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'

const CHIFFRES = [
  { mot: '24H', legende: 'Non-stop', depart: 0 },
  { mot: '1 Sujet', legende: 'Révélé à 9h00', depart: 2 },
  { mot: '100%MMI', legende: 'Design, code & vidéo', depart: 4 },
]

const apparition = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-15%' }, transition: { duration: 0.6 } }

// « 24H POUR CRÉER. UN DÉFI SECRET. » + chiffres clés
export default function Presentation() {
  return (
    <section className="relative overflow-hidden">
      <div className="conteneur section-y relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr] lg:gap-20">
      <motion.h2 {...apparition} className="font-titre text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[1.02] font-bold uppercase">
        <LettresDecoupees texte="24H" className="mr-3" /> pour
        <br />
        créer.
        <br />
        un défi secret.
      </motion.h2>

      <motion.div {...apparition} transition={{ duration: 0.6, delay: 0.15 }}>
        <p className="text-lg leading-relaxed md:text-xl">
          <strong className="text-jaune">La Nuit MMI</strong> rassemble les étudiants du multimédia le temps d’une nuit blanche hors norme : 24 heures en équipe pour imaginer, concevoir et défendre un projet numérique
          inédit avant le lever du jour.
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-12 gap-y-8">
          {CHIFFRES.map((c) => (
            <li key={c.mot}>
              <LettresDecoupees texte={c.mot} depart={c.depart} className="text-[clamp(1.8rem,3vw,2.6rem)]" />
              <p className="mt-2 text-sm font-bold text-rose">{c.legende}</p>
            </li>
          ))}
        </ul>
      </motion.div>
      </div>
    </section>
  )
}
