// ===== Réglages faciles à modifier =====

// Début de la Nuit MMI (fin du compte à rebours).
export const DEBUT_NUIT = new Date('2027-01-07T09:00:00+01:00')

// Page « L'après » : compte à rebours jusqu'à ce jour-là (lundi 11 janvier 2027).
export const DATE_APRES = new Date('2027-01-11T09:00:00+01:00')

// Nombre de lettres du mot de passe (une case par lettre).
export const LONGUEUR_CODE = 11

// ===== Codes =====
// Aucun mot n'est écrit dans le site : seulement leur EMPREINTE (hachage lent et salé, voir src/lib/acces.js).
// Pour changer un mot :  npm run empreinte -- NOUVEAUMOT   puis coller le résultat ici.
// Ne jamais écrire les mots en commentaire (ni ici, ni dans un commit).

// Le vrai code : débloque le site.
export const HASH_CODE = '5776678a767fbb573f8d0acd456fa7465e58e60b2de96f97d25e51cd6eab079b'

// 🥚 Easter egg : débloque aussi le site… mais en « mode destruction » (fusil à pompe).
export const HASH_EASTER_EGG = '654444fca853a2c8fb7df5b1171c9c0d0e437ecf821fcf0d5d55ddaf618a8c69'

// 🐒 Easter egg n°2 : screamer (singe en gros plan + gros son), puis retour au code. Ne débloque rien.
// Photo : src/assets/images/singe.jpg
export const HASH_SCREAMER = '4dd095de19cbcd78369d0fe2a4e35ef850ea8fda365a0c3ef816f8ece451ef86'

// 🏓 Easter egg n°3 : Pong à deux joueurs au clavier, puis retour au code. Ne débloque rien.
export const HASH_PONG = 'f777272c95cb82c55b0f95ae51f9a989f87b144439d0c89021f3c062168aac09'

// 🔗 Easter egg n°4 : redirige simplement vers ce lien (même onglet). Ne débloque rien.
export const HASH_REDIRECTION = '3965d0ef32ffb38a2cb0b96cd41602b5c9e777a7c0d846ba002940b62a8e8a58'
export const LIEN_REDIRECTION = 'https://www.instagram.com/valentin.poinet/'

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
