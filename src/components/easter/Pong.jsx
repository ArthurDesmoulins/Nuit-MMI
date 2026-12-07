import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import FondEtoile from '../decor/FondEtoile.jsx'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import { CORPS_FANTOME } from '../decor/formes.js'

// 🏓 Easter egg « Pong » (mot secret dans config.js) : un Pong à deux joueurs au clavier,
// aux couleurs de la Nuit MMI. La balle est un petit fantôme.
//   Joueur 1 (rose)  : Z / S  (ou W / S)
//   Joueur 2 (jaune) : ↑ / ↓
//   Espace : lancer / rejouer — Échap : quitter

const L = 1600 // terrain logique (redimensionné à l'écran)
const H = 900
const RAQ = { l: 24, h: 150, marge: 60, vitesse: 900 }
const BALLE = 48 // largeur du fantôme
const VITESSE_DEPART = 620
const ACCELERATION = 1.07
const VITESSE_MAX = 1500
const POINTS_VICTOIRE = 7

const ROSE = '#e8a5cb'
const JAUNE = '#f8f08a'

const corps = typeof Path2D !== 'undefined' ? new Path2D(CORPS_FANTOME) : null

// ---------- Sons (générés) ----------
let audio
function bip(freq, duree = 0.08, type = 'square', volume = 0.25, glisse = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    const t = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (glisse) osc.frequency.exponentialRampToValueAtTime(glisse, t + duree)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + duree)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t + duree)
  } catch {
    /* audio indisponible */
  }
}

function etatInitial() {
  return {
    j1: H / 2,
    j2: H / 2,
    balle: { x: L / 2, y: H / 2, vx: 0, vy: 0 },
    enJeu: false,
    pause: 0, // secondes avant le service
    secousse: 0,
  }
}

// ---------- Dessin ----------
// raquette « découpée » (forme légèrement irrégulière, comme les cartes du site)
function raquette(g, x, y, couleur) {
  const { l, h } = RAQ
  g.fillStyle = couleur
  g.beginPath()
  g.moveTo(x - l / 2 + 3, y - h / 2)
  g.lineTo(x + l / 2, y - h / 2 + 6)
  g.lineTo(x + l / 2 - 2, y + h / 2)
  g.lineTo(x - l / 2, y + h / 2 - 5)
  g.closePath()
  g.fill()
}

function fantome(g, b, portrait) {
  const k = BALLE / 400
  g.save()
  g.translate(b.x, b.y)
  if (portrait) g.transform(0, 1, 1, 0, 0, 0) // terrain pivoté : on redresse le fantôme
  g.rotate(Math.max(-0.5, Math.min(0.5, b.vy / 1600)))
  g.scale(k, k)
  g.translate(-200, -231)
  const grad = g.createLinearGradient(0, 40, 0, 422)
  grad.addColorStop(0, '#6e5aa8')
  grad.addColorStop(1, ROSE)
  g.fillStyle = grad
  if (corps) g.fill(corps)
  // yeux qui regardent dans le sens de la balle
  const rx = Math.sign(b.vx || 1) * 8
  const ry = Math.max(-8, Math.min(8, b.vy / 80))
  for (const cx of [160, 240]) {
    g.fillStyle = '#fff'
    g.beginPath()
    g.ellipse(cx, 178, 23, 33, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#2b3489'
    g.beginPath()
    g.ellipse(cx + rx, 180 + ry, 10, 19, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}

// tirets arrondis du labyrinthe (même style que le reste du site)
function tirets(g, x1, y1, x2, y2, couleur, espace = 44) {
  const long = Math.hypot(x2 - x1, y2 - y1)
  const n = Math.round(long / espace)
  const horizontal = y1 === y2
  g.fillStyle = couleur
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n
    const y = y1 + ((y2 - y1) * i) / n
    const w = horizontal ? 16 : 11
    const h = horizontal ? 11 : 16
    g.beginPath()
    g.roundRect(x - w / 2, y - h / 2, w, h, 5.5)
    g.fill()
  }
}

/**
 * Où est le terrain à l'écran. Écran en largeur : terrain normal.
 * Téléphone en portrait : terrain pivoté (raquette rose en haut, jaune en bas) pour occuper tout l'écran.
 */
function cadre(w, h) {
  const portrait = h > w * 1.1
  if (!portrait) {
    const s = Math.min(w / L, h / H)
    return { portrait, s, ox: (w - L * s) / 2, oy: (h - H * s) / 2 }
  }
  const s = Math.min(w / H, h / L)
  return { portrait, s, ox: (w - H * s) / 2, oy: (h - L * s) / 2 }
}

function dessiner(g, e, w, h, dpr) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  const { portrait, s, ox, oy } = cadre(w, h)
  const sx = e.secousse ? (Math.random() - 0.5) * e.secousse : 0
  const sy = e.secousse ? (Math.random() - 0.5) * e.secousse : 0
  // portrait : x du terrain → vertical de l'écran, y du terrain → horizontal
  if (portrait) g.setTransform(0, s * dpr, s * dpr, 0, (ox + sx) * dpr, (oy + sy) * dpr)
  else g.setTransform(s * dpr, 0, 0, s * dpr, (ox + sx) * dpr, (oy + sy) * dpr)
  // bords et ligne centrale
  tirets(g, 20, 20, L - 20, 20, JAUNE)
  tirets(g, 20, H - 20, L - 20, H - 20, JAUNE)
  tirets(g, L / 2, 70, L / 2, H - 70, 'rgba(248,240,138,0.55)')
  raquette(g, RAQ.marge, e.j1, ROSE)
  raquette(g, L - RAQ.marge, e.j2, JAUNE)
  fantome(g, e.balle, portrait)
}

export default function Pong({ onFermer }) {
  const canvas = useRef(null)
  const jeu = useRef(etatInitial())
  const touches = useRef(new Set())
  const [score, setScore] = useState([0, 0])
  const [phase, setPhase] = useState('regles') // regles | jeu | fin
  const [gagnant, setGagnant] = useState(0)
  const [marque, setMarque] = useState(null) // pour l'animation du score
  const scoreRef = useRef([0, 0])

  const servir = useCallback((vers) => {
    const e = jeu.current
    const angle = (Math.random() - 0.5) * 0.8
    e.balle = { x: L / 2, y: H / 2, vx: Math.cos(angle) * VITESSE_DEPART * vers, vy: Math.sin(angle) * VITESSE_DEPART }
    e.pause = 0.9
    e.enJeu = true
  }, [])

  const lancer = useCallback(() => {
    jeu.current = etatInitial()
    scoreRef.current = [0, 0]
    setScore([0, 0])
    setGagnant(0)
    setPhase('jeu')
    servir(Math.random() > 0.5 ? 1 : -1)
    bip(660, 0.12, 'square', 0.2, 990)
  }, [servir])

  // tactile : chaque joueur pose un doigt sur SA moitié d'écran, sa raquette suit le doigt
  //   écran en largeur : rose = moitié gauche, jaune = moitié droite
  //   portrait (terrain pivoté) : rose = moitié haute, jaune = moitié basse
  const cibles = useRef({})
  const doigts = useRef(new Map()) // pointeur → joueur
  const suivreDoigt = useCallback((ev) => {
    if (ev.pointerType === 'mouse' || ev.target.closest?.('button')) return
    const c = canvas.current
    if (!c) return
    const r = c.getBoundingClientRect()
    const { portrait, s, ox, oy } = cadre(r.width, r.height)
    const x = ev.clientX - r.left
    const y = ev.clientY - r.top
    let joueur = doigts.current.get(ev.pointerId)
    if (!joueur) {
      joueur = (portrait ? y < r.height / 2 : x < r.width / 2) ? 1 : 2
      doigts.current.set(ev.pointerId, joueur)
    }
    cibles.current[joueur] = portrait ? (x - ox) / s : (y - oy) / s
  }, [])
  const leverDoigt = useCallback((ev) => {
    const joueur = doigts.current.get(ev.pointerId)
    if (joueur) delete cibles.current[joueur]
    doigts.current.delete(ev.pointerId)
  }, [])

  // écran tactile ? (pour afficher les bonnes consignes)
  const [tactile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)

  // clavier
  useEffect(() => {
    const bas = (ev) => {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key
      if (['ArrowUp', 'ArrowDown', ' ', 'z', 'w', 's'].includes(k)) ev.preventDefault()
      if (k === 'Escape') {
        onFermer()
        return
      }
      if (k === ' ' && phase !== 'jeu') {
        lancer()
        return
      }
      touches.current.add(k)
    }
    const haut = (ev) => touches.current.delete(ev.key.length === 1 ? ev.key.toLowerCase() : ev.key)
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [phase, lancer, onFermer])

  // boucle de jeu
  useEffect(() => {
    const c = canvas.current
    const g = c.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    const taille = () => {
      dpr = window.devicePixelRatio || 1
      w = c.clientWidth
      h = c.clientHeight
      c.width = w * dpr
      c.height = h * dpr
    }
    taille()
    window.addEventListener('resize', taille)

    let avant = performance.now()
    let raf
    const tour = (maintenant) => {
      const dt = Math.min(0.033, (maintenant - avant) / 1000)
      avant = maintenant
      const e = jeu.current
      const t = touches.current

      // raquettes : un doigt posé (tactile) a la priorité sur le clavier
      const bouger = (y, hautT, basT, cible) => {
        let v = 0
        if (cible != null) {
          const ecart = cible - y
          v = Math.abs(ecart) < 4 ? 0 : Math.sign(ecart) * Math.min(1.8, Math.abs(ecart) / 40)
        } else {
          if (hautT.some((k) => t.has(k))) v -= 1
          if (basT.some((k) => t.has(k))) v += 1
        }
        return Math.max(RAQ.h / 2 + 30, Math.min(H - RAQ.h / 2 - 30, y + v * RAQ.vitesse * dt))
      }
      e.j1 = bouger(e.j1, ['z', 'w'], ['s'], cibles.current[1])
      e.j2 = bouger(e.j2, ['ArrowUp'], ['ArrowDown'], cibles.current[2])
      e.secousse = Math.max(0, e.secousse - dt * 60)

      // balle
      if (e.enJeu) {
        if (e.pause > 0) {
          e.pause -= dt
        } else {
          const b = e.balle
          b.x += b.vx * dt
          b.y += b.vy * dt
          const r = BALLE / 2
          // murs haut / bas
          if (b.y < 40 + r || b.y > H - 40 - r) {
            b.y = Math.max(40 + r, Math.min(H - 40 - r, b.y))
            b.vy *= -1
            bip(330, 0.05, 'triangle', 0.15)
          }
          // raquettes
          const rebond = (xRaq, yRaq, sens) => {
            const dansX = sens > 0 ? b.x - r <= xRaq + RAQ.l / 2 && b.x > xRaq - RAQ.l : b.x + r >= xRaq - RAQ.l / 2 && b.x < xRaq + RAQ.l
            if (!dansX || Math.abs(b.y - yRaq) > RAQ.h / 2 + r * 0.6) return
            if (Math.sign(b.vx) === sens) return
            const impact = (b.y - yRaq) / (RAQ.h / 2) // -1 → 1 : l'angle dépend de l'endroit touché
            const vitesse = Math.min(VITESSE_MAX, Math.hypot(b.vx, b.vy) * ACCELERATION)
            const angle = impact * 0.9
            b.vx = Math.cos(angle) * vitesse * sens
            b.vy = Math.sin(angle) * vitesse
            b.x = xRaq + sens * (RAQ.l / 2 + r)
            e.secousse = 6
            bip(sens > 0 ? 520 : 780, 0.07, 'square', 0.22)
          }
          rebond(RAQ.marge, e.j1, 1)
          rebond(L - RAQ.marge, e.j2, -1)
          // point marqué
          if (b.x < -BALLE || b.x > L + BALLE) {
            const joueur = b.x < 0 ? 1 : 0 // index du joueur qui marque
            const nouveau = [...scoreRef.current]
            nouveau[joueur] += 1
            scoreRef.current = nouveau
            setScore(nouveau)
            setMarque({ joueur, id: Date.now() })
            e.secousse = 26
            bip(880, 0.35, 'sawtooth', 0.22, 220)
            if (nouveau[joueur] >= POINTS_VICTOIRE) {
              e.enJeu = false
              setGagnant(joueur + 1)
              setPhase('fin')
              setTimeout(() => {
                bip(523, 0.15, 'square', 0.2)
                setTimeout(() => bip(659, 0.15, 'square', 0.2), 150)
                setTimeout(() => bip(784, 0.3, 'square', 0.2), 300)
              }, 200)
            } else {
              servir(joueur === 0 ? 1 : -1) // on sert vers celui qui a encaissé
            }
          }
        }
      }
      dessiner(g, e, w, h, dpr)
      raf = requestAnimationFrame(tour)
    }
    raf = requestAnimationFrame(tour)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', taille)
    }
  }, [servir])

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Pong de la Nuit MMI"
      className="fixed inset-0 z-[150] touch-none overflow-hidden bg-nuit text-white select-none"
      onPointerDown={suivreDoigt}
      onPointerMove={suivreDoigt}
      onPointerUp={leverDoigt}
      onPointerCancel={leverDoigt}
      initial={{ clipPath: 'inset(50% 0 50% 0)' }}
      animate={{ clipPath: 'inset(0% 0 0% 0)' }}
      transition={{ duration: 0.45, ease: [0.7, 0, 0.3, 1] }}
    >
      <FondEtoile graine={99} />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* scores */}
      {/* écran large : côte à côte en haut — portrait : rose au-dessus du filet, jaune en dessous */}
      <div className="pointer-events-none absolute inset-x-0 top-[6vh] flex justify-center gap-[14vw] font-titre text-[clamp(3rem,8vw,7rem)] leading-none font-bold portrait:top-0 portrait:bottom-0 portrait:flex-col portrait:items-start portrait:justify-center portrait:gap-[16vh] portrait:pl-[8vw] portrait:opacity-70" aria-live="polite">
        {[0, 1].map((j) => (
          <motion.span
            key={`${j}-${marque?.joueur === j ? marque.id : 0}`}
            className={j === 0 ? 'text-rose' : 'text-jaune'}
            initial={marque?.joueur === j ? { scale: 1.8, rotate: j ? 8 : -8 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 12 }}
            aria-label={`Joueur ${j + 1} : ${score[j]} point${score[j] > 1 ? "s" : ""}`}
          >
            {score[j]}
          </motion.span>
        ))}
      </div>

      <button
        type="button"
        onClick={onFermer}
        className={`absolute z-10 cursor-pointer border-2 border-rose bg-nuit px-3 py-1.5 font-titre text-[18px] font-bold text-rose transition-colors hover:bg-rose hover:text-nuit ${
          // tactile en pleine partie : sur le filet, entre les deux joueurs, pour ne gêner aucun doigt
          // (portrait : milieu de l'écran — paysage : en haut au milieu). Sinon : en haut à droite.
          tactile && phase === 'jeu'
            ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 landscape:top-3 landscape:translate-y-0'
            : 'top-4 right-4'
        }`}
      >
        Quitter{!tactile && ' (Échap)'}
      </button>

      {/* règles / fin de partie */}
      <AnimatePresence>
        {phase !== 'jeu' && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center bg-nuit/75 px-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {phase === 'regles' ? (
              <>
                <h2 className="text-[clamp(2.6rem,7vw,6rem)]">
                  <LettresDecoupees texte="PONG" depart={2} retourLigne={false} />
                </h2>
                <p className="mt-3 font-titre text-xl font-bold text-rose uppercase md:text-2xl">Spécial Nuit MMI · 2 joueurs</p>
                <div className="mt-10 grid gap-6 font-titre text-lg md:grid-cols-2 md:gap-16 md:text-xl">
                  <p>
                    <span className="font-bold text-rose">Joueur 1</span>
                    <br />
                    {tactile ? (
                      <>
                        un doigt sur la moitié <span className="portrait:hidden">gauche</span>
                        <span className="landscape:hidden">haute</span> de l’écran
                      </>
                    ) : (
                      <>
                        Z / S <span className="text-white/60">(ou W / S)</span>
                      </>
                    )}
                  </p>
                  <p>
                    <span className="font-bold text-jaune">Joueur 2</span>
                    <br />
                    {tactile ? (
                      <>
                        un doigt sur la moitié <span className="portrait:hidden">droite</span>
                        <span className="landscape:hidden">basse</span> de l’écran
                      </>
                    ) : (
                      '↑ / ↓'
                    )}
                  </p>
                </div>
                <p className="mt-8 text-lg text-white/80">Premier à {POINTS_VICTOIRE} points. La balle accélère à chaque rebond.</p>
              </>
            ) : (
              <>
                <h2 className="text-[clamp(2.2rem,6vw,5rem)]">
                  <LettresDecoupees texte={`JOUEUR ${gagnant}`} depart={gagnant * 3} retourLigne={false} />
                </h2>
                <p className={`mt-4 font-titre text-[clamp(1.8rem,4vw,3rem)] font-bold uppercase ${gagnant === 1 ? 'text-rose' : 'text-jaune'}`}>a gagné la nuit !</p>
                <p className="mt-3 font-titre text-2xl">
                  {score[0]} – {score[1]}
                </p>
              </>
            )}
            <motion.button
              type="button"
              onClick={lancer}
              className="mt-10 cursor-pointer bg-jaune px-8 py-4 font-titre text-xl font-bold text-nuit"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              {tactile ? (phase === 'regles' ? 'Toucher pour jouer' : 'Rejouer') : phase === 'regles' ? 'Espace pour jouer' : 'Espace pour rejouer'}
            </motion.button>
            <p className="mt-4 text-lg text-white/60">{tactile ? '« Quitter » pour revenir au code' : 'Échap pour revenir au code'}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
