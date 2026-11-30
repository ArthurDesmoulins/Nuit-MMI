import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import IntroFantome from '../components/accueil/IntroFantome.jsx'
import HeroScene from '../components/accueil/HeroScene.jsx'
import Presentation from '../components/accueil/Presentation.jsx'
import Sommaire from '../components/accueil/Sommaire.jsx'
import Live from '../components/accueil/Live.jsx'
import Trophee from '../components/accueil/Trophee.jsx'

// Page d'accueil « L'événement ».
// Si on arrive depuis « Découvrir le site », on joue d'abord l'intro du fantôme.
export default function PageEvenement() {
  const location = useLocation()
  const [avecIntro] = useState(() => Boolean(location.state?.intro))

  return (
    <>
      {avecIntro ? <IntroFantome /> : <HeroScene />}
      <Presentation />
      <Sommaire />
      <Live />
      <Trophee />
    </>
  )
}
