import { motion } from 'motion/react'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import FlecheLien from '../ui/FlecheLien.jsx'

// Lien de la chaîne Twitch (à remplacer par la vraie)
const LIEN_TWITCH = 'https://www.twitch.tv/'

export default function Live() {
  return (
    <section className="relative overflow-hidden bg-violet">
      <div className="conteneur section-y relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr] lg:gap-20">
        <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-20%' }} transition={{ duration: 0.6 }}>
          <p className="flex items-center gap-3 font-texte text-sm font-bold tracking-wider text-jaune uppercase">
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-jaune opacity-60" />
              <span className="relative inline-flex size-3 rounded-full border-2 border-white/60 bg-jaune" />
            </span>
            24 h en direct sur Twitch
          </p>
          <h2 className="mt-4 font-texte text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.95] font-bold uppercase">
            Venez sur le live
            <br />
            le <LettresDecoupees texte="JOUR J" className="text-[0.85em]" depart={0} />
          </h2>
          <p className="mt-6 max-w-lg text-lg">Suivez les équipes MMI pendant une nuit de création : design, code, vidéo et son, sans interruption.</p>
          <a
            href={LIEN_TWITCH}
            target="_blank"
            rel="noreferrer"
            className="group mt-8 inline-flex items-center gap-4 bg-rose px-8 py-4 text-lg font-bold text-nuit transition-colors hover:bg-jaune"
          >
            Rejoindre le live <FlecheLien />
          </a>
        </motion.div>

        <motion.div
          className="relative overflow-hidden bg-bleu shadow-[0_40px_120px_-30px_rgba(11,12,29,0.55)]"
          initial={{ opacity: 0, rotate: 4, y: 40 }}
          whileInView={{ opacity: 1, rotate: 0, y: 0 }}
          viewport={{ once: true, margin: '-20%' }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        >
          <div className="flex items-center justify-between border-b border-white/20 px-6 py-4 text-sm">
            <span>LE RENDEZ-VOUS</span>
            <span className="flex items-center gap-2 font-bold text-rose">
              <span className="size-1.5 animate-pulse rounded-full bg-rose" /> EN DIRECT
            </span>
          </div>
          <div className="px-6 py-9 md:px-8">
            <p className="font-titre text-[clamp(1.8rem,3vw,2.8rem)] leading-tight font-bold">Le jeudi 7 janv à 10h30</p>
            <p className="mt-5 text-sm">au vendredi 8 janvier à 9 h.</p>
            <p className="text-sm font-bold text-rose">24h de live</p>
          </div>
          <div className="flex gap-6 bg-[#262a76] px-6 py-5">
            <span className="font-titre font-bold whitespace-nowrap text-jaune">100 % MMI</span>
            <span>Une nuit pour créer ensemble et tout montrer.</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
