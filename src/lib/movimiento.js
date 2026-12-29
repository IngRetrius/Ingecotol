import { flushSync } from "react-dom"
import { hoja } from "./cotizacion"
import { useSyncExternalStore } from "react"

// Movimiento de la tienda. Cada uno responde algo: a dónde se fue lo que agregué, qué cambió, qué se quitó.
// Con "reducir movimiento" todo pasa igual, sin viajes.

export const SALE = "cubic-bezier(0.23, 1, 0.32, 1)"
export const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Avisa cuál renglón cambió, y nada más ese.
export function destacar(id) {
  document.querySelectorAll(`[data-renglon="${id}"]`).forEach((fila) => {
    const cuerpo = fila.closest(".hoja-cuerpo")
    if (cuerpo) cuerpo.scrollTop = fila.offsetTop - cuerpo.clientHeight + fila.offsetHeight + 24
    fila.animate([{ backgroundColor: "#CFE0F5" }, { backgroundColor: "#CFE0F5", offset: 0.4 }, { backgroundColor: "transparent" }], { duration: 1200, easing: "ease-out" })
  })
}

// Al pasar de una página a otra la animación tapa todo y se queda con los toques. El que llega cuando ya se ve lo nuevo
// la termina de una vez y va a lo que la persona tocó. Los de antes se dejan perder: suelen ser un doble toque.
let ultimoToque = 0
export function noPerderToques() {
  document.addEventListener(
    "click",
    (e) => {
      if (e.target !== document.documentElement || !document.activeViewTransition) return void (ultimoToque = e.timeStamp)
      if (e.timeStamp - ultimoToque < 300 || e.metaKey || e.ctrlKey || e.shiftKey) return
      document.activeViewTransition.skipTransition()
      const debajo = document.elementFromPoint(e.clientX, e.clientY)?.closest("a, button, label, input")
      debajo?.focus({ preventScroll: true })
      debajo?.click()
    },
    true,
  )
}

// Al filtrar, el producto que sigue en la lista no parpadea y los nuevos llegan sin que la lista quede en blanco.
export function llegan(lista, estaban) {
  if (!lista || !conMovimiento()) return
  for (const tarjeta of lista.children) if (!estaban.has(tarjeta)) tarjeta.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 180, easing: SALE })
}

// Dos cajas: una lleva el avance a lo ancho y otra el alto. Con ritmos distintos, el camino sale curvo.
function volar(foto, desde, hasta) {
  const caja = document.createElement("div")
  const dentro = document.createElement("div")
  caja.className = "en-viaje"
  caja.setAttribute("aria-hidden", "true")
  Object.assign(caja.style, { left: `${desde.left}px`, top: `${desde.top}px`, width: `${desde.width}px`, height: `${desde.height}px` })
  const copia = foto.cloneNode(true)
  copia.removeAttribute("loading")
  dentro.append(copia)
  caja.append(dentro)
  document.body.append(caja)
  const x = hasta.left + hasta.width / 2 - (desde.left + desde.width / 2)
  const y = hasta.top + hasta.height / 2 - (desde.top + desde.height / 2)
  const escala = Math.max(0.12, Math.min(1, hasta.width / desde.width))
  const duration = Math.min(620, 380 + Math.hypot(x, y) * 0.18)
  caja.animate([{ transform: "none" }, { transform: `translateX(${x}px)` }], { duration, easing: "cubic-bezier(0.3, 0, 0.4, 1)", fill: "forwards" })
  return dentro
    .animate([{ transform: "none" }, { transform: `translateY(${y}px) scale(${escala})` }], { duration, easing: y < 0 ? "cubic-bezier(0.2, 0.6, 0.4, 1)" : "cubic-bezier(0.6, 0, 0.7, 0.9)", fill: "forwards" })
    .finished.catch(() => {})
    .then(() => caja.remove())
}

// Fotos que van hacia la barra del celular: la cifra sube cuando llegan, no antes.
let enCamino = 0
const oyentes = new Set()
const camino = (n) => {
  enCamino += n
  oyentes.forEach((f) => f())
}
const oir = (f) => {
  oyentes.add(f)
  return () => oyentes.delete(f)
}
export const useEnCamino = () => useSyncExternalStore(oir, () => enCamino, () => 0)

// Agrega a la hoja y muestra el camino: la foto sale de la tarjeta y llega a su renglón, o a la barra en celular.
export function agregar(evento, producto, opcion) {
  const boton = evento.currentTarget
  const lugar = boton.parentElement
  const foto = boton.closest("[data-producto]")?.querySelector("[data-foto] > :is(img, svg)")
  const desde = foto?.getBoundingClientRect()
  const visible = (el) => el && el.getBoundingClientRect().width > 0
  const cuenta = document.querySelector(".cotiza-barra .cifra")
  const barra = desde?.width && conMovimiento() && visible(cuenta) ? cuenta : null
  flushSync(() => {
    if (barra) camino(1)
    hoja.agregar(producto, opcion)
  })
  // El botón se volvió − 1 +: el teclado sigue donde estaba.
  lugar.querySelector(".cotiza-cantidad button:last-of-type")?.focus({ preventScroll: true })

  const id = opcion ? opcion[0] : producto.id
  destacar(id)
  if (!desde?.width || !conMovimiento()) return
  const mini = [...document.querySelectorAll(`[data-renglon="${id}"] .hoja-mini`)].find(visible)
  const destino = mini ?? barra
  if (!destino) return
  if (mini) mini.style.opacity = 0
  volar(foto, desde, destino.getBoundingClientRect()).then(() => {
    if (mini) mini.style.opacity = ""
    if (barra) camino(-1)
    destino.animate([{ transform: "scale(0.8)" }, { transform: "scale(1.12)", offset: 0.45 }, { transform: "none" }], { duration: 260, easing: "ease-out" })
  })
}

// Todos los colores de una vez: cada foto sale hacia su renglón, o hacia la barra en celular.
export function agregarJuego(productos) {
  const nuevos = productos.filter((p) => !document.querySelector(`[data-renglon="${p.id}"]`))
  const visible = (el) => el && el.getBoundingClientRect().width > 0
  const cuenta = document.querySelector(".cotiza-barra .cifra")
  const barra = conMovimiento() && visible(cuenta) ? cuenta : null
  // Lo que está más abajo de la pantalla sale desde el borde, para que se vea de dónde viene.
  const salidas = nuevos.map((p) => {
    const foto = document.querySelector(`.cotiza-productos [data-producto="${p.id}"] [data-foto] > :is(img, svg)`)
    const caja = foto?.getBoundingClientRect()
    return caja?.width ? [foto, { left: caja.left, top: Math.max(8, Math.min(caja.top, window.innerHeight - 60)), width: caja.width, height: caja.height }] : null
  })
  flushSync(() => {
    if (barra) camino(nuevos.length)
    nuevos.forEach((p) => hoja.agregar(p))
  })
  nuevos.forEach((p) => destacar(p.id))
  if (!conMovimiento()) return
  const viajes = nuevos.map((p, i) => {
    const destino = barra ?? [...document.querySelectorAll(`[data-renglon="${p.id}"] .hoja-mini`)].find(visible)
    return destino && salidas[i] && new Promise((listo) => setTimeout(() => volar(...salidas[i], destino.getBoundingClientRect()).then(listo), i * 70))
  })
  Promise.all(viajes).then(() => barra && camino(-nuevos.length))
}

// Un paquete: cada cámara encendida en el plano sale hacia su renglón (o hacia la barra, en celular).
export function agregarPaquete(renglones, poner) {
  const puntos = [...document.querySelectorAll('.plano-punto[aria-pressed="true"]')]
  const salidas = puntos.map((punto) => [punto.getBoundingClientRect(), punto.dataset.donde])
  const fotos = Object.fromEntries(["interior", "exterior"].map((donde) => [donde, document.querySelector(`input[name="${donde}"]:checked + img`)]))
  const visible = (el) => el && el.getBoundingClientRect().width > 0
  const enBarra = conMovimiento() && getComputedStyle(document.querySelector(".cotiza-lado")).display === "none"
  flushSync(() => {
    if (enBarra) camino(renglones.length)
    poner()
  })
  renglones.forEach((r) => destacar(r.id))
  // En celular el botón se quita al agregar: el foco pasa a la barra, que es lo que sigue.
  if (!document.activeElement.getClientRects().length) document.querySelector(".cotiza-barra").focus({ preventScroll: true })
  if (!conMovimiento()) return
  const barra = document.querySelector(".cotiza-barra .cifra")
  const viajes = salidas.map(([desde, donde], i) => {
    const id = renglones.find((r) => r.nombre.includes(` de ${donde} `))?.id
    const destino = enBarra ? barra : [...document.querySelectorAll(`[data-renglon="${id}"] .hoja-mini`)].find(visible)
    // Si el plano ya no se ve, salen del borde de arriba y no de fuera de la pantalla.
    const caja = { left: desde.left, top: Math.max(desde.top, 8), width: desde.width, height: desde.height }
    return destino && fotos[donde] && new Promise((listo) => setTimeout(() => volar(fotos[donde], caja, destino.getBoundingClientRect()).then(listo), i * 70))
  })
  Promise.all(viajes).then(() => {
    if (!enBarra) return
    camino(-renglones.length)
    barra.animate([{ transform: "scale(0.8)" }, { transform: "scale(1.12)", offset: 0.45 }, { transform: "none" }], { duration: 260, easing: "ease-out" })
  })
}

// El renglón se cierra y los de abajo suben a ocupar su lugar.
export async function quitar(fila, hacer) {
  if (fila && conMovimiento()) {
    const alto = `${fila.offsetHeight}px`
    fila.style.overflow = "hidden"
    await fila
      .animate([{ height: alto, opacity: 1 }, { height: alto, opacity: 0, offset: 0.35 }, { height: "0px", paddingBlock: "0px", opacity: 0 }], { duration: 220, easing: SALE })
      .finished.catch(() => {})
  }
  hacer()
}
