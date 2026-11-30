import { motion } from 'motion/react'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'

// Carte crème penchée avec la menace du hacker.
export default function MessageHacker() {
  return (
    <motion.div
      className="relative mx-auto w-full max-w-[1120px] bg-creme px-8 py-16 text-center text-nuit sm:px-16 md:px-24 md:py-24"
      style={{ clipPath: 'polygon(9% 0, 100% 3%, 92% 84%, 0 100%)' }}
      initial={{ opacity: 0, y: 40, rotate: -3 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <p className="font-texte text-[clamp(1.6rem,3.5vw,3.2rem)] leading-tight font-bold uppercase">
        J’ai volé <LettresDecoupees texte="votre nuit." className="text-[0.95em]" depart={0} />
        <br />
        le code est caché
        <br />
        <LettresDecoupees texte="partout." className="my-2 text-[0.95em]" depart={3} />
        <br />
        Trouvez-le ou j’efface tout.
      </p>
      <p className="mt-8 font-titre text-xl md:text-2xl">— Le Hacker</p>
    </motion.div>
  )
}
