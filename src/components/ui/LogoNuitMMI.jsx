// Logo Nuit MMI en vectoriel (repris de Logo.svg) : net à toutes les tailles.
// Couleur = currentColor (blanc par défaut via text-white).
// aria-hidden : copie décorative (ex. calques du glitch), ignorée par les lecteurs d'écran.
export default function LogoNuitMMI({ className = '', annee = true, titre = 'Nuit MMI 2027', style, 'aria-hidden': cache = false }) {
  const a11y = cache ? { 'aria-hidden': true } : { role: 'img', 'aria-label': titre }
  return (
    <svg viewBox="0 0 463.08 279.68" className={className} style={style} {...a11y} fill="currentColor">
      {/* NUIT */}
      <path d="M101.14,7.81l-.02,133.59-101.12-.02L.02,5.54l83.18,106.77.02-104.51h17.92Z" />
      <path
        fillRule="evenodd"
        d="M201.51,12.38c-4.76-.2-4.33-5.66-12.23-5.67-10.26,0-16.57,7.69-20.52,7.69-5.92,0-9.47-7.69-19.33-6.88-10.23.84-14.21,5.66-19.33,5.66s-14.89-5.38-14.89-5.38v81.25c-.01,29.64,22.11,53.66,49.35,53.67,27.25,0,49.19-24.01,49.2-53.66V7.82s-7.77,4.76-12.25,4.56ZM151.52,98.01c-4.57,0-8.27-3.81-8.27-8.49s3.71-8.5,8.28-8.5c4.57,0,8.27,3.81,8.27,8.5s-3.71,8.49-8.28,8.49ZM195.59,98.01c-4.57,0-8.27-3.8-8.27-8.49s3.71-8.49,8.28-8.49,8.27,3.8,8.27,8.49-3.71,8.5-8.28,8.49Z"
      />
      <path d="M245.74,141.42h-17.92s.02-133.6.02-133.6h17.92s-.02,133.6-.02,133.6Z" />
      <path d="M352.55,7.84v16.89s-25.24,0-25.24,0l-.02,116.71h-43.89s.02-116.71.02-116.71h-25.42s0-16.89,0-16.89h94.53Z" />
      {/* MMI */}
      <path d="M166.4,220.57l60.35-76.73-.02,135.84-120.68-.02.02-135.84,60.33,76.75Z" />
      <path d="M306.54,219.68l60.35-76.73-.02,135.84-120.68-.02.02-135.84,60.33,76.75Z" />
      <path d="M398.92,276.06h-17.92s.02-133.6.02-133.6h17.92s-.02,133.6-.02,133.6Z" />
      {/* pointillés entre les deux M */}
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.64">
        <line x1="306.73" y1="158.45" x2="306.73" y2="158.92" />
        <line x1="306.73" y1="169.85" x2="306.73" y2="188.05" strokeDasharray=".91 10.92" />
        <line x1="306.72" y1="193.51" x2="306.72" y2="193.98" />
      </g>
      {annee && (
        <text x="378.78" y="37.25" fontFamily="'Fira Sans', sans-serif" fontSize="44" fontWeight="700" letterSpacing="-2.4">
          2027
        </text>
      )}
    </svg>
  )
}
