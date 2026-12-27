import { lazy } from "react"
import { Outlet, ScrollRestoration } from "react-router"

const NoEncontrada = lazy(() => import("../pages/NotFound"))

const pagina = (cargar) => () => cargar().then((modulo) => ({ Component: modulo.default }))

// Cada página se descarga aparte, solo cuando se abre. Las direcciones viejas (/app, /tienda/con-precio) las redirige vercel.json.
// Página nueva: agregarla también en PAGINAS (scripts/prerender.js) y en public/sitemap.xml.
export const rutas = [
  {
    element: (
      <>
        <Outlet />
        <ScrollRestoration />
      </>
    ),
    errorElement: <NoEncontrada />,
    children: [
      { path: "/", lazy: pagina(() => import("../components/layout/Layout")) },
      { path: "/tienda", lazy: pagina(() => import("../pages/Tienda")) },
      {
        lazy: pagina(() => import("../components/tienda/Marco")),
        children: [
          { path: "/tienda/paquetes", lazy: pagina(() => import("../pages/Paquetes")) },
          { path: "/tienda/cotizar", lazy: pagina(() => import("../pages/Cotizar")) },
        ],
      },
      { path: "*", lazy: pagina(() => import("../pages/NotFound")) },
    ],
  },
]

// Deja lista la página de esta dirección antes de pintar, para que coincida con el HTML ya escrito.
export async function prepararRuta(buscar, direccion) {
  for (const { route } of buscar(rutas, direccion) ?? []) {
    if (!route.lazy) continue
    Object.assign(route, await route.lazy())
    delete route.lazy
  }
}
