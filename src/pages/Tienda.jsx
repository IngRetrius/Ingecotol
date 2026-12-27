import { useEffect, useState } from "react"
import { Link, useNavigate, useViewTransitionState } from "react-router"
import Imagen from "../components/common/Imagen"
import SEO from "../components/common/SEO"
import EncabezadoTienda from "../components/tienda/EncabezadoTienda"
import PieTienda from "../components/tienda/PieTienda"
import { conPrecio, enPesos } from "../data/conPrecio"
import { MODOS } from "../data/modos"
import { categorias, enMiles } from "../lib/catalogo"
import { useHoja } from "../lib/cotizacion"
import "./tienda.css"

const CUANTOS = categorias.reduce((n, c) => n + c.total, 0)

// Productos de muestra de cada hoja. Los del catálogo, por su id.
const SIN_PRECIO = [
  ["Cámaras de seguridad", "/catalogo/4608.webp"],
  ["Routers y wifi", "/catalogo/4344.webp"],
  ["Portátiles", "/catalogo/13275.webp"],
]

// Una hoja en blanco para cada forma de comprar: la diferencia se ve en la columna del precio.
// Al escoger, esa misma hoja pasa a ser la que se llena adentro (viewTransitionName: "hoja").
function Opcion({ modo, texto, cuantos, accion, children }) {
  const { a, nombre } = MODOS[modo]
  const pasa = useViewTransitionState(a)
  return (
    <Link to={a} viewTransition className="entrada-hoja" style={{ viewTransitionName: pasa ? "hoja" : `zona-hoja-${modo}` }}>
      <span className="entrada-cabeza">
        <h2>{nombre}</h2>
        <span>
          <b>{enMiles(cuantos)}</b> productos
        </span>
      </span>
      <p>{texto}</p>
      <span className="entrada-lista" aria-hidden="true">
        <span className="entrada-columnas">
          <span>Producto</span>
          <span>Precio</span>
        </span>
        {children}
      </span>
      <span className="entrada-pie">
        <b>{accion}</b>
      </span>
    </Link>
  )
}

const Renglon = ({ foto, nombre, precio, turno }) => (
  <span className="entrada-renglon" style={{ "--turno": turno }}>
    <span className="cotiza-foto">{foto}</span>
    <span>{nombre}</span>
    <span className="entrada-precio">{precio}</span>
  </span>
)

let yaEntro = false

// Entrada de la tienda: se escoge cómo comprar. Adentro se puede cambiar de modo sin volver aquí.
export default function Tienda() {
  const hay = useHoja().length
  const navegar = useNavigate()
  const [primera] = useState(() => !yaEntro)
  useEffect(() => {
    yaEntro = true
  }, [])
  // En computador la hoja ya está al lado; en celular hay que abrirla.
  const seguir = (e) => {
    if (matchMedia("(min-width: 1060px)").matches || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    navegar("/tienda/cotizar?hoja=1", { viewTransition: true })
  }
  return (
    <div className="cotiza">
      <SEO
        title="Tienda de tecnología | Ingecotol Ltda"
        description="Arma tu cotización con cámaras, redes, computadores, sonido y material eléctrico, o compra con el precio a la vista. Ingecotol, Ibagué, Tolima."
        ruta="/tienda"
      />
      <EncabezadoTienda modos={false} />
      <main className="entrada foco-claro" data-primera={primera || undefined}>
        <div className="entrada-titulo" style={{ viewTransitionName: "zona-entrada" }}>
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
              "Las dos usan la misma hoja: puedes pasar de una a otra y enviar todo junto por WhatsApp."
            )}
          </p>
        </div>
        <div className="entrada-hojas">
          <Opcion modo={0} texto="Tú escoges lo que necesitas y nosotros te enviamos los precios." cuantos={CUANTOS} accion="Empezar a cotizar">
            {SIN_PRECIO.map(([nombre, foto], i) => (
              <Renglon key={nombre} turno={i} nombre={nombre} precio="por cotizar" foto={<img src={foto} alt="" width="400" height="400" />} />
            ))}
          </Opcion>
          <Opcion modo={1} texto="Con el precio a la vista: el total se suma mientras agregas." cuantos={conPrecio.length} accion="Ver los productos">
            {[conPrecio[0], conPrecio[2], conPrecio[4]].map(({ id, nombre, precio, fotos, opciones }, i) => (
              <Renglon key={id} turno={i} nombre={nombre} precio={`${opciones.length ? "desde " : ""}${enPesos(precio)}`} foto={<Imagen nombre={fotos[0]} sizes="72px" alt="" />} />
            ))}
          </Opcion>
        </div>
      </main>
      <PieTienda />
    </div>
  )
}
