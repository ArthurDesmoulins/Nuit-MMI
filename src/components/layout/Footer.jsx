import { Link } from "react-router-dom";
import LettresDecoupees from "../ui/LettresDecoupees.jsx";
import Logo from "../ui/Logo.jsx";
import Fantome from "../decor/Fantome.jsx";
import { LIENS } from "../../data/liens.js";
import FlecheLien from "../ui/FlecheLien.jsx";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-bleu">
      <div className="conteneur grid gap-12 pt-16 pb-10 md:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="font-texte text-[clamp(2.4rem,5vw,4rem)] leading-none font-bold uppercase">
            La nuit nous
          </p>
          <LettresDecoupees
            texte="RASSEMBLE"
            className="mt-4 text-[clamp(2.2rem,5vw,4.2rem)]"
            depart={0}
          />
          <p className="mt-5 max-w-xs text-sm">
            24 heures de création, de défis et de direct.
            <br />
            Une nuit pour voir les idées prendre vie.
          </p>
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="group mt-6 inline-flex items-center gap-3 bg-rose px-7 py-3 text-sm font-bold text-nuit transition-colors hover:bg-jaune"
          >
            Suivez - nous <FlecheLien />
          </a>
        </div>

        <nav aria-label="Pied de page">
          <p className="font-texte text-lg font-bold text-rose uppercase">
            On vous emmène ?
          </p>
          <ul className="mt-4 space-y-2.5 text-lg">
            {LIENS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition hover:text-jaune">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Fantome
        degrade="rose"
        className="pointer-events-none absolute top-14 -right-16 hidden w-72 animate-flotte lg:block"
      />

      {/* même conteneur que le reste du site ; le trait rose reste dans les marges */}
      <div className="conteneur">
        <div className="flex flex-col items-center justify-between gap-4 border-t-2 border-rose/70 py-6 text-sm md:flex-row">
          <Logo className="text-[30px]" annee />
          <p>Un projet étudiant · MMI Limoges · 2027</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="cursor-pointer transition hover:text-jaune"
          >
            Retour en haut ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
