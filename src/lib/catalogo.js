import generadas from "../data/categorias.json"
import { conPrecio } from "../data/conPrecio"
import direccion from "../data/catalogo.json?url"
import { impresoraDe, leerImpresoras } from "./impresoras"
import { plano } from "./texto"

// El catálogo (unos 290 KB comprimidos) se baja una sola vez, al abrir la tienda. Archivo generado: no se edita a mano.

const CON_FOTO = 1
const AGOTADO = 2
const SOLO_EUROPA = 4
// Después de los avisos, en el mismo número: dos bits para la gama (1 básica, 2 media, 3 alta) y uno por cada uso de su guía.
const GAMA = 8
const USOS = 32

const SIN_WINDOWS = / (freedos|free dos|linux|keep ?os|sin sistema operativo) /

// Los productos sueltos con precio van con los demás, en su propia categoría.
export const CON_PRECIO = "con-precio"
const categorias = [...generadas, { id: CON_PRECIO, nombre: "Con precio a la vista", total: conPrecio.length, tipos: [] }]

const DE_TIPO = {}
for (const { id, nombre, tipos } of categorias) {
  for (const [tipo, nombreTipo] of tipos) DE_TIPO[`${id}/${tipo}`] = { categoria: id, tipo, nombreCategoria: nombre, nombreTipo }
}

const soloLetras = (texto) => plano(texto).replace(/[^a-z0-9]/g, "")

// Tintas y tóner no van por uso ni gama: se escogen por la impresora, y los dos bits dicen 1 genérico o 2 original.
const CONSUMIBLES = { id: "consumibles", tipos: ["impresion/tinta", "impresion/toner"], usos: [] }

function leer({ marcas, tipos, guias, compatibles, productos }) {
  const impresoras = leerImpresoras(compatibles)
  const modelosDe = compatibles.familias.map((_, n) => impresoras.filter((x) => x.familias.includes(n)))
  const guiaDe = Object.fromEntries(CONSUMIBLES.tipos.map((tipo) => [tipo, CONSUMIBLES]))
  for (const [id, guia] of Object.entries(guias)) for (const tipo of guia.tipos) guiaDe[tipo] = { id, ...guia }
  const lista = productos.map(([id, nombre, marca, ref, tipo, avisos, detalle = "", unidad = "", opciones = 0], orden) => {
    const donde = DE_TIPO[tipos[tipo]]
    const enNombre = " " + plano(nombre).replace(/[^a-z0-9.+]+/g, " ") + " "
    const guia = guiaDe[tipos[tipo]]
    const usos = Math.floor(avisos / USOS)
    const nivel = Math.floor(avisos / GAMA) % 4
    const consumible = guia === CONSUMIBLES
    const [color, ...sirve] = compatibles.de[id] ?? []
    const paraCuales = [...new Set(sirve.flatMap((n) => modelosDe[n]))]
    return {
      id,
      orden,
      nombre,
      marca: marcas[marca] ?? "",
      ref,
      ...donde,
      foto: avisos & CON_FOTO ? `/catalogo/${id}.webp` : null,
      agotado: Boolean(avisos & AGOTADO),
      soloEuropa: Boolean(avisos & SOLO_EUROPA),
      guia,
      gama: consumible ? 0 : nivel,
      calidad: consumible ? nivel : 0,
      color: compatibles.colores[color] ?? "",
      dibujo: consumible ? donde.tipo : undefined,
      sirve,
      paraCuales,
      usos: guia && usos ? guia.usos.filter((_, i) => usos & (1 << i)) : [],
      sinWindows: guia?.id === "computadores" && SIN_WINDOWS.test(` ${plano(`${nombre} ${detalle}`).replace(/[^a-z0-9]+/g, " ")} `),
      detalle: detalle ? detalle.split(" / ") : [],
      unidad,
      opciones: opciones || [],
      enNombre,
      enRef: soloLetras(ref),
      enModelos: paraCuales.length ? ` ${paraCuales.flatMap((x) => x.claves).join(" ")} ` : "",
      enMarca: " " + plano(marcas[marca] ?? "") + " ",
      enTipo: " " + plano(`${donde.nombreTipo}`) + " ",
      enTodo: " " + plano(`${donde.nombreCategoria} ${detalle} ${opciones ? opciones.map(([, o]) => o).join(" ") : ""}`).replace(/[^a-z0-9.+]+/g, " ") + " ",
    }
  })
  for (const p of lista) {
    if (p.categoria !== "impresion" || p.tipo !== "impresoras") continue
    p.impresora = impresoraDe(impresoras, p)
    if (!p.impresora) continue
    p.impresora.seVende = true
    p.impresora.foto ??= p.foto
  }
  for (const p of conPrecio) {
    lista.push({
      ...p,
      orden: lista.length,
      categoria: CON_PRECIO,
      nombreCategoria: "Con precio a la vista",
      enNombre: " " + plano(p.nombre) + " ",
      enRef: "",
      enMarca: " ",
      enTipo: " " + plano(p.nombreTipo) + " ",
      enTodo: " " + plano(p.opciones.map((o) => o[1]).join(" ")) + " ",
    })
  }
  // Hay cámaras que se llaman igual y cambian en el lente o los puertos: la tarjeta muestra lo que las distingue.
  const iguales = new Map()
  for (const p of lista) {
    const llave = p.marca + p.enNombre
    iguales.set(llave, [...(iguales.get(llave) ?? []), p])
  }
  for (const grupo of iguales.values()) {
    if (grupo.length < 2) continue
    for (const p of grupo) p.distingue = p.detalle.filter((d) => d.length < 60 && !grupo.every((q) => q.detalle.includes(d))).slice(0, 2)
  }
  const porId = new Map()
  for (const producto of lista) {
    porId.set(producto.id, { producto })
    for (const [id, opcion] of producto.opciones) porId.set(id, { producto, opcion })
  }
  for (const [viejo, id] of compatibles.unidos) porId.set(viejo, porId.get(id)) // códigos de fichas que se unieron: sus enlaces siguen sirviendo
  return { lista, porId, guiaDe, impresoras }
}

let pedido
export function cargarCatalogo() {
  pedido ??= fetch(direccion)
    .then((r) => {
      if (!r.ok) throw new Error(`catálogo: ${r.status}`)
      return r.json()
    })
    .then(leer)
    .catch((error) => {
      pedido = undefined
      throw error
    })
  return pedido
}

// ——— Búsqueda ———

const VACIAS = new Set("de del la el los las un una unos para por con y o en a al que mi necesito quiero busco cotizar comprar precio".split(" "))

// Como lo dice la gente -> como lo escriben los fabricantes. Crece con lo que pidan por WhatsApp.
const FRASES = [
  [/^\d{1,2} (?!canal|puerto|puesto|pulgad|megap|tera|giga|hilo|toma|salida|zona|metro)(?=[a-z]{4})/g, ""], // "6 camaras"
  [/computador(es)? de mesa|pc de mesa/g, "computador escritorio"],
  [/(para|en) (el |la |mi |un |una )?(colegio|casa|oficina|escuela|empresa|negocio|salon)/g, ""],
  [/toner (hp )?(85a|83a|78a|35a|36a|12a|05a|80a|26a|17a|30a|48a|58a|76a|79a)\b/g, "toner $2"],
  [/cabina activa|cabina de sonido|parlante activo/g, "parlante"],
  [/microfonos? de mano|microfonos? de solapa/g, "microfono inalambrico"],
  [/camaras? (de |para )?(seguridad|vigilancia)|cctv/g, "camara"],
  [/video ?beam|videobeam|videoproyector/g, "proyector"],
  [/cables? (de )?(red|internet)/g, "utp"],
  [/tablero (digital|interactivo)|pantalla tactil/g, "pantalla interactiva"],
  [/detector(es)? de humo/g, "humo"],
  [/todo en 1|all in one/g, "todo en uno"],
  [/disco solido|disco de estado solido/g, "ssd"],
  [/toma ?corrientes?/g, "toma"],
  [/luz (de )?emergencia/g, "lampara emergencia"],
]
const SINONIMOS = {
  __proto__: null, // "constructor" es una palabra que la gente busca, no una función
  internet: ["router", "wifi", "switch"],
  modem: ["router", "onu"],
  regleta: ["multitoma"],
  multitoma: ["multitoma", "regleta"],
  tv: ["televisor", "tv"],
  televisor: ["televisor", "smart tv"],
  parlante: ["parlante", "altavoz", "bocina", "cabina"],
  cabina: ["cabina", "altavoz", "parlante"],
  bafle: ["cabina", "altavoz", "parlante"],
  sonido: ["parlante", "altavoz", "cabina", "sonido", "microfono"],
  computador: ["computador", "portatil", "todo en uno", "mini pc", "equipo de escritorio", "torre"],
  computadora: ["computador", "portatil", "todo en uno", "torre"],
  ordenador: ["computador", "portatil", "todo en uno"],
  pc: ["pc", "computador", "torre"],
  laptop: ["portatil", "notebook"],
  notebook: ["portatil", "notebook"],
  portatil: ["portatil", "notebook"],
  breaker: ["breaker", "automatico"],
  taco: ["breaker", "automatico"],
  enchufe: ["enchufe", "toma", "clavija"],
  bombillo: ["bombillo", "led"],
  lampara: ["lampara", "panel led", "reflector", "bombillo"],
  dvr: ["dvr", "xvr"],
  grabador: ["dvr", "nvr", "xvr", "grabador"],
  huellero: ["huella", "biometric"],
  huella: ["huella", "biometric"],
  biometrico: ["biometric", "huella", "facial"],
  citofono: ["citofono", "videoportero", "portero", "interfon"],
  portero: ["videoportero", "portero", "citofono"],
  timbre: ["timbre", "videoportero", "doorbell"],
  talanquera: ["barrera"],
  chapa: ["chapa", "cerradura", "contrachapa"],
  cerradura: ["cerradura", "chapa", "electroiman"],
  raton: ["mouse"],
  pila: ["pila"],
  audifono: ["audifono", "diadema"],
  diadema: ["diadema", "audifono"],
  alarma: ["alarma"],
  planta: ["ups", "inversor"],
  estabilizador: ["regulador"],
  walkie: ["radio portatil"],
  gabinete: ["gabinete", "rack"],
  rack: ["rack", "gabinete"],
  canaleta: ["canaleta"],
  escaner: ["escaner", "scanner"],
  fotocopiadora: ["multifuncional"],
  impresora: ["impresora", "multifuncional"],
  usb: ["usb"],
  celular: ["celular", "redmi", "smartphone"],
  licencia: ["licencia", "windows", "office"],
  extension: ["extension", "multitoma"],
  // Tóner HP: el número corto y el que viene en la caja.
  "85a": ["85a", "ce285a"],
  "83a": ["83a", "cf283a"],
  "78a": ["78a", "ce278a"],
  "35a": ["35a", "cb435a"],
  "36a": ["36a", "cb436a"],
  "12a": ["12a", "q2612a"],
  "05a": ["05a", "ce505a"],
  "80a": ["80a", "cf280a"],
  "26a": ["26a", "cf226a"],
  "17a": ["17a", "cf217a"],
  "30a": ["30a", "cf230a"],
  "48a": ["48a", "cf248a"],
  "58a": ["58a", "cf258a"],
  "76a": ["76a", "cf276a"],
  "79a": ["79a", "cf279a"],
}

// Lo que la persona espera ver primero cuando la misma palabra sirve para varias cosas.
const PREFERIDOS = [
  [/bateria.*ups|ups.*bateria/, ["energia/baterias"]],
  [/humo/, ["incendio/detectores"]],
  [/bombill|lampara/, ["electrico/iluminacion"]],
  [/amplificador.*(senal|celular)/, ["radios/senal"]],
  [/amplificador/, ["video-sonido/sonido"]],
  [/toma ?corriente|^tomas?$|enchufe/, ["electrico/tomas"]],
  [/toner/, ["impresion/toner"]],
  [/^(tintas?|botellas?|cartuchos?)\b/, ["impresion/tinta"]],
  [/wifi|internet|router/, ["redes/wifi"]],
  [/^utp|cable utp/, ["cableado/cable", "cableado/patch"]],
]
// Repuestos y accesorios nombran al equipo que acompañan: van después de él, salvo que se pidan.
const DE_APOYO = { repuestos: 20, accesorios: 8 }
const ES_APOYO = /^ (humo sintetico|kit|base|soporte|estuche|cuchilla|rodillo|repuesto|cubierta|peladora|tapa|adaptador|control remoto) /

// "televisores" -> "televisor", "cámaras" -> "camara": con el comienzo de la palabra basta para encontrarla.
const raiz = (palabra) => (palabra.length > 4 ? palabra.replace(/([lrndz])es$|s$/, "$1") : palabra)

let vocabulario
function palabrasDe(lista) {
  if (!vocabulario) {
    vocabulario = new Map()
    for (const p of lista) for (const w of `${p.enNombre}${p.enMarca}${p.enTipo}`.split(" ")) if (w.length > 3) vocabulario.set(w, (vocabulario.get(w) ?? 0) + 1)
    for (const w of Object.keys(SINONIMOS)) vocabulario.set(w, 1000)
  }
  return vocabulario
}

function distancia(a, b, tope) {
  if (Math.abs(a.length - b.length) > tope) return tope + 1
  let antes = Array.from({ length: b.length + 1 }, (_, i) => i)
  let previa
  for (let i = 1; i <= a.length; i++) {
    const fila = [i]
    let menor = i
    for (let j = 1; j <= b.length; j++) {
      fila[j] = Math.min(antes[j] + 1, fila[j - 1] + 1, antes[j - 1] + (a[i - 1] !== b[j - 1]))
      if (previa && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) fila[j] = Math.min(fila[j], previa[j - 2] + 1) // letras cambiadas de orden
      menor = Math.min(menor, fila[j])
    }
    if (menor > tope) return tope + 1
    previa = antes
    antes = fila
  }
  return antes[b.length]
}

function corregir(palabra, lista) {
  const tope = palabra.length > 7 ? 2 : 1
  let mejor
  for (const [w, veces] of palabrasDe(lista)) {
    const d = distancia(palabra, w, tope)
    if (d <= tope && (!mejor || d < mejor.d || (d === mejor.d && veces > mejor.veces))) mejor = { w, d, veces }
  }
  return mejor?.w
}

const comienza = (texto, formas) => formas.some((forma) => texto.includes(" " + forma))

function puntos(p, { palabra, formas }) {
  let total = 0
  if (comienza(p.enNombre, formas)) total += 10 + (formas.some((f) => p.enNombre.startsWith(" " + f)) ? 8 : 0)
  if (comienza(p.enTipo, formas)) total += 7
  if (comienza(p.enMarca, formas)) total += 9
  if (palabra.length > 2 && /\d/.test(palabra) && p.enRef.includes(soloLetras(palabra))) total += p.enRef === soloLetras(palabra) ? 60 : 14
  if (p.enModelos && /\d/.test(palabra) && p.enModelos.includes(" " + soloLetras(palabra))) total += 6 // "tóner m141w": el que le sirve
  if (!total && comienza(p.enTodo, formas)) total += 2
  return total
}

// Devuelve los productos en orden de parecido y, si hubo que ayudar, qué se cambió.
export function buscar(lista, consulta) {
  let texto = plano(consulta).trim()
  const enCasa = /camara.*(casa|hogar|apartamento)/.test(texto)
  const comoReferencia = soloLetras(texto)
  const exactos = /\d/.test(comoReferencia) && comoReferencia.length >= 4 ? lista.filter((p) => p.enRef && p.enRef.startsWith(comoReferencia)) : []
  for (const [frase, cambio] of FRASES) texto = texto.replace(frase, cambio)

  let corregida = null
  const preferidos = PREFERIDOS.filter(([dicho]) => dicho.test(texto)).map(([, tipos]) => tipos)[0] ?? []
  const pideParte = /repuesto|cuchilla|rodillo|soporte|accesorio|kit|probador|aerosol|estuche|base/.test(texto)
  const palabras = texto
    .replace(/[^a-z0-9.+\-/]+/g, " ")
    .split(" ")
    .filter((w) => w && !VACIAS.has(w))
    .map((original) => {
      const preparar = (w) => ({ palabra: w, formas: SINONIMOS[w] ?? SINONIMOS[raiz(w)] ?? [raiz(w)] })
      const lectura = preparar(original)
      if (original.length < 4 || /\d/.test(original) || lista.some((p) => puntos(p, lectura))) return lectura
      const parecida = corregir(original, lista)
      if (!parecida) return lectura
      corregida = { de: original, a: parecida }
      return preparar(parecida)
    })
  if (!palabras.length) return { productos: exactos, corregida, parcial: false }

  const ya = new Set(exactos)
  const todas = []
  const algunas = []
  for (const p of lista) {
    if (ya.has(p)) continue
    let total = 0
    let faltan = 0
    for (const palabra of palabras) {
      const suma = puntos(p, palabra)
      if (suma) total += suma
      else faltan++
    }
    if (!total) continue
    const donde = `${p.categoria}/${p.tipo}`
    if (enCasa ? donde === "camaras/wifi" : preferidos.includes(donde)) total += 14
    if (!pideParte) total -= DE_APOYO[p.tipo] ?? 0
    if (!pideParte && ES_APOYO.test(p.enNombre)) total -= 12
    if (p.foto) total += 1
    ;(faltan ? algunas : todas).push({ p, total: total - faltan * 12 })
  }
  const parcial = !exactos.length && !todas.length && algunas.length > 0
  const elegidos = (parcial ? algunas : todas).sort((a, b) => b.total - a.total || a.p.orden - b.p.orden).map(({ p }) => p)
  return { productos: [...exactos, ...(parcial ? elegidos.slice(0, 60) : elegidos)], corregida, parcial }
}

export const enMiles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".")
export { categorias }

// Lo que hay que confirmar antes de vender. Lo demás no lleva aviso: arriba ya dice que confirmamos existencias.
export function aviso(producto) {
  if (producto.soloEuropa) return "Se activa solo en Europa. Confirma con nosotros antes de pedirla."
  if (producto.agotado || producto.sinWindows) return [producto.agotado && "Disponibilidad por confirmar", producto.sinWindows && "No trae Windows"].filter(Boolean).join(". ")
  if (producto.categoria === "software" && producto.opciones.length) return "Licencia por confirmar"
  return null
}
