import { camaras, corriente, instaladas, memorias } from "../data/paquetes"
import { enPesos } from "../data/conPrecio"

// Lo que la persona escogió en /tienda/paquetes: { puntos: ids del plano, interior, exterior: ids de cámara, memoria, lejos }.
// "lejos": cuántas cámaras de interior no tienen una toma a menos de 3 m.

const RECOMENDADA = Object.fromEntries(["interior", "exterior"].map((d) => [d, camaras.find((c) => c.donde === d && c.recomendada).id]))

export const dePaquete = ({ puntos, memoria }) => ({ puntos, memoria, lejos: 0, ...RECOMENDADA })

export const cuantas = (n) => (n === 1 ? "1 cámara" : `${n} cámaras`)

export const camarasEn = (lugar, puntos, donde) => lugar.puntos.filter((p) => puntos.includes(p.id) && p.donde === donde)

// Los renglones que van a la hoja: uno por cada cámara distinta, con los lugares donde se instala. "plano": de cuál salieron.
export function renglonesDe(lugar, { puntos, memoria, lejos, ...cual }) {
  const renglones = ["interior", "exterior"].flatMap((donde) => {
    const suyos = camarasEn(lugar, puntos, donde)
    if (!suyos.length) return []
    const producto = instaladas.find((p) => p.id === cual[donde])
    const [id, opcion, precio] = producto.opciones.find((o) => o[0].endsWith(memoria))
    return [{ id, cantidad: suyos.length, nombre: producto.nombre, marca: "", ref: "", opcion, foto: null, precio, plano: lugar.id, lugares: suyos.map((p) => p.nombre) }]
  })
  if (lejos) renglones.push({ id: corriente.id, cantidad: lejos, nombre: corriente.nombre, marca: "", ref: "", opcion: "", foto: null, categoria: "electrico", precio: corriente.precio, plano: lugar.id })
  return renglones
}

// Al revés: lo que hay en la hoja, otra vez sobre su plano. Nada si es de otro lugar o si ya no se sabe dónde va cada cámara.
export function deLaHoja(lugar, renglones) {
  const suyos = renglones.filter((r) => r.plano === lugar.id && r.id !== corriente.id)
  if (!suyos.length || suyos.some((r) => r.lugares?.length !== r.cantidad)) return null
  const cual = Object.fromEntries(suyos.map((r) => [camaras.find((c) => r.id.startsWith(c.id)).donde, r.id.slice(0, -1)]))
  const puntos = lugar.puntos.filter((p) => suyos.some((r) => r.lugares.includes(p.nombre))).map((p) => p.id)
  const lejos = renglones.find((r) => r.id === corriente.id)?.cantidad ?? 0
  return { ...dePaquete({ puntos, memoria: suyos[0].id.at(-1) }), ...cual, lejos }
}

export const sumar = (renglones) => renglones.reduce((n, r) => n + r.precio * r.cantidad, 0)
export const precioDePaquete = (lugar, paquete) => sumar(renglonesDe(lugar, dePaquete(paquete)))
export const nombreMemoria = (id) => memorias.find((m) => m.id === id).nombre
export const camaraDe = (renglon) => camaras.find((c) => renglon.id.startsWith(c.id))

// Lo que se compra, en unidades: "3 cámaras de interior y 1 de exterior" y "4 memorias". Cada cámara lleva la suya.
export function unidades(lugar, { puntos, memoria }) {
  const [dentro, fuera] = ["interior", "exterior"].map((donde) => camarasEn(lugar, puntos, donde).length)
  const n = dentro + fuera
  return {
    camaras: dentro && fuera ? `${cuantas(dentro)} de interior y ${fuera} de exterior` : `${cuantas(n)} de ${dentro ? "interior" : "exterior"}`,
    memorias: memoria === "a" ? "sin memoria" : n === 1 ? "1\u00a0memoria" : `${n}\u00a0memorias`,
    de: memoria === "a" ? "" : `\u00a0de\u00a0${nombreMemoria(memoria).replace(" ", "\u00a0")}`,
  }
}

// ¿Lo escogido es uno de los paquetes fijos, tal cual?
export function paqueteIgual(lugar, estado) {
  return lugar.paquetes.find((paquete) => {
    const fijo = dePaquete(paquete)
    return fijo.puntos.length === estado.puntos.length && fijo.puntos.every((p) => estado.puntos.includes(p)) && ["memoria", "interior", "exterior", "lejos"].every((k) => fijo[k] === estado[k])
  })
}

export const desde = (lugar) => enPesos(Math.min(...lugar.paquetes.map((p) => precioDePaquete(lugar, p))))
