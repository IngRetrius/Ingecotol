import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, matchRoutes } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { rutas, prepararRuta } from './router/rutas.jsx'
import { noPerderToques } from './lib/movimiento.js'
import './index.css'

// Si se publicó una versión nueva mientras la página estaba abierta, la parte que falta ya no existe: se recarga.
window.addEventListener('vite:preloadError', () => window.location.reload())

// Abrir y cerrar muy rápido corta la animación, no la acción: no es un error de la página.
window.addEventListener('unhandledrejection', (e) => /view.?transition|transition was (skipped|aborted)/i.test(e.reason?.message ?? '') && e.preventDefault())

noPerderToques()

// Safari no acepta más de 100 cambios de dirección en 10 segundos, y React Router responde recargando la página.
// La página sigue como va y la dirección se pone al día cuando Safari vuelve a aceptar.
let pendiente
for (const cual of ['pushState', 'replaceState']) {
  const cambiar = history[cual].bind(history)
  history[cual] = (...datos) => {
    clearTimeout(pendiente)
    try {
      cambiar(...datos)
    } catch (e) {
      if (e.name !== 'SecurityError') throw e
      pendiente = setTimeout(() => history.replaceState(...datos), 2000)
    }
  }
}
window.addEventListener('popstate', () => clearTimeout(pendiente))

// Sin "await" suelto: las páginas importan de este mismo archivo y se quedarían esperándose entre sí.
prepararRuta(matchRoutes, window.location).then(() => {
  const raiz = document.getElementById('root')
  // Lo que alguien alcanzó a escribir en el buscador antes de que la página respondiera se busca, no se borra.
  const escrito = raiz.querySelector('input[type="search"]')?.value.trim()
  // Si llegó con una lista compartida, la lista va primero.
  if (escrito && !new URLSearchParams(window.location.search).has('lista')) history.replaceState(null, '', `?q=${encodeURIComponent(escrito)}`)

  const app = (
    <StrictMode>
      <RouterProvider router={createBrowserRouter(rutas)} />
    </StrictMode>
  )

  // Construido, el HTML ya trae la página escrita (scripts/prerender.js); en desarrollo llega vacío.
  if (raiz.firstElementChild) hydrateRoot(raiz, app)
  else createRoot(raiz).render(app)
})
