import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Imagen from "./Imagen"
import { caja, contorno, municipios } from "../../data/mapaTolima"

// Dónde va cada nombre, en unidades del mapa: el punto dentro del municipio y el largo de la línea hasta el nombre
// (negativo: hacia la izquierda). El orden es el de encendido: de Ibagué hacia afuera. El nombre de Ibagué va aparte (.mapa-nombre).
const rotulos = {
  Cajamarca: { x: 350, y: 585, largo: -82 },
  Piedras: { x: 745, y: 505, largo: 105 },
  "San Luis": { x: 590, y: 752, largo: -385 },
  Espinal: { x: 755, y: 705, largo: 280 },
  Venadillo: { x: 740, y: 372, largo: 110 },
  Líbano: { x: 650, y: 268, largo: -238 },
  Cunday: { x: 862, y: 822, largo: 173 },
}

const orden = ["Ibagué", ...Object.keys(rotulos)]

const ancho = (x) => `${(x / caja.ancho) * 100}%`
const alto = (y) => `${(y / caja.alto) * 100}%`
const cuadro = `${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`

// El relieve es una imagen (08-marketing/mapa-tolima/, en el repositorio principal); los municipios se pintan encima
// en SVG. Todo lo que dice el mapa está también escrito al lado, por eso va oculto para lectores de pantalla.
// Las dos imágenes de Ibagué (08-marketing/maqueta-software/) calzan con el mapa: las medidas están en index.css.
//
// Con cada solución se ve algo distinto, y siempre a partir de Ibagué, que es lo único que nunca se apaga:
// educativas, los municipios con colegios; corporativas, todo el departamento; gobierno, Ibagué sale del mapa en grande;
// software, el mapa se acerca hasta quedar solo Ibagué. Todo está siempre puesto y solo cambian data-vista y data-desde
// (de dónde viene): así cada paso empieza donde quedó el anterior, y las esperas de cada caso están en index.css.
export default function MapaTolima({ solucion, activo, alActivar }) {
  const ref = useRef(null)
  const arriba = useRef(null)
  const [{ vista, desde }, setPaso] = useState({ vista: "nada", desde: "nada" })

  // Si se eligió más arriba, en Soluciones, el mapa se apaga y se enciende al llegar aquí; si ya se ve, cambia enseguida.
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        const nueva = entrada.isIntersecting ? solucion : "nada"
        setPaso((paso) => (paso.vista === nueva ? paso : { vista: nueva, desde: paso.vista }))
        if (entrada.isIntersecting) observador.disconnect()
      },
      { threshold: 0.4 },
    )
    observador.observe(ref.current)
    return () => observador.disconnect()
  }, [solucion])

  // En celular el mapa va debajo del título: si el nuevo tiene más o menos líneas, el mapa va hasta su lugar sin saltar.
  useEffect(() => {
    const seccion = ref.current.closest("section")
    const medir = () => { arriba.current = ref.current && ref.current.offsetTop - seccion.offsetTop }
    const observador = new ResizeObserver(medir)
    observador.observe(seccion)
    return () => observador.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (arriba.current === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const salto = arriba.current - (ref.current.offsetTop - ref.current.closest("section").offsetTop)
    if (salto) ref.current.animate({ translate: [`0 ${salto}px`, "0 0"] }, { duration: 500, easing: "cubic-bezier(0.4, 0, 0.1, 1)" })
  }, [solucion])

  const encendido = (nombre) => vista !== "nada" && (nombre === "Ibagué" || vista === "educativas")
  const eventos = (nombre) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && alActivar(nombre),
    onPointerLeave: (e) => e.pointerType === "mouse" && alActivar(null),
    onClick: () => alActivar(nombre),
  })

  return (
    <div ref={ref} className="mapa" data-vista={vista} data-desde={desde} aria-hidden="true">
      <div className="mapa-lienzo">
        <div className="mapa-plano">
          <Imagen nombre="clientes/tolima-1280" sizes="(min-width: 1024px) 33vw, (min-width: 600px) 480px, 78vw" alt="" loading="lazy" />
          <svg className="mapa-departamento" viewBox={cuadro}>
            <path d={contorno} />
          </svg>
          <svg className="mapa-municipios" viewBox={cuadro}>
            {municipios.map(({ nombre, d }) => (
              <path key={nombre} d={d} data-prendido={encendido(nombre)} data-activo={activo === nombre} style={{ "--turno": orden.indexOf(nombre) }} {...eventos(nombre)} />
            ))}
          </svg>
        </div>
      </div>

      {Object.entries(rotulos).map(([nombre, { x, y, largo }]) => (
        <div
          key={nombre}
          className="mapa-senal"
          data-lado={largo < 0 ? "izquierda" : "derecha"}
          data-prendido={encendido(nombre)}
          data-activo={activo === nombre}
          style={{ left: ancho(Math.min(x, x + largo) - caja.x), width: ancho(Math.abs(largo)), top: alto(y - caja.y), "--turno": orden.indexOf(nombre) }}
        >
          <span className="mapa-rotulo" {...eventos(nombre)}>{nombre}</span>
        </div>
      ))}

      <div className="mapa-ibague" data-ibague="relieve">
        <Imagen nombre="clientes/ibague-relieve" sizes="(min-width: 1024px) 24vw, (min-width: 600px) 340px, 58vw" alt="" loading="lazy" />
      </div>
      <div className="mapa-ibague" data-ibague="software">
        <Imagen nombre="clientes/ibague-software" sizes="(min-width: 1024px) 52vw, (min-width: 600px) 630px, 102vw" alt="" loading="lazy" />
      </div>
      <div className="mapa-nombre">
        <span {...eventos("Ibagué")}>Ibagué</span>
      </div>
    </div>
  )
}
