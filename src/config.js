// ===== Réglages faciles à modifier =====

// Début de la Nuit MMI (fin du compte à rebours).
export const DEBUT_NUIT = new Date('2027-01-07T09:00:00+01:00')

// Nombre de lettres du mot de passe (une case par lettre).
export const LONGUEUR_CODE = 11

// SHA-256 du mot de passe en MAJUSCULES : le mot n'apparaît jamais en clair dans le code.
// (actuellement : le mot de 11 lettres caché dans les posts)
// Pour le changer : `echo -n NOUVEAUMOT | sha256sum` puis coller le résultat ici.
export const HASH_CODE = 'c7d6687c9444ab73773c50720fb9401d4b64cff8b0c02e25cc0517e28f5abbc3'

// Bouton « Relancer » dans le header : oublie le code trouvé et renvoie sur la page piratée.
// Pratique pour les tests / démos. Mettre à `false` pour le cacher (ex. avant la mise en ligne).
export const BOUTON_RELANCER = false

// Ce que répond le hacker quand le code est faux.
export const MOQUERIES = [
  '« Raté. Recommencez. » — le hacker',
  '« Même pas proche. » — le hacker',
  '« Regardez mieux les stories… » — le hacker',
  '« Le temps file, vous savez. » — le hacker',
]
