// Rythme d'un glitch (page piratée) : un cycle de « duree » secondes, dont la salve tombe vers 88 % du cycle.
// « premiere » = quand la toute première salve doit arriver après l'ouverture de la page (en s).
export const glitch = (duree, premiere = 0.5) => ({ '--g-duree': `${duree}s`, '--g-delai': `${(premiere - duree * 0.88).toFixed(2)}s` })
