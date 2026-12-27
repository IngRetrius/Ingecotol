import { useState } from "react"
import MapaTolima from "../components/common/MapaTolima"
import { colegios } from "../data/clientes"
import { ENLACE_VISITA } from "../data/soluciones"

const grupos = [
  { titulo: "Ibagué", clientes: colegios.filter((c) => c.municipio === "Ibagué") },
  { titulo: "Otros municipios", clientes: colegios.filter((c) => c.municipio !== "Ibagué"), conMunicipio: true },
]

export default function Clientes() {
  const [activo, setActivo] = useState(null) // municipio señalado en el mapa o en la lista

  return (
    <section id="clientes-section" className="clientes" aria-labelledby="clientes-titulo">
      <div className="clientes-cuadro">
        <div className="clientes-texto">
          <h2 id="clientes-titulo">+{colegios.length} colegios del Tolima ya nos contrataron</h2>
          <p>Trabajos en Ibagué desde 2009 y en otros siete municipios.</p>
        </div>

        <MapaTolima activo={activo} alActivar={setActivo} />

        <div className="clientes-listas">
          {grupos.map(({ titulo, clientes, conMunicipio }) => (
            <div key={titulo}>
              <h3>{titulo}</h3>
              <ul>
                {clientes.map(({ nombre, municipio, escudo }) => (
                  <li
                    key={nombre}
                    data-activo={activo === municipio}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActivo(municipio)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setActivo(null)}
                  >
                    {escudo && <img src={escudo} alt="" loading="lazy" />}
                    <span>
                      {nombre}
                      {conMunicipio && <small>{municipio}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="clientes-cierre">
          <p>Trabajando de la mano con más de 50 empresas en el Tolima</p>
          <a className="inicio-boton" href={ENLACE_VISITA} target="_blank" rel="noopener noreferrer">
            Agende su visita gratis en Ibagué
          </a>
        </div>
        <p className="clientes-fuente">Mapa: DANE, geoBoundaries (CC BY 4.0) y SRTM.</p>
      </div>
    </section>
  )
}
