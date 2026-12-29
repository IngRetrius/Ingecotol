import { plano } from "./texto"

// Qué tinta o tóner usa cada impresora. Viene en catalogo.json ("compatibles"), con una familia por renglón:
// [código, "tinta" o "toner", marca, cuántos genéricos vale un original, [[modelo, "variantes"], …]].

const MARCAS = ["Epson", "HP", "Brother", "Canon", "Kyocera", "Samsung", "Pantum", "Ricoh"]
// "Impresora HP LaserJet Pro M141w" y "m141w" son lo mismo: la marca y la serie no ayudan a encontrar el modelo.
const SOBRA = /\b(epson|hp|brother|canon|kyocera|samsung|pantum|ricoh|impresora|multifuncional|laserjet|deskjet|officejet|designjet|ink|tank|smart|neverstop|laser|jet|pro|mfp|enterprise|pixma|ecosys|ecotank|workforce|xpress|proxpress|series?|wifi|toner|tintas?|cartuchos?|para|de)\b/g
const nucleo = (texto) => plano(texto).replace(SOBRA, " ").replace(/[^a-z0-9]/g, "")
const sinM = (clave) => clave.replace(/^m(?=\d{3})/, "") // HP y Ricoh escriben la misma con la M y sin ella: M4103 y 4103

export function leerImpresoras({ familias }) {
  const porId = new Map()
  familias.forEach(([codigo, clase, marca, veces, modelos], familia) => {
    for (const [modelo, variantes] of modelos) {
      const id = plano(`${marca} ${modelo}`).replace(/[^a-z0-9]+/g, "-")
      if (!porId.has(id)) porId.set(id, { id, marca, modelo, nombre: `${marca} ${modelo}`, clase, codigos: [], familias: [], veces: 0, claves: ["", ...variantes.split(" ").filter(Boolean)].map((v) => nucleo(modelo) + v), seVende: false })
      const x = porId.get(id)
      x.familias.push(familia)
      if (!x.codigos.includes(codigo)) x.codigos.push(codigo)
      x.veces ||= veces
    }
  })
  return [...porId.values()]
}

const marcaEn = (texto) => MARCAS.find((m) => new RegExp(`\\b${m}\\b`, "i").test(texto))
export const marcasDe = (impresoras) => MARCAS.filter((m) => impresoras.some((x) => x.marca === m))

// Las que van escribiendo: "l32", "3210", "M141w", "epson l3210". Primero la exacta y, a igual parecido, las que vendemos.
export function buscarImpresoras(impresoras, texto, elegida) {
  const marca = marcaEn(texto) ?? elegida
  const busca = nucleo(texto)
  const parecido = ({ claves }) =>
    Math.min(...[...claves, ...claves.map((k) => `m${k}`).filter((k) => /^m\d{3}/.test(k))].map((clave) => (clave === busca ? 0 : clave.startsWith(busca) ? 1 : busca.length > 2 && clave.includes(busca) ? 2 : clave.length > 3 && busca.startsWith(clave) ? 3 : 9)))
  return impresoras
    .filter((x) => !marca || x.marca === marca)
    .map((x) => [x, parecido(x)])
    .filter(([, n]) => n < 9)
    .sort(([a, n], [b, k]) => n - k || b.seVende - a.seVende)
    .map(([x]) => x)
}

// De un producto del catálogo ("Impresora Epson EcoTank L3250…"), cuál impresora es. La clave más larga gana: M141w antes que M14.
export function impresoraDe(impresoras, { nombre, marca, ref }) {
  const palabras = plano(`${nombre} ${ref}`).replace(SOBRA, " ").split(/[^a-z0-9]+/).filter(Boolean).map(sinM)
  const juntas = new Set(palabras.flatMap((w, i) => [w, w + (palabras[i + 1] ?? ""), w + (palabras[i + 1] ?? "") + (palabras[i + 2] ?? "")]))
  const suya = marca || marcaEn(nombre)
  let mejor = null
  for (const x of impresoras) {
    if (x.marca !== suya) continue
    for (const clave of x.claves) if (juntas.has(sinM(clave)) && clave.length > (mejor?.largo ?? 0)) mejor = { x, largo: clave.length }
  }
  return mejor?.x ?? null
}

// ——— Palabras ———

export const CALIDADES = ["generico", "original"]
const enLetra = { tinta: ["Genérica", "Original"], toner: ["Genérico", "Original"] }
export const nombreCalidad = (clase, calidad) => (calidad ? enLetra[clase][calidad - 1] : "")
export const nombreClase = { tinta: "tinta", toner: "tóner" }
const enLista = (partes, y = "y") => partes.join(", ").replace(/, ([^,]*)$/, ` ${y} $1`)
export const usaDe = ({ clase, codigos }) => `${nombreClase[clase]} ${enLista(codigos, "o")}`

export const COLORES = ["negro", "cian", "cian claro", "magenta", "magenta claro", "amarillo", "gris", "color", "varios", "tambor"]

// Un producto de cada color, para recargar todo de una vez. Si de alguno no hay en esa calidad, no se ofrece.
export function juegoDe(productos, calidad) {
  const color = (x) => x.color && !["varios", "tambor"].includes(x.color)
  const colores = [...new Set(productos.filter(color).map((x) => x.color))].sort((a, b) => COLORES.indexOf(a) - COLORES.indexOf(b))
  const uno = colores.map((c) => productos.filter((x) => x.color === c && x.calidad === calidad).sort((a, b) => a.agotado - b.agotado)[0])
  return colores.length > 1 && uno.every(Boolean) ? { colores: enLista(colores), productos: uno } : null
}
