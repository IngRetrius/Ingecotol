import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import CableSolucion from "../components/common/CableSolucion"
import Imagen from "../components/common/Imagen"
import { soluciones, WHATSAPP_VENTAS } from "../data/soluciones"
import useAlBajar from "../hooks/useAlBajar"

// Espera corta antes de cambiar al pasar el puntero: evita cambios
// accidentales cuando se cruza la lista para llegar al botón de cotizar.
const ESPERA_PUNTERO = 90

const ANCHO_FOTO = "(min-width: 1024px) 54vw, 95vw"

const enlaceWhatsApp = (titulo) =>
  `https://wa.me/${WHATSAPP_VENTAS}?text=${encodeURIComponent(`Hola, quiero cotizar ${titulo.toLowerCase()}.`)}`

export default function Soluciones() {
  // La anterior se queda debajo mientras la nueva se enciende.
  const [{ activa, anterior }, setEstado] = useState({ activa: 0, anterior: null })
  const setActiva = (indice) => setEstado((previo) => (previo.activa === indice ? previo : { activa: indice, anterior: previo.activa }))
  const seccionRef = useRef(null)
  const pestanas = useRef([])
  const espera = useRef(null)
  const cable = useRef({ avance: 1, dibujar: null }) // avance 0: apenas asoma; 1: conectado

  useEffect(() => () => clearTimeout(espera.current), [])

  // Al llegar, la punta del cable recorre el camino hasta la toma; cuando conecta, se enciende la foto.
  useAlBajar(seccionRef, ({ pc }) => {
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: seccionRef.current, start: pc ? "top 60%" : "top 55%", end: pc ? "top 12%" : "top 16%", scrub: 0.4 },
    })
      .fromTo(cable.current, { avance: 0 }, { avance: 1, duration: 1, onUpdate: () => cable.current.dibujar?.() })
      .from(".soluciones-fotos, .soluciones-luz, .soluciones-reflejo", { opacity: 0.25, duration: 0.25 }, 1)
  })

  const alEntrar = (evento, indice) => {
    if (evento.pointerType !== "mouse") return
    clearTimeout(espera.current)
    espera.current = setTimeout(() => setActiva(indice), ESPERA_PUNTERO)
  }

  const alTeclear = (evento) => {
    const ultimo = soluciones.length - 1
    const destino = {
      ArrowDown: activa === ultimo ? 0 : activa + 1,
      ArrowUp: activa === 0 ? ultimo : activa - 1,
      Home: 0,
      End: ultimo,
    }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    clearTimeout(espera.current)
    setActiva(destino)
    pestanas.current[destino]?.focus({ preventScroll: true })
  }

  return (
    <section ref={seccionRef} id="soluciones-section" className="soluciones" aria-labelledby="soluciones-titulo">
      <div className="soluciones-luz" aria-hidden="true">
        {soluciones.map((solucion, indice) => (
          <img key={solucion.id} src={`/images/${solucion.foto}-luz.webp`} width="48" height="32" loading="lazy" alt="" data-activa={indice === activa} />
        ))}
      </div>

      <div className="soluciones-lista">
        <h2 id="soluciones-titulo">Soluciones:</h2>
        <div role="tablist" aria-orientation="vertical" aria-labelledby="soluciones-titulo" onKeyDown={alTeclear}>
          {soluciones.map((solucion, indice) => (
            <button
              key={solucion.id}
              ref={(elemento) => { pestanas.current[indice] = elemento }}
              type="button"
              role="tab"
              id={`pestana-${solucion.id}`}
              aria-controls={`panel-${solucion.id}`}
              aria-selected={indice === activa}
              tabIndex={indice === activa ? 0 : -1}
              onClick={() => { clearTimeout(espera.current); setActiva(indice) }}
              onPointerEnter={(evento) => alEntrar(evento, indice)}
              onPointerLeave={() => clearTimeout(espera.current)}
            >
              {solucion.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="soluciones-fotos">
        {soluciones.map((solucion, indice) => (
          <Imagen
            key={solucion.id}
            nombre={solucion.foto}
            sizes={ANCHO_FOTO}
            alt={indice === activa ? solucion.alt : ""}
            aria-hidden={indice !== activa}
            data-estado={indice === activa ? "activa" : indice === anterior ? "anterior" : undefined}
            style={{ objectPosition: solucion.posicion }}
            loading="lazy"
          />
        ))}
      </div>
      <span className="soluciones-toma" aria-hidden="true" />

      <div className="soluciones-reflejo" aria-hidden="true">
        {soluciones.map((solucion, indice) => (
          <Imagen key={solucion.id} nombre={solucion.foto} sizes={ANCHO_FOTO} alt="" data-activa={indice === activa} loading="lazy" style={{ objectPosition: `${solucion.posicion.split(" ")[0]} 100%` }} />
        ))}
      </div>

      <div className="soluciones-paneles">
        {soluciones.map((solucion, indice) => (
          <div
            key={solucion.id}
            role="tabpanel"
            id={`panel-${solucion.id}`}
            aria-labelledby={`pestana-${solucion.id}`}
            data-activa={indice === activa}
          >
            <p>{solucion.texto}</p>
            <ul>
              {solucion.incluye.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a href={enlaceWhatsApp(solucion.titulo)} target="_blank" rel="noopener noreferrer">
              Cotizar por WhatsApp
            </a>
          </div>
        ))}
      </div>
      <CableSolucion seccionRef={seccionRef} activa={activa} cable={cable} />
    </section>
  )
}
