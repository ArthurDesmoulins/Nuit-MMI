import { HASH_CODE, HASH_EASTER_EGG, HASH_SCREAMER } from '../config.js'

const CLE = 'nuitmmi-code'

async function empreinte(code) {
  const valeur = code.trim().toUpperCase()
  try {
    const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(valeur))
    return [...new Uint8Array(octets)].map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return ''
  }
}

// Le vrai code (POLYVALENCE)
export async function verifierCode(code) {
  return (await empreinte(code)) === HASH_CODE
}

// L'easter egg : l'autre mot de 11 lettres → site débloqué en mode destruction
export async function verifierEasterEgg(code) {
  return (await empreinte(code)) === HASH_EASTER_EGG
}

// L'autre easter egg : le mot du screamer (ne débloque rien)
export async function verifierScreamer(code) {
  return (await empreinte(code)) === HASH_SCREAMER
}

// On garde le code trouvé : le site reste déverrouillé si on revient plus tard.
export function memoriserAcces(code) {
  try {
    localStorage.setItem(CLE, code.trim().toUpperCase())
  } catch {
    /* stockage indisponible */
  }
}

export function oublierAcces() {
  try {
    localStorage.removeItem(CLE)
  } catch {
    /* stockage indisponible */
  }
}

function codeMemorise() {
  try {
    return localStorage.getItem(CLE) || ''
  } catch {
    return ''
  }
}

// Le code mémorisé est revérifié : écrire n'importe quoi dans le stockage ne suffit pas.
// Les deux mots (le vrai et l'easter egg) débloquent le site.
export async function estDeverrouille() {
  const code = codeMemorise()
  if (!code) return false
  const h = await empreinte(code)
  return h === HASH_CODE || h === HASH_EASTER_EGG
}

// Site débloqué avec le mot de l'easter egg → mode destruction actif
export async function estModeDestruction() {
  const code = codeMemorise()
  return code.length > 0 && (await verifierEasterEgg(code))
}
