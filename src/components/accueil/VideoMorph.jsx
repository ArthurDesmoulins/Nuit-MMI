import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent } from 'motion/react'
import videoHackerFantome from '../../assets/images/Hacker to Ghost.mp4'

// Vidéo « Hacker to Ghost » lue AU RYTHME DU SCROLL (dans les deux sens).
// Le MP4 a un fond noir et ne peut pas être transparent : au chargement, on découpe chaque image,
// on rend transparent le noir qui touche les bords (le noir du visage, lui, reste),
// puis le scroll affiche simplement l'image correspondante dans un <canvas>.

const IPS = 30 // images extraites par seconde de vidéo
const SEUIL_FOND = 24 // en dessous (sur le canal le plus clair), un pixel relié au bord = fond
const SEUIL_BORD = 70 // adoucit le contour pour éviter un liseré noir
const MARGE = 8

// Corps du fantôme SVG (repère 400 × 440) : la dernière image de la vidéo est calée dessus.
const CORPS = { x: 54, y: 40, l: 292 }
const RATIO_SVG = 440 / 400

const limiter = (v) => Math.min(1, Math.max(0, v))

function attendre(video, evenement) {
  return new Promise((ok, ko) => {
    video.addEventListener(evenement, ok, { once: true })
    video.addEventListener('error', () => ko(video.error), { once: true })
  })
}

// Boîte englobante des pixels non noirs
function boite(data, w, h, seuil) {
  let x0 = w
  let y0 = h
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      if (Math.max(data[i], data[i + 1], data[i + 2]) > seuil) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 }
}

// Rend transparent le fond noir relié aux bords de l'image (remplissage par diffusion)
function detourer(img) {
  const { data, width: w, height: h } = img
  const lum = (p) => Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2])
  const fond = new Uint8Array(w * h)
  const pile = []
  for (let x = 0; x < w; x++) pile.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) pile.push(y * w, y * w + w - 1)
  while (pile.length) {
    const p = pile.pop()
    if (fond[p] || lum(p) > SEUIL_FOND) continue
    fond[p] = 1
    const x = p % w
    if (x > 0) pile.push(p - 1)
    if (x < w - 1) pile.push(p + 1)
    if (p >= w) pile.push(p - w)
    if (p < w * (h - 1)) pile.push(p + w)
  }
  for (let p = 0; p < w * h; p++) {
    if (fond[p]) {
      data[p * 4 + 3] = 0
      continue
    }
    // pixel sombre collé au fond : semi-transparent (contour adouci)
    const x = p % w
    const voisinFond = (x > 0 && fond[p - 1]) || (x < w - 1 && fond[p + 1]) || (p >= w && fond[p - w]) || (p < w * (h - 1) && fond[p + w])
    if (voisinFond) {
      const l = lum(p)
      if (l < SEUIL_BORD) data[p * 4 + 3] = Math.round((l / SEUIL_BORD) * 255)
    }
  }
  return img
}

/** Extrait et détoure toutes les images de la vidéo. */
async function extraire(signal) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = videoHackerFantome
  await attendre(video, 'loadeddata')

  const W = video.videoWidth
  const H = video.videoHeight
  const plein = document.createElement('canvas')
  plein.width = W
  plein.height = H
  const gp = plein.getContext('2d', { willReadFrequently: true })
  const aller = async (t) => {
    video.currentTime = Math.min(t, video.duration - 0.01)
    await attendre(video, 'seeked')
    gp.drawImage(video, 0, 0)
  }

  // 1. zone utile : union des boîtes sur quelques images
  let zone = null
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    await aller(f * video.duration)
    const b = boite(gp.getImageData(0, 0, W, H).data, W, H, 20)
    if (b) zone = zone ? { x0: Math.min(zone.x0, b.x0), y0: Math.min(zone.y0, b.y0), x1: Math.max(zone.x1, b.x1), y1: Math.max(zone.y1, b.y1) } : b
  }
  if (!zone) zone = { x0: 0, y0: 0, x1: W - 1, y1: H - 1 }
  const cx = Math.max(0, zone.x0 - MARGE)
  const cy = Math.max(0, zone.y0 - MARGE)
  const cw = Math.min(W, zone.x1 + MARGE + 1) - cx
  const ch = Math.min(H, zone.y1 + MARGE + 1) - cy

  // 2. toutes les images, découpées et détourées
  const n = Math.max(2, Math.round(video.duration * IPS))
  const images = []
  for (let i = 0; i < n; i++) {
    if (signal.aborted) return null
    await aller((i / (n - 1)) * video.duration)
    const img = detourer(gp.getImageData(cx, cy, cw, ch))
    images.push(await createImageBitmap(img))
    if (i === n - 1) images.derniere = img
  }

  // 3. corps du fantôme sur la dernière image (pour l'aligner sur le fantôme SVG)
  const fin = images.derniere
  let fx0 = cw
  let fy0 = ch
  let fx1 = 0
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++)
      if (fin.data[(y * cw + x) * 4 + 3] > 128) {
        if (x < fx0) fx0 = x
        if (x > fx1) fx1 = x
        if (y < fy0) fy0 = y
      }
  return { images, cw, ch, fantome: { x: fx0, y: fy0, l: fx1 - fx0 + 1 } }
}

/**
 * @param progress  avancée du scroll de l'intro (motion value 0 → 1)
 * @param plage     [début, fin] du scroll pendant lequel la vidéo se lit
 * @param onPret    appelé quand les images sont prêtes
 */
export default function VideoMorph({ progress, plage, onPret, className = '', style }) {
  const canvas = useRef(null)
  const [donnees, setDonnees] = useState(null)

  useEffect(() => {
    const ctrl = new AbortController()
    extraire(ctrl.signal)
      .then((d) => {
        if (d && !ctrl.signal.aborted) {
          setDonnees(d)
          onPret?.()
        }
      })
      .catch(() => {}) // vidéo illisible : le parent garde le fantôme SVG
    return () => ctrl.abort()
  }, [onPret])

  // dessine l'image qui correspond au scroll
  const dessiner = (v) => {
    const c = canvas.current
    if (!c || !donnees) return
    const t = limiter((v - plage[0]) / (plage[1] - plage[0]))
    const img = donnees.images[Math.round(t * (donnees.images.length - 1))]
    const g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(img, 0, 0)
  }
  useMotionValueEvent(progress, 'change', dessiner)
  useEffect(() => dessiner(progress.get()))

  if (!donnees) return null

  // placement : le fantôme de la dernière image recouvre exactement le corps du fantôme SVG
  const { cw, ch, fantome } = donnees
  const k = CORPS.l / 400 / fantome.l // largeur du conteneur par pixel vidéo
  return (
    <motion.canvas
      ref={canvas}
      width={cw}
      height={ch}
      aria-hidden="true"
      className={`absolute ${className}`}
      style={{
        width: `${cw * k * 100}%`,
        left: `${(CORPS.x / 400 - fantome.x * k) * 100}%`,
        top: `${((CORPS.y / 400 - fantome.y * k) / RATIO_SVG) * 100}%`,
        ...style,
      }}
    />
  )
}
