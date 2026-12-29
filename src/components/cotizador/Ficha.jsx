import { useRef, useState } from "react"
import { enPesos } from "../../data/conPrecio"
import { GAMAS, gamaDe, GUIAS, vale } from "../../data/guias"
import useVentana from "../../hooks/useVentana"
import { aviso } from "../../lib/catalogo"
import { nombreCalidad, usaDe } from "../../lib/impresoras"
import { agregar } from "../../lib/movimiento"
import Imagen from "../common/Imagen"
import Cantidad from "./Cantidad"
import Foto from "./Foto"

// Varias fotos y, si hay, un video. La siguiente entra por el lado hacia donde se avanza.
function Galeria({ producto, cual, alCambiar }) {
  const { fotos, video, nombre } = producto
  const total = fotos.length + (video ? 1 : 0)
  const antes = useRef(cual)
  const lado = cual === antes.current ? undefined : cual > antes.current ? "derecha" : "izquierda"
  return (
    <div className="ficha-galeria">
      <span className="cotiza-foto" data-foto style={{ viewTransitionName: "foto-producto" }}>
        {cual < fotos.length ? (
          <Imagen key={cual} nombre={fotos[cual]} sizes="(min-width: 700px) 20rem, 90vw" alt={`${nombre}, foto ${cual + 1} de ${fotos.length}`} data-lado={lado} />
        ) : (
          <video src={video} controls autoPlay muted playsInline aria-label={`Video de ${nombre}`} />
        )}
      </span>
      {total > 1 && (
        <div className="ficha-miniaturas" role="group" aria-label="Fotos">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-current={i === cual}
              aria-label={i < fotos.length ? `Ver foto ${i + 1}` : "Ver el video"}
              onClick={() => {
                antes.current = cual
                alCambiar(i)
              }}
            >
              {i < fotos.length ? <Imagen nombre={fotos[i]} sizes="56px" alt="" /> : <span aria-hidden="true">▶</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Ficha de un producto, encima de la lista. Tiene su propia dirección (?ver=…): "Atrás" la cierra.
export default function Ficha({ producto, renglones, alCerrar, menor, uso, consumible }) {
  const ventana = useRef(null)
  useVentana(ventana, true, alCerrar)
  const [foto, setFoto] = useState(0)
  const { id, nombre, marca, ref, detalle, unidad, opciones, nombreTipo, precio, fotos, gama, guia, calidad, tipo, paraCuales } = producto
  const cual = (busca) => renglones.find((r) => r.id === busca)
  const nota = aviso(producto)
  return (
    <div className="cotiza-fondo" onClick={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={ventana} className="cotiza-ficha" data-producto={id} role="dialog" aria-modal="true" aria-labelledby="ficha-nombre" tabIndex={-1}>
        <button type="button" className="cotiza-cerrar" onClick={alCerrar} aria-label="Cerrar la ficha">
          <span aria-hidden="true">×</span>
        </button>
        {fotos ? <Galeria producto={producto} cual={foto} alCambiar={setFoto} /> : <Foto producto={producto} nombre="foto-producto" loading="eager" />}
        <div className="cotiza-ficha-texto">
          <h2 id="ficha-nombre">{nombre}</h2>
          {precio && (
            <p className="cotiza-precio">
              {opciones.some((o) => o[2] > precio) && <small>Desde </small>}
              {enPesos(precio)}
            </p>
          )}
          <dl>
            {[
              ["Marca", marca],
              ["Referencia", ref],
              ["Tipo", nombreTipo],
              ["Calidad", calidad > 0 && nombreCalidad(tipo, calidad)],
              ["Se cotiza por", unidad],
              ["Sirve para", paraCuales?.length > 0 && `${paraCuales[0].marca} ${paraCuales.map((x) => x.modelo).join(", ")}`],
            ].map(
              ([que, dato]) =>
                dato && (
                  <div key={que}>
                    <dt>{que}</dt>
                    <dd>{dato}</dd>
                  </div>
                ),
            )}
          </dl>
          {gama > 0 && (
            <p className="ficha-gama">
              <span className="cotiza-gama" data-nivel={gama}>
                {gamaDe(producto, uso)}
              </span>{" "}
              {gama === 1 ? "De los que menos cuestan." : `En general ${vale(guia, producto.usos.includes(uso) ? uso : producto.usos[0], gama).replace("Vale", "vale")}.`}{" "}
              {menor && (
                <a href={menor.enlace} onClick={menor.alIr}>
                  Ver gama {GAMAS[menor.nivel - 1][1]} {GUIAS[guia.id].usos[menor.uso].para}
                </a>
              )}
            </p>
          )}
          {consumible && (
            <p className="ficha-gama">
              Usa {usaDe(producto.impresora)}.{" "}
              <a href={consumible.enlace} onClick={consumible.alIr}>
                {producto.impresora.clase === "tinta" ? "Ver las tintas para esta impresora" : "Ver el tóner para esta impresora"}
              </a>
            </p>
          )}
          {detalle.length > 0 && (
            <ul className="cotiza-detalle">
              {detalle.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}
          {nota && <p className="cotiza-aviso">{nota}{producto.sinWindows && ". Si lo necesitas con Windows, escríbelo en la nota."}</p>}
          {opciones.length > 0 ? (
            <ul className="cotiza-opciones" aria-label="Opciones">
              {opciones.map(([idOpcion, opcion, precioOpcion, fotoOpcion]) => (
                <li key={idOpcion}>
                  <span>
                    {opcion}
                    {precioOpcion && <b>{enPesos(precioOpcion)}</b>}
                  </span>
                  <span>
                    {cual(idOpcion) ? (
                      <Cantidad id={idOpcion} cantidad={cual(idOpcion).cantidad} nombre={opcion} />
                    ) : (
                      <button
                        type="button"
                        className="cotiza-agregar"
                        onClick={(e) => {
                          if (fotoOpcion) setFoto(fotos.indexOf(fotoOpcion))
                          agregar(e, producto, [idOpcion, opcion])
                        }}
                        aria-label={`Agregar ${nombre}, ${opcion}`}
                      >
                        Agregar
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="cotiza-ficha-accion">
              {cual(id) ? (
                <>
                  <Cantidad id={id} cantidad={cual(id).cantidad} nombre={nombre} />
                  <span>en tu hoja</span>
                </>
              ) : (
                <button type="button" className="cotiza-agregar" onClick={(e) => agregar(e, producto)}>
                  Agregar a tu hoja
                </button>
              )}
            </div>
          )}
          <p className="cotiza-pequeno">
            {precio
              ? "Al pedirlo por WhatsApp te confirmamos disponibilidad, envío y forma de pago."
              : producto.foto
                ? "La foto es de referencia. Confirmamos características, precio y existencias al responderte."
                : "La imagen es un dibujo de referencia: si quieres la foto, pídela en la nota. Confirmamos características, precio y existencias al responderte."}
          </p>
        </div>
      </div>
    </div>
  )
}
