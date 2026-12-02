import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useInView } from 'motion/react'

// Pointillés jaunes du labyrinthe, relevés sur les frames Figma.
// Chaque variante = le repère de la frame (w × h, en px de la maquette) + ses tracés (M / H / V).
// Le repère est étiré sur la section (x selon la largeur, y selon la hauteur) : les tracés restent
// calés sur le contenu, et les tirets, eux, gardent toujours la même taille.
// Pas de Pac-Man : il n'existe sur aucun autre support.
const CHEMINS = {
  // Page Événement — hero (frame 523 × 400, export réduit d'une page en 1440)
  hero: { w: 523, h: 400, traces: ['M0 39 H50 V160 H523', 'M433 160 V280 H380 V338'] },
  intro: { w: 523, h: 400, traces: ['M0 39 H50 V160 H523', 'M433 160 V280 H380 V338'] },
  // Page Événement — section Trophée (frame 523 × 295)
  trophee: { w: 523, h: 295, traces: ['M15 33 H102 V90', 'M279 111 V270', 'M492 3 V134', 'M439 256 V276'] },
  // Page Programme — hero (frame 608 × 400)
  programme: { w: 608, h: 400, traces: ['M608 102 H513 V232 H438 V316 H573 V368'] },
  // Page piratée — partie haute avec la carte du hacker (frame 1404 × 865)
  hackHaut: { w: 1404, h: 865, traces: ['M421 10 V116', 'M0 467 H98 V327 H206', 'M1382 651 H1330 V791 H1008 V865'] },
  // Page piratée — partie basse avec le formulaire (frame 1404 × 735)
  hackBas: { w: 1404, h: 735, traces: ['M18 531 H70 V671 H392 V735'] },
  // Page de validation (frame 1440 × 960)
  validation: { w: 1440, h: 960, traces: ['M129 36 V146 H273 V307', 'M1433 466 H1380 V797 H1236 V960'] },
  // Pages Jour J / L'après (pas de frame : tracé simple)
  simple: { w: 1440, h: 900, traces: ['M40 110 V390 H890 V900', 'M890 300 H1440'] },
}

// Tirets de la maquette (à 1440 px de large) : 10 × 14, carrés arrondis de 12 aux angles, ~50 px d'écart
const EPAISSEUR = 10
const LONGUEUR = 14
const ANGLE = 12
const ESPACE = 50

// « M x y H x V y … » → liste de sommets
function sommets(d) {
  const t = d.match(/[MHV]|-?\d+(\.\d+)?/g)
  const pts = []
  let x = 0
  let y = 0
  for (let i = 0; i < t.length; i++) {
    if (t[i] === 'M') {
      x = +t[++i]
      y = +t[++i]
    } else if (t[i] === 'H') x = +t[++i]
    else if (t[i] === 'V') y = +t[++i]
    else continue
    pts.push([x, y])
  }
  return pts
}

function calculerTirets({ w: W, h: H, traces }, w, h) {
  const sx = w / W
  const sy = h / H
  const f = Math.min(1, Math.max(0.7, w / 1440)) // tirets un peu plus petits sur mobile
  const espace = ESPACE * f
  const tirets = []
  for (const d of traces) {
    const pts = sommets(d).map(([x, y]) => [x * sx, y * sy])
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, y1] = pts[k]
      const [x2, y2] = pts[k + 1]
      const horizontal = y1 === y2
      const long = Math.hypot(x2 - x1, y2 - y1)
      const n = Math.max(1, Math.round(long / espace))
      // le 1er point d'un segment = l'angle avec le segment précédent (déjà posé)
      for (let j = k === 0 ? 0 : 1; j <= n; j++) {
        const coin = j === n && k < pts.length - 2
        tirets.push({ x: x1 + ((x2 - x1) * j) / n, y: y1 + ((y2 - y1) * j) / n, horizontal, coin })
      }
    }
  }
  return { tirets, f }
}

export default function FondPacman({ variante = 'hero', className = '', style }) {
  const ref = useRef(null)
  const [taille, setTaille] = useState(null)
  const visible = useInView(ref, { once: true, amount: 0.15 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const mesurer = () => setTaille({ w: el.clientWidth, h: el.clientHeight })
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { tirets, f } = useMemo(
    () => (taille ? calculerTirets(CHEMINS[variante] ?? CHEMINS.hero, taille.w, taille.h) : { tirets: [], f: 1 }),
    [taille, variante],
  )

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={style}>
      {taille && (
        <svg width={taille.w} height={taille.h} className="absolute inset-0">
          {tirets.map((t, i) => {
            const lw = (t.coin ? ANGLE : t.horizontal ? LONGUEUR : EPAISSEUR) * f
            const lh = (t.coin ? ANGLE : t.horizontal ? EPAISSEUR : LONGUEUR) * f
            return (
              <rect
                key={i}
                x={t.x - lw / 2}
                y={t.y - lh / 2}
                width={lw}
                height={lh}
                rx={(t.coin ? 4 : EPAISSEUR / 2) * f}
                fill="#f8f08a"
                className={visible ? 'point-labyrinthe' : 'opacity-0'}
                style={{ animationDelay: `${Math.min(i * 30, 1800)}ms` }}
              />
            )
          })}
        </svg>
      )}
    </div>
  )
}
