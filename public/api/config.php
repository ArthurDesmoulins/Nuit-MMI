<?php
// ===== Réglages de la partie admin (côté serveur) =====
// Ce fichier est exécuté par PHP : son contenu n'est jamais envoyé aux visiteurs.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

// Empreintes des codes (les mêmes que dans src/config.js) → nom affiché dans l'admin.
// Si tu changes un mot avec `npm run empreinte -- MOT`, recopie aussi la nouvelle empreinte ici.
const EMPREINTES_CODES = [
    '5776678a767fbb573f8d0acd456fa7465e58e60b2de96f97d25e51cd6eab079b' => 'Vrai code',
    '654444fca853a2c8fb7df5b1171c9c0d0e437ecf821fcf0d5d55ddaf618a8c69' => 'Easter egg · destruction',
    '4dd095de19cbcd78369d0fe2a4e35ef850ea8fda365a0c3ef816f8ece451ef86' => 'Easter egg · screamer',
    'f777272c95cb82c55b0f95ae51f9a989f87b144439d0c89021f3c062168aac09' => 'Easter egg · Pong',
    '3965d0ef32ffb38a2cb0b96cd41602b5c9e777a7c0d846ba002940b62a8e8a58' => 'Easter egg · redirection',
];

// Mot de passe de la page admin : uniquement son empreinte.
// Pour le définir ou le changer :  npm run mdp-admin -- MonMotDePasse   puis coller le résultat ici.
// Vide = page admin désactivée.
const ADMIN_EMPREINTE = 'b0f2746e536b003187fccf89ad425b93d94e1f9699e2f58c4897707987220d46';
const ADMIN_SEL = 'nuit-mmi-admin::4c1e8b7d';

// Nombre maximum de connexions gardées (les plus anciennes sont supprimées au-delà).
const MAX_CONNEXIONS = 20000;
