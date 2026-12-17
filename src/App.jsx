import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { estDeverrouille, estModeDestruction } from './lib/acces.js'
import PageHack from './pages/PageHack.jsx'
import PageValidation from './pages/PageValidation.jsx'
import PageEvenement from './pages/PageEvenement.jsx'
import PageProgramme from './pages/PageProgramme.jsx'
import PagePasCommence from './pages/PagePasCommence.jsx'
import PageAdmin from './pages/PageAdmin.jsx'
import SiteLayout from './components/layout/SiteLayout.jsx'
import ModeDestruction from './components/easter/ModeDestruction.jsx'

// Le site n'est accessible qu'une fois le code trouvé (sinon retour à la page piratée).
function AccesProtege({ children }) {
  const [ok, setOk] = useState(null)
  useEffect(() => {
    let actif = true
    estDeverrouille().then((v) => actif && setOk(v))
    return () => {
      actif = false
    }
  }, [])
  if (ok === null) return null
  return ok ? children : <Navigate to="/" replace />
}

// Page piratée : si le code a déjà été trouvé, on va directement sur le site.
function Accueil() {
  const [ok, setOk] = useState(null)
  useEffect(() => {
    let actif = true
    estDeverrouille().then((v) => actif && setOk(v))
    return () => {
      actif = false
    }
  }, [])
  if (ok === null) return null
  return ok ? <Navigate to="/evenement" replace /> : <PageHack />
}

// Remonte en haut à chaque changement de page
function RemonterEnHaut() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// 🥚 Easter egg : débloqué avec le mot secret → fusil à pompe sur tout le site (sauf la page du code).
// Remonté à chaque page : les impacts repartent de zéro sur la nouvelle page.
function EasterEggDestruction() {
  const { pathname } = useLocation()
  const [actif, setActif] = useState(false)
  useEffect(() => {
    let ok = true
    estModeDestruction().then((v) => ok && setActif(v))
    return () => {
      ok = false
    }
  }, [pathname])
  if (!actif || pathname === '/') return null
  return <ModeDestruction key={pathname} />
}

// Parcours : page piratée → bon code → transition → validation → intro fantôme → site
export default function App() {
  return (
    <>
      <RemonterEnHaut />
      <EasterEggDestruction />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route
          path="/valide"
          element={
            <AccesProtege>
              <PageValidation />
            </AccesProtege>
          }
        />
        <Route
          element={
            <AccesProtege>
              <SiteLayout />
            </AccesProtege>
          }
        >
          <Route path="/evenement" element={<PageEvenement />} />
          <Route path="/programme" element={<PageProgramme />} />
          <Route path="/jour-j" element={<PagePasCommence />} />
          <Route path="/apres" element={<PagePasCommence />} />
        </Route>
        {/* admin : dans aucun menu, protégé par mot de passe côté serveur */}
        <Route path="/admin" element={<PageAdmin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
