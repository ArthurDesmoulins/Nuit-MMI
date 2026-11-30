import { HASH_CODE } from '../config.js'

const CLE = 'nuitmmi-code'

export async function verifierCode(code) {
  const valeur = code.trim().toUpperCase()
  try {
    const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(valeur))
    const hex = [...new Uint8Array(octets)].map((b) => b.toString(16).padStart(2, '0')).join('')
    return hex === HASH_CODE
  } catch {
    return false
  }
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

// Le code mémorisé est revérifié : écrire n'importe quoi dans le stockage ne suffit pas.
export async function estDeverrouille() {
  let code = ''
  try {
    code = localStorage.getItem(CLE) || ''
  } catch {
    /* stockage indisponible */
  }
  return code.length > 0 && verifierCode(code)
}
