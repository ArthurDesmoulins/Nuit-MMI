import { useEffect, useState } from 'react'

function calculer(cible) {
  const reste = Math.max(0, cible.getTime() - Date.now())
  const s = Math.floor(reste / 1000)
  return {
    jours: Math.floor(s / 86400),
    heures: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    secondes: s % 60,
    fini: reste === 0,
  }
}

// Renvoie jours / heures / minutes / secondes restants, mis à jour chaque seconde.
export function useCompteARebours(cible) {
  const [t, setT] = useState(() => calculer(cible))
  useEffect(() => {
    const id = setInterval(() => setT(calculer(cible)), 1000)
    return () => clearInterval(id)
  }, [cible])
  return t
}

export const deuxChiffres = (n) => String(n).padStart(2, '0')
