// Paquetes de cámaras instaladas (/tienda/paquetes): las cámaras con su precio, los planos y los paquetes fijos.
// Precio de una cámara: ya instalada, con IVA, con una toma a menos de 3 m. Es el mismo en la hoja, en el mensaje y aquí.
// ids: siguen los de conPrecio.js ("p" y número, más la letra de la memoria) y tampoco se reutilizan.

// Letra -> memoria. "mas" es lo que suma a cada cámara.
export const memorias = [
  { id: "a", nombre: "Sin memoria", mas: 0, texto: "Ves en vivo y te avisa al celular, pero no queda grabado." },
  { id: "b", nombre: "32 GB", mas: 40000, texto: "Para grabar solo cuando algo se mueve." },
  { id: "c", nombre: "128 GB", mas: 130000, texto: "Guarda cuatro veces más: para grabar todo el tiempo." },
]

// "giro": cuánto rota, en grados; las fijas no llevan. "angulo": lo que abarca el lente. Los dos se dibujan en el plano.
// Datos de las fichas del fabricante.
export const camaras = [
  {
    id: "p11",
    donde: "interior",
    nombre: "Ezviz H6c Pro 2K",
    precio: 260000,
    foto: "tienda/camaras/h6c",
    angulo: 82,
    giro: 340,
    ideal: "Para una sala o una alcoba",
    datos: ["3 megapíxeles", "Gira y sigue a la persona", "De noche, a color hasta 5 m"],
    recomendada: true,
  },
  {
    id: "p12",
    donde: "interior",
    nombre: "Imou Ranger 2 Pro",
    precio: 290000,
    foto: "tienda/camaras/ranger-2",
    angulo: 88,
    giro: 355,
    ideal: "Si tu wifi es de 5 GHz",
    datos: ["5 megapíxeles", "Gira y sigue a la persona", "Botón para llamarte y modo que esconde el lente"],
  },
  {
    id: "p13",
    donde: "interior",
    nombre: "Ezviz H6 3K",
    precio: 310000,
    foto: "tienda/camaras/h6",
    angulo: 87,
    giro: 353,
    ideal: "Para un espacio amplio",
    datos: ["5 megapíxeles", "Gira y se acerca a lo que se mueve", "Tapa que cubre el lente"],
  },
  {
    id: "p14",
    donde: "exterior",
    nombre: "Imou Bullet 2E",
    precio: 310000,
    foto: "tienda/camaras/bullet-2e",
    angulo: 98,
    ideal: "Para una puerta o una fachada",
    datos: ["3 megapíxeles", "Fija: siempre mira al mismo punto", "Aguanta lluvia y polvo (IP67), ve hasta 30 m de noche"],
    recomendada: true,
  },
  {
    id: "p15",
    donde: "exterior",
    nombre: "Ezviz H8c 2K",
    precio: 380000,
    foto: "tienda/camaras/h8c",
    angulo: 89,
    giro: 350,
    ideal: "Para un patio o un parqueadero",
    datos: ["3 megapíxeles", "Gira y sigue a la persona", "Sirena y luces, ve hasta 30 m de noche"],
  },
  {
    id: "p16",
    donde: "exterior",
    nombre: "Ezviz H8c 3K",
    precio: 440000,
    foto: "tienda/camaras/h8c",
    angulo: 91,
    giro: 350,
    ideal: "Si hay que distinguir caras de lejos",
    datos: ["5 megapíxeles", "Gira y sigue a la persona", "Sirena y luces, ve hasta 30 m de noche"],
  },
]

// Cuando la toma queda entre 3 y 5 m de una cámara de interior.
export const corriente = { id: "p17", nombre: "Llevar la corriente hasta la cámara, con canaleta", precio: 40000 }

// Con la forma de los demás productos con precio, para que la hoja, el enlace de la lista y el mensaje los entiendan igual.
export const instaladas = [
  ...camaras.map(({ id, nombre, donde, precio, foto }) => ({
    id,
    nombre: `Cámara de ${donde} ${nombre}, instalada`,
    nombreTipo: "Cámara instalada",
    precio,
    fotos: [foto],
    opciones: memorias.map((m) => [`${id}${m.id}`, m.mas ? `con memoria de ${m.nombre}` : "sin memoria", precio + m.mas]),
  })),
  { ...corriente, nombreTipo: "Instalación", fotos: [], opciones: [], categoria: "electrico" },
]

// Planos de ejemplo, de 600 x 420. "muros" va grueso; "finos" son puertas, rejas y muebles.
// Punto: dónde va la cámara, hacia dónde mira (grados: 0 derecha, 90 abajo) y el cuarto que la encierra [x, y, x2, y2].
// Paquete: los puntos que enciende y la memoria. Siempre con las cámaras recomendadas; el precio es la suma.
export const lugares = [
  {
    id: "apartamento",
    nombre: "Apartamento",
    muros: "M262 390H30V30H480V60M480 200V230H570V390H322M240 30V200M240 250V390M350 230H480M350 230V275M350 335V390M30 200H165M210 200H240M30 250H165M210 250H240M120 200V250",
    finos:
      "M480 30H570V230M480 38H562V230M480 60V200M262 390V330A60 60 0 0 1 322 390M165 200V155A45 45 0 0 1 210 200M165 250V295A45 45 0 0 0 210 250" +
      "M300 160h110a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8h-110a8 8 0 0 1-8-8v-28a8 8 0 0 1 8-8zM292 188h126M325 98h60v36h-60z" +
      "M48 48h84v104h-84zM48 78h84M48 288h74v88h-74zM48 314h74M538 240h22v104h-22zM546 262h6M546 282h6M62 225a11 11 0 1 0 22 0a11 11 0 1 0-22 0",
    rotulos: [["Sala", 440, 120], ["Alcoba", 186, 110], ["Alcoba", 182, 345], ["Cocina", 452, 316], ["Balcón", 524, 150]],
    puntos: [
      { id: "entrada", nombre: "Entrada", donde: "interior", x: 338, y: 246, mira: 110, cuarto: [240, 230, 350, 390] },
      { id: "sala", nombre: "Sala", donde: "interior", x: 254, y: 46, mira: 40, cuarto: [240, 30, 480, 230] },
      { id: "balcon", nombre: "Balcón", donde: "exterior", x: 552, y: 50, mira: 112, cuarto: [480, 30, 570, 230] },
      { id: "cocina", nombre: "Cocina", donde: "interior", x: 366, y: 374, mira: 318, cuarto: [350, 230, 570, 390] },
    ],
    paquetes: [
      { id: "entrada", nombre: "Solo la entrada", puntos: ["entrada"], memoria: "b" },
      { id: "recomendado", nombre: "Entrada y sala", puntos: ["entrada", "sala"], memoria: "b", porque: "La puerta por donde entran y el lugar donde más estás." },
      { id: "completo", nombre: "Todo el apartamento", puntos: ["entrada", "sala", "balcon", "cocina"], memoria: "c" },
    ],
  },
  {
    id: "casa",
    nombre: "Casa",
    muros: "M130 85V30H460V180M460 225V390H130V380M130 270V130M130 240H255M300 240H330M330 30V170M330 240V390M330 170H365M410 170H460M330 240H365M410 240H460",
    finos:
      "M130 30H30V390H130M460 30H570V390H460M130 130H175A45 45 0 0 0 130 85M124 270V380M136 270V380M460 225H505A45 45 0 0 0 460 180M255 240V195A45 45 0 0 1 300 240" +
      "M166 288h118a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-118a16 16 0 0 1-16-16v-44a16 16 0 0 1 16-16zM186 288v76M262 288v76" +
      "M142 146h26a6 6 0 0 1 6 6v64a6 6 0 0 1-6 6h-26M152 146v76M438 40h14v116h-14zM346 296h98v80h-98zM346 322h98M502 338a22 22 0 1 0 44 0a22 22 0 1 0-44 0M513 338a11 11 0 1 0 22 0a11 11 0 1 0-22 0M204 124h48v52h-48z",
    rotulos: [["Calle", 60, 350], ["Sala", 230, 78], ["Garaje", 226, 332], ["Cocina", 384, 106], ["Alcoba", 396, 282], ["Patio", 520, 80]],
    puntos: [
      { id: "fachada", nombre: "Fachada", donde: "exterior", x: 112, y: 200, mira: 180, cuarto: [30, 30, 130, 390] },
      { id: "sala", nombre: "Sala", donde: "interior", x: 314, y: 46, mira: 138, cuarto: [130, 30, 330, 240] },
      { id: "patio", nombre: "Patio", donde: "exterior", x: 478, y: 136, mira: 40, cuarto: [460, 30, 570, 390] },
      { id: "garaje", nombre: "Garaje", donde: "exterior", x: 314, y: 256, mira: 152, cuarto: [130, 240, 330, 390] },
    ],
    paquetes: [
      { id: "fachada", nombre: "Solo la fachada", puntos: ["fachada"], memoria: "b" },
      { id: "recomendado", nombre: "Fachada y patio", puntos: ["fachada", "patio"], memoria: "b", porque: "Las dos formas de entrar: por la calle y por atrás." },
      { id: "completo", nombre: "Toda la casa", puntos: ["fachada", "sala", "patio", "garaje"], memoria: "c" },
    ],
  },
  {
    id: "negocio",
    nombre: "Negocio",
    muros: "M330 320H30V30H570V320H430M190 30V110M190 155V200H30M190 200V225M190 270V320",
    finos:
      "M30 320V400M570 320V400M30 400H570M444 327H556M330 320V270A50 50 0 0 1 380 320M430 320V270A50 50 0 0 0 380 320M190 155H145A45 45 0 0 1 190 110M190 225H145A45 45 0 0 0 190 270" +
      "M226 100h34v104h-34zM330 62h196v26h-196zM330 138h196v26h-196zM428 62v26M428 138v26M44 44h130v20h-130zM88 44v20M131 44v20M52 292a11 11 0 1 0 22 0a11 11 0 1 0-22 0",
    rotulos: [["Caja", 290, 158], ["Bodega", 112, 134], ["Baño", 96, 262], ["Calle", 90, 370], ["Vitrina", 500, 300]],
    puntos: [
      { id: "caja", nombre: "Caja", donde: "interior", x: 206, y: 46, mira: 62, cuarto: [190, 30, 570, 320] },
      { id: "entrada", nombre: "Entrada", donde: "interior", x: 554, y: 46, mira: 124, cuarto: [190, 30, 570, 320] },
      { id: "bodega", nombre: "Bodega", donde: "interior", x: 48, y: 182, mira: 322, cuarto: [30, 30, 190, 200] },
      { id: "fachada", nombre: "Fachada", donde: "exterior", x: 380, y: 340, mira: 90, cuarto: [30, 320, 570, 400] },
    ],
    paquetes: [
      { id: "caja", nombre: "Solo la caja", puntos: ["caja"], memoria: "c" },
      { id: "recomendado", nombre: "Caja y entrada", puntos: ["caja", "entrada"], memoria: "c", porque: "Quién entra y qué pasa en la caja, grabado todo el día." },
      { id: "completo", nombre: "Todo el local", puntos: ["caja", "entrada", "bodega", "fachada"], memoria: "c" },
    ],
  },
]
