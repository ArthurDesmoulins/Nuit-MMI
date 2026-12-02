// ===== Réglages faciles à modifier =====

// Début de la Nuit MMI (fin du compte à rebours).
export const DEBUT_NUIT = new Date('2027-01-07T09:00:00+01:00')

// Nombre de lettres du mot de passe (une case par lettre).
export const LONGUEUR_CODE = 11

// SHA-256 du mot de passe en MAJUSCULES : le mot n'apparaît jamais en clair dans le code.
// (actuellement : le mot de 11 lettres caché dans les posts)
// Pour le changer : `echo -n NOUVEAUMOT | sha256sum` puis coller le résultat ici.
export const HASH_CODE = 'c7d6687c9444ab73773c50720fb9401d4b64cff8b0c02e25cc0517e28f5abbc3'

// 🥚 Easter egg : un AUTRE mot de 11 lettres ouvre aussi le site… mais en « mode destruction »
// (fusil à pompe : on tire partout pour démolir le site). Même principe : SHA-256 du mot en MAJUSCULES.
// (actuellement : DESTRUCTION)
export const HASH_EASTER_EGG = 'fafdaaf4023195a7a1b13aec563884075beacaedab5cd9ef3703504ebcb5b094'

// 🐒 Easter egg n°2 : encore un autre mot de 11 lettres → screamer (singe en gros plan + gros son),
// puis retour à l'écran du code. Ne débloque PAS le site. (actuellement : MACAQUERIES)
// Photo : src/assets/images/singe.jpg
export const HASH_SCREAMER = '3f8a2de3473c7b6176eb616e792908e008f7eb21c629d4e49f22e6f727d05135'

// Bouton « Relancer » dans le header : oublie le code trouvé et renvoie sur la page piratée.
// Pratique pour les tests / démos. Mettre à `false` pour le cacher (ex. avant la mise en ligne).
export const BOUTON_RELANCER = true

// Ce que répond le hacker quand le code est faux.
export const MOQUERIES = [
  '« Raté. Recommencez. » — le hacker',
  '« Même pas proche. » — le hacker',
  '« Regardez mieux les stories… » — le hacker',
  '« Le temps file, vous savez. » — le hacker',
]
