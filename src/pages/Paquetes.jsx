import { useState } from "react"
import { Link, useOutletContext } from "react-router"
import Imagen from "../components/common/Imagen"
import SEO from "../components/common/SEO"
import Llevas from "../components/paquetes/Llevas"
import Plano from "../components/paquetes/Plano"
import Cifra from "../components/tienda/Cifra"
import { enPesos } from "../data/conPrecio"
import { camaras, corriente, lugares, memorias } from "../data/paquetes"
import useAviso from "../hooks/useAviso"
import { useParametros } from "../hooks/useEncima"
import { esInstalada, hoja, unir } from "../lib/cotizacion"
import { agregarPaquete, destacar } from "../lib/movimiento"
import { camarasEn, cuantas, dePaquete, deLaHoja, paqueteIgual, precioDePaquete, renglonesDe, sumar, unidades } from "../lib/paquete"

const CON_GRABADOR = "Cámaras cableadas con grabador, instaladas"
const enPalabras = ({ camaras, memorias, de }) => `${camaras}, ${memorias}${de}`

// Lo que se escogió en cada lugar, mientras la página esté abierta: ir al catálogo y volver no lo borra.
const recordado = new Map()

// "Paquetes instalados": se escoge el lugar, uno de sus paquetes fijos y, si hace falta, se ajusta sobre el plano.
export default function Paquetes() {
  const renglones = useOutletContext()
  const [p, setParametros] = useParametros()
  const enHoja = renglones.filter(esInstalada)
  const lugar = lugares.find((l) => l.id === p.get("l")) ?? lugares.find((l) => l.id === enHoja[0]?.plano) ?? lugares[0]
  const [, repintar] = useState(0)
  const estado = recordado.get(lugar.id) ?? deLaHoja(lugar, enHoja) ?? dePaquete(lugar.paquetes.find((x) => x.porque))
  const tocar = (id) => poner({ puntos: estado.puntos.includes(id) ? estado.puntos.filter((x) => x !== id) : [...estado.puntos, id] })

  const mios = renglonesDe(lugar, estado)
  const total = sumar(mios)
  const escogido = paqueteIgual(lugar, estado)
  const firma = (lista) => lista.map((r) => `${r.id}-${r.cantidad}`).join()
  const igual = mios.length > 0 && enHoja.every((r) => r.plano === lugar.id) && firma(enHoja) === firma(mios)
  // Lo que ya está en la hoja sigue al plano: lo que se ve es lo que se envía, sin otro botón para actualizar.
  // "sigue" guarda ese lazo mientras el plano queda sin cámaras, por ejemplo al pasar la única de un cuarto a otro.
  const poner = (cambios) => {
    const nuevo = { ...estado, ...cambios }
    nuevo.lejos = Math.min(nuevo.lejos, camarasEn(lugar, nuevo.puntos, "interior").length)
    const sigue = igual || (estado.sigue && !enHoja.length)
    nuevo.sigue = sigue && !nuevo.puntos.length
    recordado.set(lugar.id, nuevo)
    if (sigue) {
      const nuevos = renglonesDe(lugar, nuevo)
      hoja.paquete(nuevos)
      requestAnimationFrame(() => nuevos.forEach((r) => destacar(r.id)))
    }
    repintar((n) => n + 1)
  }
  const dentro = camarasEn(lugar, estado.puntos, "interior")
  const lleva = mios.length ? unidades(lugar, estado) : null
  const n = estado.puntos.length
  const aviso = useAviso(lleva ? `${enPalabras(lleva)}, ${enPesos(total)}` : "Sin cámaras")
  const pidioGrabador = renglones.some((r) => r.nombre === CON_GRABADOR)

  return (
    <>
      <SEO
        title="Cámaras de seguridad instaladas en Ibagué, con precio | Ingecotol Ltda"
        description="Paquetes de cámaras wifi para apartamento, casa o negocio, con la instalación incluida y el precio a la vista. Escoge en el plano y pídelo por WhatsApp. Ibagué, Tolima."
        ruta="/tienda/paquetes"
      />
      <main>
        <h1 tabIndex={-1} className="sr-only">
          Paquetes instalados
        </h1>
        <div className="cotiza-titulo paquetes-cabeza">
          <p style={{ viewTransitionName: "zona-titulo-paquetes" }}>Cámaras de seguridad puestas y funcionando en tu celular. El precio trae la cámara, la instalación en Ibagué y el IVA.</p>
          <div className="paquetes-lugares" role="group" aria-label="¿Dónde las necesitas?">
            {lugares.map(({ id, nombre }) => (
              <button key={id} type="button" aria-pressed={id === lugar.id} onClick={() => id !== lugar.id && setParametros({ l: id }, { preventScrollReset: true, viewTransition: true })}>
                {nombre}
              </button>
            ))}
          </div>

          <div className="paquetes-escoger">
            <Plano key={lugar.id} lugar={lugar} puestas={estado.puntos} interior={estado.interior} exterior={estado.exterior} alTocar={tocar} />
            <div style={{ viewTransitionName: `zona-lista-${lugar.id}` }}>
              <fieldset className="paquetes-lista">
                <legend className="sr-only">Paquetes para {lugar.nombre.toLowerCase()}</legend>
                {lugar.paquetes.map((paquete) => (
                  <label key={paquete.id}>
                    <input type="radio" name="paquete" checked={escogido === paquete} onChange={() => poner(dePaquete(paquete))} />
                    <span>
                      <b>{paquete.nombre}</b>
                      <span>{enPalabras(unidades(lugar, paquete))}</span>
                      {paquete.porque && <span className="paquetes-porque">El que recomendamos. {paquete.porque}</span>}
                    </span>
                    <b>{enPesos(precioDePaquete(lugar, paquete))}</b>
                  </label>
                ))}
              </fieldset>
              <p className="paquetes-medida" data-escogido={(!escogido && mios.length > 0) || undefined}>
                {escogido || !mios.length ? (
                  igual ? "Ya está en tu hoja. Si cambias algo aquí, se actualiza sola." : "Toca el plano para poner o quitar cámaras."
                ) : (
                  <>
                    <b>A tu medida,</b> para {unir(lugar.puntos.filter((x) => estado.puntos.includes(x.id)).map((x) => x.nombre))}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="cotiza-mesa">
          {lleva && <Llevas key={lugar.id} lugar={lugar} estado={estado} renglones={mios} />}

          <section className="ajustes" aria-labelledby="ajustes-titulo">
            <h2 id="ajustes-titulo">Ajústalo a tu gusto</h2>
            {["interior", "exterior"].map((donde) => {
              const aqui = camarasEn(lugar, estado.puntos, donde)
              if (!aqui.length) return null
              return (
                <fieldset key={donde} className="ajustes-camaras">
                  <legend>
                    {cuantas(aqui.length)} de {donde} <span>para {unir(aqui.map((x) => x.nombre))}</span>
                  </legend>
                  <div>
                    {camaras
                      .filter((c) => c.donde === donde)
                      .map((c) => ({ ...c, vale: c.precio + memorias.find((m) => m.id === estado.memoria).mas }))
                      .map((c) => (
                        <label key={c.id} data-camara={c.id}>
                          <input type="radio" name={donde} checked={estado[donde] === c.id} onChange={() => poner({ [donde]: c.id })} />
                          <Imagen nombre={c.foto} sizes="(min-width: 700px) 11rem, 5.5rem" alt="" fetchPriority="low" />
                          <span className="ajustes-datos">
                            <b>{c.nombre}</b>
                            <span className="ajustes-ideal">{c.recomendada ? "La que recomendamos. " : ""}{c.ideal}</span>
                            {c.datos.map((d) => (
                              <span key={d}>{d}</span>
                            ))}
                          </span>
                          <span className="cotiza-precio">
                            {enPesos(c.vale)} <small>{aqui.length > 1 ? "cada una, instalada" : "instalada"}</small>
                            {aqui.length > 1 && (
                              <small className="ajustes-cuenta">
                                Las {aqui.length}: {enPesos(c.vale * aqui.length)}
                              </small>
                            )}
                          </span>
                        </label>
                      ))}
                  </div>
                </fieldset>
              )
            })}

            <fieldset className="ajustes-memoria">
              <legend>
                {n > 0 && estado.memoria !== "a" ? (
                  <>
                    {n === 1 ? "1 memoria" : `${n} memorias`} para grabar, <span>{n === 1 ? "en la cámara" : "una en cada cámara"}</span>
                  </>
                ) : (
                  "Memoria para grabar"
                )}
              </legend>
              <div>
                {memorias.map((m) => (
                  <label key={m.id}>
                    <input type="radio" name="memoria" checked={estado.memoria === m.id} onChange={() => poner({ memoria: m.id })} />
                    <span>
                      <b>{m.nombre}</b> {m.mas > 0 && <span>+ {enPesos(m.mas)} por cámara</span>}
                      {m.mas > 0 && n > 1 && (
                        <span className="ajustes-cuenta">
                          Las {n}: {enPesos(m.mas * n)}
                        </span>
                      )}
                    </span>
                    <span>{m.texto}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {dentro.length > 0 && (
              <div className="ajustes-toma">
                <div>
                  <h3 id="toma-titulo">¿La toma de corriente queda lejos?</h3>
                  <p>
                    El precio cubre hasta 3 metros. Si alguna cámara de interior queda entre 3 y 5 metros, llevamos la corriente con canaleta: {enPesos(corriente.precio)} por cámara. Una toma nueva se cotiza aparte.
                  </p>
                </div>
                <div className="cotiza-cantidad" role="group" aria-labelledby="toma-titulo">
                  <button type="button" aria-disabled={!estado.lejos} onClick={() => estado.lejos && poner({ lejos: estado.lejos - 1 })} aria-label="Una cámara menos con la toma lejos">
                    <span aria-hidden="true">−</span>
                  </button>
                  <output aria-live="polite">
                    <Cifra valor={estado.lejos} />
                    <span className="sr-only"> cámaras con la toma lejos</span>
                  </output>
                  <button type="button" aria-disabled={estado.lejos >= dentro.length} onClick={() => estado.lejos < dentro.length && poner({ lejos: estado.lejos + 1 })} aria-label="Una cámara más con la toma lejos">
                    <span aria-hidden="true">+</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="paquetes-claro" aria-labelledby="incluye-titulo">
            <h2 id="incluye-titulo">Qué incluye</h2>
            <div>
              <div>
                <h3>Va en el precio</h3>
                <ul>
                  <li>La cámara nueva, con garantía de fábrica</li>
                  <li>La instalación y la configuración en tu celular</li>
                  <li>Canaleta y fijación, hasta 3 metros de la toma</li>
                </ul>
              </div>
              <div>
                <h3>Lo pones tú</h3>
                <ul>
                  <li>
                    Wifi que llegue bien a cada cámara. ¿No llega?{" "}
                    <Link to="/tienda/cotizar?c=redes&t=wifi" viewTransition>
                      Agrega un router o un repetidor
                    </Link>
                  </li>
                  <li>Una toma de corriente cerca</li>
                </ul>
              </div>
              <div>
                <h3>Va aparte</h3>
                <ul>
                  <li>La grabación en la nube, si la quieres: se le paga a la marca</li>
                  <li>La instalación fuera de Ibagué: te confirmamos el valor</li>
                </ul>
              </div>
            </div>
            <p className="cotiza-pequeno">Los planos son de ejemplo y las fotos, de referencia. Antes de agendar la instalación te confirmamos que haya existencias.</p>
          </section>

          <section className="paquetes-grande" aria-labelledby="grande-titulo">
            <div>
              <h2 id="grande-titulo">¿Más de cuatro cámaras, o un colegio?</h2>
              <p>Ahí conviene cablearlas a un grabador. Cada sede es distinta: lo agregas a tu hoja y te enviamos el precio.</p>
            </div>
            {pidioGrabador ? (
              <p role="status">Listo, quedó en tu hoja.</p>
            ) : (
              <button
                type="button"
                className="cotiza-agregar"
                onClick={() => {
                  const id = hoja.escribir(CON_GRABADOR)
                  requestAnimationFrame(() => destacar(id))
                }}
              >
                Cotizar con grabador
              </button>
            )}
          </section>
        </div>

        <div className="ajustes-total" data-igual={igual || undefined}>
          <p>
            {lleva ? (
              <>
                {lleva.camaras}, {lleva.memorias}
                <span>{lleva.de}</span>
              </>
            ) : (
              "Pon una cámara en el plano"
            )}
          </p>
          <b>
            <Cifra valor={total}>{enPesos(total)}</Cifra>
          </b>
          <span className="sr-only" role="status">
            {aviso}
          </span>
          <button type="button" className="cotiza-agregar" aria-disabled={igual || !mios.length} onClick={() => !igual && mios.length && agregarPaquete(mios, () => hoja.paquete(mios))}>
            {igual ? "Está en tu hoja" : enHoja.length ? "Cambiar por este" : "Agregar a tu hoja"}
          </button>
        </div>
      </main>
    </>
  )
}
