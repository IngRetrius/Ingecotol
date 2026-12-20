import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryRouter, matchRoutes, RouterProvider } from 'react-router'
import { rutas, prepararRuta } from './router/rutas.jsx'
import { CartProvider } from './context/CartContext.jsx'

// Solo se usa al construir el sitio (scripts/prerender.js): escribe el HTML de una página.
export async function escribir(direccion) {
  await prepararRuta(matchRoutes, direccion)
  return renderToString(
    <StrictMode>
      <CartProvider>
        <RouterProvider router={createMemoryRouter(rutas, { initialEntries: [direccion] })} />
      </CartProvider>
    </StrictMode>,
  )
}
