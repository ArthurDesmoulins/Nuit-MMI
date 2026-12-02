import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
// Polices (hébergées avec le site, pas besoin de Google Fonts)
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/600.css'
import '@fontsource/titillium-web/700.css'
import '@fontsource/archivo-black/400.css'
import '@fontsource/bodoni-moda/800-italic.css'
import '@fontsource/courier-prime/700.css'
import '@fontsource/rubik-mono-one/400.css'
import '@fontsource/big-shoulders-display/800'
import '@fontsource/fira-sans/700.css' // « 2027 » du logo
import './index.css'
import App from './App.jsx'

// HashRouter : les liens (#/programme…) marchent aussi sur GitHub Pages sans config serveur.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
