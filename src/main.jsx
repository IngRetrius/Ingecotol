import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, matchRoutes } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { rutas, prepararRuta } from './router/rutas.jsx'
import { CartProvider } from './context/CartContext.jsx'
import './index.css'

// Si se publicó una versión nueva mientras la página estaba abierta, la parte que falta ya no existe: se recarga.
window.addEventListener('vite:preloadError', () => window.location.reload())

// Sin "await" suelto: las páginas importan de este mismo archivo y se quedarían esperándose entre sí.
prepararRuta(matchRoutes, window.location).then(() => {
  const raiz = document.getElementById('root')
  const app = (
    <StrictMode>
      <CartProvider>
        <RouterProvider router={createBrowserRouter(rutas)} />
      </CartProvider>
    </StrictMode>
  )

  // Construido, el HTML ya trae la página escrita (scripts/prerender.js); en desarrollo llega vacío.
  if (raiz.firstElementChild) hydrateRoot(raiz, app)
  else createRoot(raiz).render(app)
})
