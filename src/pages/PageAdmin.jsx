import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import FondEtoile from '../components/decor/FondEtoile.jsx'
import LettresDecoupees from '../components/ui/LettresDecoupees.jsx'
import LogoNuitMMI from '../components/ui/LogoNuitMMI.jsx'

// Page admin (#/admin, dans aucun menu) : qui a trouvé un code, et quand.
// Les données viennent de public/api/admin.php, protégé par le mot de passe défini dans public/api/config.php.

const CLE_SESSION = 'nuitmmi-admin'
const COULEURS = {
  'Vrai code': 'bg-jaune text-nuit',
  'Easter egg · destruction': 'bg-rose text-nuit',
  'Easter egg · screamer': 'bg-violet text-white',
  'Easter egg · Pong': 'bg-bleu text-white',
  'Easter egg · redirection': 'bg-creme text-nuit',
}

const MESSAGES = {
  'mot-de-passe': 'Mot de passe incorrect.',
  'non-configure': 'Le mot de passe admin n’est pas encore défini (voir « npm run mdp-admin » dans le README).',
  serveur: 'Le serveur ne répond pas. En local (npm run dev), PHP ne tourne pas : la page admin marche une fois le site en ligne.',
}

const formatDate = (iso) =>
  new Date(iso).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })

async function appelerApi(mdp, action) {
  try {
    const rep = await fetch('api/admin.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mdp, action }), cache: 'no-store' })
    const donnees = await rep.json().catch(() => null)
    if (rep.ok && donnees?.connexions) return { connexions: donnees.connexions }
    return { erreur: donnees?.erreur ?? 'serveur' }
  } catch {
    return { erreur: 'serveur' }
  }
}

function Connexion({ onEntrer, erreur, attente }) {
  const [mdp, setMdp] = useState('')
  return (
    <motion.form
      onSubmit={(e) => {
        e.preventDefault()
        if (mdp) onEntrer(mdp)
      }}
      className="relative mx-auto mt-10 w-full max-w-lg bg-creme px-8 py-10 text-nuit md:px-12"
      style={{ clipPath: 'polygon(0 0, 100% 2%, 97% 100%, 2% 97%)' }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <label htmlFor="mdp-admin" className="block font-titre text-xl font-bold">
        Mot de passe
      </label>
      <input
        id="mdp-admin"
        type="password"
        autoComplete="current-password"
        value={mdp}
        onChange={(e) => setMdp(e.target.value)}
        className="mt-3 w-full border-2 border-nuit bg-white px-4 py-3 text-lg outline-none focus:border-violet"
      />
      {erreur && (
        <p role="alert" className="mt-4 text-lg font-semibold text-[#a50d1b]">
          {MESSAGES[erreur] ?? MESSAGES.serveur}
        </p>
      )}
      <button type="submit" disabled={attente} className="mt-6 cursor-pointer bg-nuit px-6 py-3 font-titre text-lg font-bold text-jaune disabled:cursor-wait disabled:opacity-60">
        {attente ? 'Vérification…' : 'Entrer'}
      </button>
    </motion.form>
  )
}

function Tableau({ connexions, onActualiser, onVider, onQuitter, attente }) {
  const parCode = useMemo(() => {
    const compte = {}
    for (const c of connexions) compte[c.code] = (compte[c.code] ?? 0) + 1
    return Object.entries(compte).sort((a, b) => b[1] - a[1])
  }, [connexions])

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onActualiser} disabled={attente} className="cursor-pointer bg-jaune px-5 py-2 font-titre text-lg font-bold text-nuit disabled:cursor-wait disabled:opacity-60">
          {attente ? 'Chargement…' : 'Actualiser'}
        </button>
        <button type="button" onClick={onVider} disabled={attente || !connexions.length} className="cursor-pointer border-2 border-rose px-5 py-2 font-titre text-lg font-bold text-rose disabled:cursor-not-allowed disabled:opacity-40">
          Vider le journal
        </button>
        <button type="button" onClick={onQuitter} className="cursor-pointer px-3 py-2 font-titre text-lg text-white/70 underline-offset-4 hover:underline">
          Se déconnecter
        </button>
      </div>

      {/* compteurs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-violet px-6 py-5">
          <p className="font-titre text-lg font-bold text-rose">Total</p>
          <p className="font-titre text-[clamp(2.6rem,6vw,4rem)] leading-none font-bold">{connexions.length}</p>
          <p className="mt-2 text-lg text-white/80">{connexions[0] ? `Dernière : ${formatDate(connexions[0].date)}` : 'Aucune connexion pour l’instant'}</p>
        </div>
        {parCode.map(([code, n]) => (
          <div key={code} className={`px-6 py-5 ${COULEURS[code] ?? 'bg-marine text-white'}`}>
            <p className="font-titre text-lg font-bold">{code}</p>
            <p className="font-titre text-[clamp(2.6rem,6vw,4rem)] leading-none font-bold">{n}</p>
          </div>
        ))}
      </div>

      {/* liste */}
      <h2 className="mt-12 font-titre text-2xl font-bold text-rose uppercase">Connexions réussies</h2>
      {connexions.length === 0 ? (
        <p className="mt-4 text-lg text-white/80">Personne n’a encore trouvé de code.</p>
      ) : (
        <ol className="mt-4 divide-y divide-white/20 border-y border-white/20">
          {connexions.map((c, i) => (
            <li key={`${c.date}-${i}`} className="grid gap-1 py-4 text-lg md:grid-cols-[16rem_16rem_1fr] md:items-center md:gap-6">
              <span className="font-titre font-bold">{formatDate(c.date)}</span>
              <span>
                <span className={`inline-block px-2 py-0.5 font-titre text-lg font-bold ${COULEURS[c.code] ?? 'bg-marine text-white'}`}>{c.code}</span>
              </span>
              <span className="text-white/80">{c.appareil}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default function PageAdmin() {
  const [mdp, setMdp] = useState(() => {
    try {
      return sessionStorage.getItem(CLE_SESSION) || ''
    } catch {
      return ''
    }
  })
  const [connexions, setConnexions] = useState(null)
  const [erreur, setErreur] = useState('')
  const [attente, setAttente] = useState(false)

  const charger = useCallback(async (motDePasse, action) => {
    setAttente(true)
    const res = await appelerApi(motDePasse, action)
    setAttente(false)
    if (res.erreur) {
      setErreur(res.erreur)
      setConnexions(null)
      if (res.erreur === 'mot-de-passe') {
        try {
          sessionStorage.removeItem(CLE_SESSION)
        } catch {
          /* rien */
        }
      }
      return
    }
    setErreur('')
    setConnexions(res.connexions)
    setMdp(motDePasse)
    try {
      sessionStorage.setItem(CLE_SESSION, motDePasse) // le temps de l'onglet seulement
    } catch {
      /* rien */
    }
  }, [])

  // déjà connecté dans cet onglet : on recharge directement
  const [mdpDeDepart] = useState(mdp)
  useEffect(() => {
    if (!mdpDeDepart) return
    const id = setTimeout(() => charger(mdpDeDepart))
    return () => clearTimeout(id)
  }, [mdpDeDepart, charger])

  const quitter = () => {
    try {
      sessionStorage.removeItem(CLE_SESSION)
    } catch {
      /* rien */
    }
    setMdp('')
    setConnexions(null)
  }

  const vider = () => {
    if (window.confirm('Supprimer définitivement toutes les connexions enregistrées ?')) charger(mdp, 'vider')
  }

  return (
    <div className="relative min-h-svh overflow-hidden bg-nuit pb-24 text-white">
      <FondEtoile graine={5} />
      <div className="conteneur relative pt-10">
        <a href="#/" className="inline-block w-24 text-white" aria-label="Retour au site">
          <LogoNuitMMI className="w-full" />
        </a>
        <h1 className="mt-8 text-[clamp(2.4rem,6vw,4.5rem)]">
          <LettresDecoupees texte="ADMIN" depart={3} retourLigne={false} />
        </h1>
        <p className="mt-3 text-lg text-white/80">Qui a trouvé un code, et quand.</p>

        {connexions ? (
          <Tableau connexions={connexions} onActualiser={() => charger(mdp)} onVider={vider} onQuitter={quitter} attente={attente} />
        ) : (
          <Connexion onEntrer={(m) => charger(m)} erreur={erreur} attente={attente} />
        )}
      </div>
    </div>
  )
}
