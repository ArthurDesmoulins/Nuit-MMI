// Position des fantômes du hero (en % de l'écran, taille en vmin).
// `entree` = d'où ils arrivent pendant l'intro (en vw / vh).
export const FANTOMES_HERO = [
  { id: 'a', left: 22, top: 36, taille: 24, rot: 20, degrade: 'rose', regard: 4, entree: [-60, -20], derive: [50, -30], duree: 11 },
  { id: 'b', left: 46, top: 42, taille: 25, rot: -62, degrade: 'roseInverse', regard: 6, entree: [0, -80], derive: [-40, 35], duree: 13 },
  { id: 'c', left: 85, top: 30, taille: 21, rot: 24, degrade: 'marine', regard: -4, entree: [60, -40], derive: [-35, 40], duree: 10 },
  { id: 'd', left: 15, top: 74, taille: 21, rot: -14, degrade: 'marine', regard: 6, entree: [-50, 50], derive: [45, -25], duree: 12 },
]
// Emplacement final du fantôme de l'intro (celui qui a perdu sa capuche)
export const SLOT_PRINCIPAL = { left: 66, top: 62, taille: 23, rot: 22 }
