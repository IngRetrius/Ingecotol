// Colegios con contratos, facturas o actas que los soportan (2012 a 2026).
// escudo: ruta del archivo en public/images/clientes/ (PNG o SVG con fondo transparente).
// Mientras sea null se muestra solo el nombre. Pedir permiso al cliente antes de publicarlo.
// municipio: si se agrega uno nuevo, va también en `rotulos` (MapaTolima.jsx) y en el mapa generado.
export const colegios = [
  { nombre: "Antonio Reyes Umaña", municipio: "Ibagué", escudo: null },
  { nombre: "Francisco de Paula Santander", municipio: "Ibagué", escudo: null },
  { nombre: "Germán Pardo García", municipio: "Ibagué", escudo: null },
  { nombre: "Fernando Villalobos Arango", municipio: "Ibagué", escudo: null },
  { nombre: "Juan Lozano y Lozano", municipio: "Ibagué", escudo: null },
  { nombre: "San Isidro", municipio: "Ibagué", escudo: null },
  { nombre: "San José", municipio: "Ibagué", escudo: null },
  { nombre: "Sagrada Familia", municipio: "Ibagué", escudo: null },
  { nombre: "Fe y Alegría", municipio: "Ibagué", escudo: null },
  { nombre: "José Joaquín Flórez Hernández", municipio: "Ibagué", escudo: null },
  { nombre: "Ismael Perdomo", municipio: "Cajamarca", escudo: null },
  { nombre: "Nuestra Señora de Fátima", municipio: "Espinal", escudo: null },
  { nombre: "Jorge Eliécer Gaitán Ayala", municipio: "Líbano", escudo: null },
  { nombre: "San Miguel", municipio: "San Luis", escudo: null },
  { nombre: "Camila Molano", municipio: "Venadillo", escudo: null },
  { nombre: "San Antonio", municipio: "Cunday", escudo: null },
  { nombre: "Doima", municipio: "Piedras", escudo: null },
];

const enIbague = colegios.filter((c) => c.municipio === "Ibagué");
const enOtros = colegios.filter((c) => c.municipio !== "Ibagué");
// Cifras dadas por Ingecotol; la lista de arriba no es el total, son los colegios que se nombran.
const COLEGIOS = "Más de 20 colegios del Tolima ya nos contrataron";
const EMPRESAS = "Trabajando de la mano con más de 50 empresas en el Tolima";

// Lo que muestra Clientes según la solución elegida en Soluciones (mismos id de src/data/soluciones.js).
// corto: cómo se llama en los botones de Clientes. El mapa de cada una está en `mapas` (MapaTolima.jsx).
// Cada fila: nombre, detalle (letra pequeña al lado) y municipio, que la une con el mapa. texto, listas, cierre y foto (crédito) son opcionales.
export const trabajos = {
  educativas: {
    corto: "Colegios",
    titulo: COLEGIOS,
    texto: "Trabajos en Ibagué desde 2009 y en otros siete municipios.",
    listas: [
      { titulo: "Ibagué", filas: enIbague },
      { titulo: "Otros municipios", filas: enOtros.map((c) => ({ ...c, detalle: c.municipio })) },
    ],
    cierre: EMPRESAS,
  },
  corporativas: {
    corto: "Empresas",
    titulo: "Trabajamos con más de 50 empresas en el Tolima",
    texto: "Compramos, instalamos y mantenemos la tecnología. Usted se ocupa de su negocio.",
    listas: [
      { titulo: "Para quién", filas: [{ nombre: "Oficinas" }, { nombre: "Comercio" }, { nombre: "Conjuntos residenciales" }] },
      {
        titulo: "Cómo trabajamos",
        pasos: true,
        filas: [{ nombre: "Visita y cotización" }, { nombre: "Compra e instalación" }, { nombre: "Pruebas y acta de entrega" }, { nombre: "Garantía y soporte" }],
      },
    ],
    cierre: COLEGIOS,
  },
  gobierno: {
    corto: "Gobierno",
    titulo: "Trabajando de la mano del gobierno y la alcaldía por el Tolima",
    cierre: "Listos para contratar con entidades públicas",
  },
  software: {
    corto: "Software",
    titulo: "Creamos software a la medida de cada negocio",
    texto: "Páginas web, aplicaciones y sistemas, según lo que necesite cada cliente.",
    listas: [
      { titulo: "Para sus clientes", filas: [{ nombre: "Páginas web" }, { nombre: "Tiendas en línea" }, { nombre: "Aplicaciones para celular" }, { nombre: "Citas y reservas" }] },
      { titulo: "Para su negocio", filas: [{ nombre: "Caja e inventario" }, { nombre: "Clientes y cotizaciones" }, { nombre: "Reportes" }, { nombre: "Avisos por WhatsApp" }] },
    ],
    // La licencia de la foto pide este crédito: no quitarlo mientras se use la imagen.
    foto: { nombre: "EOxCloudless", enlace: "https://cloudless.eox.at", autor: "EOX IT Services GmbH", nota: "contiene datos Copernicus Sentinel 2016 modificados; retocada" },
  },
};
