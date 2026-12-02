import { useEffect, useMemo, useState } from 'react'
import { animate, motion } from 'motion/react'
import { LettreDecoupee } from '../ui/LettresDecoupees.jsx'
import { rng } from '../../lib/aleatoire.js'

// Séquence jouée quand le bon code est saisi (reprise de l'ancienne version, aux couleurs 2027) :
// terminal → barre de chargement → le code se recolle → tampon « SAUVÉ » + confettis → cercle qui recouvre tout.
const LIGNES = ['> connexion au serveur nuitmmi.fr…', '> vérification du code………… OK', '> expulsion du hacker…', '> restauration des fichiers…']
// easter egg : le mot secret arme le visiteur au lieu de réparer le site
const LIGNES_DESTRUCTION = ['> connexion au serveur nuitmmi.fr…', '> code inattendu………… ACCEPTÉ ?!', '> chargement des munitions…', '> mode destruction activé']
const COULEURS = ['#f8f08a', '#e8a5cb', '#5e509c', '#f3eedb', '#2b3489']

// Moments clés (en secondes)
const T_LETTRES = 2.1
const T_TAMPON = 3.2
const T_SORTIE = 4.4
const T_FIN = 5.0
const EASE = [0.7, 0, 0.3, 1]

function Confettis() {
  const bouts = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: 50 }, (_, i) => ({
        x: (r() - 0.5) * 1400,
        y: (r() - 0.8) * 900,
        r: r() * 720 - 360,
        w: 8 + r() * 14,
        h: 6 + r() * 10,
        c: COULEURS[i % COULEURS.length],
        d: r() * 0.25,
      }))
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
      {bouts.map((b, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{ width: b.w, height: b.h, background: b.c }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 0 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 500], rotate: b.r, opacity: [1, 1, 0] }}
          transition={{ duration: 2.2, delay: b.d, ease: 'easeOut', times: [0, 0.45, 1] }}
        />
      ))}
    </div>
  )
}

export default function TransitionDehack({ code, onFin, destruction = false }) {
  const lignes = destruction ? LIGNES_DESTRUCTION : LIGNES
  const [pourcent, setPourcent] = useState(0)
  const [fete, setFete] = useState(false)
  // chaque lettre part d'un point au hasard de l'écran
  const departs = useMemo(() => {
    const r = rng(5)
    return code.map(() => ({ x: (r() - 0.5) * 900, y: (r() - 0.5) * 700, rotate: r() * 360 - 180 }))
  }, [code])

  useEffect(() => {
    const barre = animate(0, 100, { duration: 1.6, delay: 0.9, ease: 'easeInOut', onUpdate: (v) => setPourcent(Math.round(v)) })
    const confettis = setTimeout(() => setFete(true), T_TAMPON * 1000)
    const fin = setTimeout(onFin, T_FIN * 1000)
    return () => {
      barre.stop()
      clearTimeout(confettis)
      clearTimeout(fin)
    }
  }, [onFin])

  return (
    <motion.div
      role="alert"
      aria-live="assertive"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-nuit px-4"
      initial={{ clipPath: 'inset(50% 0 50% 0)' }}
      animate={{ clipPath: 'inset(0% 0 0% 0)', x: [0, -16, 14, -9, 6, 0] }}
      transition={{ clipPath: { duration: 0.45, ease: EASE }, x: { duration: 0.4, delay: T_TAMPON + 0.12 } }}
    >
      <span className="sr-only">Code correct : le site est en cours de restauration.</span>

      {/* Bandes de glitch à l'ouverture */}
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute inset-x-0 h-[6vh] bg-rose mix-blend-difference"
          style={{ top: `${15 + i * 21}%` }}
          initial={{ x: '-100%' }}
          animate={{ x: ['-100%', '30%', '100%'] }}
          transition={{ duration: 0.5, delay: 0.1 + i * 0.07, ease: 'linear' }}
        />
      ))}

      {/* Terminal + chargement */}
      <motion.div
        className="w-full max-w-[640px] font-courier text-[18px] text-jaune md:text-[20px]"
        animate={{ opacity: [1, 1, 0], y: [0, 0, -40] }}
        transition={{ duration: T_LETTRES, times: [0, 0.85, 1] }}
      >
        {lignes.map((l, i) => (
          <motion.p key={l} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.3, duration: 0.25 }} className="py-1">
            {l}
          </motion.p>
        ))}
        <div className="mt-5 flex items-center gap-4">
          <div className="h-[14px] flex-1 overflow-hidden border-2 border-jaune">
            <div className="h-full bg-rose" style={{ width: `${pourcent}%` }} />
          </div>
          <span className="w-[54px] text-right tabular-nums">{pourcent}%</span>
        </div>
      </motion.div>

      {/* Le code se recolle, lettre par lettre */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-wrap justify-center gap-1 px-4 text-[clamp(28px,6.5vw,84px)] sm:gap-2"
        animate={{ y: [0, 0, -120], scale: [1, 1, 0.8], opacity: [1, 1, 0.25] }}
        transition={{ duration: T_SORTIE, times: [0, T_TAMPON / T_SORTIE, 1] }}
      >
        {code.map((l, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, ...departs[i], scale: 2 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 140, damping: 14, delay: T_LETTRES + i * 0.05 }}
          >
            <LettreDecoupee lettre={l} index={i} />
          </motion.span>
        ))}
      </motion.div>

      {/* Tampon « SAUVÉ » */}
      <motion.div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 flex size-[200px] flex-col items-center justify-center rounded-full bg-jaune text-nuit md:size-[260px]"
        initial={{ scale: 4, rotate: -40, opacity: 0 }}
        animate={{ scale: 1, rotate: -8, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18, delay: T_TAMPON }}
        style={{ x: '-50%', y: '-50%', marginTop: 110 }}
      >
        <span className="font-archivo text-[46px] leading-none md:text-[60px]">{destruction ? 'ARMÉ' : 'SAUVÉ'}</span>
        <span className="font-courier text-[18px] md:text-[22px]">{destruction ? 'cliquez pour tirer' : 'hacker expulsé'}</span>
      </motion.div>
      {fete && <Confettis />}

      {/* Cercle qui recouvre tout → page de validation */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-violet"
        initial={{ clipPath: 'circle(0% at 50% 50%)' }}
        animate={{ clipPath: 'circle(150% at 50% 50%)' }}
        transition={{ duration: T_FIN - T_SORTIE, delay: T_SORTIE, ease: EASE }}
      />
    </motion.div>
  )
}
