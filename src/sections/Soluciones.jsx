import { useCallback, useEffect, useRef, useState } from "react"
import gsap from "gsap"
import CableSolucion from "../components/common/CableSolucion"
import Imagen from "../components/common/Imagen"
import { soluciones, WHATSAPP_BOTONES } from "../data/soluciones"
import useAlBajar from "../hooks/useAlBajar"

// Espera corta antes de cambiar al pasar el puntero: evita cambios
// accidentales cuando se cruza la lista para llegar al botón de cotizar.
const ESPERA_PUNTERO = 90

const ANCHO_FOTO = "(min-width: 1024px) 54vw, 95vw"

const enlaceWhatsApp = (titulo) =>
  `https://wa.me/${WHATSAPP_BOTONES}?text=${encodeURIComponent(`Hola, quiero cotizar ${titulo.toLowerCase()}.`)}`

// La solución elegida vive en SolucionesYClientes: también cambia lo que muestra Clientes.
export default function Soluciones({ activa, alElegir }) {
  // La solución elegida cambia el texto enseguida; la foto cambia cuando el cable llega a la palabra (CableSolucion avisa).
  // La foto anterior se queda debajo mientras la nueva se enciende.
  const [foto, setFoto] = useState({ actual: 0, anterior: null })
  const conectar = useCallback((indice) => setFoto((previo) => (previo.actual === indice ? previo : { actual: indice, anterior: previo.actual })), [])
  // Al abrir la página solo se baja la foto que se ve; las otras, cuando la sección entra en pantalla,
  // para que estén listas antes de que el cable llegue a su palabra.
  const [cerca, setCerca] = useState(false)
  const seBaja = (indice) => cerca || indice === foto.actual || indice === foto.anterior
  const seccionRef = useRef(null)
  const pestanas = useRef([])
  const espera = useRef(null)
  const pendiente = useRef(null) // la solución a la que va a cambiar cuando pase la espera
  const cable = useRef({ avance: 1, dibujar: null }) // avance 0: apenas asoma; 1: conectado

  useEffect(() => () => clearTimeout(espera.current), [])

  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return
      setCerca(true)
      observador.disconnect()
    }, { rootMargin: "0px 0px -15% 0px" }) // el borde que asoma debajo del inicio todavía no cuenta
    observador.observe(seccionRef.current)
    return () => observador.disconnect()
  }, [])

  // Al llegar, la punta del cable recorre el camino hasta la toma; cuando conecta, se enciende la foto.
  useAlBajar(seccionRef, ({ pc }) => {
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: seccionRef.current, start: pc ? "top 60%" : "top 55%", end: pc ? "top 12%" : "top 16%", scrub: 0.4 },
    })
      .fromTo(cable.current, { avance: 0 }, { avance: 1, duration: 1, onUpdate: () => cable.current.dibujar?.() })
      .from(".soluciones-fotos, .soluciones-luz, .soluciones-reflejo", { opacity: 0.25, duration: 0.25 }, 1)
  })

  const cancelarEspera = () => {
    clearTimeout(espera.current)
    pendiente.current = null
  }

  // Con mouse, pasar el puntero por una solución la elige; en el teléfono solo se cambia tocando.
  // Cuenta solo si el puntero de verdad se movió: al desplazar la página con el puntero quieto, las palabras
  // pasan por debajo y el navegador avisa como si hubiera entrado en ellas (cambiaba de solución al bajar).
  const alMover = (evento, indice) => {
    if (evento.pointerType !== "mouse" || (evento.movementX === 0 && evento.movementY === 0)) return
    if (pendiente.current === indice) return
    cancelarEspera()
    pendiente.current = indice
    espera.current = setTimeout(() => {
      pendiente.current = null
      alElegir(indice)
    }, ESPERA_PUNTERO)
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
    cancelarEspera()
    alElegir(destino)
    pestanas.current[destino]?.focus({ preventScroll: true })
  }

  return (
    <section ref={seccionRef} id="soluciones-section" className="soluciones" aria-labelledby="soluciones-titulo">
      <div className="soluciones-luz" aria-hidden="true">
        {soluciones.map((solucion, indice) => (
          <img key={solucion.id} src={`/images/${solucion.foto}-luz.webp`} width="48" height="32" loading="lazy" alt="" data-activa={indice === foto.actual} />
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
              onClick={() => { cancelarEspera(); alElegir(indice) }}
              onPointerMove={(evento) => alMover(evento, indice)}
              onPointerLeave={cancelarEspera}
            >
              {solucion.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="soluciones-fotos">
        {soluciones.map((solucion, indice) => seBaja(indice) && (
          <Imagen
            key={solucion.id}
            nombre={solucion.foto}
            sizes={ANCHO_FOTO}
            alt={indice === foto.actual ? solucion.alt : ""}
            aria-hidden={indice !== foto.actual}
            data-estado={indice === foto.actual ? "activa" : indice === foto.anterior ? "anterior" : undefined}
            style={{ objectPosition: solucion.posicion }}
            loading="lazy"
          />
        ))}
      </div>
      <span className="soluciones-toma" aria-hidden="true" />

      <div className="soluciones-reflejo" aria-hidden="true">
        {soluciones.map((solucion, indice) => seBaja(indice) && (
          <Imagen key={solucion.id} nombre={solucion.foto} sizes={ANCHO_FOTO} alt="" data-activa={indice === foto.actual} loading="lazy" style={{ objectPosition: `${solucion.posicion.split(" ")[0]} 100%` }} />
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
      <CableSolucion seccionRef={seccionRef} activa={activa} cable={cable} alConectar={conectar} />
    </section>
  )
}
