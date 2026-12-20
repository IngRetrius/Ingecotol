import { useEffect, useRef, useState } from "react"
import Imagen from "./Imagen"
import { caja, municipios } from "../../data/mapaTolima"

// Dónde va cada nombre, en unidades del mapa: el punto dentro del municipio y el extremo de la línea.
// Ibagué es el único que cabe adentro. El orden es el de encendido: de Ibagué hacia afuera.
const rotulos = {
  Ibagué: { x: 545, y: 512 },
  Cajamarca: { x: 350, y: 585, hasta: 268 },
  Piedras: { x: 745, y: 505, hasta: 850 },
  "San Luis": { x: 590, y: 752, hasta: 205 },
  Espinal: { x: 755, y: 705, hasta: 1035 },
  Venadillo: { x: 740, y: 372, hasta: 850 },
  Líbano: { x: 650, y: 268, hasta: 412 },
  Cunday: { x: 862, y: 822, hasta: 1035 },
}
const orden = Object.keys(rotulos)
const trazos = Object.fromEntries(municipios.map(({ nombre, d }) => [nombre, d]))

const izquierda = (x) => `${((x - caja.x) / caja.ancho) * 100}%`
const arriba = (y) => `${((y - caja.y) / caja.alto) * 100}%`

// El relieve es una imagen (08-marketing/mapa-tolima/, en el repositorio principal); los municipios se pintan encima
// en SVG. Todo lo que dice el mapa está también escrito en la lista, por eso va oculto para lectores de pantalla.
export default function MapaTolima({ activo, alActivar }) {
  const ref = useRef(null)
  const [encendido, setEncendido] = useState(false)

  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return
        setEncendido(true)
        observador.disconnect()
      },
      { threshold: 0.4 },
    )
    observador.observe(ref.current)
    return () => observador.disconnect()
  }, [])

  const eventos = (nombre) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && alActivar(nombre),
    onPointerLeave: (e) => e.pointerType === "mouse" && alActivar(null),
    onClick: () => alActivar(nombre),
  })

  return (
    <div ref={ref} className="mapa" data-encendido={encendido} style={{ aspectRatio: `${caja.ancho} / ${caja.alto}` }} aria-hidden="true">
      <Imagen nombre="clientes/tolima-1280" sizes="(min-width: 1024px) 33vw, (min-width: 600px) 480px, 78vw" alt="" loading="lazy" />
      <svg className="mapa-municipios" viewBox={`${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`}>
        {orden.map((nombre, i) => (
          <path key={nombre} d={trazos[nombre]} data-activo={activo === nombre} style={{ "--turno": i }} {...eventos(nombre)} />
        ))}
      </svg>
      <svg className="mapa-lineas" viewBox={`${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`}>
        {orden.map((nombre, i) => {
          const { x, y, hasta } = rotulos[nombre]
          return (
            hasta && (
              <g key={nombre} style={{ "--turno": i }}>
                <path d={`M${x} ${y}H${hasta}`} />
                <circle cx={x} cy={y} r="7" />
              </g>
            )
          )
        })}
      </svg>
      {orden.map((nombre, i) => {
        const { x, y, hasta } = rotulos[nombre]
        const lado = !hasta ? "dentro" : hasta < x ? "izquierda" : "derecha"
        return (
          <span
            key={nombre}
            className="mapa-rotulo"
            data-lado={lado}
            data-activo={activo === nombre}
            style={{ left: izquierda(hasta ?? x), top: arriba(y), "--turno": i }}
            {...eventos(nombre)}
          >
            {nombre}
          </span>
        )
      })}
    </div>
  )
}
