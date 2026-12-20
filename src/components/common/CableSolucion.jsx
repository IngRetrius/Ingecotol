import { useEffect, useRef } from "react"
import gsap from "gsap"

const ANCHO_PC = 1024
const ASOMA = 34 // px de cable, con su conector, que se ven junto a la palabra antes de empezar a bajar

// Cable rojo entre la solución elegida y la toma de la foto. Al cambiar de solución, la punta salta a la otra palabra.
// cable.current.avance (de 0 a 1) lo mueve Soluciones al bajar por la página.
export default function CableSolucion({ seccionRef, activa, cable }) {
  const svgRef = useRef(null)
  const punta = useRef(null)

  useEffect(() => {
    const seccion = seccionRef.current
    const svg = svgRef.current
    const trazos = svg.querySelectorAll("path:not(.soluciones-conector)")
    const conector = svg.querySelectorAll(".soluciones-conector")

    const medir = () => {
      const base = seccion.getBoundingClientRect()
      const palabra = seccion.querySelector('[role="tab"][aria-selected="true"]')
      const toma = seccion.querySelector(".soluciones-toma").getBoundingClientRect()
      const lista = palabra.parentElement.getBoundingClientRect()
      // offset* no incluye la sangría animada de la palabra activa: se suma aparte.
      const sangria = parseFloat(getComputedStyle(palabra).fontSize) * 0.35
      return {
        x: lista.left - base.left + palabra.offsetWidth + sangria + 14,
        y: lista.top - base.top + (palabra.offsetTop - palabra.parentElement.offsetTop) + palabra.offsetHeight * 0.56,
        tx: toma.left - base.left + toma.width / 2,
        ty: toma.top - base.top + toma.height / 2,
      }
    }

    const dibujar = () => {
      const { x, y, tx, ty } = punta.current
      const d = innerWidth >= ANCHO_PC
        ? `M${x} ${y}C${x + (tx - x) * 0.75} ${y} ${tx - (tx - x) * 0.85} ${ty} ${tx} ${ty}`
        : `M${x} ${y}C${tx} ${y} ${tx} ${y} ${tx} ${Math.min(ty, y + (tx - x))}L${tx} ${ty}`
      trazos.forEach((trazo) => trazo.setAttribute("d", d))

      // Se ve solo el tramo recorrido, y el conector va en la punta, girado según el camino.
      const camino = trazos[0]
      const largo = camino.getTotalLength()
      const visto = ASOMA + (largo - ASOMA) * cable.current.avance
      const dash = cable.current.avance < 1 ? `${visto} ${largo + 20}` : "none"
      trazos.forEach((trazo) => { trazo.style.strokeDasharray = dash })
      const fin = camino.getPointAtLength(visto)
      const atras = camino.getPointAtLength(visto - 6)
      const paso = Math.hypot(fin.x - atras.x, fin.y - atras.y) || 1
      const dx = (fin.x - atras.x) / paso
      const dy = (fin.y - atras.y) / paso
      const enchufe = `M${fin.x - dx * 18} ${fin.y - dy * 18}L${fin.x + dx * 4} ${fin.y + dy * 4}`
      conector.forEach((trazo) => trazo.setAttribute("d", enchufe))
    }
    cable.current.dibujar = dibujar

    const destino = medir()
    const quieto = !punta.current || matchMedia("(prefers-reduced-motion: reduce)").matches
    let movimiento
    if (quieto) {
      punta.current = destino
      dibujar()
    } else {
      movimiento = gsap.to(punta.current, { ...destino, duration: 0.45, ease: "back.out(1.4)", onUpdate: dibujar })
    }

    const recolocar = () => {
      movimiento?.kill()
      punta.current = medir()
      dibujar()
    }
    const tamano = new ResizeObserver(() => !movimiento?.isActive() && recolocar())
    tamano.observe(seccion)
    document.fonts.ready.then(() => svg.isConnected && !movimiento?.isActive() && recolocar())
    return () => {
      movimiento?.kill()
      tamano.disconnect()
    }
  }, [activa, seccionRef, cable])

  return (
    <svg ref={svgRef} className="soluciones-cable" aria-hidden="true">
      <path className="soluciones-cable-sombra" />
      <path className="soluciones-cable-borde" />
      <path className="soluciones-cable-cuerpo" />
      <path className="soluciones-cable-brillo" />
      <path className="soluciones-conector soluciones-conector-cuerpo" />
      <path className="soluciones-conector soluciones-conector-estrias" />
    </svg>
  )
}
