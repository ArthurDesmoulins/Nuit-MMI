import { motion } from 'motion/react'

// Gros bouton rond jaune « DÉHACKER le site » / « DÉCOUVRIR le site ».
// sansTir : reste cliquable en mode destruction (easter egg) pour pouvoir avancer dans le site
export default function BoutonRond({ titre, sousTitre = 'le site', onClick, disabled = false, className = '', type = 'button', sansTir = false }) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-sans-tir={sansTir || undefined}
      className={`relative flex aspect-square shrink-0 cursor-pointer flex-col items-center justify-center rounded-full bg-jaune text-nuit shadow-[8px_8px_0_0_#0b0c1d] outline-offset-4 focus-visible:outline-2 focus-visible:outline-rose disabled:cursor-wait ${className}`}
      initial={{ rotate: -8 }}
      whileHover={{ rotate: 4, scale: 1.06 }}
      whileTap={{ scale: 0.92, rotate: -12 }}
      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
    >
      <span className="font-titre text-[1.35em] leading-none font-bold">{titre}</span>
      <span className="mt-1 font-texte text-[0.95em] font-semibold">{sousTitre}</span>
    </motion.button>
  )
}
