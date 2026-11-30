import logoNuitMMI from '../../assets/images/Logo Nuit MMI.png'

export default function Logo({ className = '', annee = false }) {
  return (
    <span className={`relative inline-flex items-center ${className}`} aria-label="Nuit MMI">
      <img src={logoNuitMMI} alt="Nuit MMI" className="h-[1.8em] w-auto object-contain" />
      {annee && (
        <span aria-hidden="true" className="absolute -top-1 -right-7 font-titre text-[0.32em] text-current">
          2027
        </span>
      )}
    </span>
  )
}
