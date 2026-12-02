import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import HeroScene from "./HeroScene.jsx";
import VideoMorph from "./VideoMorph.jsx";
import photoHacker from "../../assets/images/Hacker nuit MMI.png";
import { SLOT_PRINCIPAL } from "../../data/fantomesHero.js";
import Fantome from "../decor/Fantome.jsx";
import { opaciteNav } from "../layout/visibiliteNav.js";

// Étapes de l'intro (en fraction du scroll de la section)
const MORPH = [0.07, 0.45]; // le hacker perd sa capuche (vidéo « Hacker to Ghost » lue au scroll) — ~1,5 écran de scroll
const DEPART = [MORPH[0], MORPH[0] + 0.025]; // photo de départ → vidéo
const RELAIS = [MORPH[1] - 0.01, MORPH[1] + 0.03]; // fin de la vidéo → fondu vers le fantôme SVG
const DEZOOM = [0.56, 0.88]; // le fantôme rapetisse et rejoint les autres
const NAV = [0.77, 0.91]; // la barre de nav apparaît

// Photo du hacker calée sur la 1re image de la vidéo (mesurée : hacker 192 px de large dans la vidéo,
// fantôme final 183 px → repère du fantôme SVG 400 × 440). En % du conteneur.
const PHOTO_DEPART = { left: "11.5%", top: "1.1%", width: "76.6%" };

/**
 * Intro de la page Événement (après « Découvrir le site ») :
 * 1. la photo du hacker à capuche, sans nav ni footer
 * 2. au scroll : vidéo « Hacker to Ghost » lue en même temps que le scroll (il perd sa capuche)
 * 2 bis. fin de la vidéo → fondu vers le fantôme SVG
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
  const texteOp = useTransform(p, [0.42, 0.48, 0.56, 0.61], [0, 1, 1, 0]);

  // photo → vidéo → fantôme SVG. Tant que la vidéo n'est pas prête, la photo reste jusqu'au fantôme.
  const [videoPrete, setVideoPrete] = useState(false);
  const quandPrete = useCallback(() => setVideoPrete(true), []);
  // fantôme SVG : opaque dès le début du relais, sous la vidéo qui s'efface (pas de transparence pendant le fondu)
  const opaciteSvg = useTransform(p, [RELAIS[0] - 0.002, RELAIS[0]], [0, 1]);
  // vidéo : opaque dès le début de la métamorphose (la photo s'efface par-dessus), puis fondu vers le SVG
  const opaciteVideo = useTransform(p, [DEPART[0] - 0.002, DEPART[0], RELAIS[0], RELAIS[1]], [0, 1, 1, 0]);
  const photoVersVideo = useTransform(p, DEPART, [1, 0]);
  const photoVersSvg = useTransform(p, RELAIS, [1, 0]);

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
      <div className="relative animate-flotte" style={{ animationDuration: "7s" }}>
        <motion.div style={{ opacity: opaciteSvg }}>
          <Fantome degrade="violet" className="w-full" />
        </motion.div>
        <VideoMorph progress={p} plage={MORPH} onPret={quandPrete} style={{ opacity: opaciteVideo }} />
        {/* état de départ : la photo du hacker, puis la vidéo prend le relais quand on scrolle */}
        <motion.img
          src={photoHacker}
          alt=""
          aria-hidden="true"
          className="absolute"
          style={{ ...PHOTO_DEPART, opacity: videoPrete ? photoVersVideo : photoVersSvg }}
        />
      </div>
    </motion.div>
  );

  return (
    <section ref={ref} className="relative h-[480vh]" aria-label="Introduction">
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
