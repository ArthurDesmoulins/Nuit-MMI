<?php
// Page admin : renvoie le journal des connexions (ou le vide), seulement avec le bon mot de passe.
require_once __DIR__ . '/journal.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    repondre(405);
}
if (ADMIN_EMPREINTE === '') {
    repondre(503, ['erreur' => 'non-configure']);
}

$corps = lire_corps();
$mdp = (string) ($corps['mdp'] ?? '');
if (!hash_equals(ADMIN_EMPREINTE, hash('sha256', ADMIN_SEL . $mdp))) {
    sleep(1); // ralentit les essais de mots de passe en série
    repondre(401, ['erreur' => 'mot-de-passe']);
}

if (($corps['action'] ?? '') === 'vider') {
    vider_connexions();
}
repondre(200, ['connexions' => lire_connexions()]);
