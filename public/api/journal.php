<?php
// Fonctions partagées : lecture / écriture du journal des connexions.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/config.php';

// Le journal vit dans api/donnees/ :
// - un .htaccess y interdit tout accès depuis le web ;
// - le fichier est en .php et commence par « exit » : même lu directement, il n'affiche rien ;
// - le déploiement FTP exclut ce dossier, il n'est donc jamais effacé.
const DOSSIER_DONNEES = __DIR__ . '/donnees';
const FICHIER_JOURNAL = DOSSIER_DONNEES . '/connexions.php';
const ENTETE_JOURNAL = "<?php exit; ?>\n";

function preparer_dossier(): void
{
    if (!is_dir(DOSSIER_DONNEES)) {
        mkdir(DOSSIER_DONNEES, 0750, true);
    }
    $htaccess = DOSSIER_DONNEES . '/.htaccess';
    if (!is_file($htaccess)) {
        file_put_contents($htaccess, "Require all denied\nDeny from all\n");
    }
    if (!is_file(FICHIER_JOURNAL)) {
        file_put_contents(FICHIER_JOURNAL, ENTETE_JOURNAL);
    }
}

function repondre(int $statut, $donnees = null): void
{
    http_response_code($statut);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if ($donnees !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($donnees, JSON_UNESCAPED_UNICODE);
    }
    exit;
}

function lire_corps(): array
{
    $brut = file_get_contents('php://input', false, null, 0, 4096);
    $donnees = json_decode($brut ?: '', true);
    return is_array($donnees) ? $donnees : [];
}

/** @return array<int, array{date:string, code:string, appareil:string}> du plus récent au plus ancien */
function lire_connexions(): array
{
    if (!is_file(FICHIER_JOURNAL)) {
        return [];
    }
    $lignes = file(FICHIER_JOURNAL, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
    $connexions = [];
    foreach (array_slice($lignes, 1) as $ligne) {
        $entree = json_decode($ligne, true);
        if (is_array($entree)) {
            $connexions[] = $entree;
        }
    }
    return array_reverse($connexions);
}

function ajouter_connexion(array $entree): void
{
    preparer_dossier();
    $f = fopen(FICHIER_JOURNAL, 'c+');
    if (!$f) {
        repondre(500);
    }
    flock($f, LOCK_EX);
    $contenu = stream_get_contents($f);
    $lignes = array_values(array_filter(array_slice(explode("\n", $contenu), 1), 'strlen'));
    $lignes[] = json_encode($entree, JSON_UNESCAPED_UNICODE);
    if (count($lignes) > MAX_CONNEXIONS) {
        $lignes = array_slice($lignes, -MAX_CONNEXIONS);
    }
    ftruncate($f, 0);
    rewind($f);
    fwrite($f, ENTETE_JOURNAL . implode("\n", $lignes) . "\n");
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
}

function vider_connexions(): void
{
    preparer_dossier();
    file_put_contents(FICHIER_JOURNAL, ENTETE_JOURNAL, LOCK_EX);
}
