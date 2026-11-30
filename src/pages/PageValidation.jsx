import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import FondEtoile from '../components/decor/FondEtoile.jsx'
import FondPacman from '../components/decor/FondPacman.jsx'
import LettresDecoupees from '../components/ui/LettresDecoupees.jsx'
import BoutonRond from '../components/ui/BoutonRond.jsx'
import corpsHacker from '../assets/images/Hacker nuit MMI.png'
import mainGauche from '../assets/images/Main gauche.png'
import mainDroite from '../assets/images/Main droite.png'

// Part du corps du hacker (en largeurs) qui dépasse au-dessus de la carte : jusque sous les yeux.
// Image 405 × 557, yeux vers 54 % de la hauteur → bord de la carte à ~58 % = 0,8 largeur.
const CORPS_VISIBLE = 0.8

// Mains posées sur le bord : la gauche (bleu foncé) côté ombre, la droite (rose) côté lumière.
const MAINS = [
  { cle: 'gauche', src: mainGauche, left: '12%', rot: -6, delai: 1.1 },
  { cle: 'droite', src: mainDroite, left: '70%', rot: 6, delai: 1.25 },
]

const INFOS = [
  { titre: 'Quand ?', texte: 'Jeudi 7 janvier 2027 à 9h00' },
  { titre: 'Où ?', texte: 'Département MMI · salle communiquée aux inscrits' },
  { titre: 'À gagner', texte: 'Places laser game, trophées,…' },
]

// Étape 2 : le code est trouvé, le hacker passe la tête derrière la carte.
export default function PageValidation() {
  const navigate = useNavigate()
  const decouvrir = () => {
    window.scrollTo(0, 0)
    navigate('/evenement', { state: { intro: true } })
  }

  return (
    <div className="relative flex min-h-svh items-center-safe overflow-hidden bg-nuit pt-10 pb-24 md:pb-16">
      <FondEtoile />
      <FondPacman variante="validation" />

      <div className="conteneur relative [--l:clamp(190px,29vw,440px)]" style={{ marginTop: `calc(var(--l) * ${CORPS_VISIBLE})` }}>
        {/* le hacker passe la tête derrière la carte : capuche + yeux au-dessus du bord (maquette Figma).
            --l = largeur du hacker ; on le remonte pour que le bord de la carte passe juste sous ses yeux. */}
        <motion.img
          src={corpsHacker}
          alt=""
          aria-hidden="true"
          className="absolute right-[9%] z-0"
          style={{ width: 'var(--l)', top: `calc(var(--l) * -${CORPS_VISIBLE})` }}
          initial={{ y: 160, rotate: 8 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.6 }}
        />
        {/* ses deux mains agrippent le bord de la carte (devant la carte) */}
        <div aria-hidden="true" className="pointer-events-none absolute top-0 right-[9%] z-20" style={{ width: 'var(--l)' }}>
          {MAINS.map((m) => (
            <motion.img
              key={m.cle}
              src={m.src}
              alt=""
              className="absolute"
              style={{ left: m.left, width: '18%', top: 'calc(var(--l) * -0.035)' }}
              initial={{ y: 40, opacity: 0, rotate: m.rot * 3 }}
              animate={{ y: 0, opacity: 1, rotate: m.rot }}
              transition={{ type: 'spring', stiffness: 220, damping: 14, delay: m.delai }}
            />
          ))}
        </div>
        <motion.div
          className="relative z-10 px-7 pt-14 pb-16 text-nuit sm:px-14 md:px-[9%] md:pt-20 md:pb-24"
          initial={{ opacity: 0, y: 60, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* fond crème découpé : à part, pour que le bouton puisse déborder de la carte */}
          <div aria-hidden="true" className="absolute inset-0 bg-creme" style={{ clipPath: 'polygon(0 0, 94% 2%, 100% 89%, 0 100%)' }} />

          <div className="relative">
            <h1 className="font-texte text-[clamp(2.1rem,5.4vw,5rem)] leading-tight font-bold">
              La <LettresDecoupees texte="nuiT MMI" className="mx-1 text-[0.9em]" depart={3} /> est à vous.
            </h1>
            <p className="mt-6 max-w-5xl text-lg md:text-xl">Vous avez recollé le code et chassé le hacker. Le site est rétabli : rendez-vous le jour J pour découvrir qui se cachait derrière.</p>

            <dl className="mt-8 grid gap-4 md:grid-cols-[auto_1fr] md:gap-x-12 md:gap-y-5">
              {INFOS.map((info, i) => (
                <div key={info.titre} className="contents">
                  <dt className="text-2xl md:text-3xl">
                    <LettresDecoupees texte={info.titre} depart={i * 2} />
                  </dt>
                  <dd className="self-center text-lg md:text-xl">{info.texte}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* le bouton déborde sur le bas de la carte, à droite (maquette Figma) */}
          <div className="relative mt-8 -mb-32 flex justify-end md:absolute md:right-[13%] md:-bottom-[8%] md:m-0">
            <BoutonRond titre="DÉCOUVRIR" onClick={decouvrir} className="w-40 text-base md:w-[clamp(13rem,15vw,15rem)] md:text-xl" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
