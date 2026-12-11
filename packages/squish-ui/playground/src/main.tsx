import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Importing the theme module registers it at runtime (CSS variables on :root)
// and — thanks to `declare module` below — upgrades all prop types instantly,
// with zero CLI codegen.
import './squish.theme'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
