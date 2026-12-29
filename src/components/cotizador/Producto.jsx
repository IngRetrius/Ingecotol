import { enPesos } from "../../data/conPrecio"
import { nombreGama } from "../../data/guias"
import { aviso } from "../../lib/catalogo"
import { agregar } from "../../lib/movimiento"
import Cantidad from "./Cantidad"
import Foto from "./Foto"

// La misma tarjeta en los dos modos: con precio, lo muestra; sin precio, se pide en la cotización.
export default function Producto({ producto, enHoja, alAbrir, primero, viaja }) {
  const { id, nombre, nombreTipo, marca, ref, opciones, precio, distingue, gama } = producto
  const nota = aviso(producto)
  const varia = opciones.some((o) => o[2] > precio)
  return (
    <li className="cotiza-producto" data-producto={id}>
      <Foto producto={producto} nombre={viaja ? "foto-producto" : undefined} sizes="(min-width: 700px) 18rem, 6.5rem" loading={primero ? "eager" : "lazy"} />
      <div className="cotiza-datos">
        <h3>
          <button type="button" onClick={() => alAbrir(id)}>
            {nombre}
          </button>
        </h3>
        {marca || ref ? (
          <p className="cotiza-ref">
            {marca && <b>{marca}</b>} {ref && <span>{ref}</span>}
          </p>
        ) : (
          precio && <p className="cotiza-ref">{nombreTipo}</p>
        )}
        {distingue?.length > 0 && <p className="cotiza-distingue">{distingue.join(", ")}</p>}
        {gama > 0 && (
          <p className="cotiza-gama" data-nivel={gama}>
            {nombreGama(gama)}
          </p>
        )}
        {nota && <p className="cotiza-aviso">{nota}</p>}
        {precio && (
          <p className="cotiza-precio">
            {varia && <small>Desde </small>}
            {enPesos(precio)}
          </p>
        )}
      </div>
      <div className="cotiza-accion">
        {opciones.length > 0 ? (
          <button type="button" className="cotiza-agregar" onClick={() => alAbrir(id)} aria-label={`Elegir opción de ${nombre}`}>
            Elegir opción
          </button>
        ) : enHoja ? (
          <Cantidad id={id} cantidad={enHoja.cantidad} nombre={nombre} />
        ) : (
          <button type="button" className="cotiza-agregar" onClick={(e) => agregar(e, producto)} aria-label={`Agregar ${nombre} a tu hoja`}>
            Agregar
          </button>
        )}
      </div>
    </li>
  )
}
