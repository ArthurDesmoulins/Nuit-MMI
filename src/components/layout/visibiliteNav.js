import { motionValue } from 'motion/react'

// Opacité de la barre de nav, partagée : l'intro du fantôme la cache puis la fait apparaître au scroll.
// 1 = visible (valeur normale sur toutes les pages).
export const opaciteNav = motionValue(1)
