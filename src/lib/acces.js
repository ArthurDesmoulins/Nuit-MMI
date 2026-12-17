import { HASH_CODE, HASH_EASTER_EGG, HASH_PONG, HASH_REDIRECTION, HASH_SCREAMER } from '../config.js'
import { ITERATIONS, SEL } from './parametresCode.js'

// ===== Vérification des codes =====
// Aucun mot n'est écrit dans le code source. Pour un mot tapé :
//   jeton     = PBKDF2-SHA256(mot en MAJUSCULES, SEL, 150 000 itérations)  → lent : décourage les essais en masse
//   empreinte = SHA-256(jeton)                                             → c'est elle qui est dans config.js
// Le navigateur ne garde que le JETON (jamais le mot). Comme config.js ne contient que l'empreinte,
// on ne peut pas fabriquer un jeton valide en lisant le code : il faut vraiment connaître le mot.

const CLE = 'nuitmmi-code'
const encodeur = new TextEncoder()
const hex = (tampon) => [...new Uint8Array(tampon)].map((b) => b.toString(16).padStart(2, '0')).join('')
const estJeton = (v) => /^[0-9a-f]{64}$/.test(v)

const jetons = new Map() // mot → jeton (le calcul est volontairement lent : on ne le fait qu'une fois)

async function jetonDe(mot) {
  const valeur = mot.trim().toUpperCase()
  if (!jetons.has(valeur)) {
    jetons.set(
      valeur,
      (async () => {
        try {
          const cle = await crypto.subtle.importKey('raw', encodeur.encode(valeur), 'PBKDF2', false, ['deriveBits'])
          const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encodeur.encode(SEL), iterations: ITERATIONS }, cle, 256)
          return hex(bits)
        } catch {
          return ''
        }
      })(),
    )
  }
  return jetons.get(valeur)
}

async function empreinteDuJeton(jeton) {
  try {
    return hex(await crypto.subtle.digest('SHA-256', encodeur.encode(jeton)))
  } catch {
    return ''
  }
}

const empreinteDuMot = async (mot) => empreinteDuJeton(await jetonDe(mot))

// Jeton d'un mot (pour signaler au serveur une connexion réussie, sans jamais envoyer le mot)
export const jetonDuCode = (mot) => jetonDe(mot)

// Le vrai code
export async function verifierCode(code) {
  return (await empreinteDuMot(code)) === HASH_CODE
}

// Easter egg : site débloqué en mode destruction
export async function verifierEasterEgg(code) {
  return (await empreinteDuMot(code)) === HASH_EASTER_EGG
}

// Easter egg : screamer (ne débloque rien)
export async function verifierScreamer(code) {
  return (await empreinteDuMot(code)) === HASH_SCREAMER
}

// Easter egg : Pong (ne débloque rien non plus)
export async function verifierPong(code) {
  return (await empreinteDuMot(code)) === HASH_PONG
}

// Easter egg : redirection vers un lien (ne débloque rien)
export async function verifierRedirection(code) {
  return (await empreinteDuMot(code)) === HASH_REDIRECTION
}

// On garde l'accès : le site reste déverrouillé si on revient plus tard. Seul le jeton est stocké, jamais le mot.
export async function memoriserAcces(code) {
  const jeton = await jetonDe(code)
  try {
    if (jeton) localStorage.setItem(CLE, jeton)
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

// Empreinte de l'accès mémorisé (rapide : un seul SHA-256 du jeton).
// Les anciennes versions gardaient le mot en clair : on le convertit en jeton au passage.
async function empreinteMemorisee() {
  let valeur = ''
  try {
    valeur = localStorage.getItem(CLE) || ''
  } catch {
    return ''
  }
  if (!valeur) return ''
  if (!estJeton(valeur)) {
    const jeton = await jetonDe(valeur)
    const h = await empreinteDuJeton(jeton)
    if (h === HASH_CODE || h === HASH_EASTER_EGG) await memoriserAcces(valeur)
    else oublierAcces()
    return h
  }
  return empreinteDuJeton(valeur)
}

// L'accès mémorisé est revérifié : écrire n'importe quoi dans le stockage ne suffit pas.
// Le vrai code et l'easter egg « destruction » débloquent le site.
export async function estDeverrouille() {
  const h = await empreinteMemorisee()
  return h === HASH_CODE || h === HASH_EASTER_EGG
}

// Site débloqué avec l'easter egg → mode destruction actif
export async function estModeDestruction() {
  return (await empreinteMemorisee()) === HASH_EASTER_EGG
}
