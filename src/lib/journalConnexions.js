import { jetonDuCode } from './acces.js'

// Signale au serveur (public/api/connexion.php) qu'un code vient d'être trouvé, pour la page admin.
// On envoie le JETON du code (le serveur vérifie qu'il est valable) et le type d'appareil. Ni le mot, ni l'IP.
// Envoi « sendBeacon » : il part même si la page change juste après (ex. la redirection).

function appareil() {
  const ua = navigator.userAgent
  const type = /iPad|Tablet/i.test(ua) ? 'Tablette' : /Mobi|Android|iPhone/i.test(ua) ? 'Téléphone' : 'Ordinateur'
  const systeme = /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Android/i.test(ua)
      ? 'Android'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac OS X/i.test(ua)
          ? 'macOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : ''
  const navigateur = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /SamsungBrowser/.test(ua)
          ? 'Samsung Internet'
          : /Chrome\//.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : ''
  return [type, systeme, navigateur].filter(Boolean).join(' · ')
}

export async function signalerConnexion(code) {
  try {
    const jeton = await jetonDuCode(code)
    if (!jeton) return
    const corps = new Blob([JSON.stringify({ jeton, appareil: appareil() })], { type: 'text/plain' })
    if (!navigator.sendBeacon?.('api/connexion.php', corps)) {
      fetch('api/connexion.php', { method: 'POST', body: corps, keepalive: true }).catch(() => {})
    }
  } catch {
    /* le journal ne doit jamais bloquer le site */
  }
}
