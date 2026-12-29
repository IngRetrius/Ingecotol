import { useState } from "react"
import { Link, useOutletContext } from "react-router"
import SEO from "../components/common/SEO"
import Llevas from "../components/paquetes/Llevas"
import Plano from "../components/paquetes/Plano"
import Cifra from "../components/tienda/Cifra"
import { enPesos } from "../data/conPrecio"
import { corriente, lugares } from "../data/paquetes"
import useAviso from "../hooks/useAviso"
import { useParametros } from "../hooks/useEncima"
import { enlaceWhatsApp, esInstalada, hoja, mensaje, unir } from "../lib/cotizacion"
import { agregarPaquete, destacar } from "../lib/movimiento"
import { camarasEn, cuantas, dePaquete, deLaHoja, paqueteIgual, precioDePaquete, renglonesDe, sumar, unidades } from "../lib/paquete"

const SIN_DATOS = { nombre: "", entidad: "", ciudad: "", nota: "" }
const CON_GRABADOR = enlaceWhatsApp("Hola. Vengo de la página web. Necesito más de cuatro cámaras, cableadas a un grabador. ¿Me cotizan?")
const enCorto = (lugar, paquete) => `${cuantas(paquete.puntos.length)} y ${unidades(lugar, paquete).memorias}${unidades(lugar, paquete).de}`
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
  const lleva = mios.length ? unidades(lugar, estado) : null
  const aviso = useAviso(lleva ? `${enPalabras(lleva)}, ${enPesos(total)}` : "Sin cámaras")
  // Con la hoja vacía se pide de una vez por WhatsApp. Si ya hay algo en ella, todo sale junto desde la hoja.
  const directo = !renglones.length
  const agregar = () => !igual && mios.length && agregarPaquete(mios, () => hoja.paquete(mios))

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
          <p style={{ viewTransitionName: "zona-titulo-paquetes" }}>Cámaras puestas y funcionando en tu celular. Instalación en Ibagué e IVA incluidos.</p>
          <div className="paquetes-lugares" role="group" aria-label="¿Dónde las necesitas?">
            {lugares.map(({ id, nombre }) => (
              <button key={id} type="button" aria-pressed={id === lugar.id} onClick={() => id !== lugar.id && setParametros({ l: id }, { preventScrollReset: true, viewTransition: true })}>
                {nombre}
              </button>
            ))}
          </div>

          <div className="paquetes-escoger">
            <div>
              <Plano key={lugar.id} lugar={lugar} puestas={estado.puntos} interior={estado.interior} exterior={estado.exterior} alTocar={tocar} />
              <p className="paquetes-pista">Toca el plano para poner o quitar cámaras.</p>
            </div>
            <div style={{ viewTransitionName: `zona-lista-${lugar.id}` }}>
              <fieldset className="paquetes-lista">
                <legend className="sr-only">Paquetes para {lugar.nombre.toLowerCase()}</legend>
                {lugar.paquetes.map((paquete) => (
                  <label key={paquete.id}>
                    <input type="radio" name="paquete" checked={escogido === paquete} onChange={() => poner(dePaquete(paquete))} />
                    <span>
                      <b>{paquete.nombre}</b>
                      <span>{enCorto(lugar, paquete)}</span>
                      {paquete.porque && <span className="paquetes-porque">El que recomendamos</span>}
                    </span>
                    <b>{enPesos(precioDePaquete(lugar, paquete))}</b>
                  </label>
                ))}
              </fieldset>
              {!escogido && mios.length > 0 && (
                <p className="paquetes-medida">
                  <b>A tu medida,</b> para {unir(lugar.puntos.filter((x) => estado.puntos.includes(x.id)).map((x) => x.nombre))}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="cotiza-mesa">
          {lleva && <Llevas key={lugar.id} lugar={lugar} estado={estado} poner={poner} />}

          <section className="paquetes-claro" aria-labelledby="incluye-titulo">
            <h2 id="incluye-titulo">Antes de pedirlo</h2>
            <ul>
              <li>
                <b>Va incluido:</b> la cámara con garantía de fábrica, la instalación y dejarla lista en tu celular.
              </li>
              <li>
                <b>Necesitas</b> wifi que llegue a cada cámara (
                <Link to="/tienda/cotizar?c=redes&t=wifi" viewTransition>
                  mira cómo ampliarlo
                </Link>
                ) y una toma a menos de 3 metros. Entre 3 y 5 metros son {enPesos(corriente.precio)} más por cámara de interior.
              </li>
              <li>
                <b>Te confirmamos por WhatsApp</b> que haya existencias y el valor si es fuera de Ibagué o hace falta una toma nueva.
              </li>
              <li>
                <b>¿Más de cuatro cámaras, o un colegio?</b> Conviene cablearlas a un grabador.{" "}
                <a href={CON_GRABADOR} target="_blank" rel="noopener noreferrer">
                  Pide el precio por WhatsApp
                </a>
              </li>
            </ul>
            {(directo || igual) && mios.length > 0 && (
              <p className="paquetes-algo-mas" tabIndex={-1}>
                {igual ? "Ya está en tu hoja. Si cambias algo aquí, se actualiza sola." : "¿Vas a pedir otros productos?"}
                {!igual && (
                  <button
                    type="button"
                    className="cotiza-agregar"
                    onClick={(e) => {
                      const aqui = e.currentTarget.parentElement
                      agregar()
                      aqui.focus({ preventScroll: true }) // el botón se va: el teclado no pierde el lugar
                    }}
                  >
                    Agregar a tu hoja
                  </button>
                )}
              </p>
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
          {directo && mios.length > 0 ? (
            <a className="cotiza-agregar" href={enlaceWhatsApp(mensaje(mios, SIN_DATOS).texto)} target="_blank" rel="noopener noreferrer">
              Pedir por WhatsApp
            </a>
          ) : (
            <button type="button" className="cotiza-agregar" aria-disabled={igual || !mios.length} onClick={agregar}>
              {igual ? "Está en tu hoja" : directo ? "Pedir por WhatsApp" : enHoja.length ? "Cambiar por este" : "Agregar a tu hoja"}
            </button>
          )}
        </div>
      </main>
    </>
  )
}
