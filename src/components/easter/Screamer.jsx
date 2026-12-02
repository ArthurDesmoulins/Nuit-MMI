import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import photoSinge from '../../assets/images/singe.jpg'

// 🐒 Easter egg « screamer » : un singe en gros plan surgit avec un gros cri, puis on revient au code.

const DUREE = 1900 // ms

// Cri généré (pas de fichier) : scies désaccordées qui montent puis chutent + souffle, saturés
function crier() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t = ctx.currentTime
    const fin = DUREE / 1000
    const sortie = ctx.createDynamicsCompressor()
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.exponentialRampToValueAtTime(1, t + 0.03)
    volume.gain.setValueAtTime(1, t + fin - 0.4)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + fin)
    const saturation = ctx.createWaveShaper()
    const courbe = new Float32Array(1024)
    for (let i = 0; i < courbe.length; i++) {
      const x = (i / courbe.length) * 2 - 1
      courbe[i] = Math.tanh(x * 6)
    }
    saturation.curve = courbe
    saturation.connect(volume).connect(sortie).connect(ctx.destination)

    for (const [base, decal] of [
      [620, 0],
      [655, 7],
      [930, -5],
    ]) {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(base * 0.6, t)
      osc.frequency.exponentialRampToValueAtTime(base * 1.6, t + 0.25)
      osc.frequency.exponentialRampToValueAtTime(base, t + fin)
      osc.detune.value = decal * 10
      // vibrato
      const lfo = ctx.createOscillator()
      const profondeur = ctx.createGain()
      lfo.frequency.value = 11
      profondeur.gain.value = 40
      lfo.connect(profondeur).connect(osc.frequency)
      osc.connect(saturation)
      osc.start(t)
      lfo.start(t)
      osc.stop(t + fin)
      lfo.stop(t + fin)
    }
    // souffle
    const tampon = ctx.createBuffer(1, ctx.sampleRate * fin, ctx.sampleRate)
    const d = tampon.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5
    const souffle = ctx.createBufferSource()
    souffle.buffer = tampon
    const filtre = ctx.createBiquadFilter()
    filtre.type = 'bandpass'
    filtre.frequency.value = 1800
    souffle.connect(filtre).connect(saturation)
    souffle.start(t)
    souffle.stop(t + fin)
    return ctx
  } catch {
    return null // audio indisponible
  }
}

export default function Screamer({ onFin }) {
  useEffect(() => {
    const son = crier()
    const fin = setTimeout(onFin, DUREE)
    return () => {
      clearTimeout(fin)
      // le cri s'arrête net dès que le singe disparaît (et un seul cri, même si React relance l'effet en dev)
      son?.close().catch(() => {})
    }
  }, [onFin])

  return createPortal(
    <motion.div
      role="alert"
      aria-label="Bouh !"
      className="fixed inset-0 z-[200] overflow-hidden bg-black"
      initial={{ opacity: 1 }}
      animate={{ x: [0, -24, 20, -16, 18, -10, 12, 0, -8, 6, 0], y: [0, 14, -18, 10, -12, 8, -6, 0, 4, -4, 0] }}
      transition={{ duration: 0.8, repeat: 1 }}
    >
      <motion.div className="absolute inset-0" initial={{ scale: 2.2 }} animate={{ scale: [2.2, 1.05, 1.12, 1.05] }} transition={{ duration: DUREE / 1000, times: [0, 0.08, 0.5, 1] }}>
        <img src={photoSinge} alt="" className="h-full w-full object-cover object-[50%_35%]" />
      </motion.div>
      {/* flash rouge */}
      <motion.div className="absolute inset-0 bg-[#c0182a] mix-blend-multiply" initial={{ opacity: 0.9 }} animate={{ opacity: [0.9, 0, 0.5, 0, 0.3, 0] }} transition={{ duration: 0.9 }} />
    </motion.div>,
    document.body,
  )
}
