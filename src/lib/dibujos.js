// Qué ilustración le toca a un producto sin foto. Los dibujos están en public/dibujos/ (los hace scripts/dibujos.py).
// Manda el comienzo del nombre: "Soporte para televisor" es un soporte, y "Tablet con lápiz", una tablet.
const plano = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")

const ELECTRONICA = [
  [/potenc|pot de|pot int/, "potenciometro"], [/perilla|dial/, "perilla"], [/botonera|teclado/, "botonera"], [/tornillo|torn\.|pin\b/, "tornillo"], [/tuerca|arandela|anillo/, "tuerca"], [/resorte/, "resorte"],
  [/empaq|esponja|felpa|goma|adhesivo|malla/, "empaque"], [/transist|trans\.|\bfet\b|mosfet|^(2s[a-d]|3sk)/, "transistor"], [/capac|condensador|trimer/, "capacitor"], [/diodo/, "diodo"], [/resist/, "resistencia"],
  [/\bled\b|reflector|iluminacion/, "led"], [/cristal (de )?\w*\d|\d ?mhz|filtro|ferrita/, "cristal-cuarzo"], [/display|lcd|mica|cristal|ventana/, "display"], [/fusib/, "fusible"], [/bobina|bob\b/, "bobina-electrica"], [/bocina|altavoz/, "bocina"],
  [/circ|c\.i\.|\bic\b|\bci[ .]|micropro|microcont|regulador|eeprom|eprom|memoria|driver|amplif|convertidor|relevador/, "chip"], [/tablilla|tarj|pista|modulo|unidad|vco|placa|fpc/, "circuito"],
  [/microfono/, "microfono-bocina"], [/bateria|pastilla/, "bateria-radio"], [/antena/, "antena"], [/conec|jack|terminal|contacto|puerto/, "conector-pines"], [/cable|cble/, "cable-rollo"], [/clip|seguro|candado/, "clip"],
  [/tapa|chasis|carcasa|cubierta|cubre|boton|calcaman|calcoman|etiqueta|protector|base|holder|blindaje/, "tapa"], [/ventilador/, "ventilador"], [/software/, "memoria-usb"],
]
// Lo que puede salir en cualquier categoría. Se mira solo en las dos primeras palabras.
const COMUNES = [
  [/^(licencia|suscripcion|certificacion|personalizacion|activacion)|creditos/, "programa"], [/morral|maletin|estuche|funda|bolso|arnes/, "morral"], [/^bateria/, "bateria"], [/tornillo/, "tornillo"], [/abrazadera|grapa/, "abrazadera"],
  [/^(soporte|bracket|brazo|montaje|mensula|herraje|base)/, "soporte"], [/limpi|alcohol|^pasta|aire comprimido/, "limpieza"], [/^(bobina|carrete|cable|rollo)/, "cable-rollo"],
]
const YA_SON_CABLE = new Set(["bobina", "patch", "hdmi", "cable-usb", "fibra"])

// tipo: [el dibujo de siempre, ...excepciones]
const POR_TIPO = {
  "camaras/camaras": ["bala", [/domo|turret|eyeball/, "domo"], [/ptz/, "camara-giratoria"]],
  "camaras/ip": ["bala", [/domo|turret|eyeball|fisheye|pinhole/, "domo"], [/ptz/, "camara-giratoria"]],
  "camaras/wifi": ["camara-wifi", [/bala|exterior|bullet/, "bala"], [/\bpt\b|ptz|360|giratoria/, "camara-giratoria"]],
  "camaras/grabadores": ["grabador"],
  "camaras/vehiculos": ["domo", [/bodycam|corporal/, "bodycam"], [/dvr|grabador/, "grabador"], [/cable|extensor/, "cable-rollo"], [/monitor|pantalla/, "monitor"]],
  "camaras/accesorios": ["caja-paso", [/dji|dron|helice/, "dron"], [/fuente|adaptador|transformador/, "cargador"], [/transceptor|balun|video/, "equipo-video"], [/cable/, "cable-rollo"], [/microfono/, "microfono"]],
  "camaras/monitores": ["monitor", [/amplificador/, "equipo-video"]],
  "camaras/software": ["programa", [/micro ?sd/, "micro-sd"], [/^montaje/, "soporte"], [/servidor|server|dvr|nvr/, "equipo-rack"]],
  "redes/wifi": ["router", [/punto de acceso|access point|\bap\b|repetidor|extensor|mesh/, "punto-wifi"]],
  "redes/switches": ["switch"],
  "redes/enlaces": ["antena-plato", [/sector|asimetrica|panel|modular/, "antena-sectorial"], [/omni/, "antena"], [/adaptador/, "conector-coaxial"]],
  "redes/adaptadores": ["circuito", [/bateria/, "bateria-portatil"], [/usb/, "memoria-usb"]],
  "redes/telefonia": ["telefono-ip", [/gateway|conmutador|pbx|estacion base/, "equipo-rack"], [/diadema|audifono/, "audifonos"]],
  "redes/fibra-hogar": ["onu", [/amplificador|olt/, "equipo-rack"], [/preformado|remate|cable|drop/, "fibra"]],
  "redes/modulos": ["equipo-rack", [/sfp|transceptor|transceiver|modulo/, "sfp"], [/inyector|poe/, "inyector"], [/antena/, "antena"], [/fuente/, "fuente"], [/convertidor/, "inyector"], [/licencia/, "programa"]],
  "cableado/cable": ["bobina"],
  "cableado/patch": ["patch"],
  "cableado/conectores": ["conector-rj45", [/panel|patch/, "panel-parcheo"], [/toma|placa|face|caja|tapa|faceplate/, "toma-red"], [/coaxial|bnc|\bf\b/, "conector-coaxial"], [/cable.*(poder|trebol)/, "clavija"], [/cable/, "cable-usb"]],
  "cableado/fibra": ["fibra", [/charola|panel|odf|distribuidor/, "panel-parcheo"], [/convertidor/, "inyector"], [/modulo|sfp/, "sfp"]],
  "cableado/racks": ["rack", [/organizador/, "organizador"], [/kvm|monitor/, "monitor"], [/barra vertical/, "canaleta"], [/multitoma|pdu|barra/, "multitoma"], [/ventilador/, "ventilador"], [/tornill|tuerca/, "tornillo"], [/bandeja|charola|panel/, "equipo-rack"]],
  "cableado/canaletas": ["canaleta", [/abrazadera/, "abrazadera"], [/organizador/, "organizador"], [/amarre|cintillo|cinta|velcro/, "cinta"], [/tornillo|taquete|varilla/, "tornillo"]],
  "cableado/herramientas": ["ponchadora", [/etiqueta|casete|cinta|rotula/, "etiquetas"], [/tornillo/, "tornillo"]],
  "accesorios/teclados": ["teclado", [/combo|kit|teclado (y|\+|con) mouse/, "combo"], [/apuntador|presentador|pointer/, "apuntador"], [/pad ?mouse|mouse ?pad/, "base-portatil"], [/mouse|raton|trackball/, "mouse"]],
  "accesorios/audifonos": ["audifonos", [/tubo acustico/, "auricular-tubo"], [/microfono/, "microfono"]],
  "accesorios/camaras-web": ["camara-web"],
  "accesorios/almacenamiento": ["disco", [/micro ?sd|\bsd\b/, "micro-sd"], [/ssd|estado solido|nvme|m\.2/, "ssd"], [/lector|adaptador/, "adaptador"], [/disco|caja|clonador|base/, "disco"], [/memoria|usb|pendrive/, "memoria-usb"]],
  "accesorios/partes": ["procesador", [/pila/, "bateria"], [/fuente/, "fuente-pc"], [/ram|ddr|memoria|dimm/, "ram"], [/board|tarjeta/, "tarjeta-control"], [/ventilador|disipador|cooler|refriger/, "ventilador"], [/chasis|gabinete/, "chasis"], [/pantalla|display/, "monitor"], [/teclado/, "teclado"]],
  "accesorios/cargadores": ["cargador", [/bateria/, "bateria-portatil"], [/cable/, "cable-usb"]],
  "accesorios/cables": ["cable-usb", [/hdmi|displayport|display port|vga|dvi/, "hdmi"], [/adaptador|convertidor|hub|conversor|receptor/, "adaptador"], [/poder|dc\b/, "clavija"], [/patch|red\b/, "patch"]],
  "accesorios/soportes": ["base-portatil", [/herramienta|destornill/, "ponchadora"], [/guaya/, "cable-rollo"], [/morral|maletin|estuche|funda|bolso/, "morral"], [/limpi|alcohol|aire comprimido/, "limpieza"], [/soporte|brazo/, "soporte"], [/base/, "base-portatil"]],
  "accesorios/gamer": ["chasis", [/silla/, "silla"], [/ventilador|refriger|disipador/, "ventilador"], [/timon|volante|pedal/, "perilla"], [/control|joystick/, "botonera"], [/escritorio|mesa/, "escritorio"]],
  "impresion/impresoras": ["impresora"],
  "impresion/toner": ["toner", [/tambor|drum/, "rodillo"], [/polvillo|recarga/, "tinta-negra"]],
  "impresion/tinta": ["tinta", [/cartucho/, "cartucho"]],
  "impresion/repuestos": ["rodillo", [/resma/, "papel"], [/cabezal/, "cabezal"], [/chip/, "chip"], [/polvillo/, "tinta-negra"], [/caja|tanque|mantenimiento|almohadilla/, "cartucho"], [/cable/, "cable-rollo"], [/tarjeta|board/, "circuito"]],
  "impresion/escaneres": ["escaner"],
  "impresion/papel": ["papel"],
  "computadores/portatiles": ["portatil"],
  "computadores/escritorio": ["escritorio"],
  "computadores/todo-en-uno": ["todo-en-uno"],
  "computadores/monitores": ["monitor"],
  "computadores/tablets": ["tablet", [/lapiz|pencil/, "apuntador"]],
  "computadores/servidores": ["equipo-rack"],
  "computadores/celulares": ["celular", [/reloj|watch|band/, "reloj"], [/audifono|buds/, "audifonos"]],
  "video-sonido/televisores": ["televisor"],
  "video-sonido/proyectores": ["proyector", [/telon|pantalla/, "telon"], [/control|presentador/, "apuntador"]],
  "video-sonido/pantallas": ["televisor", [/controlador|decodificador|chassis/, "equipo-rack"], [/telon/, "telon"]],
  "video-sonido/sonido": ["parlante", [/diadema|audifono/, "audifonos"], [/amplificador|consola|mezclador/, "equipo-video"], [/cable/, "cable-usb"]],
  "video-sonido/microfonos": ["microfono"],
  "video-sonido/hdmi": ["hdmi", [/splitter|switch|extensor|matri|distribuidor|capturadora|transmisor|receptor|kvm/, "equipo-video"], [/convertidor|adaptador/, "adaptador"], [/control/, "apuntador"], [/tv ?box|chromecast|stick/, "equipo-video"]],
  "acceso/biometricos": ["biometrico", [/carcasa|cubierta/, "caja-paso"], [/^tarjeta/, "tarjeta"]],
  "acceso/cerraduras": ["cerradura", [/azul/, "boton-azul"], [/boton/, "boton"], [/bracket/, "soporte"]],
  "acceso/videoporteros": ["videoportero", [/telefono|auricular/, "telefono-ip"], [/fuente/, "fuente"]],
  "acceso/vehicular": ["motor-puerta", [/barrera|brazo|talanquera|articulacion|mastil/, "barrera"], [/control|transmisor|receptor/, "apuntador"], [/lampara|luz|semaforo/, "sirena"], [/sensor|foto/, "barrera-ir"], [/tarjeta|cuadro/, "tarjeta-control"], [/lector|antena/, "antena-sectorial"]],
  "acceso/torniquetes": ["torniquete", [/rayos|detector|arco/, "pieza"]],
  "acceso/tarjetas": ["tarjeta", [/film|ribbon|cinta/, "rollo-papel"], [/impresora/, "impresora"]],
  "acceso/accesorios": ["tarjeta-control", [/fuente/, "fuente"], [/boton/, "boton"], [/sensor|contacto/, "contacto"]],
  "alarmas/paneles": ["panel-alarma", [/alarma (de co|termica)|humo/, "detector-humo"], [/boton/, "boton"], [/llavero|control/, "apuntador"]],
  "alarmas/sensores": ["sensor", [/barrera/, "barrera-ir"], [/contacto|magnetico|puerta/, "contacto"], [/cable|cerca/, "cable-rollo"], [/humo|gas|calor|temperatura/, "detector-humo"], [/boton/, "boton"]],
  "alarmas/sirenas": ["sirena", [/cubierta|protector/, "cubierta"], [/estacion|boton/, "boton"]],
  "alarmas/cercas": ["cerca", [/panel|energizador/, "panel-alarma"]],
  "alarmas/casa": ["contacto", [/parlante|echo/, "parlante"], [/tomacorriente|enchufe/, "toma"], [/interruptor/, "interruptor"], [/termostato/, "perilla"], [/comunicador|controlador|panel/, "panel-alarma"], [/bombillo|luz|tira/, "bombillo"], [/movimiento/, "sensor"], [/cerradura/, "cerradura"], [/camara/, "camara-wifi"], [/hub|gateway|central/, "onu"]],
  "alarmas/accesorios": ["modulo", [/azul/, "boton-azul"], [/boton|estacion/, "boton"], [/cubierta|protector/, "cubierta"], [/bobina|cable/, "cable-rollo"], [/fuente|transformador/, "fuente"], [/teclado/, "panel-alarma"], [/bateria/, "bateria"], [/antena/, "antena"]],
  "incendio/paneles": ["panel-incendio"],
  "incendio/detectores": ["detector-humo"],
  "incendio/estaciones": ["estacion-manual", [/sirena|estrobo|luz/, "sirena"], [/caja/, "caja-paso"]],
  "incendio/accesorios": ["modulo", [/protector contra/, "protector"], [/anunciador|teclado|panel/, "panel-incendio"], [/auricular|telefono/, "telefono-ip"], [/cable/, "cable-rollo"], [/fuente|cargador/, "fuente"], [/gabinete|caja|cubierta|puerta/, "caja-paso"], [/tarjeta/, "tarjeta-control"], [/altavoz|bocina/, "bocina"], [/llave/, "clip"], [/iman|electroiman|reten/, "cerradura"], [/detector|sensor/, "detector-humo"], [/estacion/, "estacion-manual"], [/sirena|estrobo/, "sirena"], [/extintor|spray|aerosol|humo/, "limpieza"]],
  "energia/ups": ["ups", [/bateria/, "bateria"]],
  "energia/reguladores": ["multitoma", [/regulador|estabilizador|elevador/, "ups"]],
  "energia/baterias": ["bateria", [/cargador/, "cargador"]],
  "energia/fuentes": ["fuente", [/protector/, "protector"], [/adaptador|cargador/, "cargador"], [/convertidor/, "controlador"]],
  "energia/solar": ["panel-solar", [/controlador|inversor|microinversor/, "controlador"], [/bateria/, "bateria"], [/cable/, "cable-rollo"]],
  "energia/proteccion": ["protector"],
  "electrico/cables": ["cable-rollo", [/amarre/, "cinta"]],
  "electrico/tomas": ["toma", [/sensor/, "sensor"], [/clavija/, "clavija"], [/interruptor/, "interruptor"], [/multitoma|extension/, "multitoma"]],
  "electrico/tableros": ["breaker", [/^riel/, "canaleta"], [/tablero|caja/, "tablero"]],
  "electrico/tuberia": ["tubo", [/caja/, "caja-paso"], [/abrazadera|grapa/, "abrazadera"], [/tapa/, "toma-red"]],
  "electrico/canaletas": ["canaleta"],
  "electrico/iluminacion": ["bombillo", [/fotocelda/, "sensor"], [/reflector/, "panel-led"], [/tubo/, "tubo"], [/panel|incrusta/, "panel-led"], [/ventilador/, "ventilador"], [/emergencia/, "sirena"]],
  "electrico/fijacion": ["tornillo", [/pegante|limpiador/, "limpieza"], [/conector/, "conector-pines"], [/cinta/, "cinta"], [/abrazadera|grapa/, "abrazadera"], [/tuerca|arandela/, "tuerca"], [/pinza|alicate|cortafrio|ponchadora/, "ponchadora"]],
  "software/antivirus": ["programa"], "software/office": ["programa"], "software/windows": ["programa"], "software/servidores": ["programa"], "software/respaldo": ["programa"],
  "software/otros": ["programa", [/roller|rodillo/, "rodillo"]],
  "negocio/impresoras": ["impresora-recibos"],
  "negocio/lectores": ["lector"],
  "negocio/cajones": ["cajon", [/contadora|billetes/, "contadora"]],
  "negocio/equipos": ["pos"],
  "negocio/suministros": ["rollo-papel", [/impresora/, "impresora-recibos"], [/cabezal/, "cabezal"]],
  "radios/radios": ["radio", [/base|movil|repetidor|50 ?w|45 ?w|25 ?w/, "radio-movil"]],
  "radios/antenas": ["antena", [/corbata|amarre|cinta/, "cinta"], [/inserto|malla|sujetador/, "abrazadera"], [/adaptador|conector|conec/, "conector-coaxial"], [/cable|jumper|guia de onda|linea/, "cable-rollo"], [/parabolica|plato/, "antena-plato"], [/sector|panel/, "antena-sectorial"], [/protector|supresor/, "protector"], [/duplexer|filtro|cavidad|combinador|divisor|acoplador/, "equipo-video"], [/montaje|montura|soporte|kit|abrazadera|herraje/, "soporte"]],
  "radios/accesorios": ["radio", [/microfono|\bmic\b/, "microfono-bocina"], [/interface|programa/, "cable-usb"], [/funcion|registro/, "programa"], [/wattmetro|medidor/, "modulo"], [/boton/, "boton"], [/clip/, "clip"], [/cargador|multicargador/, "cargador-radio"], [/bateria/, "bateria-radio"], [/auricular|audifono|diadema/, "auricular-tubo"], [/bocina|altavoz/, "bocina"], [/cable|interfaz/, "cable-usb"], [/estuche|funda|arnes/, "morral"], [/antena/, "antena"], [/fuente/, "fuente"], [/software|licencia/, "programa"], [/modulo|tarjeta/, "circuito"], [/perilla/, "perilla"]],
  "radios/torres": ["torre", [/ancla|tornillo|perno|grillete|tensor|templador/, "tornillo"], [/cable|retenida/, "cable-rollo"], [/lampara|luz|baliza/, "sirena"], [/pararrayo|tierra|electrodo|varilla/, "protector"], [/abrazadera|soporte|brazo/, "abrazadera"]],
  "radios/senal": ["amplificador", [/antenna|antena/, "antena"]],
  "radios/gps": ["gps", [/altavoz|bocina/, "bocina"], [/sirena/, "sirena"], [/sensor/, "sensor"], [/cable/, "cable-rollo"]],
  "radios/repuestos": ["pieza", ...ELECTRONICA],
  "hogar/electro": ["electro", [/robot|aspiradora/, "aspiradora"], [/ventilador/, "ventilador"]],
  "hogar/otros": ["pieza", [/helice|dji/, "dron"], [/audio|dongle/, "adaptador"]],
}
// En estos tipos el nombre ya dice todo: una "base" o una "batería" es parte de lo que se vende ahí.
const SIN_COMUNES = new Set(["radios/repuestos", "radios/accesorios", "accesorios/soportes", "accesorios/cargadores", "redes/telefonia", "energia/ups", "impresion/toner", "impresion/tinta", "impresion/impresoras"])
const TINTAS = [[/negr|black/, "negra"], [/cyan|cian|azul/, "cian"], [/magenta/, "magenta"], [/amarill|yellow/, "amarilla"]]
const cual = (texto, reglas) => reglas.find(([dice]) => dice.test(texto))?.[1]

export function dibujoDe({ categoria, tipo, nombre }) {
  const [siempre, ...reglas] = POR_TIPO[`${categoria}/${tipo}`] ?? ["pieza"]
  const todo = plano(nombre)
  const [antes] = todo.split(/ (?:para|con|compatible|p\/)|[,(+]/)
  const inicio = antes.split(" ").slice(0, 2).join(" ")
  const comun = SIN_COMUNES.has(`${categoria}/${tipo}`) || siempre === "programa" ? undefined : cual(inicio, COMUNES)
  // En cámaras y repuestos el dato que las distingue puede ir más adelante: "Cámara IP de 4 MP, tipo domo".
  const adelante = categoria === "camaras" || tipo === "repuestos" ? cual(todo, reglas) : undefined
  const dibujo = cual(antes, reglas) ?? (comun === "cable-rollo" && YA_SON_CABLE.has(siempre) ? undefined : comun) ?? adelante ?? siempre
  const tinta = dibujo === "tinta" && cual(todo, TINTAS)
  return tinta ? `tinta-${tinta}` : dibujo
}

const SUELTAS = /^(de|del|y|e|o|en|vía)$/i

// El nombre del programa, en renglones cortos para la carátula de su caja: "Office Hogar 2021".
export function caratula(nombre) {
  const palabras = nombre.replace(/\(.*?\)|^pack \d+ de|\b(licencias?|virtual|suscripci[oó]n|de por vida)\b/gi, " ").split(/ - |[,/:]| para | con | \+ /)[0].split(/\s+/).filter((x) => x.length > 1 || /[\dA-Z]/.test(x))
  while (SUELTAS.test(palabras[0])) palabras.shift()
  const renglones = [""]
  for (const palabra of palabras) {
    const ultimo = renglones.at(-1)
    if (!ultimo) renglones[renglones.length - 1] = palabra
    else if (`${ultimo} ${palabra}`.length <= 11) renglones[renglones.length - 1] += ` ${palabra}`
    else if (renglones.length < 3) renglones.push(palabra)
    else break
  }
  if (SUELTAS.test(renglones.at(-1))) renglones.pop()
  return renglones.map((x, i) => {
    const limpio = x.replace(/ (de|y)$/i, "")
    const corto = limpio.length > 15 ? `${limpio.slice(0, 14)}.` : limpio
    return i ? corto : corto[0].toUpperCase() + corto.slice(1)
  })
}
