import { useEffect, useLayoutEffect, useRef } from "react"
import { enPesos } from "../../data/conPrecio"
import { camaras, corriente, memorias } from "../../data/paquetes"
import { unir } from "../../lib/cotizacion"
import { conMovimiento, SALE } from "../../lib/movimiento"
import { camarasEn, cuantas, nombreMemoria, unidades } from "../../lib/paquete"
import Imagen from "../common/Imagen"

// La que se acaba de sumar o de cambiar entra creciendo; las que ya estaban no se mueven.
function Pieza({ abierto, children }) {
  const lugar = useRef(null)
  useLayoutEffect(() => {
    if (abierto.current && conMovimiento()) lugar.current.animate([{ transform: "scale(0.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, easing: SALE })
  }, [abierto])
  return <span ref={lugar}>{children}</span>
}

const Memoria = ({ capacidad }) => (
  <svg viewBox="0 0 30 40" aria-hidden="true">
    <path d="M4 1h15a2 2 0 0 1 2 2v7l4 4v4h-2v4l5 3v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" />
    {capacidad && <text x="14.5" y="34">{capacidad}</text>}
  </svg>
)

// Un renglón de lo que se lleva. Tocarlo abre ahí mismo las otras opciones: el resumen y los ajustes son la misma lista.
function Renglon({ piezas, que, cual, cambiar, sin, donde, children }) {
  return (
    <details>
      <summary>
        <span className="llevas-piezas" data-sin={sin || undefined} data-pieza={donde}>
          {piezas}
        </span>
        <span className="llevas-que">
          <b>{que}</b>
          <span>{cual}</span>
        </span>
        <span className="llevas-cambiar">
          <span>{cambiar}</span>
          <span>Cerrar</span>
        </span>
      </summary>
      {children}
    </details>
  )
}

// Lo escogido, en piezas: tantas fotos como unidades.
export default function Llevas({ lugar, estado, poner }) {
  const abierto = useRef(false)
  useEffect(() => {
    abierto.current = true
  }, [])
  const n = estado.puntos.length
  const { memorias: lleva, de } = unidades(lugar, estado)
  const mas = memorias.find((m) => m.id === estado.memoria).mas

  return (
    <section className="llevas" aria-labelledby="llevas-titulo">
      <h2 id="llevas-titulo">Lo que llevas, ajústalo a tu gusto</h2>
      {["interior", "exterior"].map((donde) => {
        const aqui = camarasEn(lugar, estado.puntos, donde)
        if (!aqui.length) return null
        const puesta = camaras.find((c) => c.id === estado[donde])
        return (
          <Renglon
            key={donde}
            donde={donde}
            cambiar="Cambiar cámara"
            que={`${cuantas(aqui.length)} de ${donde}`}
            cual={`${puesta.nombre}, para ${unir(aqui.map((x) => x.nombre))}`}
            piezas={aqui.map((x) => (
              <Pieza key={puesta.id + x.id} abierto={abierto}>
                <Imagen nombre={puesta.foto} sizes="64px" alt="" />
              </Pieza>
            ))}
          >
            <fieldset className="ajustes ajustes-camaras">
              <legend className="sr-only">Cámara de {donde}</legend>
              {camaras
                .filter((c) => c.donde === donde)
                .map((c) => (
                  <label key={c.id} data-camara={c.id}>
                    <input type="radio" name={donde} checked={estado[donde] === c.id} onChange={() => poner({ [donde]: c.id })} />
                    <Imagen nombre={c.foto} sizes="(min-width: 700px) 8rem, 4.5rem" alt="" />
                    <span className="ajustes-datos">
                      <b>{c.nombre}</b>
                      <span className="ajustes-ideal">{c.recomendada ? "La que recomendamos. " : ""}{c.ideal}</span>
                      <span>{c.datos.join(". ")}</span>
                    </span>
                    <span className="cotiza-precio">
                      {enPesos(c.precio + mas)} {aqui.length > 1 && <small>cada una</small>}
                    </span>
                  </label>
                ))}
            </fieldset>
          </Renglon>
        )
      })}

      <Renglon
        sin={!de}
        cambiar={de ? "Cambiar memoria" : "Agregar memoria"}
        que={de ? lleva + de : "Sin memoria"}
        cual={de ? (n > 1 ? "Una en cada cámara, para grabar" : "Para que la cámara grabe") : "Ves en vivo, pero no queda grabado"}
        piezas={
          de ? (
            estado.puntos.map((p) => (
              <Pieza key={estado.memoria + p} abierto={abierto}>
                <Memoria capacidad={parseInt(nombreMemoria(estado.memoria))} />
              </Pieza>
            ))
          ) : (
            <Pieza key="sin" abierto={abierto}>
              <Memoria />
            </Pieza>
          )
        }
      >
        <fieldset className="ajustes ajustes-memoria">
          <legend className="sr-only">Memoria para grabar</legend>
          {memorias.map((m) => (
            <label key={m.id}>
              <input type="radio" name="memoria" checked={estado.memoria === m.id} onChange={() => poner({ memoria: m.id })} />
              <span>
                <b>{m.nombre}</b> {m.mas > 0 && <span>+ {enPesos(m.mas)} por cámara</span>}
              </span>
              <span>{m.texto}</span>
            </label>
          ))}
        </fieldset>
      </Renglon>

      {/* Solo en hojas de antes: hoy la distancia a la toma se acuerda por WhatsApp. */}
      {estado.lejos > 0 && (
        <p className="llevas-corriente">
          <b>Corriente para {cuantas(estado.lejos)},</b> con canaleta desde la toma: {enPesos(corriente.precio * estado.lejos)}
        </p>
      )}
    </section>
  )
}
