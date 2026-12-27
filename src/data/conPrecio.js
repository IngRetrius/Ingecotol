import { instaladas } from "./paquetes"

// Productos sueltos que se venden con precio a la vista: salen en el catálogo, en "Con precio a la vista". Mismo formato que los demás.
// id: "p" y número; cada opción suma una letra. No se reutilizan: van en las listas que guarda y envía la gente.
// fotos: nombres de src/data/imagenes.json (scripts/imagenes.py los saca de public/images/tienda/).
// opciones: [id, nombre, precio, foto]. El precio del producto es el de la opción más barata.
export const conPrecio = [
  {
    id: "p1",
    nombre: "Smart Watch Pro 2",
    nombreTipo: "Reloj inteligente",
    precio: 300000,
    fotos: ["tienda/watchpro2/1", "tienda/watchpro2/2", "tienda/watchpro2/3", "tienda/watchpro2/4", "tienda/watchpro2/5"],
    video: "/images/web/tienda/watchpro2/6-720.mp4",
  },
  {
    id: "p3",
    nombre: "Colmi P81",
    nombreTipo: "Reloj inteligente",
    precio: 85000,
    fotos: ["tienda/colmip81/1", "tienda/colmip81/2", "tienda/colmip81/3", "tienda/colmip81/4", "tienda/colmip81/5"],
  },
  {
    id: "p2",
    nombre: "Lenovo thinkplus XT88",
    nombreTipo: "Audífonos inalámbricos",
    precio: 50000,
    fotos: ["tienda/xt88/1", "tienda/xt88/2", "tienda/xt88/3", "tienda/xt88/4"],
  },
  {
    id: "p5",
    nombre: "Tarjetero MagSafe iPhone",
    nombreTipo: "Accesorio de celular",
    precio: 30000,
    opciones: [
      ["p5a", "Negro, sin caja", 30000, "tienda/wallet/black-1"],
      ["p5b", "Azul, sin caja", 30000, "tienda/wallet/blue-1"],
      ["p5c", "Café, sin caja", 30000, "tienda/wallet/brown-1"],
      ["p5d", "Morado oscuro, con caja", 40000, "tienda/wallet/dark-purple-1"],
    ],
    fotos: ["tienda/wallet/black-1", "tienda/wallet/blue-1", "tienda/wallet/brown-1", "tienda/wallet/dark-purple-1"],
  },
  {
    id: "p4",
    nombre: "Cable HDMI",
    nombreTipo: "Cable de video",
    precio: 10500,
    opciones: [
      ["p4a", "1,5 metros", 10500],
      ["p4b", "1,8 metros", 13000],
      ["p4c", "3 metros", 18000],
      ["p4d", "5 metros", 30000],
    ],
    fotos: ["tienda/hdmi/cable-1", "tienda/hdmi/2"],
  },
  {
    id: "p6",
    nombre: "Tóner genérico",
    nombreTipo: "Tóner para impresora láser",
    precio: 30000,
    opciones: [
      ["p6a", "CF258A, sin chip", 30000, "tienda/toner/cf258a-nochip"],
      ["p6b", "MLT-D111, actualizado", 30000, "tienda/toner/mlt-d11l-upgraded"],
    ],
    fotos: ["tienda/toner/cf258a-nochip", "tienda/toner/mlt-d11l-upgraded"],
  },
].map((p) => ({ marca: "", ref: "", detalle: [], unidad: "", opciones: [], ...p }))

// Cada id que se puede pedir con precio -> su producto, su opción, su foto y su precio de hoy. Aquí entran también las cámaras instaladas.
export const porIdConPrecio = new Map(
  [...conPrecio, ...instaladas].flatMap((producto) =>
    producto.opciones.length
      ? producto.opciones.map(([id, opcion, precio, foto]) => [id, { producto, opcion, precio, foto: foto ?? producto.fotos[0] }])
      : [[producto.id, { producto, opcion: "", precio: producto.precio, foto: producto.fotos[0] }]],
  ),
)

export const precioDe = (id) => porIdConPrecio.get(id)?.precio ?? null

export const enPesos = (n) => `$${String(n).replace(/\B(?=(\d{3})+$)/g, ".")}`
