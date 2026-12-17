<?php
// Reçoit une connexion réussie (envoyée par la page du code) et l'ajoute au journal.
// Le site envoie le JETON du code trouvé : on vérifie ici qu'il correspond bien à un code connu,
// donc impossible de remplir le journal de fausses connexions sans connaître un vrai mot.
require_once __DIR__ . '/journal.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    repondre(405);
}

$corps = lire_corps();
$jeton = (string) ($corps['jeton'] ?? '');
if (!preg_match('/^[0-9a-f]{64}$/', $jeton)) {
    repondre(400);
}
$code = EMPREINTES_CODES[hash('sha256', $jeton)] ?? null;
if ($code === null) {
    repondre(400);
}

// type d'appareil (fourni par le navigateur, nettoyé) — pas d'adresse IP : rien qui identifie la personne
$appareil = preg_replace('/[^\p{L}\p{N} ·.\/()+-]/u', '', (string) ($corps['appareil'] ?? ''));
$appareil = trim($appareil);
$appareil = (function_exists('mb_substr') ? mb_substr($appareil, 0, 60) : substr($appareil, 0, 60)) ?: 'Inconnu';

$date = new DateTimeImmutable('now', new DateTimeZone('Europe/Paris'));
ajouter_connexion([
    'date' => $date->format(DATE_ATOM),
    'code' => $code,
    'appareil' => $appareil,
]);
repondre(204);
