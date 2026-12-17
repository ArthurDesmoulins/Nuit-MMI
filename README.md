# Nuit MMI 2027 — site React + Tailwind

## Installation dans ton projet

1. Copie `src/`, `index.html` et `vite.config.js` dans ton dossier **Nuit MMI final** (en remplaçant les fichiers existants).
2. Installe les dépendances :

```bash
npm i react-router-dom motion tailwindcss @tailwindcss/vite @fontsource/space-grotesk @fontsource/titillium-web @fontsource/archivo-black @fontsource/bodoni-moda @fontsource/courier-prime @fontsource/rubik @fontsource/abril-fatface @fontsource/special-elite
```

3. `npm run dev`

Tu peux supprimer `src/App.css`, `src/assets/react.svg`, `vite.svg` et `hero.png` (non utilisés).

## Parcours

| Route         | Page                                      |
| ------------- | ----------------------------------------- |
| `#/`          | Site piraté : timer + 11 cases + DÉHACKER |
| `#/valide`    | « La Nuit MMI est à vous » + DÉCOUVRIR    |
| `#/evenement` | Intro fantôme (au scroll) puis accueil    |
| `#/programme` | Programme heure par heure                 |
| `#/jour-j`    | « La nuit n’a pas encore commencé »       |
| `#/apres`     | « La nuit n’a pas encore commencé »       |

Codes : des mots de 11 lettres, jamais écrits dans le site. `src/config.js` ne contient que leur empreinte (PBKDF2 salé puis SHA-256, voir `src/lib/acces.js`). Pour changer un mot : `npm run empreinte -- NOUVEAUMOT`, puis coller le résultat dans `config.js`. Ne jamais écrire les mots en commentaire ni dans un commit.
Une fois trouvé, il est gardé dans le `localStorage`. Pour rejouer le hack :
`localStorage.removeItem('nuitmmi-code')` dans la console.

## Arborescence

```
src/
├─ config.js                  date de la nuit, hash du code, moqueries
├─ App.jsx / main.jsx         routes + protection par code
├─ data/                      textes : programme, sommaire, liens, fantômes du hero
├─ lib/                       vérif du code, compte à rebours, aléatoire
├─ pages/                     PageHack, PageValidation, PageEvenement, PageProgramme, PagePasCommence
└─ components/
   ├─ ui/        LettresDecoupees, BoutonRond, Bandeau, CompteARebours, Logo
   ├─ decor/     Fantome, HackerCapuche, FondEtoile, FondPacman, formes.js
   ├─ layout/    Navbar, Footer, SiteLayout
   ├─ hack/      MessageHacker, SaisieCode, ErreurGlitch, TransitionDehack
   ├─ accueil/   IntroFantome, HeroScene, Presentation, Sommaire, Live, Trophee
   └─ programme/ HeroProgramme, Timeline
```

## Réglages rapides

- **Couleurs / polices** : bloc `@theme` dans `src/index.css`.
- **Timing de l’intro fantôme** : constantes `MORPH`, `DEZOOM`, `NAV` en haut de `IntroFantome.jsx`
  (hauteur totale : `h-[420vh]`).
- **Position des fantômes du hero** : `src/data/fantomesHero.js`.
- **Logo** : `components/ui/LogoNuitMMI.jsx` (logo vectoriel), utilisé par `components/ui/Logo.jsx` dans le header, le menu mobile et le footer.
- **Lien Twitch** : `LIEN_TWITCH` dans `Live.jsx`.

## Page admin (connexions réussies)

Adresse : `#/admin` (dans aucun menu). Elle liste chaque code trouvé : date et heure, quel code (le vrai ou un easter egg), type d'appareil. Aucune adresse IP n'est enregistrée.

- **Fonctionne seulement en ligne** (alwaysdata) : elle s'appuie sur le PHP de `public/api/`. En local avec `npm run dev`, elle affiche « le serveur ne répond pas ».
- **Mot de passe** : choisis-en un, puis lance `npm run mdp-admin -- TonMotDePasse` et colle le résultat dans `ADMIN_EMPREINTE` (fichier `public/api/config.php`). Tant que c'est vide, la page admin reste fermée.
- **Si tu changes un code** (`npm run empreinte -- MOT`), recopie aussi la nouvelle empreinte dans `EMPREINTES_CODES` de `public/api/config.php`.
- **Le journal** est écrit par le serveur dans `api/donnees/` (illisible depuis le web). Le déploiement FTP exclut ce dossier : il n'est jamais effacé par une mise en ligne.
