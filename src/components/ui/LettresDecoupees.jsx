// Mot en « lettres découpées » façon lettre anonyme (style de la maquette).
import { STYLES_LETTRE } from './stylesLettres.js'

// Chaque lettre reçoit un fond, une couleur, une police et une rotation différents.

const ROTATIONS = [-4, 3, -2, 5, -3, 2, -5, 4]
const ECHELLES = [1, 0.9, 1.06, 0.94, 1.02, 0.92]

export function LettreDecoupee({ lettre, index = 0, className = '' }) {
  const style = STYLES_LETTRE[index % STYLES_LETTRE.length]
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center px-[0.12em] py-[0.06em] leading-none ${style} ${className}`}
      style={{
        transform: `rotate(${ROTATIONS[index % ROTATIONS.length]}deg)`,
        fontSize: `${ECHELLES[index % ECHELLES.length]}em`,
      }}
    >
      {lettre}
    </span>
  )
}

/**
 * @param texte   le mot à afficher
 * @param depart  décale le cycle de styles (pour varier deux mots voisins)
 */
export default function LettresDecoupees({ texte, depart = 0, className = '', espace = '0.06em', retourLigne = true }) {
  let n = depart
  return (
    <span aria-label={texte} role="text" className={`inline-flex ${retourLigne ? 'flex-wrap' : 'flex-nowrap whitespace-nowrap'} items-center align-middle ${className}`} style={{ gap: espace }}>
      {[...texte].map((l, i) =>
        l === ' ' ? (
          <span key={i} aria-hidden="true" className="w-[0.35em]" />
        ) : (
          <LettreDecoupee key={i} lettre={l} index={n++} />
        ),
      )}
    </span>
  )
}
