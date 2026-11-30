// Générateur pseudo-aléatoire à graine : mêmes valeurs à chaque rendu (React reste « pur »).
export function rng(graine = 1) {
  let s = graine
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
