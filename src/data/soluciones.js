// Las cuatro soluciones de la sección "Soluciones".
// Cada foto tiene una versión "-luz" de 48 px: es el resplandor que deja sobre la pared azul.
export const WHATSAPP_VENTAS = "573126668483";

// El número desde el que se llama a las empresas: está en la página para que puedan confirmar que es nuestro.
export const WHATSAPP_EMPRESAS = "573159444339";

// El que abren todos los botones del sitio y de la tienda.
export const WHATSAPP_BOTONES = WHATSAPP_EMPRESAS;

// Es un alias de Hostinger. Si cambia, cambiarlo también en index.html (datos para Google).
export const CORREO = "ventas@ingecotol.com";

// La visita se pide igual desde cualquier botón. El mensaje dice que viene de la página: así se puede contar cuántas salen del sitio.
export const ENLACE_VISITA = `https://wa.me/${WHATSAPP_BOTONES}?text=${encodeURIComponent(
  "Hola, vengo de la página web y quiero agendar mi visita gratis en Ibagué."
)}`;

export const soluciones = [
  {
    id: "educativas",
    nombre: "Educativas",
    titulo: "Soluciones educativas",
    texto: "Equipamos colegios. Instalamos, dejamos todo funcionando y entregamos con acta.",
    incluye: [
      "Salas de cómputo",
      "Televisores para aulas",
      "Sonido y micrófonos",
      "Cámaras de seguridad",
      "Redes de datos",
      "Instalaciones eléctricas",
    ],
    foto: "soluciones/educativas",
    alt: "Estudiantes de primaria trabajando en computadores portátiles en su salón",
    posicion: "62% 20%",
  },
  {
    id: "corporativas",
    nombre: "Corporativas",
    titulo: "Soluciones corporativas",
    texto: "La red, los servidores y los equipos de su empresa, configurados y con soporte.",
    incluye: [
      "Servidores",
      "Redes y wifi",
      "Firewall y VPN",
      "Computadores",
      "Impresoras en red",
      "Cámaras de seguridad",
    ],
    foto: "soluciones/corporativas",
    alt: "Cámara de seguridad instalada en una bodega con estanterías y mercancía",
    posicion: "70% 35%",
  },
  {
    id: "gobierno",
    nombre: "Para gobierno",
    titulo: "Soluciones para gobierno",
    texto: "Tecnología para entidades públicas, con cotización, factura electrónica y acta de entrega.",
    incluye: [
      "Dotación de equipos",
      "Cámaras de seguridad",
      "Cableado estructurado",
      "Redes y wifi",
      "Instalaciones eléctricas",
      "Mantenimiento",
    ],
    foto: "soluciones/gobierno",
    alt: "Edificio de la Gobernación del Tolima, en Ibagué, con el letrero Yo amo mi Tolima",
    posicion: "96% 60%",
  },
  {
    id: "software",
    nombre: "De Software",
    titulo: "Soluciones de software",
    texto: "Programas hechos para su forma de trabajar, con las licencias y los servidores que necesitan.",
    incluye: [
      "Páginas web",
      "Sistemas a la medida",
      "Licencias de Windows y Office",
      "Servidores",
      "Soporte y mantenimiento",
    ],
    foto: "soluciones/software",
    alt: "Monitor sobre un escritorio con la página web de una empresa de arquitectura",
    posicion: "42% 30%",
  },
];
