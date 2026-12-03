import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/orbitron/600.css'
import '@fontsource/orbitron/800.css'
import '@fontsource/chakra-petch/400.css'
import '@fontsource/chakra-petch/600.css'
import '@fontsource/share-tech-mono/400.css'
import '@fontsource/cinzel/600.css'
import '@fontsource/cinzel/800.css'
import '@fontsource/alegreya/400.css'
import '@fontsource/alegreya/600.css'
import '@fontsource/alegreya-sc/500.css'
import '@fontsource/im-fell-english/400.css'
import './styles.css'
import { applySkin, loadSkin } from './constants'
import { Board } from './pages/board'

// Before first paint, so there is no flash of the other look.
applySkin(loadSkin())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Board />
  </StrictMode>,
)
