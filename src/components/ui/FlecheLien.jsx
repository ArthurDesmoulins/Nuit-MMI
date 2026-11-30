// Flèche des boutons-liens (trait net, même épaisseur partout), à la place des caractères ↗ / →.
export default function FlecheLien({ diagonale = true, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-[1.1em] shrink-0 transition-transform duration-300 group-hover:translate-x-1 ${diagonale ? 'group-hover:-translate-y-1' : ''} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="square"
    >
      {diagonale ? <path d="M7 17 17 7M8.5 7H17v8.5" /> : <path d="M4 12h15M13 6l6 6-6 6" />}
    </svg>
  )
}
