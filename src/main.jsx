import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/800.css'
import '@fontsource/courier-prime/400.css'
import '@fontsource/courier-prime/700.css'
import './index.css'
import App from './App.jsx'

// The page always restarts at the loader and hero (scroll stays locked until
// Enter), so never let the browser restore a mid-page scroll on refresh.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.addEventListener('pagehide', () => window.scrollTo(0, 0))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
