import { BOUTON_RELANCER } from "../../config.js";
import { oublierAcces } from "../../lib/acces.js";

// Remet le site à zéro : oublie le code trouvé, revient sur la page piratée et recharge tout.
// Se cache avec BOUTON_RELANCER = false dans src/config.js.
export default function BoutonRelancer({ className = "" }) {
  if (!BOUTON_RELANCER) return null;

  const relancer = () => {
    oublierAcces();
    window.location.hash = "#/";
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={relancer}
      title="Oublier le code et revenir au site piraté"
      className={`group inline-flex cursor-pointer items-center gap-2 border-2 border-rose px-3 py-1.5 font-titre text-[18px] font-bold text-rose transition-colors hover:bg-rose hover:text-nuit ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-[1em] transition-transform duration-500 group-hover:-rotate-180"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="square"
      >
        <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />
      </svg>
      <span className="hidden sm:inline">Relancer</span>
      <span className="sr-only sm:hidden">Relancer le site</span>
    </button>
  );
}
