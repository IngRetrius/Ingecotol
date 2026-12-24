import { useEffect, useRef } from "react"
import gsap from "gsap"

const CONECTOR = 26 // px de la punta del conector al final de su funda
const ENTRA = 4 // lo que la punta entra en la toma
const SEPARACION = 9 // entre la palabra y la punta de su conector (deja ver el foco del teclado)
const ASOMA = CONECTOR + 14 // px que se ven antes de bajar por la página: el conector de la punta y un poco de cable
const K = 0.5523 // con este largo de manijas, una curva de Bézier es un cuarto de círculo
const RADIO_MIN = 40 // el cable nunca dobla más cerrado que esto (5 veces su grosor)
const LUZ = [-1, -1] // la luz viene de arriba a la izquierda, como el brillo del cable
const SACA = 14 // px que el conector se aparta de las palabras cuando viaja a otra solución

// Camino del cable desde el conector de la palabra hasta la toma. Sale horizontal (el conector es rígido) y:
// - si la toma está casi a la misma altura, llega de lado con una S suave (giro 0);
// - si no, dobla con un radio amplio y llega vertical, subiendo o bajando, como cuelga un cable de una toma de pared (giro 1).
// Con valores intermedios se mezclan las dos sin quiebres, para animar el paso de una a otra.
// Si la palabra queda muy cerca de la toma no cabe la curva: el cable se sale un poco hacia la foto y vuelve, sin quebrarse.
// tope: hasta dónde puede salirse a la derecha (junto al texto del panel no se sale; la curva queda dentro de sus puntos).
function camino({ x, y, tx, ty, giro }, tope = Infinity) {
  const ancho = tx - x
  const alto = Math.abs(ty - y)
  const sentido = ty >= y ? 1 : -1
  const radio = Math.min(alto, Math.max(ancho, RADIO_MIN))
  const angulo = (giro * Math.PI) / 2
  const ux = Math.cos(angulo)
  const uy = sentido * Math.sin(angulo)
  const recta = giro * Math.max(0, alto - radio)
  const bx = tx - ux * recta
  const by = ty - uy * recta
  const ax = x + giro * Math.max(0, ancho - radio)
  const media = Math.max(ancho, 1) / 2
  const manija = media + (K * radio - media) * giro
  const c1 = Math.min(ax + manija, Math.max(tope, ax))
  return `M${x} ${y}L${ax} ${y}C${c1} ${y} ${bx - ux * manija} ${by - uy * manija} ${bx} ${by}L${tx} ${ty}`
}

// Llega de lado solo si el desnivel es poco frente al espacio que hay; si no, dobla y llega vertical.
const giroPara = (x, y, tx, ty) => (Math.abs(ty - y) > Math.max(24, (tx - x) * 0.6) ? 1 : 0)

// Pone un conector con la punta en (x, y) mirando en la dirección (dx, dy). Se voltea para que su brillo quede del lado de la luz.
function colocar(conector, x, y, dx, dy) {
  const grados = (Math.atan2(dy, dx) * 180) / Math.PI
  const volteo = dy * LUZ[0] - dx * LUZ[1] < 0 ? -1 : 1
  conector.sombra.setAttribute("transform", `translate(${x + 1.5} ${y + 5}) rotate(${grados})`)
  conector.pieza.setAttribute("transform", `translate(${x} ${y}) rotate(${grados}) scale(1 ${volteo})`)
}

// Silueta del conector RJ45 visto desde arriba, con la punta en (0, 0) mirando a la derecha.
const SILUETA = "M-26.5 -4.3L-14.5 -5.9L-14.5 -6.2H-1.6Q0 -6.2 0 -4.6V4.6Q0 6.2 -1.6 6.2H-14.5L-14.5 5.9L-26.5 4.3Q-28 0 -26.5 -4.3Z"

function Conector({ piezaRef, sombraRef }) {
  return (
    <>
      <path ref={sombraRef} className="soluciones-conector-sombra" d={SILUETA} />
      <g ref={piezaRef} className="soluciones-conector">
        <path className="soluciones-conector-funda" d="M-26.5 -4.3L-14 -5.9V5.9L-26.5 4.3Q-28 0 -26.5 -4.3Z" />
        <path className="soluciones-conector-estrias" d="M-23.2 -4.5V4.5M-19.8 -5V5M-16.6 -5.4V5.4" />
        <rect className="soluciones-conector-cuerpo" x="-14.5" y="-6.2" width="14.5" height="12.4" rx="1.6" />
        <rect className="soluciones-conector-traba" x="-12.6" y="-2.7" width="7" height="5.4" rx="1" />
        <path className="soluciones-conector-contactos" d="M-4.4 -4H-1.2M-4.4 -1.35H-1.2M-4.4 1.35H-1.2M-4.4 4H-1.2" />
        <path className="soluciones-conector-brillo" d="M-25.6 -3.2L-14.8 -4.7M-13.4 -5.1H-1.8" />
      </g>
    </>
  )
}

// Un solo cable de red, blanco con conectores rojos, enchufado en la toma de la foto. Su otra punta va eligiendo la solución:
// al cambiar, se desenchufa de la palabra, viaja por fuera de la lista (nunca encima de las palabras) y se enchufa en la nueva,
// mientras el cable se acomoda en cada cuadro. Cuando se enchufa, avisa con alConectar para que cambie la foto.
// cable.current.avance (de 0 a 1) lo mueve Soluciones al bajar por la página.
export default function CableSolucion({ seccionRef, activa, cable, alConectar }) {
  const svgRef = useRef(null)
  const punta = useRef(null)
  const enCamino = useRef(false) // si se cambia de solución a mitad de un viaje, el conector sigue desde donde va
  const anterior = useRef(activa) // la palabra que se está soltando: todavía tiene sangría mientras el conector sale
  const palabraPieza = useRef(null)
  const palabraSombra = useRef(null)
  const tomaPieza = useRef(null)
  const tomaSombra = useRef(null)

  useEffect(() => {
    const seccion = seccionRef.current
    const svg = svgRef.current
    const trazos = svg.querySelectorAll(".soluciones-cable-trazo")
    const palabraConector = { pieza: palabraPieza.current, sombra: palabraSombra.current }
    const tomaConector = { pieza: tomaPieza.current, sombra: tomaSombra.current }

    let panelTexto = null // en PC el texto del panel queda junto a la lista: el cable no puede salirse hacia él
    // Por cada palabra: dónde queda la punta de su conector cuando está elegida (con la sangría) y su franja de alto.
    // offset* no incluye la sangría animada de la palabra activa: se suma aparte.
    const medir = () => {
      const base = seccion.getBoundingClientRect()
      const lista = seccion.querySelector('[role="tablist"]')
      const caja = lista.getBoundingClientRect()
      const toma = seccion.querySelector(".soluciones-toma").getBoundingClientRect()
      const palabras = [...lista.children].map((palabra) => {
        const sangria = parseFloat(getComputedStyle(palabra).fontSize) * 0.35
        const arriba = caja.top - base.top + palabra.offsetTop - lista.offsetTop
        const libre = caja.left - base.left + palabra.offsetWidth + SEPARACION
        // Alto real de la letra: en Oswald las bajantes (p, g) salen de la caja del botón.
        const rango = document.createRange()
        rango.selectNodeContents(palabra)
        const letra = rango.getBoundingClientRect()
        return {
          elegida: palabra.getAttribute("aria-selected") === "true",
          x: libre + sangria,
          libre, // sin sangría: así quedan las que no están elegidas
          y: arriba + palabra.offsetHeight * 0.56,
          arriba,
          abajo: arriba + palabra.offsetHeight,
          letraArriba: letra.top - base.top,
          letraAbajo: letra.bottom - base.top,
        }
      })
      const texto = seccion.querySelector('[role="tabpanel"][data-activa="true"] p')?.getBoundingClientRect()
      panelTexto = texto && texto.top < caja.bottom ? { izquierda: texto.left - base.left, arriba: texto.top - base.top } : null // al lado (PC), no debajo
      const elegida = palabras.find((palabra) => palabra.elegida)
      const destino = {
        x: elegida.x,
        y: elegida.y,
        tx: toma.left - base.left + toma.width / 2,
        ty: toma.top - base.top + toma.height / 2,
      }
      destino.giro = giroPara(destino.x + CONECTOR, destino.y, destino.tx, destino.ty)
      return { destino, palabras }
    }

    const dibujar = () => {
      const { x, y, tx, ty, giro } = punta.current
      colocar(palabraConector, x, y, -1, 0)
      // Junto al texto del panel la curva no se sale a la derecha; más arriba se suelta poco a poco (3 px por px) para no saltar.
      const tope = panelTexto ? panelTexto.izquierda - 9 + Math.max(0, panelTexto.arriba - 30 - y) * 3 : Infinity
      const d = camino({ x: x + CONECTOR - 1, y, tx, ty, giro }, tope)
      trazos.forEach((trazo) => trazo.setAttribute("d", d))

      // Se ve solo el tramo recorrido, y el otro conector va en la punta, girado según el camino.
      const recorrido = trazos[0]
      const largo = recorrido.getTotalLength()
      const visto = ASOMA + (largo - ASOMA) * cable.current.avance
      const dash = cable.current.avance < 1 ? `${visto} ${largo + 40}` : "none"
      trazos.forEach((trazo) => { trazo.style.strokeDasharray = dash })
      const fin = recorrido.getPointAtLength(visto)
      const atras = recorrido.getPointAtLength(visto - 6)
      const paso = Math.hypot(fin.x - atras.x, fin.y - atras.y) || 1
      const dx = (fin.x - atras.x) / paso
      const dy = (fin.y - atras.y) / paso
      colocar(tomaConector, fin.x + dx * ENTRA, fin.y + dy * ENTRA, dx, dy)
    }
    cable.current.dibujar = dibujar

    // Viaje del conector a la nueva solución, en un solo movimiento: se desenchufa, sube o baja por fuera de la lista
    // y se enchufa en la nueva con un clic. La toma no se mueve; el cable se acomoda en cada cuadro.
    // El camino se calcula antes de salir, como lo haría una mano: una sola curva hacia afuera que deja a su izquierda
    // cada palabra que cruza (con el alto real de la letra: en Oswald las bajantes salen de la caja del botón).
    // Seguir el contorno de cada palabra hacía escalones: subía pegado a la toma y saltaba de lado entre una palabra y otra.
    const viajar = ({ destino, palabras }, soltada) => {
      const desde = { ...punta.current }
      const sigue = enCamino.current // ya iba en movimiento: no arranca de cero
      // Más a la derecha de esto el cable no alcanza a doblar con su radio mínimo antes de la toma: se aparta menos.
      const cabe = destino.tx - CONECTOR - RADIO_MIN
      const apartar = (x) => x + Math.min(SACA, Math.max(6, cabe - x))
      const sentido = destino.y >= desde.y ? 1 : -1
      const alto = Math.abs(destino.y - desde.y)
      // Puntos que el conector deja a su izquierda, por altura recorrida (h, de 0 a alto): de donde sale, apartado de la
      // palabra al llegar (entra de lado, como se enchufa) y las esquinas de la franja de cada palabra que cruza (más medio
      // alto del conector y aire). Al salir no se aparta a la derecha: la palabra que suelta ya se le aleja (pierde su sangría),
      // y apartarse para luego devolverse hacia una palabra más corta era un rebote.
      const puntos = [{ h: 0, x: desde.x }, { h: alto, x: apartar(destino.x) }]
      palabras.forEach((palabra, indice) => {
        // La que se suelta va perdiendo su sangría mientras el conector sale (CSS, 0,3 s): basta con apartarse de donde queda.
        // Si el viaje anterior se cortó, puede estar a medio camino: entonces se respeta su sangría completa.
        const x = palabra.elegida || (sigue && indice === soltada) ? palabra.x : Math.min(palabra.libre + SACA, Math.max(palabra.libre, cabe))
        const bordes = [palabra.letraArriba - 8.5, palabra.letraAbajo + 8.5].map((y) => (y - desde.y) * sentido)
        const [inicio, fin] = [Math.min(...bordes), Math.max(...bordes)]
        if (fin < 0 || inicio > alto) return
        puntos.push({ h: Math.max(0, inicio), x }, { h: Math.min(alto, fin), x })
      })
      // Envolvente por fuera: el camino más corto que deja todos los puntos a la izquierda. Es una sola curva, sin escalones.
      puntos.sort((p, q) => p.h - q.h || q.x - p.x)
      const envolvente = []
      for (const p of puntos) {
        if (envolvente.at(-1)?.h === p.h) continue // a la misma altura ya está el que más se aparta
        while (envolvente.length >= 2) {
          const [o, a] = envolvente.slice(-2)
          if ((a.x - o.x) * (p.h - o.h) > (p.x - o.x) * (a.h - o.h)) break // a sobresale: se queda
          envolvente.pop()
        }
        envolvente.push(p)
      }
      let ruta = [{ x: desde.x, y: desde.y }]
      for (const p of envolvente) {
        const punto = { x: p.x, y: desde.y + sentido * p.h }
        if (Math.hypot(punto.x - ruta.at(-1).x, punto.y - ruta.at(-1).y) > 0.5) ruta.push(punto)
      }
      ruta.push({ x: destino.x, y: destino.y })
      // Esquinas redondeadas (Chaikin): dobla sin quiebres.
      for (let vuelta = 0; vuelta < 5; vuelta++) {
        const suave = [ruta[0]]
        for (let i = 0; i < ruta.length - 1; i++) {
          const [p, q] = [ruta[i], ruta[i + 1]]
          suave.push({ x: p.x * 0.75 + q.x * 0.25, y: p.y * 0.75 + q.y * 0.25 }, { x: p.x * 0.25 + q.x * 0.75, y: p.y * 0.25 + q.y * 0.75 })
        }
        suave.push(ruta.at(-1))
        ruta = suave
      }
      // Avanza según lo recorrido sobre la curva, no según la altura: así de lado nunca acelera de golpe.
      const recorrido = [0]
      for (let i = 1; i < ruta.length; i++) recorrido.push(recorrido[i - 1] + Math.hypot(ruta[i].x - ruta[i - 1].x, ruta[i].y - ruta[i - 1].y))
      const total = recorrido.at(-1)
      let tramo = 1
      const puntoEn = (s) => {
        while (tramo > 1 && recorrido[tramo - 1] > s) tramo--
        while (tramo < ruta.length - 1 && recorrido[tramo] < s) tramo++
        const [p, q] = [ruta[tramo - 1], ruta[tramo]]
        const t = (s - recorrido[tramo - 1]) / (recorrido[tramo] - recorrido[tramo - 1] || 1)
        return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }
      }

      const curva = gsap.parseEase(sigue ? "power2.out" : "power2.inOut")
      const filas = alto / (palabras[0].abajo - palabras[0].arriba)
      const avance = { u: 0 }
      Object.assign(punta.current, { tx: destino.tx, ty: destino.ty })
      return gsap.timeline({ onUpdate: dibujar, onComplete: () => { movimiento = null } })
        .to(avance, {
          u: 1,
          duration: Math.min(0.85, 0.5 + 0.1 * filas),
          ease: "none",
          onUpdate: () => {
            const v = curva(avance.u)
            Object.assign(punta.current, puntoEn(v * total))
            punta.current.giro = desde.giro + (destino.giro - desde.giro) * v
          },
        })
        .call(() => alConectar(activa)) // llegó: se enciende la foto mientras hace el clic
        .to(punta.current, { x: destino.x - 2.5, duration: 0.08, ease: "power1.out" })
        .to(punta.current, { x: destino.x, duration: 0.16, ease: "sine.inOut" })
    }

    const medida = medir()
    const quieto = !punta.current || matchMedia("(prefers-reduced-motion: reduce)").matches
    let movimiento = null // el viaje en curso; null con el conector quieto
    if (quieto) {
      punta.current = medida.destino
      dibujar()
      alConectar(activa)
    } else {
      movimiento = viajar(medida, anterior.current)
    }
    anterior.current = activa

    const recolocar = () => {
      movimiento?.kill()
      movimiento = null
      punta.current = medir().destino
      dibujar()
      alConectar(activa) // si un cambio de tamaño cortó el viaje, la foto igual queda al día
    }
    // Solo cuando de verdad cambia el tamaño: ResizeObserver avisa también al empezar a observar,
    // y eso cortaba el viaje antes de su primer cuadro (el conector saltaba de una palabra a la otra).
    let medidas = `${seccion.offsetWidth}x${seccion.offsetHeight}`
    const tamano = new ResizeObserver(() => {
      const ahora = `${seccion.offsetWidth}x${seccion.offsetHeight}`
      if (ahora === medidas) return
      medidas = ahora
      recolocar()
    })
    tamano.observe(seccion)
    document.fonts.ready.then(() => svg.isConnected && !movimiento && recolocar())
    return () => {
      enCamino.current = movimiento !== null
      movimiento?.kill()
      tamano.disconnect()
    }
  }, [activa, seccionRef, cable, alConectar])

  return (
    <svg ref={svgRef} className="soluciones-cable" aria-hidden="true">
      <path className="soluciones-cable-trazo soluciones-cable-sombra-amplia" transform="translate(2 8)" />
      <path className="soluciones-cable-trazo soluciones-cable-sombra" transform="translate(1.5 5.5)" />
      <path className="soluciones-cable-trazo soluciones-cable-borde" />
      <path className="soluciones-cable-trazo soluciones-cable-cuerpo" />
      <path className="soluciones-cable-trazo soluciones-cable-sombreado" transform="translate(1.3 1.3)" />
      <path className="soluciones-cable-trazo soluciones-cable-brillo" transform="translate(-1 -1)" />
      <Conector piezaRef={palabraPieza} sombraRef={palabraSombra} />
      <Conector piezaRef={tomaPieza} sombraRef={tomaSombra} />
    </svg>
  )
}
