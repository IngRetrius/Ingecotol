import { useSyncExternalStore } from "react"
import { WHATSAPP_BOTONES } from "../data/soluciones"
import { enPesos, porIdConPrecio, precioDe } from "../data/conPrecio"
import { nombreGama } from "../data/guias"
import { camaras, instaladas, memorias } from "../data/paquetes"
import { dibujoDe } from "./dibujos"

// La hoja: una sola para toda la tienda, con lo que tiene precio y lo que hay que cotizar.
// Se guarda en este navegador; los datos de la persona no.
// Un renglón es { id, cantidad, nombre, marca, ref, opcion, foto, categoria, ilustracion }. El id dice de dónde viene: número, del
// catálogo; "p…", con precio (el precio no se guarda: se lee el de hoy); "x…", lo escribió la persona. Con "elegir", escogió uso y
// gama en la guía y el modelo lo propone Ingecotol.

const LLAVE = "ingecotol-cotizacion"
const VACIA = []
const IDS_INSTALADAS = new Set(instaladas.flatMap((p) => [p.id, ...p.opciones.map((o) => o[0])]))
const MEMORIA = new Map(camaras.flatMap((c) => memorias.map((m) => [`${c.id}${m.id}`, m])))
export const TOPE = 9999

// Por letras enteras: un emoji cortado por la mitad no se puede enviar.
const limpio = (texto, largo = 240) => [...String(texto ?? "").replace(/\p{Surrogate}/gu, "").trim()].slice(0, largo).join("")

// Lo guardado puede venir de una versión vieja o dañado: aquí queda con la forma esperada.
const revisar = (r) => ({
  ...r,
  nombre: limpio(r.nombre),
  marca: limpio(r.marca),
  ref: limpio(r.ref),
  opcion: limpio(r.opcion),
  cantidad: Math.min(TOPE, Math.floor(Number(r.cantidad)) || 1),
  lugares: Array.isArray(r.lugares) ? r.lugares.slice(0, 12).map((l) => limpio(l, 40)) : undefined,
})

let renglones = null
const oyentes = new Set()

function leer() {
  if (renglones) return renglones
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE))
    renglones = Array.isArray(guardado) ? guardado.filter((r) => r?.id && r.nombre && r.cantidad > 0).map(revisar) : VACIA
  } catch {
    renglones = VACIA
  }
  return renglones
}

function poner(nuevos) {
  renglones = nuevos
  try {
    localStorage.setItem(LLAVE, JSON.stringify(nuevos))
  } catch {
    // Sin espacio o en modo privado: la hoja sigue viva mientras la página esté abierta.
  }
  oyentes.forEach((avisar) => avisar())
}

function suscribir(avisar) {
  const otraPestana = (e) => {
    if (e.key !== LLAVE) return
    renglones = null
    avisar()
  }
  oyentes.add(avisar)
  window.addEventListener("storage", otraPestana)
  return () => {
    oyentes.delete(avisar)
    window.removeEventListener("storage", otraPestana)
  }
}

// Cámaras instaladas: la persona escoge dónde van. Si después cambia la cantidad en la hoja, ya no se sabe cuáles y no se dicen.
export const esInstalada = (r) => IDS_INSTALADAS.has(r.id)
export const lugaresDe = (r) => (r.lugares?.length === r.cantidad ? unir(r.lugares) : "")
export const unir = (nombres) => nombres.join(", ").replace(/, ([^,]*)$/, " y $1").toLowerCase()

// Lo que va debajo del nombre en la hoja. De una cámara instalada, cuántas memorias lleva y dónde queda cada una.
export function detalleDe(r) {
  const memoria = MEMORIA.get(r.id)
  const lugares = lugaresDe(r)
  if (r.elegir) return "Te proponemos el modelo"
  if (aMano(r)) return "Escrito por ti"
  if (!memoria) return r.opcion || [[r.marca, r.ref].filter(Boolean).join(" "), nombreGama(r.gama).toLowerCase()].filter(Boolean).join(", ")
  const lleva = memoria.mas ? `${r.cantidad === 1 ? "1 memoria" : `${r.cantidad} memorias`} de ${memoria.nombre}` : "Sin memoria"
  return `${lleva}${lugares ? `. Para ${lugares}` : ""}`
}

// Un paquete se cuenta en cámaras y no en renglones: tres iguales son tres.
export function cuentaDe(lista) {
  const puestas = lista.filter((r) => MEMORIA.has(r.id)).reduce((n, r) => n + r.cantidad, 0)
  if (puestas && lista.every(esInstalada)) return [puestas, puestas === 1 ? "cámara en tu hoja" : "cámaras en tu hoja"]
  return [lista.length, lista.length === 1 ? "producto en tu hoja" : "productos en tu hoja"]
}

export const aMano = (r) => String(r.id).startsWith("x")
export const totalDe = (lista) => lista.reduce((suma, r) => suma + (precioDe(r.id) ?? 0) * r.cantidad, 0)
export const porCotizar = (lista) => lista.filter((r) => precioDe(r.id) === null).length

const renglonDe = (producto, id, opcion, cantidad = 1) => ({
  id,
  cantidad,
  nombre: producto.nombre,
  marca: producto.marca,
  ref: producto.ref,
  opcion,
  foto: producto.foto ?? null,
  categoria: producto.dibujo ?? producto.categoria,
  ilustracion: producto.foto || !producto.tipo ? undefined : dibujoDe(producto),
  gama: producto.gama || undefined,
  elegir: producto.elegir,
})

export const useHoja = () => useSyncExternalStore(suscribir, leer, () => VACIA)

export const hoja = {
  agregar(producto, [id, opcion] = [producto.id, ""]) {
    const actual = leer()
    if (actual.some((r) => r.id === id)) return
    poner([...actual, renglonDe(producto, id, opcion)])
  },
  escribir(nombre) {
    const id = `x${Date.now()}`
    poner([...leer(), { id, cantidad: 1, nombre: limpio(nombre) }])
    return id
  },
  cantidad(id, cantidad) {
    const n = Math.min(TOPE, Math.max(0, Math.floor(cantidad) || 0))
    poner(n ? leer().map((r) => (r.id === id ? { ...r, cantidad: n } : r)) : leer().filter((r) => r.id !== id))
  },
  // Deshacer: vuelve lo quitado a su sitio sin perder lo que se agregó o cambió después.
  devolver(antes, ids) {
    const ahora = new Map(leer().map((r) => [r.id, r]))
    const orden = antes.filter((r) => ahora.has(r.id) || ids.includes(r.id))
    const ya = new Set(orden.map((r) => r.id))
    poner([...orden.map((r) => ahora.get(r.id) ?? r), ...leer().filter((r) => !ya.has(r.id))])
  },
  // Un paquete por hoja: al cambiarlo, el nuevo toma el lugar del anterior y lo demás no se toca.
  paquete(nuevos) {
    const actual = leer()
    const primero = actual.findIndex(esInstalada)
    const resto = actual.filter((r) => !esInstalada(r))
    const donde = primero < 0 ? resto.length : primero
    poner([...resto.slice(0, donde), ...nuevos.map((r) => ({ ...r, precio: undefined })), ...resto.slice(donde)])
  },
  reemplazar: poner,
}

// ——— Enviar ———

const SITIO = "https://ingecotol.com"
// WhatsApp no publica cuánto texto acepta un enlace. Hasta aquí es cómodo de leer; lo que no quepa va en el enlace de la lista.
const LARGO_MAXIMO = 3200

export const enlaceDeLista = (lista) => {
  const conCodigo = lista.filter((r) => !aMano(r))
  return conCodigo.length ? `${SITIO}/tienda/cotizar?lista=${conCodigo.map((r) => `${r.id}-${r.cantidad}`).join("_")}` : ""
}

// "5496-2_3811-1" -> renglones, con lo que ya no exista aparte.
export function leerLista(texto, porId) {
  const encontrados = []
  const ya = new Set()
  const trozos = texto.split("_")
  let perdidos = Math.max(0, trozos.length - 1500)
  for (const trozo of trozos.slice(0, 1500)) {
    const [codigo, veces] = trozo.split("-")
    const id = Number(codigo) || codigo
    const cantidad = Math.floor(Number(veces))
    if (ya.has(id)) continue
    ya.add(id)
    const hallado = porId.get(id) ?? porIdConPrecio.get(id)
    if (!hallado || !(cantidad > 0)) {
      perdidos++
      continue
    }
    const { producto, opcion = "" } = hallado
    encontrados.push(renglonDe(producto, id, opcion, Math.min(TOPE, cantidad)))
  }
  return { encontrados, perdidos }
}

export function renglonEscrito(renglon) {
  const { id, cantidad, nombre, marca, ref, opcion, elegir } = renglon
  const lugares = lugaresDe(renglon)
  const sabe = nombre.toLowerCase()
  const aparte = [marca, ref].filter((t) => t && !sabe.includes(t.toLowerCase())).join(" ")
  const precio = precioDe(id)
  return `${cantidad} × ${nombre}${opcion ? `, ${opcion}` : ""}${aparte ? ` (${aparte})` : ""}${lugares ? ` (${lugares})` : ""}${elegir ? " (propónganme el modelo)" : ""}${precio === null ? "" : `, a ${enPesos(precio)}${cantidad > 1 ? " c/u" : ""}`}${typeof id === "number" ? ` #${id}` : ""}`
}

export function mensaje(lista, { nombre, entidad, ciudad, nota }, completo = false) {
  const quien = [nombre.trim() ? `Hola, soy ${nombre.trim()}` : "Hola", entidad.trim() && `de ${entidad.trim()}`, ciudad.trim() && `en ${ciudad.trim()}`].filter(Boolean).join(", ")
  const total = totalDe(lista)
  const faltan = porCotizar(lista)
  const cabeza = `${quien}. Vengo de la página web. ${faltan || !lista.length ? "Quiero cotizar" : "Quiero pedir"}:\n\n`
  const enlace = enlaceDeLista(lista)
  const pie = `${total ? `\n\n${faltan ? "Total de lo que tiene precio" : "Total"}: ${enPesos(total)}` : ""}${nota.trim() ? `\n\nNota: ${nota.trim()}` : ""}${enlace ? `\n\nLa lista completa: ${enlace}` : ""}`
  // Lo que la persona escribió a mano no va en el enlace: esos renglones nunca se quedan por fuera.
  const escritos = lista.map((r, i) => ({ texto: `${i + 1}. ${renglonEscrito(r)}`, aMano: aMano(r) }))
  let libre = LARGO_MAXIMO - encodeURIComponent(cabeza + pie).length - escritos.filter((e) => e.aMano).reduce((n, e) => n + encodeURIComponent(e.texto).length + 3, 0)
  const van = escritos.filter((e) => {
    if (completo || e.aMano) return true
    libre -= encodeURIComponent(e.texto).length + 3
    return libre > 0
  })
  const quedan = escritos.length - van.length
  return {
    texto: `${cabeza}${van.map((e) => e.texto).join("\n")}${quedan ? `\n\nY ${quedan} productos más en la lista completa.` : ""}${pie}`,
    quedan,
  }
}

export const enlaceWhatsApp = (texto) => `https://wa.me/${WHATSAPP_BOTONES}?text=${encodeURIComponent(texto)}`
