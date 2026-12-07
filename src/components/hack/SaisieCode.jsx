import { LONGUEUR_CODE } from '../../config.js'
import { STYLES_LETTRE } from '../ui/stylesLettres.js'

const ROT = [-4, 3, -2, 4, -3, 2]
const LETTRE = /^[a-zA-ZÀ-ÿ]$/

/**
 * Les 11 cases du code. Chaque lettre tapée devient une lettre « découpée ».
 * @param erreur   true pendant l'animation d'erreur (tremblement)
 * @param valide   code trouvé → cases verrouillées
 */
export default function SaisieCode({ valeurs, setValeurs, refs, erreur = false, valide = false }) {
  const poser = (i, l) => {
    const n = [...valeurs]
    n[i] = l
    setValeurs(n)
    if (l && i < LONGUEUR_CODE - 1) refs.current[i + 1]?.focus()
  }

  // Repli pour les claviers mobiles (pas de keydown fiable)
  const changer = (i, v) => {
    const lettres = v.replace(/[^a-zA-ZÀ-ÿ]/g, '').toUpperCase()
    poser(i, lettres.length > 1 && lettres[0] !== valeurs[i] ? lettres[0] : lettres.slice(-1))
  }

  const touche = (i, e) => {
    if (!valide && LETTRE.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault()
      poser(i, e.key.toUpperCase())
      return
    }
    if (e.key === 'Backspace' && !valeurs[i] && i > 0) {
      e.preventDefault()
      const n = [...valeurs]
      n[i - 1] = ''
      setValeurs(n)
      refs.current[i - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < LONGUEUR_CODE - 1) refs.current[i + 1]?.focus()
  }

  const coller = (e) => {
    const t = (e.clipboardData.getData('text') || '').replace(/[^a-zA-ZÀ-ÿ]/g, '').toUpperCase().slice(0, LONGUEUR_CODE)
    if (!t) return
    e.preventDefault()
    setValeurs(Array.from({ length: LONGUEUR_CODE }, (_, k) => t[k] || ''))
    refs.current[Math.min(t.length, LONGUEUR_CODE - 1)]?.focus()
  }

  return (
    <div role="group" aria-label={`Code de ${LONGUEUR_CODE} lettres`} className={`flex w-full flex-wrap justify-center gap-2 sm:flex-nowrap lg:gap-3 ${erreur ? 'animate-tremble' : ''}`}>
      {valeurs.map((v, i) => {
        const plein = Boolean(v)
        const style = STYLES_LETTRE[i % STYLES_LETTRE.length]
        return (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={v}
            readOnly={valide}
            maxLength={2}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-label={`Lettre ${i + 1}`}
            onChange={(e) => changer(i, e.target.value)}
            onKeyDown={(e) => touche(i, e)}
            onPaste={coller}
            onFocus={(e) => e.target.select()}
            className={`aspect-[3/4] min-w-0 max-w-[96px] grow-0 basis-[calc((100%-2.5rem)/6)] p-0 text-center text-[clamp(1.5rem,7vw,3.6rem)] sm:grow sm:basis-0 leading-none caret-rose outline-none transition-[transform,background-color] duration-200 ${
              valide
                ? 'scale-105 bg-jaune font-archivo text-nuit'
                : plein && erreur
                  ? 'bg-nuit font-courier text-rose ring-2 ring-rose'
                  : plein
                    ? style
                    : 'border-2 border-dashed border-rose/70 bg-transparent text-white focus:border-solid focus:border-jaune'
            }`}
            style={{ transform: plein && !valide ? `rotate(${ROT[i % ROT.length]}deg)` : undefined, transitionDelay: valide ? `${i * 40}ms` : undefined }}
          />
        )
      })}
    </div>
  )
}
