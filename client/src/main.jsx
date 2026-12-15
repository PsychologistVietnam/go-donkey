import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './index.css'
import './styles/EditorialLayout.css'
import './styles/Pages.css'
import App from './App.jsx'
import { installTimestampedConsole } from './utils/logger.js'

installTimestampedConsole()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
