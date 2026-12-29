import { useState } from "react"
import MapaTolima from "../components/common/MapaTolima"
import { trabajos } from "../data/clientes"
import { ENLACE_VISITA, soluciones } from "../data/soluciones"

// Prueba de lo que se eligió en Soluciones: el título, la lista y el mapa cambian con `solucion` (textos en src/data/clientes.js).
// Quien llega directo por el menú la cambia aquí mismo, y también cambia arriba.
export default function Clientes({ solucion, alElegir }) {
  const [activo, setActivo] = useState(null) // municipio señalado en el mapa o en la lista
  const { id } = soluciones[solucion]
  const { titulo, texto, listas = [], cierre, foto } = trabajos[id]
  const senalar = (municipio) =>
    municipio && {
      "data-activo": activo === municipio,
      onPointerEnter: (e) => e.pointerType === "mouse" && setActivo(municipio),
      onPointerLeave: (e) => e.pointerType === "mouse" && setActivo(null),
    }

  return (
    <section id="clientes-section" className="clientes" data-solucion={id} aria-labelledby="clientes-titulo">
      <div className="clientes-cuadro">
        <div className="clientes-cual" role="group" aria-label="Ver nuestro trabajo con">
          {soluciones.map((s, indice) => (
            <button key={s.id} type="button" aria-pressed={indice === solucion} onClick={() => { setActivo(null); alElegir(indice) }}>
              {trabajos[s.id].corto}
            </button>
          ))}
        </div>

        <div className="clientes-texto">
          <h2 id="clientes-titulo">{titulo}</h2>
          {texto && <p>{texto}</p>}
        </div>

        <MapaTolima solucion={id} activo={activo} alActivar={setActivo} />

        {listas.length > 0 && (
          <div className="clientes-listas">
            {listas.map(({ titulo, filas, pasos }) => {
              const Lista = pasos ? "ol" : "ul"
              return (
                <div key={titulo}>
                  <h3>{titulo}</h3>
                  <Lista>
                    {filas.map(({ nombre, municipio, detalle, escudo }) => (
                      <li key={nombre} {...senalar(municipio)}>
                        {escudo && <img src={escudo} alt="" loading="lazy" />}
                        <span>
                          {nombre}
                          {detalle && <small>{detalle}</small>}
                        </span>
                      </li>
                    ))}
                  </Lista>
                </div>
              )
            })}
          </div>
        )}

        <div className="clientes-cierre">
          {cierre && <p>{cierre}</p>}
          <a className="inicio-boton" href={ENLACE_VISITA} target="_blank" rel="noopener noreferrer">
            Agende su visita gratis en Ibagué
          </a>
        </div>
        <p className="clientes-fuente">
          Mapa: DANE, geoBoundaries (CC BY 4.0) y SRTM.
          {foto && (
            <>
              {" "}Foto satelital: <a href={foto.enlace} target="_blank" rel="noopener noreferrer">{foto.nombre}</a>, de {foto.autor} ({foto.nota}),{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
            </>
          )}
        </p>
      </div>
    </section>
  )
}
