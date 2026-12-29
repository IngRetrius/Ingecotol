import { useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { enPesos, porIdConPrecio, precioDe } from "../../data/conPrecio"
import { WHATSAPP_VENTAS } from "../../data/soluciones"
import { aMano, enlaceWhatsApp, hoja, lugaresDe, mensaje, porCotizar, totalDe } from "../../lib/cotizacion"
import { destacar, quitar } from "../../lib/movimiento"
import Imagen from "../common/Imagen"
import Cifra from "../tienda/Cifra"
import Cantidad from "./Cantidad"
import Dibujo from "./Dibujo"

const CORREO = "ingecotol@hotmail.com"
const TELEFONO = WHATSAPP_VENTAS.replace(/^57(\d{3})(\d{3})/, "$1 $2 ")

function Mini({ renglon }) {
  const conPrecio = porIdConPrecio.get(renglon.id)
  const [fallo, setFallo] = useState(false)
  return (
    <span className="hoja-mini">
      {conPrecio?.foto ? (
        <Imagen nombre={conPrecio.foto} sizes="48px" alt="" />
      ) : renglon.foto && !fallo ? (
        <img src={renglon.foto} alt="" width="48" height="48" onError={() => setFallo(true)} />
      ) : (
        <Dibujo categoria={aMano(renglon) ? "nota" : (renglon.categoria ?? "nota")} />
      )}
    </span>
  )
}

// La hoja: se llena a la vista mientras la persona agrega productos, de cualquiera de los dos modos.
export default function Hoja({ renglones, datos, setDatos, quitado, setQuitado, conPrecios, id = "hoja-titulo", alCerrar }) {
  const campo = useId()
  const nombreRef = useRef(null)
  const tituloRef = useRef(null)
  const [error, setError] = useState(false)
  const [estado, setEstado] = useState("")
  const [suelto, setSuelto] = useState("")
  const [abierto, setAbierto] = useState(false)
  const [masDatos, setMasDatos] = useState(false)

  const hay = renglones.length > 0
  const total = totalDe(renglones)
  const faltan = porCotizar(renglones)
  const esPedido = hay ? !faltan : conPrecios
  const { texto, quedan } = mensaje(renglones, datos)
  const enlace = enlaceWhatsApp(texto)
  const escribir = (llave) => (e) => {
    setDatos((d) => ({ ...d, [llave]: e.target.value }))
    if (llave === "nombre") setError(false)
  }
  const falta = (e) => {
    if (datos.nombre.trim()) return false
    e.preventDefault()
    flushSync(() => setError(true)) // ya marcado cuando recibe el foco: así se lee el error
    nombreRef.current.focus()
    return true
  }
  const copiar = async (e) => {
    if (falta(e)) return
    try {
      await navigator.clipboard.writeText(mensaje(renglones, datos, true).texto)
      setEstado("Lista copiada. Pégala en WhatsApp o en un correo.")
    } catch {
      setEstado("El navegador no dejó copiar. Usa el botón de WhatsApp.")
    }
  }

  return (
    <section className="hoja" aria-labelledby={id}>
      <header className="hoja-cabeza">
        <Imagen nombre="logo-ingecotol" sizes="150px" alt="" />
        <h2 id={id} ref={tituloRef} tabIndex={-1}>{esPedido ? "Tu pedido" : "Tu cotización"}</h2>
        {alCerrar && (
          <button type="button" className="cotiza-cerrar" onClick={alCerrar} aria-label="Seguir agregando productos">
            <span aria-hidden="true">×</span>
          </button>
        )}
      </header>

      <div className="hoja-cuerpo">
        <div className="hoja-linea">
          <label htmlFor={`${campo}n`}>Nombre</label>
          <input
            ref={nombreRef}
            id={`${campo}n`}
            value={datos.nombre}
            onChange={escribir("nombre")}
            autoComplete="name"
            maxLength={80}
            placeholder="Obligatorio"
            required
            aria-invalid={error}
            aria-describedby={error ? `${campo}e` : undefined}
          />
        </div>
        {error && (
          <p className="hoja-error" id={`${campo}e`}>
            Escribe tu nombre para saber a quién le respondemos.
          </p>
        )}
        {/* Con productos, los datos opcionales se recogen en una línea: el espacio es para la lista. */}
        {hay && !masDatos ? (
          <button type="button" className="hoja-linea hoja-mas-datos" onClick={() => setMasDatos(true)}>
            {[datos.entidad, datos.ciudad].filter(Boolean).join(", ") || "Agregar colegio y ciudad"}
            {(datos.entidad || datos.ciudad) && <span>Cambiar</span>}
          </button>
        ) : (
          <>
            <div className="hoja-linea">
              <label htmlFor={`${campo}e2`}>Colegio o empresa</label>
              <input id={`${campo}e2`} autoFocus={masDatos} value={datos.entidad} onChange={escribir("entidad")} autoComplete="organization" maxLength={100} placeholder="Opcional" />
            </div>
            <div className="hoja-linea">
              <label htmlFor={`${campo}c`}>Ciudad</label>
              <input id={`${campo}c`} value={datos.ciudad} onChange={escribir("ciudad")} autoComplete="address-level2" maxLength={60} placeholder="Opcional" />
            </div>
          </>
        )}

        {hay ? (
          <ol className="hoja-renglones">
            {renglones.map((r) => (
              <li key={r.id} data-renglon={r.id}>
                <Mini renglon={r} />
                <div>
                  <span className="hoja-nombre">{r.nombre}</span>
                  <span className="cotiza-ref">{aMano(r) ? "Escrito por ti" : [r.opcion, lugaresDe(r)].filter(Boolean).join(", ") || [r.marca, r.ref].filter(Boolean).join(" ")}</span>
                </div>
                <div className="hoja-cuentas">
                  <Cantidad id={r.id} cantidad={r.cantidad} nombre={r.nombre} minimo={1} />
                  {precioDe(r.id) !== null && (
                    <b>
                      <Cifra valor={precioDe(r.id) * r.cantidad}>{enPesos(precioDe(r.id) * r.cantidad)}</Cifra>
                    </b>
                  )}
                  <button
                    type="button"
                    className="hoja-quitar"
                    onClick={(e) => {
                      const fila = e.currentTarget.closest("li")
                      const vecina = fila.nextElementSibling ?? fila.previousElementSibling
                      quitar(fila, () => {
                        ;(vecina?.querySelector(".hoja-quitar") ?? tituloRef.current).focus({ preventScroll: true })
                        setQuitado({ antes: renglones, ids: [r.id], nombre: r.nombre })
                        hoja.cantidad(r.id, 0)
                      })
                    }}
                    aria-label={`Quitar ${r.nombre}`}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="hoja-vacia">
            <p>Aquí se va escribiendo tu lista. Toca «Agregar» en un producto y lo verás llegar.</p>
          </div>
        )}

        <form
          className="hoja-suelto"
          onSubmit={(e) => {
            e.preventDefault()
            if (!suelto.trim()) return
            const nuevo = hoja.escribir(suelto)
            setSuelto("")
            requestAnimationFrame(() => destacar(nuevo))
          }}
        >
          <label htmlFor={`${campo}s`}>¿Algo que no encontraste?</label>
          <div>
            <input id={`${campo}s`} value={suelto} onChange={(e) => setSuelto(e.target.value)} maxLength={160} placeholder="Escríbelo y lo buscamos" />
            <button type="submit">Añadir</button>
          </div>
        </form>

        {hay && (
          <div className="hoja-nota">
            {abierto || datos.nota ? (
              <>
                <label htmlFor={`${campo}o`}>Nota</label>
                <textarea
                  id={`${campo}o`}
                  autoFocus={abierto}
                  onFocus={(e) => e.currentTarget.closest(".hoja-nota").scrollIntoView({ block: "nearest" })}
                  rows={2}
                  value={datos.nota}
                  onChange={escribir("nota")}
                  maxLength={400}
                  placeholder="Instalación, fecha, medidas…"
                />
              </>
            ) : (
              <button type="button" onClick={() => setAbierto(true)}>
                Agregar una nota
              </button>
            )}
          </div>
        )}
      </div>

      <footer className="hoja-pie">
        {/* Flota encima del total: así se ve aunque la lista sea larga, y no le quita espacio. */}
        <div className="hoja-deshacer" role="status">
          {quitado && (
            <>
              <span>Quitaste {quitado.nombre}</span>
              <button
                type="button"
                onClick={() => {
                  hoja.devolver(quitado.antes, quitado.ids)
                  tituloRef.current.focus({ preventScroll: true })
                  setQuitado(null)
                }}
              >
                Deshacer
              </button>
            </>
          )}
        </div>
        {total > 0 && (
          <p className="hoja-precio" data-total>
            <span>{faltan ? "Lo que tiene precio" : "Total"}</span>
            <span>
              <Cifra valor={total}>{enPesos(total)}</Cifra>
            </span>
          </p>
        )}
        {(faltan > 0 || !hay) && (
          <p className="hoja-precio">
            <span>{faltan && total ? `Por cotizar: ${faltan}` : esPedido ? "Total" : "Precio"}</span>
            <span>{esPedido ? "Se suma aquí" : "Te lo enviamos por WhatsApp"}</span>
          </p>
        )}
        {hay && (
          <>
            <details className="cotiza-pequeno">
              <summary>Al enviar autorizas usar tus datos para responderte</summary>
              Esta página no los guarda: van en el mensaje que tú envías a Ingeniería y Telecomunicaciones Ingecotol Ltda, NIT 900.275.427-6. Puedes consultarlos, corregirlos, pedir que los borremos o retirar este permiso en{" "}
              <a href={`mailto:${CORREO}`}>{CORREO}</a> o al {TELEFONO}.
            </details>
            <a
              className="hoja-enviar"
              href={enlace}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => falta(e) || setEstado("Se abrió WhatsApp: falta que toques enviar allá. Tu lista sigue aquí por si quieres cambiarla.")}
            >
              Enviar por WhatsApp
            </a>
            <p className="cotiza-pequeno hoja-horario">Respondemos lunes a viernes de 8 a 6 y sábados de 8 a 1.</p>
            {enlace.length > 7000 && <p className="hoja-error">Tu lista es muy larga para un solo mensaje. Usa «Copiar la lista» y pégala en WhatsApp.</p>}
            {quedan > 0 && <p className="cotiza-pequeno">Tu lista es larga: {quedan} productos van en un enlace dentro del mensaje.</p>}
            <div className="hoja-otras">
              <button type="button" onClick={copiar}>
                Copiar la lista
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuitado({ antes: renglones, ids: renglones.map((r) => r.id), nombre: "todos los productos" })
                  tituloRef.current.focus({ preventScroll: true })
                  hoja.reemplazar([])
                }}
              >
                Vaciar
              </button>
            </div>
          </>
        )}
        <p className="hoja-estado" role="status">
          {estado}
        </p>
      </footer>
    </section>
  )
}
