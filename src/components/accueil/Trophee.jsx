import { motion } from 'motion/react'
import LettresDecoupees from '../ui/LettresDecoupees.jsx'
import FondPacman from '../decor/FondPacman.jsx'

// 👉 Quand tu auras la photo floutée du trophée : importe-la et mets-la en background de la div « photo ».
export default function Trophee() {
  return (
    <section className="relative overflow-hidden">
      <FondPacman variante="trophee" />
      <div className="conteneur section-y relative grid items-center gap-14 md:grid-cols-2 lg:gap-24">
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-20%' }} transition={{ duration: 0.6 }}>
          <h2 className="font-texte text-[clamp(2.4rem,5vw,4rem)] leading-none font-bold">
            LE
            <br />
            <LettresDecoupees texte="TROPHÉE" depart={1} className="mt-3" />
          </h2>
          <div className="mt-8 space-y-5 text-lg">
            <p>
              Encore un peu de patience…
              <br />
              Le mystère sera enfin dévoilé lors de la Nuit MMI.
            </p>
            <p>Imaginé et fabriqué pour cette édition, il récompensera l’équipe gagnante.</p>
            <p>Pour l’instant, il reste dans l’ombre : il sera dévoilé le jour J.</p>
          </div>
          <span className="mt-8 inline-block bg-rose px-8 py-3 font-courier text-lg text-nuit" style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0 100%)' }}>
            RÉVÉLÉ LE JOUR J
          </span>
        </motion.div>

        <motion.div
          className="relative aspect-[4/5] w-full overflow-hidden bg-[#1d1a14] md:max-w-[460px] md:justify-self-center"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-20%' }}
          transition={{ duration: 0.7 }}
        >
          {/* « photo » floutée du trophée */}
          <div
            aria-hidden="true"
            className="absolute inset-0 blur-2xl"
            style={{ background: 'radial-gradient(ellipse 45% 55% at 50% 35%, #f3c33b 0%, #b07a1c 45%, transparent 75%), radial-gradient(ellipse 60% 25% at 50% 92%, #5d6b82 0%, transparent 70%)' }}
          />
          {/* tampon « TOP SECRET » (maquette Figma : pas de cadre, deux mots penchés, TOP décalé à gauche).
              Centré par un conteneur flex : motion gère la rotation, sans écraser un translate. */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="flex w-max flex-col text-[clamp(1.8rem,3.6vw,3.2rem)]"
              initial={{ rotate: -14, scale: 1.6, opacity: 0 }}
              whileInView={{ rotate: -14, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.5 }}
            >
              <LettresDecoupees texte="TOP" depart={0} retourLigne={false} className="ml-[1.4em] self-start" />
              <LettresDecoupees texte="SECRET" depart={3} retourLigne={false} className="mt-[0.1em]" />
            </motion.div>
          </div>
          <span className="sr-only">Photo du trophée floutée : top secret</span>
        </motion.div>
      </div>
    </section>
  )
}
