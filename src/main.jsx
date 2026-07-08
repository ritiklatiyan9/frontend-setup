import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// Restore path saved by public/404.html (when a static host served 404 for a
// deep link, e.g. /verify-receipt?token=...). Replace history so the user sees
// the original URL in the address bar.
(() => {
  try {
    const stashed = sessionStorage.getItem('spa-redirect');
    if (stashed) {
      sessionStorage.removeItem('spa-redirect');
      if (stashed !== window.location.pathname + window.location.search + window.location.hash) {
        window.history.replaceState(null, '', stashed);
      }
    }
  } catch {
    /* ignore */
  }
})();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
