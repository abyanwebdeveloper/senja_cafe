import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/plus-jakarta-sans'
import './styles/base.css'
import './styles/sections.css'
import './styles/closing.css'
import './styles/visit-footer.css'
import './styles/responsive.css'
import './styles/responsive-mobile.css'
import './styles/cart.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
