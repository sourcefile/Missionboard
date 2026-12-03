import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { applySkin, loadSkin } from './constants'
import { Board } from './pages/board'

// Before first paint, so there is no flash of the other look.
applySkin(loadSkin())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Board />
  </StrictMode>,
)
