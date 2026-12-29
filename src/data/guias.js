// "¿Para qué lo necesitas?" y "¿Cuánto quieres invertir?": lo que lee una persona que no conoce referencias.
// Qué producto va en cada uso y en cada gama viene en catalogo.json (generado); aquí solo van las palabras.
// En "gamas", el texto dice qué se recibe; si para ese uso no hay esa gama, dice por qué.

export const GAMAS = [
  ["basica", "básica"],
  ["media", "media"],
  ["alta", "alta"],
]
export const nombreGama = (nivel) => (nivel ? `Gama ${GAMAS[nivel - 1][1]}` : "")
// En wifi y UPS cada uso tiene sus propias gamas ("porUso"): la básica de un servidor no es la básica de un computador, y se dice.
export const gamaDe = ({ gama, guia, usos }, uso) => `${nombreGama(gama)}${guia.porUso ? ` ${GUIAS[guia.id].usos[usos.includes(uso) ? uso : usos[0]].para}` : ""}`

export const GUIAS = {
  computadores: {
    pregunta: "¿Para qué necesitas el computador?",
    uno: { portatiles: "Portátil", escritorio: "Computador de escritorio", "todo-en-uno": "Computador todo en uno", "": "Computador" },
    basico: "básico",
    gamas: ["Clases, documentos e internet", "Más rápido, con varios programas abiertos", "Diseño, video, juegos y trabajo pesado"],
    usos: {
      estudiar: {
        nombre: "Estudiar",
        dice: "Clases, tareas e internet",
        para: "para estudiar",
        gamas: ["Clases, tareas e internet", "Más rápido, con varios programas abiertos", "Para estudiar no hace falta"],
      },
      oficina: {
        nombre: "Oficina",
        dice: "Documentos, cuentas y correo",
        para: "para oficina",
        gamas: ["Documentos, correo e internet", "Hojas de cálculo grandes y varios programas a la vez", "Líneas empresariales y MacBook"],
      },
      diseno: {
        nombre: "Diseño y video",
        dice: "Fotos, planos, video y 3D",
        para: "para diseño y video",
        gamas: ["No alcanza: el diseño pide más potencia", "Para empezar: fotos, piezas y planos sencillos", "Video, 3D y planos pesados"],
      },
      juegos: {
        nombre: "Videojuegos",
        dice: "Equipos gamer",
        para: "para videojuegos",
        gamas: ["No alcanza: los juegos piden más potencia", "Los juegos más conocidos, en calidad media", "Juegos nuevos en calidad alta"],
      },
    },
  },
  tablets: {
    pregunta: "¿Para qué necesitas la tablet?",
    uno: { "": "Tablet" },
    basico: "básica",
    gamas: ["Videos, lectura e internet", "Más fluida, para clases y videollamadas", "Mejor pantalla y más memoria"],
    usos: {
      ninos: { nombre: "Para niños", dice: "Vienen con protector", para: "para niños", gamas: ["Videos y juegos sencillos", "Más fluida y de pantalla grande", "Para niños no hace falta"] },
      estudiar: { nombre: "Clases y videos", dice: "Leer, ver y navegar", para: "para clases y videos" },
      escribir: { nombre: "Escribir y dibujar", dice: "Con lápiz o teclado", para: "para escribir y dibujar", gamas: ["Notas y dibujos sencillos", "Con teclado, para tareas", "Mejor pantalla y más memoria"] },
    },
  },
  camaras: {
    pregunta: "¿Dónde va la cámara?",
    uno: { "": "Cámara" },
    basico: "básica",
    gamas: ["Imagen clara para ver qué pasa", "Más detalle y mejor imagen de noche", "La más nítida, con funciones avanzadas"],
    usos: {
      adentro: {
        nombre: "Adentro",
        dice: "Por wifi, se ve en el celular",
        para: "para adentro",
        gamas: ["Una sala, un salón o una caja", "Más detalle; muchas giran y siguen el movimiento", "Panorámicas o de batería"],
      },
      afuera: {
        nombre: "Afuera",
        dice: "Por wifi, resiste la lluvia",
        para: "para afuera",
        gamas: ["Fija, para una entrada o un patio", "Muchas giran y ven a color de noche", "Varios lentes, 4K o panel solar"],
      },
      "sin-toma": {
        nombre: "Donde no hay toma",
        dice: "De batería o con panel solar",
        para: "para donde no hay toma de corriente",
        gamas: ["Las de batería empiezan en la media", "De batería recargable", "Con panel solar o internet de celular"],
      },
      grabador: {
        nombre: "Varias con grabador",
        dice: "Por cable: colegios y negocios",
        para: "para grabador",
        gamas: ["Imagen clara de día y de noche", "Más detalle, sonido o color de noche", "Hasta 4K, con zoom o detección de personas"],
      },
    },
  },
  impresoras: {
    pregunta: "¿Qué vas a imprimir?",
    uno: { "": "Impresora" },
    basico: "básica",
    gamas: ["Para la casa o un puesto de trabajo", "Más rápida; muchas con wifi y copiadora", "Para varias personas, rápida y resistente"],
    usos: {
      color: { nombre: "A color", dice: "Guías, tareas y fotos", para: "a color", gamas: ["Tinta en botellas, para la casa", "Tinta en botellas; varias imprimen por las dos caras", "Para oficina, láser o para fotos"] },
      negro: { nombre: "Solo en negro", dice: "Textos y documentos", para: "solo en negro", gamas: ["Láser, para un puesto de trabajo", "Láser que también copia y escanea", "Para varias personas, por las dos caras"] },
      volumen: { nombre: "Mucho cada día", dice: "Secretarías y oficinas", para: "para imprimir mucho", gamas: ["Para imprimir mucho no alcanza", "Tinta, con alimentador de hojas", "Rápidas, con alimentador de hojas"] },
    },
  },
  wifi: {
    pregunta: "¿Dónde necesitas wifi?",
    uno: { "": "Equipo wifi" },
    basico: "básico",
    gamas: ["Para navegar, clases y videos", "Más rápido, para varios equipos a la vez", "Para muchas personas conectadas a la vez"],
    usos: {
      casa: { nombre: "Una casa", dice: "Router para casa o apartamento", para: "para una casa", gamas: ["Para navegar, clases y videos", "Doble banda, para varios equipos a la vez", "Casi todos con wifi 6 o wifi 7"] },
      pisos: { nombre: "Varios pisos", dice: "Donde la señal no llega", para: "para varios pisos", gamas: ["Repetidor: alarga la señal del router que ya tienes", "Dos o tres equipos que hacen una sola red", "Tres equipos, o dos más rápidos"] },
      salones: { nombre: "Salones y oficinas", dice: "De techo o pared, con cable de red", para: "para salones y oficinas", gamas: ["Para un salón o una oficina", "Más rápidos, casi todos con wifi 6 o wifi 7", "Para muchas personas conectadas a la vez"] },
      afuera: { nombre: "Patios y canchas", dice: "Resisten la lluvia", para: "para patios y canchas", gamas: ["Para un patio", "Más rápidos, para más personas", "Para muchas personas conectadas a la vez"] },
      sim: { nombre: "Sin internet fijo", dice: "Funciona con una SIM de datos", para: "con SIM de datos", gamas: ["Para una casa o una finca", "Con un wifi más rápido", "Con wifi 6"] },
    },
  },
  ups: {
    pregunta: "¿Qué quieres proteger de los cortes de luz?",
    uno: { "": "UPS" },
    basico: "básica",
    gamas: ["Unos minutos para guardar y apagar", "Más capacidad, para un corte más largo", "De marca reconocida o para rack"],
    usos: {
      computador: { nombre: "Un computador", dice: "Con su pantalla", para: "para un computador", gamas: ["Unos minutos para guardar y apagar", "Más capacidad, para un corte más largo", "Marca APC; algunas muestran la carga en una pantalla"] },
      camaras: { nombre: "Cámaras e internet", dice: "Grabador, módem y router", para: "para cámaras e internet", gamas: ["Un grabador pequeño y el módem", "Más capacidad, para un corte más largo", "Marca APC; algunas muestran la carga en una pantalla"] },
      varios: { nombre: "Varios equipos", dice: "Una oficina o una caja", para: "para varios equipos", gamas: ["Dos o tres computadores", "Más equipos a la vez", "Si necesitas más, escoge «Un servidor»"] },
      servidor: { nombre: "Un servidor", dice: "No se corta ni un instante", para: "para un servidor", gamas: ["Un servidor pequeño", "Un servidor y equipos de red", "Para rack, o con más capacidad"] },
    },
  },
}

// El presupuesto sin precios: cuántos de los básicos vale uno de esta gama. La alta no tiene techo, y se dice.
// Se compara dentro del mismo uso: una básica para afuera ya cuesta más que una para adentro.
export const vecesDe = (guia, uso, nivel) => (guia.veces[uso] ?? guia.veces[""])[nivel - 1]
export function vale(guia, uso, nivel) {
  const { basico } = GUIAS[guia.id]
  const veces = vecesDe(guia, uso, nivel)
  if (nivel === 1) return basico === "básico" ? "Los más económicos" : "Las más económicas"
  if (veces === 1) return `Vale un poco más que ${basico === "básico" ? "uno básico" : "una básica"}`
  const enteros = Math.floor(veces)
  const medio = veces > enteros ? (basico === "básico" ? " y medio" : " y media") : ""
  const cuantos = `lo de ${enteros} ${basico}${enteros > 1 ? "s" : ""}${medio}`
  return nivel === 3 ? `Vale ${cuantos} o más` : `Vale más o menos ${cuantos}`
}
