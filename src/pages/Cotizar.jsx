import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useOutletContext } from "react-router"
import { flushSync } from "react-dom"
import SEO from "../components/common/SEO"
import Ficha from "../components/cotizador/Ficha"
import Cantidad from "../components/cotizador/Cantidad"
import Dibujo from "../components/cotizador/Dibujo"
import FotoCategoria from "../components/cotizador/FotoCategoria"
import Guia from "../components/cotizador/Guia"
import GuiaImpresora from "../components/cotizador/GuiaImpresora"
import Pedir from "../components/cotizador/Pedir"
import Portada from "../components/cotizador/Portada"
import Producto from "../components/cotizador/Producto"
import Lupa from "../components/tienda/Lupa"
import useEncima, { useParametros } from "../hooks/useEncima"
import { GAMAS, GUIAS, nombreGama } from "../data/guias"
import { buscar, cargarCatalogo, categorias, CON_PRECIO, enMiles } from "../lib/catalogo"
import { hoja, leerLista } from "../lib/cotizacion"
import { CALIDADES, COLORES, juegoDe, nombreCalidad } from "../lib/impresoras"
import { agregar, agregarJuego, llegan } from "../lib/movimiento"

const POR_TANDA = 24
// Con la categoría recién abierta, la guía es la de este tipo.
const PRINCIPAL = { computadores: "portatiles", camaras: "wifi", impresion: "impresoras", redes: "wifi", energia: "ups" }
const tandas = new Map() // cuántos se habían mostrado en cada vista: al volver siguen ahí

// "Busca un producto": todo el catálogo, sin precio, y los pocos que lo tienen a la vista.
export default function Cotizar() {
  const renglones = useOutletContext()
  const [p, setParametros, listo] = useParametros()
  const [catalogo, setCatalogo] = useState(null)
  const [fallo, setFallo] = useState(false)
  const [recibida, setRecibida] = useState(null)
  const [ultimaCategoria, setUltimaCategoria] = useState("")
  const inicio = useRef(null)
  const { valor, ultimo, abrir, cerrar } = useEncima("ver")

  const c = categorias.some((x) => x.id === p.get("c")) ? p.get("c") : ""
  const t = p.get("t") ?? ""
  const m = p.get("m") ?? ""
  const q = p.get("q") ?? ""
  const g = p.get("g") ?? ""
  const i = p.get("i") ?? ""
  const ver = Number(valor) || valor
  const lista = p.get("lista")
  // La guía sale al entrar a la categoría o a un tipo que la tenga. Buscando, no: la persona ya sabe qué quiere.
  const guia = c && !q ? catalogo?.guiaDe[`${c}/${t || PRINCIPAL[c]}`] : undefined
  // Las tintas y el tóner se escogen por la impresora, no por el uso; "g" dice entonces si es genérico u original.
  const porImpresora = guia?.id === "consumibles"
  const u = porImpresora ? "" : (p.get("u") ?? "")

  const [escrito, setEscrito] = useState("")
  const buscado = useDeferredValue(q)

  const cargar = useCallback(() => {
    setFallo(false)
    cargarCatalogo().then(setCatalogo, () => setFallo(true))
  }, [])
  useEffect(cargar, [cargar])

  // cotizar.html se pinta sin saber los filtros; un aviso en <html> evita que la página salte (scripts/prerender.js).
  useLayoutEffect(() => {
    if (listo) delete document.documentElement.dataset.llega
  }, [listo])

  // "Atrás" también devuelve lo que decía el buscador. Lo que acaba de escribir la persona no se toca.
  const espera = useRef(null)
  useEffect(() => () => clearTimeout(espera.current), [])
  const enviado = useRef("")
  useEffect(() => {
    if (q === enviado.current) return
    enviado.current = q
    setEscrito(q)
  }, [q])

  // Lista que llega por WhatsApp (?lista=5496-2_3811-1): se abre en la hoja y la que había se puede recuperar.
  useEffect(() => {
    if (!lista || !catalogo) return
    const { encontrados, perdidos } = leerLista(lista, catalogo.porId)
    const antes = renglones
    if (encontrados.length) hoja.reemplazar(encontrados)
    setRecibida({ cuantos: encontrados.length, perdidos, antes: encontrados.length && antes.length ? antes : null })
    setParametros({}, { replace: true, preventScrollReset: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al llegar la lista, no cuando cambia la hoja
  }, [lista, catalogo])

  // Filtros: cambian la dirección para que "Atrás", compartir y recargar funcionen.
  const ir = useCallback(
    (cambios, { reemplazar = false, viewTransition = false, alInicio = false } = {}) => {
      clearTimeout(espera.current) // una búsqueda a medio escribir no pisa lo que la persona acaba de tocar
      setParametros(
        (antes) => {
          const nuevos = new URLSearchParams(antes)
          for (const [llave, valor] of Object.entries(cambios)) {
            if (valor) nuevos.set(llave, valor)
            else nuevos.delete(llave)
          }
          return nuevos
        },
        { replace: reemplazar, preventScrollReset: true, viewTransition },
      )
      if (alInicio && inicio.current && inicio.current.getBoundingClientRect().top < 0) inicio.current.scrollIntoView({ behavior: "instant" })
    },
    [setParametros],
  )
  // Lo que se tocó ya no está en la página: el foco pasa al título de lo que se abrió.
  const enfocar = useRef(false)
  useEffect(() => {
    if (!enfocar.current) return
    enfocar.current = false
    document.getElementById(c ? "resultados-titulo" : "categorias-titulo")?.focus({ preventScroll: true })
  }, [c, t, q, u, g])
  const alElegir = (e, cambios) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    enfocar.current = true
    setEscrito("")
    if (cambios.c) flushSync(() => setUltimaCategoria(cambios.c))
    ir({ q: "", m: "", t: "", u: "", g: "", i: "", ...cambios }, { viewTransition: true, alInicio: true })
  }
  // Escoger un filtro no mueve la página: lo que se tocó queda en el mismo punto de la pantalla, aunque arriba cambie algo.
  // Tampoco usa View Transition: mientras corre, tapa la página y se pierden los toques de quien va de afán.
  const tocado = useRef({})
  const antes = useRef(null)
  const listado = useRef(null)
  const alTocar = (e) => {
    const boton = e.target.closest("button, select")
    // Un doble toque escoge la opción; no la escoge y la quita.
    if (e.type === "click" && boton?.ariaPressed && boton === tocado.current.boton && e.timeStamp - tocado.current.hora < 300) return e.stopPropagation()
    tocado.current = { boton, hora: e.timeStamp }
  }
  const filtrar = (cambios) => {
    const { boton } = tocado.current
    antes.current = { boton, alto: boton?.getBoundingClientRect().top, tarjetas: new Set(listado.current?.children) }
    ir(cambios)
  }
  useLayoutEffect(() => {
    if (!antes.current) return
    const { boton, alto, tarjetas } = antes.current
    antes.current = null
    if (boton?.isConnected) window.scrollBy({ top: boton.getBoundingClientRect().top - alto, behavior: "instant" })
    llegan(listado.current, tarjetas)
  }, [c, t, m, u, g, i])

  const buscarTexto = (texto) => {
    if (texto.trim() === q) return
    clearTimeout(espera.current)
    enviado.current = texto.trim()
    // Se busca en todo el catálogo: dentro de una categoría parecería que no existe lo que está en otra.
    ir({ q: texto.trim(), c: "", t: "", m: "", u: "", g: "", i: "" }, { reemplazar: Boolean(q), alInicio: true })
  }
  const alEscribir = (texto) => {
    setEscrito(texto)
    clearTimeout(espera.current)
    espera.current = setTimeout(() => buscarTexto(texto), 180)
  }

  // Abrir una ficha no espera ni pierde lo que se estaba escribiendo: se busca al cerrarla.
  const alAbrir = (id) => {
    clearTimeout(espera.current)
    abrir(id)
  }
  const alCerrarFicha = () => {
    cerrar()
    if (escrito.trim() !== q) espera.current = setTimeout(() => buscarTexto(escrito), 400)
  }

  const hallado = useMemo(() => {
    if (!catalogo) return null
    return buscado ? buscar(catalogo.lista, buscado) : { productos: catalogo.lista, corregida: null, parcial: false }
  }, [catalogo, buscado])

  const categoria = categorias.find((x) => x.id === c)
  const enPortada = !c && !q
  const impresora = porImpresora ? catalogo.impresoras.find((x) => x.id === i && x.clase === t) : undefined
  const nivel = porImpresora ? (impresora ? CALIDADES.indexOf(g) + 1 : 0) : guia?.porUso && !u ? 0 : GAMAS.findIndex(([id]) => id === g) + 1
  const vista = useMemo(() => {
    if (!hallado) return null
    const enCategoria = c ? hallado.productos.filter((x) => x.categoria === c) : hallado.productos
    const leSirve = (x) => x.sirve?.some((n) => impresora.familias.includes(n))
    const sirve = porImpresora ? (x) => leSirve(x) && (!nivel || x.calidad === nivel) : (x) => x.guia?.id === guia.id && (!u || x.usos.includes(u)) && (!nivel || x.gama === nivel)
    const enTipo = (t ? enCategoria.filter((x) => x.tipo === t) : enCategoria).filter((x) => !impresora || leSirve(x))
    let elegidos = guia && (u || nivel) ? enTipo.filter(sirve) : enTipo
    // Para una impresora, por calidad y por color: el juego completo queda seguido.
    if (impresora) elegidos = [...elegidos].sort((a, b) => (a.calidad || 3) - (b.calidad || 3) || COLORES.indexOf(a.color) - COLORES.indexOf(b.color) || a.orden - b.orden)
    // Cuántos hay de cada uso y de cada gama, para no ofrecer lo que no hay: "estudiar|2", y "|2" para cualquier uso.
    const cuantos = new Map()
    if (impresora) for (const x of enTipo) cuantos.set(`|${x.calidad}`, (cuantos.get(`|${x.calidad}`) ?? 0) + 1)
    else if (guia) for (const x of enTipo) if (x.guia?.id === guia.id && x.gama) for (const uso of ["", ...x.usos]) for (const n of [0, x.gama]) cuantos.set(`${uso}|${n}`, (cuantos.get(`${uso}|${n}`) ?? 0) + 1)
    const porTipo = new Map()
    for (const x of enCategoria) if (!guia || !(u || nivel || impresora) || (porImpresora ? x.tipo !== t : x.guia?.id !== guia.id) || sirve(x)) porTipo.set(x.tipo, (porTipo.get(x.tipo) ?? 0) + 1)
    const contar = (productos, llave) => productos.reduce((n, x) => (x[llave] ? n.set(x[llave], (n.get(x[llave]) ?? 0) + 1) : n), new Map())
    return {
      cuantos,
      juego: impresora ? juegoDe(enTipo, nivel || (cuantos.get("|1") ? 1 : 2)) : null,
      productos: m ? elegidos.filter((x) => x.marca === m) : elegidos,
      marcas: [...contar(elegidos, "marca")].sort((a, b) => a[0].localeCompare(b[0], "es")),
      porTipo,
      porCategoria: contar(hallado.productos, "categoria"),
    }
  }, [hallado, guia, porImpresora, impresora, c, t, m, u, nivel])

  // Cuántos se muestran: vuelve a una tanda cuando cambia lo que se busca.
  const llave = `${c}|${t}|${m}|${buscado}|${u}|${g}|${i}`
  const [, setTanda] = useState(0)
  const cuantos = tandas.get(llave) ?? POR_TANDA

  const enLaHoja = useMemo(() => new Map(renglones.map((r) => [r.id, r])), [renglones])
  const abierto = catalogo && ver ? catalogo.porId.get(ver)?.producto : null
  // Uno más económico para lo mismo: del uso que la persona escogió o, si no, del primero que tenga.
  const menor = useMemo(() => {
    if (!(abierto?.gama > 1)) return null
    for (let n = abierto.gama - 1; n > 0; n--)
      for (const uso of [...abierto.usos].sort((a, b) => (b === u) - (a === u)))
        if (catalogo.lista.some((x) => x.categoria === abierto.categoria && x.tipo === abierto.tipo && x.gama === n && x.usos.includes(uso))) return { nivel: n, uso }
    return null
  }, [abierto, catalogo, u])
  const verMenor = menor && { c: abierto.categoria, t: abierto.tipo, u: menor.uso, g: GAMAS[menor.nivel - 1][0] }
  const verConsumible = abierto?.impresora && { c: "impresion", t: abierto.impresora.clase, i: abierto.impresora.id }
  const titulo = q ? `Resultados para «${q}»` : (categoria?.nombre ?? "")

  return (
    <>
      <SEO
        title="Busca un producto y arma tu cotización | Ingecotol Ltda"
        description="Escoge cámaras, redes, computadores, sonido, UPS y material eléctrico, arma tu lista y envíala por WhatsApp. Te respondemos con precios. Ibagué, Tolima."
        ruta="/tienda/cotizar"
      />
      <main>
        <h1 tabIndex={-1} className="sr-only">
          Busca un producto
        </h1>
        <div className="cotiza-titulo" data-corto={!enPortada || undefined}>
          <p style={{ viewTransitionName: enPortada ? "zona-titulo-cotizar" : "none" }}>Agrega a tu hoja lo que necesitas y envíala por WhatsApp: te respondemos con precios y existencias. Pedirla no te compromete a comprar.</p>
        </div>

        <search className="cotiza-buscador">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              buscarTexto(escrito)
              if (matchMedia("(pointer: coarse)").matches) e.currentTarget.querySelector("input").blur(), inicio.current.focus({ preventScroll: true }) // guarda el teclado del celular
            }}
          >
            <Lupa />
            <input
              type="search"
              value={escrito}
              onChange={(e) => alEscribir(e.target.value)}
              placeholder="Cámara, tóner, referencia…"
              aria-label="Buscar productos"
              autoComplete="off"
              enterKeyHint="search"
            />
            {escrito && (
              <button type="button" onClick={() => alEscribir("")} aria-label="Borrar la búsqueda">
                <span aria-hidden="true">×</span>
              </button>
            )}
          </form>
        </search>

        <div className="cotiza-mesa" ref={inicio} tabIndex={-1} onClickCapture={alTocar} onChangeCapture={alTocar}>
            {lista && !recibida && !fallo && (
              <p className="cotiza-recibida" role="status">
                Abriendo la lista…
              </p>
            )}
            {recibida && (
              <p className="cotiza-recibida" role="status">
                {recibida.cuantos ? `Abriste una lista de ${recibida.cuantos} ${recibida.cuantos === 1 ? "producto" : "productos"}.` : "Esa lista ya no se puede abrir."}
                {recibida.perdidos > 0 && recibida.cuantos > 0 && ` ${recibida.perdidos} ya no ${recibida.perdidos === 1 ? "está" : "están"} en el catálogo.`}{" "}
                {recibida.antes && (
                  <button
                    type="button"
                    onClick={() => {
                      hoja.reemplazar(recibida.antes)
                      setRecibida(null)
                    }}
                  >
                    Volver a la que tenías
                  </button>
                )}
              </p>
            )}

            {fallo && !catalogo && (
              <p className="cotiza-recibida" role="alert">
                No se pudo abrir el catálogo. Revisa tu conexión.{" "}
                <button type="button" onClick={() => window.location.reload()}>
                  Intentar de nuevo
                </button>
              </p>
            )}

            {enPortada ? (
              <Portada alElegir={alElegir} ultima={ultimaCategoria} />
            ) : (
              <section aria-labelledby="resultados-titulo" style={{ viewTransitionName: zona("resultados", q || c) }}>
                <p className="cotiza-ruta">
                  <a href="/tienda/cotizar" onClick={(e) => alElegir(e, { c: "" })}>
                    Todas las categorías
                  </a>
                </p>
                <div className="cotiza-cabeza">
                  {categoria && !q && c !== CON_PRECIO && <FotoCategoria id={c} viaja />}
                  <h2 id="resultados-titulo" tabIndex={-1}>{titulo}</h2>
                </div>

                {!vista && !fallo && (
                  <p className="cotiza-cargando" role="status">
                    Abriendo el catálogo…
                  </p>
                )}
                {vista && (
                  <>
                    <div className="cotiza-filtros">
                      {q && !c && vista.porCategoria.size > 1 && (
                        <Fichas nombre="Categoría" elegida={c} alElegir={(id) => filtrar({ c: id, t: "", m: "" })} opciones={categorias.filter((x) => vista.porCategoria.has(x.id)).map((x) => [x.id, x.nombre, vista.porCategoria.get(x.id)]).sort((a, b) => b[2] - a[2])} />
                      )}
                      {categoria && (q || categoria.tipos.length > 0) && (
                        <Fichas
                          nombre="Tipo"
                          elegida={t}
                          alElegir={(id) => filtrar({ t: id, m: "", i: "", ...((porImpresora || catalogo.guiaDe[`${c}/${id || PRINCIPAL[c]}`]?.id !== guia?.id) && { u: "", g: "" }) })}
                          opciones={categoria.tipos.filter(([id]) => vista.porTipo.has(id)).map(([id, nombre]) => [id, nombre, vista.porTipo.get(id)])}
                          quitar={q ? { texto: `Solo en ${categoria.nombre}`, accion: () => filtrar({ c: "", t: "", m: "" }) } : null}
                        />
                      )}
                      {porImpresora ? (
                        <GuiaImpresora impresoras={catalogo.impresoras} impresora={impresora} clase={t} calidad={nivel} cuantos={vista.cuantos} alElegir={(cambios) => filtrar({ ...cambios, m: "" })} />
                      ) : (
                        guia && <Guia guia={guia} uso={u} nivel={nivel} cuantos={vista.cuantos} alElegir={(cambios) => filtrar({ ...cambios, m: "" })} />
                      )}
                      {((vista.marcas.length > 1 && !porImpresora) || m) && (
                        <label className="cotiza-marca">
                          Marca
                          <select value={m} onChange={(e) => filtrar({ m: e.target.value })}>
                            <option value="">Todas</option>
                            {vista.marcas.map(([marca, n]) => (
                              <option key={marca} value={marca}>
                                {marca} ({n})
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>

                    <p className="cotiza-cuenta" role="status" hidden={!vista.productos.length}>
                      {hallado.parcial
                        ? "No hay nada con todas esas palabras. Esto es lo más parecido:"
                        : vista.productos.length === 1
                          ? "1 producto"
                          : `${enMiles(vista.productos.length)} productos`}
                      {hallado.corregida && !hallado.parcial && ` con «${hallado.corregida.a}» en lugar de «${hallado.corregida.de}»`}
                      {(u || nivel > 0 || impresora) && (
                        <button type="button" onClick={() => filtrar({ u: "", g: "", i: "", m: "" })}>
                          Ver todos
                        </button>
                      )}
                    </p>

                    {guia && !porImpresora && nivel > 0 && vista.productos.length > 0 && <SinModelo dibujo={guia.id} {...sinModelo(guia, t, u, nivel)} categoria={guia.id === "tablets" ? "tablets" : c} renglones={enLaHoja} />}
                    {vista.juego && !m && <Juego {...vista.juego} calidad={nombreCalidad(t, vista.juego.productos[0].calidad)} dibujo={t} renglones={enLaHoja} />}
                    {impresora && !vista.juego && nivel > 0 && vista.productos.length > 1 && (
                      <SinModelo dibujo={t} id={`x-${t}-${impresora.id}-${nivel}`} nombre={`${t === "toner" ? "Tóner" : "Tinta"} ${nombreCalidad(t, nivel).toLowerCase()} para ${impresora.nombre}`} categoria={t} renglones={enLaHoja} />
                    )}

                    {q && (hallado.parcial || hallado.corregida) && vista.productos.length > 0 && <Pedir q={q} />}

                    {vista.productos.length > 0 ? (
                      <ul className="cotiza-productos" ref={listado} style={{ viewTransitionName: zona("lista", llave) }}>
                        {vista.productos.slice(0, cuantos).map((producto, i) => (
                          <Producto key={producto.id} producto={producto} enHoja={enLaHoja.get(producto.id)} alAbrir={alAbrir} primero={i < 4} viaja={ultimo === String(producto.id) && !ver} uso={u} />
                        ))}
                      </ul>
                    ) : (
                      <SinResultados q={q} filtrado={Boolean(c || t || m)} alQuitar={() => filtrar(q ? { c: "", t: "", m: "" } : { t: "", m: "", u: "", g: "", i: "" })} />
                    )}

                    {vista.productos.length > cuantos && (
                      <div className="cotiza-mas">
                        <button type="button" onClick={() => setTanda(tandas.set(llave, cuantos + POR_TANDA).get(llave))}>
                          Ver más productos
                        </button>
                        <p>
                          Vas en {enMiles(cuantos)} de {enMiles(vista.productos.length)}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
        </div>
      </main>

      {ver && !catalogo && !fallo && (
        <div className="cotiza-fondo">
          <p className="cotiza-abriendo" role="status">
            Abriendo el producto…
          </p>
        </div>
      )}
      {abierto && <Ficha producto={abierto} renglones={renglones} alCerrar={alCerrarFicha} uso={u} consumible={verConsumible && { enlace: `/tienda/cotizar?${new URLSearchParams(verConsumible)}`, alIr: (e) => alElegir(e, { ver: "", ...verConsumible }) }} menor={menor && { ...menor, enlace: `/tienda/cotizar?${new URLSearchParams(verMenor)}`, alIr: (e) => alElegir(e, { ver: "", ...verMenor }) }} />}
    </>
  )
}

// Cada zona lleva el nombre de lo que muestra: si cambia, lo viejo sale antes de que entre lo nuevo y nunca se leen encimados.
const zona = (clase, que) => `zona-${clase}-${que.replace(/[^a-z0-9]+/gi, "_")}`

function Fichas({ nombre, opciones, elegida, alElegir, quitar }) {
  // En celular la fila se desliza: lo escogido no puede quedar por fuera.
  const fila = useRef(null)
  useEffect(() => {
    const caja = fila.current
    const puesta = caja.querySelector('[aria-pressed="true"]')?.getBoundingClientRect()
    if (puesta && puesta.right > caja.getBoundingClientRect().right) caja.scrollLeft += puesta.left - caja.getBoundingClientRect().left - 48
  }, [elegida])
  return (
    <div className="cotiza-fichas" role="group" aria-label={nombre} ref={fila}>
      {quitar && (
        <button type="button" data-quitar onClick={quitar.accion}>
          {quitar.texto} <span aria-hidden="true">×</span>
          <span className="sr-only">, quitar este filtro</span>
        </button>
      )}
      {opciones.map(([id, texto, n]) => (
        <button key={id} type="button" aria-pressed={elegida === id} onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })} onClick={() => alElegir(elegida === id ? "" : id)}>
          {texto} <small>{enMiles(n)}</small>
        </button>
      ))}
    </div>
  )
}

// Con el uso y la gama, o con la impresora, ya se puede cotizar: el modelo lo propone Ingecotol.
const sinModelo = (guia, tipo, uso, nivel) => {
  const { uno, usos } = GUIAS[guia.id]
  return { id: `x-${guia.id}-${tipo}-${uso}-${nivel}`, nombre: [uno[tipo] ?? uno[""], usos[uso]?.para].filter(Boolean).join(" ") + `, ${nombreGama(nivel).toLowerCase()}` }
}

function SinModelo({ id, nombre, dibujo, categoria, renglones }) {
  const puesto = renglones.get(id)
  return (
    <div className="cotiza-sin-modelo" data-producto={id}>
      <span data-foto>
        <Dibujo categoria={dibujo} />
      </span>
      <p>
        <b>¿No sabes cuál escoger?</b> Agrega «{nombre}» y te proponemos el modelo.
      </p>
      <div>
        {puesto ? (
          <Cantidad id={id} cantidad={puesto.cantidad} nombre={nombre} />
        ) : (
          <button type="button" className="cotiza-agregar" onClick={(e) => agregar(e, { id, nombre, marca: "", ref: "", categoria, elegir: true })}>
            Agregar sin escoger modelo
          </button>
        )}
      </div>
    </div>
  )
}

// Todos los colores que usa la impresora, uno de cada uno.
function Juego({ colores, productos, calidad, dibujo, renglones }) {
  const caja = useRef(null)
  const faltan = productos.filter((p) => !renglones.has(p.id))
  return (
    <div className="cotiza-sin-modelo" ref={caja} tabIndex={-1}>
      <span>
        <Dibujo categoria={dibujo} />
      </span>
      <p role="status">
        {faltan.length ? (
          <>
            <b>¿Vas a cambiar todos los colores?</b> Agrega de una vez {colores}, en calidad {calidad.toLowerCase()}.
          </>
        ) : (
          <>
            <b>Ya están en tu hoja:</b> {colores}, en calidad {calidad.toLowerCase()}.
          </>
        )}
      </p>
      {faltan.length > 0 && (
        <div>
          <button
            type="button"
            className="cotiza-agregar"
            onClick={() => {
              agregarJuego(faltan)
              caja.current.focus({ preventScroll: true })
            }}
          >
            {faltan.length === productos.length ? `Agregar los ${productos.length}` : faltan.length === 1 ? "Agregar el que falta" : `Agregar los ${faltan.length} que faltan`}
          </button>
        </div>
      )}
    </div>
  )
}

function SinResultados({ q, filtrado, alQuitar }) {
  return (
    <div className="cotiza-vacio">
      {q ? <Pedir q={q} solo /> : <p>No hay productos con esos filtros.</p>}
      {filtrado && (
        <button type="button" onClick={alQuitar}>
          Quitar los filtros
        </button>
      )}
    </div>
  )
}
