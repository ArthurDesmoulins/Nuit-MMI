// Calcule l'empreinte du mot de passe de la page admin, à coller dans public/api/config.php (ADMIN_EMPREINTE).
// Le mot de passe lui-même n'est jamais écrit dans le site.
// Utilisation :  npm run mdp-admin -- MonMotDePasse
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const mdp = process.argv[2] ?? ''
if (mdp.length < 8) {
  console.error('Choisis un mot de passe d’au moins 8 caractères :  npm run mdp-admin -- MonMotDePasse')
  process.exit(1)
}
// même sel que dans public/api/config.php
const config = readFileSync(new URL('../public/api/config.php', import.meta.url), 'utf8')
const sel = config.match(/ADMIN_SEL = '([^']+)'/)?.[1]
if (!sel) {
  console.error('ADMIN_SEL introuvable dans public/api/config.php')
  process.exit(1)
}
const empreinte = createHash('sha256').update(sel + mdp).digest('hex')
console.log(`Empreinte à coller dans public/api/config.php (ADMIN_EMPREINTE) :\n${empreinte}`)
