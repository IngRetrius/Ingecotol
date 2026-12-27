import { useOutletContext } from "react-router"
import SEO from "../components/common/SEO"
import Ficha from "../components/cotizador/Ficha"
import Producto from "../components/cotizador/Producto"
import { conPrecio } from "../data/conPrecio"
import useEncima from "../hooks/useEncima"

// "Arma con precios": los mismos estantes y la misma hoja, con el precio a la vista.
export default function ConPrecio() {
  const renglones = useOutletContext()
  const { valor, ultimo, abrir, cerrar } = useEncima("ver")
  const abierto = conPrecio.find((p) => p.id === valor)
  return (
    <>
      <SEO
        title="Arma con precios | Tienda Ingecotol Ltda"
        description="Relojes inteligentes, audífonos, cables HDMI, accesorios y tóner con el precio a la vista. Pídelos por WhatsApp a Ingecotol Ltda."
        ruta="/tienda/con-precio"
      />
      <main>
        <div className="cotiza-titulo" style={{ viewTransitionName: "zona-titulo-con-precio" }}>
          <h1 tabIndex={-1}>Arma con precios</h1>
          <p>Agrega lo que quieras y mira el total en tu hoja. Lo pides por WhatsApp y ahí te confirmamos disponibilidad, envío y forma de pago.</p>
        </div>
        <div className="cotiza-mesa">
          <section aria-labelledby="precios-titulo" style={{ viewTransitionName: "zona-con-precio" }}>
            <h2 id="precios-titulo" className="sr-only">
              Productos con precio
            </h2>
            <ul className="cotiza-productos" data-con-precio>
              {conPrecio.map((producto, i) => (
                <Producto
                  key={producto.id}
                  producto={producto}
                  enHoja={renglones.find((r) => r.id === producto.id)}
                  alAbrir={abrir}
                  primero={i < 3}
                  viaja={ultimo === producto.id && !valor}
                />
              ))}
            </ul>
          </section>
        </div>
      </main>
      {abierto && <Ficha key={abierto.id} producto={abierto} renglones={renglones} alCerrar={cerrar} />}
    </>
  )
}
