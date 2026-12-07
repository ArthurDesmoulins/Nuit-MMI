import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { oublierAcces } from '../../lib/acces.js'
import gifFusil from '../../assets/images/Shotgun.gif'

// 🥚 Easter egg « mode destruction » (site débloqué avec le mot secret, voir config.js).
// Un fusil à pompe vu à la première personne suit la souris : chaque clic tire une gerbe de plombs.
// Chaque plomb abîme ce qu'il touche ; au 2e coup l'élément est soufflé hors de l'écran.
// Un fantôme touché meurt sur le coup, avec une grosse tache de sang.

const TIRS_POUR_DETRUIRE = 2
// rythme proche du jeu d'origine : tir + ouverture + chargement + fermeture ≈ 1,5 s
const IMAGE_FUSIL = 135 // ms par image du GIF pendant un tir
const IMAGES_TIR = 11 // images jouées après le repos
const RECHARGE = IMAGE_FUSIL * IMAGES_TIR + 20 // on ne peut retirer qu'une fois le fusil refermé
const PLOMBS = 12 // plombs par tir
const DISPERSION = 90 // rayon de la gerbe (px)
const SANG = ['#7a0610', '#a50d1b', '#c0182a', '#d81e33']
const DEBRIS = ['#f3eedb', '#e8a5cb', '#f8f08a', '#5e509c', '#2b3489', '#0b0c1d']

// éléments trop « grands » pour être détruits : on laisse juste des impacts
const IGNORES = new Set(['HTML', 'BODY', 'MAIN', 'SECTION', 'FOOTER', 'HEADER', 'NAV'])

const hasard = (min, max) => min + Math.random() * (max - min)

// ---------- Choix de la cible ----------
const dedans = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom

// L'élément a-t-il VRAIMENT quelque chose de visible sous le viseur (texte, image, dessin, fond) ?
// Évite qu'un bloc large mais vide à cet endroit (ex. un titre pleine largeur) soit touché à la place d'un fantôme.
function contenuSous(el, x, y) {
  if (el instanceof SVGSVGElement || ['IMG', 'CANVAS', 'VIDEO', 'INPUT', 'BUTTON'].includes(el.tagName)) return true
  const style = getComputedStyle(el)
  const fond = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none'
  if (fond) return true
  for (const n of el.childNodes) {
    if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
      const range = document.createRange()
      range.selectNodeContents(n)
      if ([...range.getClientRects()].some((r) => dedans(r, x, y))) return true
    }
  }
  return false
}

/** Fantôme sous ce point (y compris ceux qui traversent l'écran, que la souris ne peut pas « toucher »). */
function fantomeSous(x, y) {
  const fantomes = [...document.querySelectorAll('svg[data-fantome]')].reverse() // le dernier dessiné est devant
  return (
    fantomes.find((f) => {
      if (f.dataset.mort) return false
      const r = f.getBoundingClientRect()
      // zone du corps (le dessin a un peu de marge autour)
      return r.width > 10 && x >= r.left + r.width * 0.12 && x <= r.right - r.width * 0.12 && y >= r.top + r.height * 0.08 && y <= r.bottom - r.height * 0.05
    }) ?? null
  )
}

/** Élément visé : le plus haut (visuellement) qui a du contenu sous le viseur, et pas trop grand. */
function cibleSous(x, y) {
  for (let el of document.elementsFromPoint(x, y)) {
    if (el.closest('[data-destruction-hud]')) return null
    if (el.closest('svg[data-fantome]')) continue // les fantômes sont gérés à part (ils meurent)
    // dans un dessin SVG : on vise le dessin entier (ex. un fantôme)
    if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) el = el.ownerSVGElement ?? el
    while (el instanceof SVGSVGElement && el.ownerSVGElement) el = el.ownerSVGElement
    if (IGNORES.has(el.tagName) || el === document.documentElement) continue
    if (!contenuSous(el, x, y)) continue
    const r = el.getBoundingClientRect()
    const tropGrand = r.width * r.height > window.innerWidth * window.innerHeight * 0.45
    if (tropGrand || r.width < 6 || r.height < 6) continue
    return el
  }
  return null
}

// ---------- Son (généré, pas de fichier) ----------
let audio
function bruit(ctx, duree, depart, filtreType, frequence, volume) {
  const tampon = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duree), ctx.sampleRate)
  const d = tampon.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
  const src = ctx.createBufferSource()
  src.buffer = tampon
  const filtre = ctx.createBiquadFilter()
  filtre.type = filtreType
  filtre.frequency.setValueAtTime(frequence, depart)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(volume, depart)
  gain.gain.exponentialRampToValueAtTime(0.001, depart + duree)
  src.connect(filtre).connect(gain).connect(ctx.destination)
  src.start(depart)
}
function sonTir() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    const t = audio.currentTime
    bruit(audio, 0.55, t, 'lowpass', 2600, 1) // détonation
    bruit(audio, 0.2, t, 'lowpass', 140, 1) // coup sourd
    bruit(audio, 0.35, t + 0.02, 'lowpass', 90, 0.9) // grondement
    // bruits mécaniques calés sur les images du GIF
    const img = IMAGE_FUSIL / 1000
    bruit(audio, 0.07, t + img * 3.5, 'highpass', 2500, 0.35) // le fusil s'ouvre
    bruit(audio, 0.05, t + img * 6.5, 'highpass', 3200, 0.3) // cartouches
    bruit(audio, 0.08, t + img * 9.5, 'highpass', 1800, 0.4) // il se referme
  } catch {
    /* audio indisponible */
  }
}

// ---------- Visuels ----------
function Impact({ x, y, taille, rot }) {
  return (
    <svg
      viewBox="-20 -20 40 40"
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width: taille, height: taille, transform: `translate(-50%,-50%) rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <g stroke="#0b0c1d" strokeWidth="1.4" strokeLinecap="round" opacity="0.8">
        <path d="M0 0 L14 -4 M0 0 L-12 9 M0 0 L3 15 M0 0 L-6 -14 M0 0 L15 8" />
      </g>
      <circle r="7" fill="#e8a5cb" opacity="0.45" />
      <circle r="5" fill="#0b0c1d" />
      <circle r="2.2" fill="#000" />
    </svg>
  )
}

/** Particules qui jaillissent d'un point : étincelles, jet de sang ou débris. */
function Gerbe({ x, y, sorte }) {
  const [bouts] = useState(() => {
    const n = sorte === 'sang' ? 26 : sorte === 'debris' ? 14 : 12
    return Array.from({ length: n }, (_, i) => ({
      a: hasard(0, Math.PI * 2),
      d: sorte === 'sang' ? hasard(60, 240) : sorte === 'debris' ? hasard(80, 260) : hasard(30, 110),
      t: sorte === 'sang' ? hasard(5, 16) : sorte === 'debris' ? hasard(8, 22) : hasard(3, 8),
      c: sorte === 'sang' ? SANG[i % SANG.length] : sorte === 'debris' ? DEBRIS[i % DEBRIS.length] : i % 2 ? '#f8f08a' : '#e8a5cb',
      r: hasard(-540, 540),
    }))
  })
  const duree = sorte === 'etincelles' ? 0.45 : 0.9
  return (
    <div className="pointer-events-none fixed" style={{ left: x, top: y }} aria-hidden="true">
      {bouts.map((b, i) => (
        <motion.span
          key={i}
          className={`absolute block ${sorte === 'debris' ? '' : 'rounded-full'}`}
          style={{ width: b.t, height: sorte === 'debris' ? b.t * 0.6 : b.t, marginLeft: -b.t / 2, marginTop: -b.t / 2, background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: Math.cos(b.a) * b.d, y: [0, Math.sin(b.a) * b.d - 40, Math.sin(b.a) * b.d + 160], opacity: [1, 1, 0], rotate: b.r }}
          transition={{ duration: duree, ease: 'easeOut', times: [0, 0.4, 1] }}
        />
      ))}
    </div>
  )
}

/** Grosse tache de sang (reste collée à la page). */
function TacheDeSang({ x, y, taille, rot, forme }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width: taille, height: taille, transform: `translate(-50%,-50%) rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <motion.g initial={{ scale: 0.2 }} animate={{ scale: 1 }} transition={{ duration: 0.18, ease: 'easeOut' }}>
        <path
          d={`M0 -${52 + forme * 6} C30 -60 40 -30 62 -34 C84 -38 70 -6 58 4 C78 18 86 46 58 50 C40 52 34 72 10 66 C-10 84 -34 70 -38 52 C-62 58 -80 36 -60 18 C-84 2 -74 -26 -50 -26 C-58 -54 -26 -62 0 -${52 + forme * 6} Z`}
          fill="#a50d1b"
        />
        <path d="M0 -30 C20 -34 36 -14 30 6 C26 26 4 36 -14 28 C-34 20 -36 -6 -24 -20 C-16 -28 -8 -30 0 -30 Z" fill="#7a0610" />
        {[
          [78, -60, 9],
          [-84, -50, 7],
          [90, 30, 11],
          [-70, 74, 8],
          [30, 92, 6],
          [-96, 6, 5],
          [62, 80, 5],
          [-30, -88, 6],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#c0182a' : '#a50d1b'} />
        ))}
        <path d="M40 46 C44 70 42 86 38 96 C34 86 34 70 36 50 Z M-44 50 C-40 66 -42 78 -46 84 C-50 74 -50 62 -48 52 Z" fill="#a50d1b" />
      </motion.g>
    </svg>
  )
}

/**
 * Le fusil = le GIF src/assets/images/Shotgun.gif, découpé en images :
 * au repos on affiche l'image 0 ; à chaque tir on joue toute la séquence (tir + rechargement) une fois.
 * Sans décodeur d'images (vieux navigateur) : le GIF s'affiche tel quel, en boucle.
 */
function Fusil({ tir }) {
  const canvas = useRef(null)
  const [images, setImages] = useState(null)
  const [sansDecodeur] = useState(() => typeof window === 'undefined' || !('ImageDecoder' in window))

  // découpe du GIF en images (une seule fois)
  useEffect(() => {
    if (sansDecodeur) return
    let actif = true
    ;(async () => {
      try {
        const donnees = await (await fetch(gifFusil)).arrayBuffer()
        const decodeur = new window.ImageDecoder({ data: donnees, type: 'image/gif' })
        await decodeur.tracks.ready
        const n = decodeur.tracks.selectedTrack.frameCount
        const liste = []
        for (let i = 0; i < n; i++) {
          const { image } = await decodeur.decode({ frameIndex: i })
          liste.push(await createImageBitmap(image))
          image.close()
        }
        if (actif) setImages(liste)
      } catch {
        /* on garde le GIF animé en secours */
      }
    })()
    return () => {
      actif = false
    }
  }, [sansDecodeur])

  const dessiner = useCallback(
    (i) => {
      const c = canvas.current
      const img = images?.[i]
      if (!c || !img) return
      const g = c.getContext('2d')
      g.imageSmoothingEnabled = false // pixels nets, même en très grand
      g.clearRect(0, 0, c.width, c.height)
      g.drawImage(img, 0, 0)
    },
    [images],
  )

  // repos : image 0
  useEffect(() => dessiner(0), [dessiner])

  // tir : toute la séquence une fois, puis retour au repos
  useEffect(() => {
    if (!tir || !images) return
    let i = 1
    dessiner(i)
    const minuteur = setInterval(() => {
      i += 1
      if (i >= images.length) {
        clearInterval(minuteur)
        dessiner(0)
      } else dessiner(i)
    }, IMAGE_FUSIL)
    return () => clearInterval(minuteur)
  }, [tir, images, dessiner])

  if (sansDecodeur || !images) {
    return <img src={gifFusil} alt="" aria-hidden="true" className="block w-full [image-rendering:pixelated]" />
  }
  return <canvas ref={canvas} width={images[0].width} height={images[0].height} aria-hidden="true" className="block w-full [image-rendering:pixelated]" />
}

export default function ModeDestruction() {
  const [tir, setTir] = useState(0)
  const [impacts, setImpacts] = useState([])
  const [taches, setTaches] = useState([])
  const [gerbes, setGerbes] = useState([])
  const [detruits, setDetruits] = useState(0)
  const [tues, setTues] = useState(0)
  const pret = useRef(true)
  const coups = useRef(new WeakMap())
  const recul = useRef(null)

  // recul du fusil à chaque tir
  useEffect(() => {
    if (tir) recul.current?.animate([{ translate: '0 24px' }, { translate: '0 0' }], { duration: 220, easing: 'cubic-bezier(.2,1.6,.5,1)' })
  }, [tir])

  const gerbe = useCallback((x, y, sorte) => {
    const id = `${Date.now()}-${Math.random()}`
    setGerbes((l) => [...l, { id, x, y, sorte }])
    setTimeout(() => setGerbes((l) => l.filter((g) => g.id !== id)), 1000)
  }, [])

  // viseur + fusil qui suivent la souris
  const mx = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0)
  const my = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0)
  const fusilX = useSpring(useTransform(mx, (v) => (v - window.innerWidth / 2) * 0.35), { stiffness: 220, damping: 24 })
  const fusilRot = useSpring(useTransform(mx, (v) => ((v - window.innerWidth / 2) / window.innerWidth) * 14), { stiffness: 220, damping: 24 })
  const fusilY = useSpring(useTransform(my, (v) => (v / window.innerHeight) * 12), { stiffness: 220, damping: 24 })

  /** Un fantôme touché meurt : flash rouge, tache de sang, jet de sang, il s'écrase et tombe. */
  const tuerFantome = useCallback(
    (f, x, y) => {
      f.dataset.mort = '1'
      const r = f.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      setTaches((l) => [
        ...l,
        { id: `${Date.now()}-${Math.random()}`, x: cx + window.scrollX, y: cy + window.scrollY, taille: Math.max(160, r.width * 1.7), rot: hasard(0, 360), forme: Math.floor(hasard(0, 4)) },
      ].slice(-40))
      gerbe(x, y, 'sang')
      f.animate(
        [
          { filter: 'none', scale: '1 1', translate: '0 0', rotate: '0deg', opacity: 1 },
          { filter: 'brightness(2) sepia(1) saturate(8) hue-rotate(-40deg)', scale: '1.25 0.75', translate: '0 0', rotate: '0deg', opacity: 1, offset: 0.12 },
          { filter: 'brightness(0.6) sepia(1) saturate(6) hue-rotate(-40deg)', scale: '1.1 0.55', translate: `0 ${r.height * 0.2}px`, rotate: `${hasard(-30, 30)}deg`, opacity: 1, offset: 0.35 },
          { filter: 'brightness(0.4) sepia(1) saturate(6) hue-rotate(-40deg)', scale: '0.9 0.4', translate: `${hasard(-80, 80)}px ${window.innerHeight - r.top + 200}px`, rotate: `${hasard(-200, 200)}deg`, opacity: 0.8 },
        ],
        { duration: 1300, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' },
      ).onfinish = () => {
        f.style.visibility = 'hidden'
      }
      setTues((n) => n + 1)
    },
    [gerbe],
  )

  /** Un élément touché : il penche et se fissure ; au 2e coup il est soufflé loin du tir. */
  const abimer = useCallback(
    (el, x, y) => {
      if (el.dataset.detruit) return
      const n = (coups.current.get(el) ?? 0) + 1
      coups.current.set(el, n)
      if (n < TIRS_POUR_DETRUIRE) {
        // touché : il saute, penche et reste abîmé (propriétés rotate/translate : n'écrasent pas les animations existantes)
        el.style.rotate = `${hasard(-16, 16)}deg`
        el.style.translate = `${hasard(-14, 14)}px ${hasard(4, 14)}px`
        el.style.filter = 'brightness(0.75) contrast(1.4) saturate(1.3)'
        el.animate([{ scale: 1 }, { scale: 0.85 }, { scale: 1.08 }, { scale: 1 }], { duration: 260 })
        return
      }
      // détruit : soufflé loin du point d'impact, en tournoyant, avec des débris
      el.dataset.detruit = '1'
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = cx - x || hasard(-1, 1)
      const dy = cy - y || -1
      const l = Math.hypot(dx, dy)
      const force = hasard(500, 900)
      gerbe(Math.min(Math.max(x, r.left), r.right), Math.min(Math.max(y, r.top), r.bottom), 'debris')
      el.animate(
        [
          { translate: el.style.translate || '0 0', rotate: el.style.rotate || '0deg', scale: 1, opacity: 1 },
          { translate: `${(dx / l) * force * 0.5}px ${(dy / l) * force * 0.5 - 120}px`, rotate: `${hasard(-300, 300)}deg`, scale: 1.1, opacity: 1, offset: 0.35 },
          { translate: `${(dx / l) * force}px ${window.innerHeight - r.top + 400}px`, rotate: `${hasard(-720, 720)}deg`, scale: 0.6, opacity: 0.85 },
        ],
        { duration: hasard(800, 1200), easing: 'cubic-bezier(.2,.6,.6,1)', fill: 'forwards' },
      ).onfinish = () => {
        el.style.visibility = 'hidden'
      }
      setDetruits((d) => d + 1)
    },
    [gerbe],
  )

  const tirer = useCallback(
    (x, y) => {
      sonTir()
      setTir((t) => t + 1)
      // l'écran tremble fort + flash
      document.getElementById('root')?.animate(
        [{ translate: '0 0' }, { translate: '-18px 12px' }, { translate: '16px -10px' }, { translate: '-10px 6px' }, { translate: '6px -3px' }, { translate: '0 0' }],
        { duration: 280 },
      )
      // la gerbe de plombs : le 1er au centre, les autres dans un large cercle
      const plombs = Array.from({ length: PLOMBS }, (_, i) => {
        if (i === 0) return { x, y }
        const a = hasard(0, Math.PI * 2)
        const d = Math.sqrt(Math.random()) * DISPERSION
        return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }
      })
      setImpacts((l) =>
        [
          ...l,
          ...plombs.map((p, i) => ({ id: `${Date.now()}-${i}`, x: p.x + window.scrollX, y: p.y + window.scrollY, taille: i === 0 ? 40 : hasard(14, 26), rot: hasard(0, 360) })),
        ].slice(-500),
      )
      gerbe(x, y, 'etincelles')
      // chaque plomb abîme ce qu'il touche (une seule fois par tir et par élément)
      const touches = new Set()
      for (const p of plombs) {
        const f = fantomeSous(p.x, p.y)
        if (f) {
          if (!touches.has(f)) tuerFantome(f, p.x, p.y)
          touches.add(f)
          continue
        }
        const el = cibleSous(p.x, p.y)
        if (el && !touches.has(el)) {
          touches.add(el)
          abimer(el, x, y)
        }
      }
    },
    [abimer, gerbe, tuerFantome],
  )

  useEffect(() => {
    document.documentElement.classList.add('mode-destruction')
    const bouger = (e) => {
      mx.set(e.clientX)
      my.set(e.clientY)
    }
    // tir au clic (phase de capture : le clic ne suit plus les liens ni les boutons du site)
    const cliquer = (e) => {
      if (e.target.closest?.('[data-destruction-hud]')) return
      // la navigation reste utilisable (liens du header, burger, menu mobile, bouton DÉCOUVRIR)
      if (e.target.closest?.('header a, #menu-mobile a, [aria-controls="menu-mobile"], [data-sans-tir]')) return
      e.preventDefault()
      e.stopPropagation()
      if (!pret.current) return
      pret.current = false
      setTimeout(() => (pret.current = true), RECHARGE)
      mx.set(e.clientX)
      my.set(e.clientY)
      tirer(e.clientX, e.clientY)
    }
    window.addEventListener('pointermove', bouger)
    window.addEventListener('click', cliquer, true)
    return () => {
      document.documentElement.classList.remove('mode-destruction')
      window.removeEventListener('pointermove', bouger)
      window.removeEventListener('click', cliquer, true)
    }
  }, [mx, my, tirer])

  const desarmer = () => {
    oublierAcces()
    window.location.hash = '#/'
    window.location.reload()
  }

  return createPortal(
    <>
      {/* taches de sang + impacts (dans la page, ils défilent avec elle) */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-[45] h-0 w-full">
        {taches.map((t) => (
          <TacheDeSang key={t.id} {...t} />
        ))}
        {impacts.map((i) => (
          <Impact key={i.id} {...i} />
        ))}
      </div>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[75] overflow-hidden">
        {/* flash blanc du tir */}
        <AnimatePresence>
          {tir > 0 && <motion.div key={`flash-${tir}`} className="absolute inset-0 bg-white" initial={{ opacity: 0.35 }} animate={{ opacity: 0 }} transition={{ duration: 0.12 }} />}
        </AnimatePresence>
        {gerbes.map((g) => (
          <Gerbe key={g.id} {...g} />
        ))}
        {/* viseur */}
        <motion.div className="absolute top-0 left-0" style={{ x: mx, y: my }}>
          <svg viewBox="-20 -20 40 40" className="size-10 -translate-x-1/2 -translate-y-1/2">
            <circle r="9" fill="none" stroke="#f8f08a" strokeWidth="2" />
            <path d="M0 -18 V-11 M0 11 V18 M-18 0 H-11 M11 0 H18" stroke="#f8f08a" strokeWidth="2.5" strokeLinecap="round" />
            <circle r="1.6" fill="#e8a5cb" />
          </svg>
        </motion.div>
        {/* fusil */}
        {/* fusil (GIF) : grand, en bas au centre, il suit un peu la souris */}
        <div className="absolute bottom-0 left-1/2 w-[clamp(460px,62vw,1000px)] -translate-x-1/2">
          <motion.div style={{ x: fusilX, y: fusilY, rotate: fusilRot, transformOrigin: '50% 100%' }}>
            {/* petit recul à chaque tir (sans recréer le fusil : ses images restent décodées) */}
            <div ref={recul} className="translate-y-[2%]">
              <Fusil tir={tir} />
            </div>
          </motion.div>
        </div>
      </div>

      {/* tableau de bord */}
      {/* mobile : bandeau compact en haut, sous le menu (le bas de l'écran est pour le fusil) — ordinateur : en bas à gauche */}
      <div data-destruction-hud className="fixed top-[84px] left-3 z-[80] flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-x-3 gap-y-1 bg-nuit/90 px-3 py-2 font-courier text-lg text-jaune ring-2 ring-rose md:top-auto md:bottom-4 md:left-4 md:block md:p-4">
        <p className="font-bold">☠<span className="hidden md:inline"> MODE DESTRUCTION</span></p>
        <p>
          <span className="md:hidden">💥 {detruits} · 👻 {tues}</span>
          <span className="hidden md:inline">Éléments détruits : {detruits}</span>
        </p>
        <p className="hidden md:block">Fantômes tués : {tues}</p>
        <div className="flex flex-wrap gap-2 md:mt-3">
          <button type="button" onClick={() => window.location.reload()} className="cursor-pointer bg-rose px-2 py-0.5 text-lg text-nuit hover:bg-jaune md:px-3 md:py-1">
            Réparer
          </button>
          <button type="button" onClick={desarmer} className="cursor-pointer bg-jaune px-2 py-0.5 text-lg text-nuit hover:bg-rose md:px-3 md:py-1">
            Désarmer
          </button>
        </div>
      </div>
    </>,
    document.body,
  )
}
