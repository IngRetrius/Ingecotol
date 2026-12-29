import { useEffect, useLayoutEffect, useRef } from "react"
import { enPesos } from "../../data/conPrecio"
import { corriente } from "../../data/paquetes"
import { unir } from "../../lib/cotizacion"
import { conMovimiento, SALE } from "../../lib/movimiento"
import { camaraDe, cuantas, nombreMemoria, unidades } from "../../lib/paquete"
import Imagen from "../common/Imagen"
import Cifra from "../tienda/Cifra"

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

// Lo escogido, en piezas: tantas fotos como unidades. Sale de los mismos renglones que van a la hoja.
export default function Llevas({ lugar, estado, renglones }) {
  const abierto = useRef(false)
  useEffect(() => {
    abierto.current = true
  }, [])
  const n = estado.puntos.length
  const { memorias, de } = unidades(lugar, estado)
  const lejos = renglones.find((r) => r.id === corriente.id)

  return (
    <section className="llevas" aria-labelledby="llevas-titulo">
      <h2 id="llevas-titulo">Esto es lo que llevas</h2>
      <ul>
        {renglones
          .filter((r) => r !== lejos)
          .map((r) => {
            const { donde, nombre, foto, id } = camaraDe(r)
            return (
              <li key={donde}>
                <div className="llevas-piezas">
                  {r.lugares.map((l) => (
                    <Pieza key={id + l} abierto={abierto}>
                      <Imagen nombre={foto} sizes="64px" alt="" />
                    </Pieza>
                  ))}
                </div>
                <h3>
                  {cuantas(r.cantidad)} de {donde}
                </h3>
                <p>
                  {nombre}, para {unir(r.lugares)}
                </p>
                <p className="llevas-precio">
                  <b>
                    <Cifra valor={r.precio * r.cantidad}>{enPesos(r.precio * r.cantidad)}</Cifra>
                  </b>{" "}
                  {r.cantidad > 1 && <span>{`${r.cantidad} × ${enPesos(r.precio)}`}</span>}
                </p>
              </li>
            )
          })}
        <li data-sin={!de || undefined}>
          <div className="llevas-piezas">
            {de ? (
              estado.puntos.map((p) => (
                <Pieza key={estado.memoria + p} abierto={abierto}>
                  <Memoria capacidad={parseInt(nombreMemoria(estado.memoria))} />
                </Pieza>
              ))
            ) : (
              <Pieza key="sin" abierto={abierto}>
                <Memoria />
              </Pieza>
            )}
          </div>
          <h3>{de ? memorias + de : "Sin memoria"}</h3>
          <p>{de ? (n > 1 ? "Una en cada cámara, para grabar" : "Para que la cámara grabe") : "Ves en vivo, pero no queda grabado"}</p>
          {de && <p className="llevas-precio">{n > 1 ? "Ya van sumadas en las cámaras" : "Ya va sumada en la cámara"}</p>}
        </li>
        {lejos && (
          <li>
            <div className="llevas-piezas">
              <Pieza abierto={abierto}>
                <svg viewBox="0 0 30 40" aria-hidden="true" className="llevas-enchufe">
                  <path d="M10 5v8M20 5v8M5 13h20v6a10 10 0 0 1-20 0zM15 29v8" />
                </svg>
              </Pieza>
            </div>
            <h3>Corriente para {cuantas(lejos.cantidad)}</h3>
            <p>La llevamos con canaleta desde la toma</p>
            <p className="llevas-precio">
              <b>
                <Cifra valor={lejos.precio * lejos.cantidad}>{enPesos(lejos.precio * lejos.cantidad)}</Cifra>
              </b>{" "}
              {lejos.cantidad > 1 && <span>{`${lejos.cantidad} × ${enPesos(lejos.precio)}`}</span>}
            </p>
          </li>
        )}
      </ul>
    </section>
  )
}
