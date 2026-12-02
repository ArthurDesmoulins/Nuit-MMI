import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import FondEtoile from '../components/decor/FondEtoile.jsx'
import FondPacman from '../components/decor/FondPacman.jsx'
import MessageHacker from '../components/hack/MessageHacker.jsx'
import SaisieCode from '../components/hack/SaisieCode.jsx'
import ErreurGlitch from '../components/hack/ErreurGlitch.jsx'
import { BandesGlitch, FondGlitch, LogoGlitch } from '../components/hack/Glitch.jsx'
import TransitionDehack from '../components/hack/TransitionDehack.jsx'
import CompteARebours from '../components/ui/CompteARebours.jsx'
import BoutonRond from '../components/ui/BoutonRond.jsx'
import { LONGUEUR_CODE, MOQUERIES } from '../config.js'
import { memoriserAcces, verifierCode, verifierEasterEgg, verifierScreamer } from '../lib/acces.js'
import Screamer from '../components/easter/Screamer.jsx'

// Étape 1 : le site est piraté. On retrouve les 11 lettres puis on clique sur « DÉHACKER ».
export default function PageHack() {
  const navigate = useNavigate()
  const [valeurs, setValeurs] = useState(() => Array(LONGUEUR_CODE).fill(''))
  const [message, setMessage] = useState('')
  const [essais, setEssais] = useState(0)
  const [erreur, setErreur] = useState(false)
  const [valide, setValide] = useState(false)
  const [sequence, setSequence] = useState(false)
  const [destruction, setDestruction] = useState(false) // easter egg : mot secret → mode destruction
  const [screamer, setScreamer] = useState(false) // easter egg : autre mot secret → singe qui hurle
  const refs = useRef([])

  const finTransition = useCallback(() => navigate('/valide', { replace: true }), [navigate])
  const finScreamer = useCallback(() => {
    setScreamer(false)
    setValeurs(Array(LONGUEUR_CODE).fill(''))
    setMessage('« Je vous ai bien eu. » — le hacker')
    window.scrollTo(0, 0)
  }, [])

  const valider = async (e) => {
    e.preventDefault()
    if (valide) return
    const code = valeurs.join('')
    if (code.length < LONGUEUR_CODE) {
      setMessage(`Il manque ${LONGUEUR_CODE - code.length} lettre${LONGUEUR_CODE - code.length > 1 ? 's' : ''}…`)
      refs.current[valeurs.findIndex((v) => !v)]?.focus()
      return
    }
    // 🐒 screamer : on fait peur, puis retour au code (rien n'est débloqué)
    if (await verifierScreamer(code)) {
      setMessage('')
      setScreamer(true)
      return
    }
    const egg = !(await verifierCode(code)) && (await verifierEasterEgg(code))
    if (egg || (await verifierCode(code))) {
      memoriserAcces(code)
      setDestruction(egg)
      setValide(true)
      setMessage('')
      setTimeout(() => setSequence(true), 700)
    } else {
      setEssais((n) => n + 1)
      setMessage(MOQUERIES[essais % MOQUERIES.length])
      setErreur(true)
      setTimeout(() => setErreur(false), 600)
    }
  }

  return (
    <div className="relative min-h-svh overflow-hidden bg-nuit">
      <FondEtoile className="glitch-saccade" style={{ '--g-duree': '6.7s', '--g-delai': '2s' }} />
      <FondGlitch />
      <div className="relative">
        <FondPacman variante="hackHaut" className="glitch-saccade" style={{ '--g-duree': '5.9s', '--g-delai': '3.4s' }} />
        <section className="conteneur relative pt-44 pb-14 md:pt-64 md:pb-28">
          {/* le logo, visible tout de suite… mais piraté lui aussi */}
          <LogoGlitch className="absolute top-8 left-1/2 w-[clamp(180px,20vw,300px)] -translate-x-1/2 md:top-10" />
          <MessageHacker />
        </section>
      </div>

      <div className="glitch-saccade relative" style={{ '--g-duree': '5.3s', '--g-delai': '2.6s' }}>
        <CompteARebours />
        <BandesGlitch decalage={2.6} />
      </div>

      <div className="relative">
      <FondPacman variante="hackBas" />
      <form onSubmit={valider} className="conteneur section-y relative">
        <div className="text-center">
          <h1 className="glitch-rvb font-titre text-[clamp(2.6rem,6vw,5rem)] leading-none font-bold" style={{ '--g-duree': '6.1s', '--g-delai': '1.3s' }}>
            <span className="text-rose">Retrouvez</span> le code
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg font-semibold md:text-xl">Onze lettres, éparpillées sur les publications et stories. Remettez-les dans les cases et débloquez le site !</p>
        </div>

        <div className="mx-auto mt-12 flex max-w-[1100px] justify-center">
          <SaisieCode valeurs={valeurs} setValeurs={setValeurs} refs={refs} erreur={erreur} valide={valide} />
        </div>

        <p aria-live="polite" className="mt-6 min-h-8 text-center font-courier text-xl text-rose">
          {message}
        </p>

        <div className="mt-6 flex justify-center">
          <BoutonRond type="submit" titre="DÉHACKER" disabled={valide} className="w-40 text-base md:w-48 md:text-lg" />
        </div>
      </form>
      </div>

      {erreur && <ErreurGlitch key={essais} />}
      {screamer && <Screamer onFin={finScreamer} />}
      <AnimatePresence>{sequence && <TransitionDehack code={valeurs} onFin={finTransition} destruction={destruction} />}</AnimatePresence>
      {valide && !sequence && <motion.div className="fixed inset-0 z-[95] bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0] }} transition={{ duration: 0.5 }} />}
    </div>
  )
}
