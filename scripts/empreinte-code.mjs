// Calcule l'empreinte d'un code à coller dans src/config.js — le mot n'est jamais écrit dans le site.
// Utilisation :  npm run empreinte -- MONMOT
// (même calcul que src/lib/acces.js : PBKDF2-SHA256 salé, puis SHA-256 du jeton)
import { createHash, pbkdf2Sync } from 'node:crypto'
import { ITERATIONS, SEL } from '../src/lib/parametresCode.js'

const mot = (process.argv[2] ?? '').trim().toUpperCase()
if (!mot) {
  console.error('Donne le mot :  npm run empreinte -- MONMOT')
  process.exit(1)
}
const jeton = pbkdf2Sync(mot, SEL, ITERATIONS, 32, 'sha256').toString('hex')
const empreinte = createHash('sha256').update(jeton).digest('hex')
console.log(`${mot.length} lettres → empreinte à coller dans config.js :\n${empreinte}`)
