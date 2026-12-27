import { categorias, CON_PRECIO, enMiles } from "../../lib/catalogo"
import FotoCategoria from "./FotoCategoria"

// Lo que más pide un colegio. Las posiciones 1, 6, 7 y 12 de categorias.json: así la cuadrícula cierra sin huecos con 2 y con 4 columnas.
const ANCHAS = new Set(["camaras", "computadores", "video-sonido", "electrico"])

// Entrada al catálogo: las categorías con palabras de todos los días. Va escrita en el HTML.
export default function Portada({ alElegir, ultima }) {
  return (
    <section aria-labelledby="categorias-titulo" style={{ viewTransitionName: "zona-categorias" }}>
      <h2 id="categorias-titulo" tabIndex={-1} className="sr-only">
        Categorías
      </h2>
      <ul className="cotiza-categorias">
        {categorias.filter((c) => c.id !== CON_PRECIO).map(({ id, nombre, total, tipos }, i) => (
          <li key={id} data-ancha={ANCHAS.has(id) || undefined}>
            <a href={`/tienda/cotizar?c=${id}`} onClick={(e) => alElegir(e, { c: id })}>
              <FotoCategoria id={id} viaja={ultima === id} loading={i < 4 ? "eager" : "lazy"} />
              <span>
                <b>{nombre}</b>
                <small>{enMiles(total)} productos</small>
              </span>
            </a>
            <p>
              {[...tipos]
                .sort((a, b) => b[2] - a[2])
                .slice(0, 3)
                .map(([t, nombreTipo]) => (
                  <a key={t} href={`/tienda/cotizar?c=${id}&t=${t}`} onClick={(e) => alElegir(e, { c: id, t })}>
                    {nombreTipo}
                  </a>
                ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="cotiza-con-precio">
        <a href={`/tienda/cotizar?c=${CON_PRECIO}`} onClick={(e) => alElegir(e, { c: CON_PRECIO })}>
          Productos con el precio a la vista
        </a>{" "}
        Relojes, audífonos, accesorios de celular, cables HDMI y tóner
      </p>
    </section>
  )
}
