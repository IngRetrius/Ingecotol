import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { Link, useNavigate, useViewTransitionState } from "react-router"
import SEO from "../components/common/SEO"
import FotoCategoria from "../components/cotizador/FotoCategoria"
import Header from "../components/layout/Header"
import Plano from "../components/paquetes/Plano"
import Lupa from "../components/tienda/Lupa"
import PieTienda from "../components/tienda/PieTienda"
import { MODOS } from "../data/modos"
import { lugares } from "../data/paquetes"
import { cargarCatalogo, categorias, enMiles } from "../lib/catalogo"
import { useHoja } from "../lib/cotizacion"
import { dePaquete, desde } from "../lib/paquete"
import "./tienda.css"

const CUANTOS = categorias.reduce((n, c) => n + c.total, 0)
// Las tres que más piden. Todas las demás están adentro.
const PRIMERAS = ["camaras", "redes", "computadores"].map((id) => categorias.find((c) => c.id === id))

// Lo último que se tocó, para que al devolverse vuelva a su sitio.
let ultima = ""

// Entrada de la tienda: se escoge cómo comprar, y de una vez el lugar, la categoría o lo que se busca.
// Lo que se toca es lo que sigue en la otra página: el plano crece, la foto pasa al título, el buscador sube.
export default function Tienda() {
  const hay = useHoja().length
  const navegar = useNavigate()
  const [tocada, setTocada] = useState(() => ultima)
  const [paquetes, producto] = MODOS
  // Solo viajan al ir a esa página o al volver de ella: al llegar desde el inicio, cada cosa entra con su panel.
  const aPaquetes = useViewTransitionState(paquetes.a)
  const aProducto = useViewTransitionState(producto.a)
  const tocar = (id) => {
    ultima = id
    flushSync(() => setTocada(id))
  }

  // Con la entrada ya a la vista se adelanta lo de adentro, para que abra al instante.
  useEffect(() => {
    const adelantar = setTimeout(() => {
      import("../components/tienda/Marco")
      import("./Paquetes")
      import("./Cotizar")
    }, 600)
    return () => clearTimeout(adelantar)
  }, [])
  const adelantarCatalogo = () => cargarCatalogo().catch(() => {}) // si falla, el catálogo lo vuelve a intentar y avisa

  // En computador la hoja ya está al lado; en celular hay que abrirla.
  const seguir = (e) => {
    if (matchMedia("(min-width: 1060px)").matches || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    navegar("/tienda/cotizar?hoja=1", { viewTransition: true })
  }
  const alBuscar = (e) => {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get("q").trim()
    navegar(q ? `${producto.a}?q=${encodeURIComponent(q)}` : producto.a, { viewTransition: true })
  }

  return (
    <div className="cotiza" data-entrada="">
      <SEO
        title="Tienda de tecnología | Ingecotol Ltda"
        description="Cámaras de seguridad instaladas, con el precio a la vista, y un catálogo de redes, computadores, sonido y material eléctrico para armar tu cotización. Ingecotol, Ibagué, Tolima."
        ruta="/tienda"
      />
      <Header enTienda />
      <main className="entrada">
        <div className="entrada-titulo">
          <h1>¿Cómo quieres comprar?</h1>
          <p>
            {hay ? (
              <>
                Tienes {hay === 1 ? "un producto" : `${hay} productos`} en tu hoja.{" "}
                <Link to="/tienda/cotizar" viewTransition className="entrada-seguir" onClick={seguir}>
                  Revisar tu lista
                </Link>
              </>
            ) : (
              "Empieza por donde quieras: todo queda en una sola lista y la envías por WhatsApp."
            )}
          </p>
        </div>

        <div className="entrada-formas">
          <section aria-labelledby="entrada-paquetes">
            <h2 id="entrada-paquetes">{paquetes.nombre}</h2>
            <p>Cámaras de seguridad puestas y funcionando. ¿Dónde las necesitas?</p>
            <ul className="entrada-opciones">
              {lugares.map((lugar) => {
                const { puntos, interior, exterior } = dePaquete(lugar.paquetes.find((x) => x.porque))
                return (
                  <li key={lugar.id}>
                    <Link to={`${paquetes.a}?l=${lugar.id}`} viewTransition onClick={() => tocar(lugar.id)}>
                      <Plano lugar={lugar} puestas={puntos} interior={interior} exterior={exterior} viaja={aPaquetes && tocada === lugar.id} />
                      <b>{lugar.nombre}</b>
                      <span>desde {desde(lugar)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Link to={paquetes.a} viewTransition className="entrada-ir" onClick={() => tocar(lugares[0].id)}>
              Ver los paquetes
            </Link>
          </section>

          <section aria-labelledby="entrada-producto" onPointerEnter={adelantarCatalogo} onFocus={adelantarCatalogo}>
            <h2 id="entrada-producto">{producto.nombre}</h2>
            <p>{enMiles(CUANTOS)} productos. Escoge los que necesitas y te enviamos los precios por WhatsApp.</p>
            <search className="entrada-buscador">
              <form action={producto.a} onSubmit={alBuscar} style={aProducto ? { viewTransitionName: "caja" } : undefined}>
                <Lupa />
                <input type="search" name="q" placeholder="Cámara, tóner, referencia…" aria-label="Buscar productos" autoComplete="off" enterKeyHint="search" />
                <button type="submit">Buscar</button>
              </form>
            </search>
            <ul className="entrada-opciones">
              {PRIMERAS.map(({ id, nombre }) => (
                <li key={id}>
                  <Link to={`${producto.a}?c=${id}`} viewTransition onClick={() => tocar(id)}>
                    <FotoCategoria id={id} viaja={aProducto && tocada === id} />
                    <b>{nombre}</b>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to={producto.a} viewTransition className="entrada-ir">
              Ver todo el catálogo
            </Link>
          </section>
        </div>
      </main>
      <PieTienda />
    </div>
  )
}
