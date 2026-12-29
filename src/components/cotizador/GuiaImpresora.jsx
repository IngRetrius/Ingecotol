import { useEffect, useId, useRef, useState } from "react"
import { buscarImpresoras, CALIDADES, marcasDe, nombreCalidad, usaDe } from "../../lib/impresoras"
import Dibujo from "./Dibujo"
import { Equivale } from "./Guia"
import Pedir from "./Pedir"

const POCAS = 12

// Tintas y tóner: nadie se sabe la referencia, pero todos pueden leer el modelo de su impresora.
export default function GuiaImpresora({ impresoras, impresora, clase, calidad, cuantos, alElegir }) {
  const caja = useRef(null)
  const antes = useRef(impresora)
  // Lo que se tocó ya no está: el foco pasa a lo que lo reemplazó.
  useEffect(() => {
    if (antes.current === impresora) return
    antes.current = impresora
    caja.current.querySelector(impresora ? "[data-foco]" : "input")?.focus({ preventScroll: true })
    caja.current.firstElementChild.scrollIntoView({ block: "nearest", behavior: "instant" }) // solo se mueve si quedó fuera de la pantalla
  }, [impresora])
  return (
    <div className="guia" ref={caja}>
      {impresora ? <Escogida impresora={impresora} calidad={calidad} cuantos={cuantos} alElegir={alElegir} /> : <Buscador impresoras={impresoras} clase={clase} alElegir={alElegir} />}
    </div>
  )
}

function Buscador({ impresoras, clase, alElegir }) {
  const [escrito, setEscrito] = useState("")
  const [marca, setMarca] = useState("")
  const [todas, setTodas] = useState(false)
  const ayuda = useId()
  const texto = escrito.trim()
  const halladas = texto || marca ? buscarImpresoras(impresoras, texto, marca) : []
  // Escribiendo, las más parecidas. Por marca, las que usan lo que se está mirando y, de esas, primero las que vendemos.
  const orden = texto ? halladas : halladas.sort((a, b) => (b.clase === clase) - (a.clase === clase) || b.seVende - a.seVende)
  const muestra = todas ? orden : orden.slice(0, POCAS)
  const escoger = (x) => alElegir({ i: x.id, t: x.clase, g: "" })
  return (
    <div role="group" aria-labelledby="guia-impresora">
      <h3 id="guia-impresora">¿Qué impresora tienes?</h3>
      <form
        className="guia-modelo"
        onSubmit={(e) => {
          e.preventDefault()
          if (halladas.length === 1) escoger(halladas[0])
        }}
      >
        <input
          type="search"
          value={escrito}
          onChange={(e) => {
            setEscrito(e.target.value)
            setTodas(false)
          }}
          placeholder={clase === "tinta" ? "L3210, T220, G2110…" : "M141w, L2640, P2040…"}
          aria-labelledby="guia-impresora"
          aria-describedby={ayuda}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
        />
        <p id={ayuda}>Escribe el modelo, que está al frente de la impresora, o escoge la marca.</p>
      </form>
      <div className="cotiza-fichas" role="group" aria-label="Marca de la impresora">
        {marcasDe(impresoras).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={marca === m}
            onClick={() => {
              setMarca(marca === m ? "" : m)
              setTodas(false)
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {muestra.length > 0 && (
        <ul className="guia-modelos" aria-label="Impresoras">
          {muestra.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => escoger(x)}>
                {marca ? x.modelo : x.nombre}
              </button>
            </li>
          ))}
          {orden.length > muestra.length && (
            <li>
              <button type="button" data-mas onClick={() => setTodas(true)}>
                Ver las {orden.length}
              </button>
            </li>
          )}
        </ul>
      )}
      <p className="sr-only" role="status">
        {texto || marca ? (orden.length === 1 ? "1 impresora" : `${orden.length} impresoras`) : ""}
      </p>
      {texto.length > 2 && !halladas.length && <Pedir q={`${clase === "tinta" ? "Tinta" : "Tóner"} para impresora ${texto}`} dice={`No tenemos «${texto}» en la lista. Pídela y te decimos cuál usa.`} />}
    </div>
  )
}

function Escogida({ impresora, calidad, cuantos, alElegir }) {
  const { nombre, marca, foto, clase, veces } = impresora
  const ella = clase === "tinta"
  const textos = [
    [`De otra marca, ${ella ? "hecha" : "hecho"} para esta impresora`, ella ? "La más económica" : "El más económico"],
    [`De ${marca}, la marca de la impresora`, veces > 1 ? `Vale más o menos lo de ${veces} ${ella ? "genéricas" : "genéricos"}` : veces ? `Vale un poco más que ${ella ? "una genérica" : "un genérico"}` : ""],
  ]
  return (
    <>
      <div className="guia-escogida">
        <span>{foto ? <img src={foto} alt="" width="400" height="400" /> : <Dibujo categoria="impresion" />}</span>
        <p tabIndex={-1} data-foco>
          <b>{nombre}</b> Usa {usaDe(impresora)}
        </p>
        <button type="button" onClick={() => alElegir({ i: "", g: "" })}>
          Cambiar de impresora
        </button>
      </div>
      <div role="group" aria-labelledby="guia-calidad">
        <h3 id="guia-calidad">{ella ? "¿Original o genérica?" : "¿Original o genérico?"}</h3>
        <div className="guia-gamas" data-dos>
          {CALIDADES.map((id, n) => {
            const vacia = !cuantos.get(`|${n + 1}`)
            const [dice, vale] = textos[n]
            return (
              <button key={id} type="button" className="guia-opcion" aria-pressed={calidad === n + 1} disabled={vacia} onClick={() => alElegir({ g: calidad === n + 1 ? "" : id })}>
                <b>{nombreCalidad(clase, n + 1)}</b>
                <span>{vacia ? "Por ahora no manejamos para esta impresora" : dice}</span>
                {!vacia && (
                  <>
                    {vale && <span className="guia-vale">{vale}</span>}
                    <Equivale veces={n ? veces || 1 : 1} dibujo={clase} />
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
