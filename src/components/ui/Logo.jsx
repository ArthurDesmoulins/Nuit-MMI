import LogoNuitMMI from './LogoNuitMMI.jsx'

// Logo du header, du menu mobile et du footer : le logo vectoriel, à la hauteur de 1,8 × la taille de police.
// @param annee  affiche « 2027 » (oui par défaut, comme sur le logo officiel)
export default function Logo({ className = '', annee = true }) {
  return (
    <span className={`inline-flex items-center text-white ${className}`}>
      <LogoNuitMMI annee={annee} className="h-[1.8em] w-auto" />
    </span>
  )
}
