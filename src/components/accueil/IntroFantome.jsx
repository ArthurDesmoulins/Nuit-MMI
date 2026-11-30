import { useEffect, useId, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import HeroScene from "./HeroScene.jsx";
import { SLOT_PRINCIPAL } from "../../data/fantomesHero.js";
import { Yeux } from "../decor/Fantome.jsx";
import { DegradeCapuche } from "../decor/HackerCapuche.jsx";
import {
  CAPUCHE,
  CORPS_FANTOME,
  DEGRADES,
  ORDI,
  VISAGE,
} from "../decor/formes.js";
import { opaciteNav } from "../layout/visibiliteNav.js";

// Étapes de l'intro (en fraction du scroll de la section)
const MORPH = [0.08, 0.38]; // le hacker perd sa capuche et son ordi
const DEZOOM = [0.5, 0.86]; // le fantôme rapetisse et rejoint les autres
const NAV = [0.74, 0.9]; // la barre de nav apparaît

/** Le fantôme qui se transforme : toutes les couches du hacker + du fantôme classique. */
function FantomeMorph({ progress }) {
  const id = useId();
  const capucheY = useTransform(progress, MORPH, [0, -170]);
  const capucheRot = useTransform(progress, MORPH, [0, -14]);
  const capucheOp = useTransform(progress, [MORPH[0] + 0.1, MORPH[1]], [1, 0]);
  const visageOp = useTransform(
    progress,
    [MORPH[0] + 0.06, MORPH[1] - 0.04],
    [1, 0],
  );
  const corpsOp = useTransform(
    progress,
    [MORPH[0] + 0.04, MORPH[1] - 0.06],
    [0, 1],
  );
  const ordiY = useTransform(progress, MORPH, [0, 260]);
  const ordiOp = useTransform(progress, [MORPH[0], MORPH[1] - 0.05], [1, 0]);
  const [haut, bas] = DEGRADES.violet;

  return (
    <svg
      viewBox="0 0 400 440"
      overflow="visible"
      aria-hidden="true"
      className="w-full"
    >
      <DegradeCapuche id={id} />
      <defs>
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={haut} />
          <stop offset="1" stopColor={bas} />
        </linearGradient>
      </defs>
      <motion.path
        d={CORPS_FANTOME}
        fill={`url(#${id}-c)`}
        style={{ opacity: corpsOp }}
      />
      <motion.path
        d={CAPUCHE}
        fill={`url(#${id})`}
        style={{ y: capucheY, rotate: capucheRot, opacity: capucheOp }}
      />
      <motion.path
        d={VISAGE}
        fill={`url(#${id}-v)`}
        style={{ opacity: visageOp }}
      />
      <Yeux />
      <motion.g style={{ y: ordiY, opacity: ordiOp }}>
        <path d={ORDI} fill="#23214a" />
      </motion.g>
    </svg>
  );
}

/**
 * Intro de la page Événement (après « Découvrir le site ») :
 * 1. le hacker à capuche derrière son ordi, sans nav ni footer
 * 2. au scroll il perd sa capuche → fantôme classique
 * 3. on scrolle encore : il dézoome, les autres fantômes arrivent, la nav apparaît → hero.
 */
export default function IntroFantome() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // le fantôme passe du centre (en grand) à sa place dans le hero
  const echelle = useTransform(p, DEZOOM, [1, SLOT_PRINCIPAL.taille / 62]);
  const x = useTransform(p, DEZOOM, ["0vw", `${SLOT_PRINCIPAL.left - 50}vw`]);
  const y = useTransform(p, DEZOOM, ["0vh", `${SLOT_PRINCIPAL.top - 50}vh`]);
  const rotate = useTransform(p, DEZOOM, [0, SLOT_PRINCIPAL.rot]);
  const indiceOp = useTransform(p, [0, 0.06], [1, 0]);
  const texteOp = useTransform(p, [0.34, 0.4, 0.5, 0.56], [0, 1, 1, 0]);

  // nav cachée pendant l'intro
  useEffect(() => {
    opaciteNav.set(0);
    return () => opaciteNav.set(1);
  }, []);
  useMotionValueEvent(p, "change", (v) =>
    opaciteNav.set(Math.min(1, Math.max(0, (v - NAV[0]) / (NAV[1] - NAV[0])))),
  );

  const principal = (
    <motion.div
      className="absolute top-1/2 left-1/2 w-[62vmin] -translate-x-1/2 -translate-y-1/2"
      style={{ x, y, scale: echelle, rotate }}
    >
      <div className="animate-flotte" style={{ animationDuration: "7s" }}>
        <FantomeMorph progress={p} />
      </div>
    </motion.div>
  );

  return (
    <section ref={ref} className="relative h-[420vh]" aria-label="Introduction">
      <div className="sticky top-0 h-svh overflow-hidden">
        <HeroScene progress={p} principal={principal} />

        <motion.p
          className="pointer-events-none absolute inset-x-0 top-[12vh] text-center font-titre text-[clamp(1.4rem,3vw,2.4rem)] font-bold text-jaune"
          style={{ opacity: texteOp }}
        >
          Le hacker ? Juste un fantôme.
        </motion.p>

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 font-titre text-sm tracking-widest text-white/80 uppercase"
          style={{ opacity: indiceOp }}
        >
          Scrolle pour le démasquer
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="text-xl text-jaune"
          >
            ↓
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
