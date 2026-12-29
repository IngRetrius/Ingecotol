import { useEffect, useRef, useState } from "react"
import { Outlet, useLocation } from "react-router"
import useEncima from "../../hooks/useEncima"
import useVentana from "../../hooks/useVentana"
import { enPesos } from "../../data/conPrecio"
import { cuentaDe, porCotizar, totalDe, useHoja } from "../../lib/cotizacion"
import { useEnCamino } from "../../lib/movimiento"
import Hoja from "../cotizador/Hoja"
import Cifra from "./Cifra"
import Header from "../layout/Header"
import Modos from "./Modos"
import PieTienda from "./PieTienda"
import "../../pages/tienda.css"

function HojaEnCelular({ alCerrar, ...resto }) {
  const ventana = useRef(null)
  useVentana(ventana, true, alCerrar)
  return (
    <div className="hoja-completa" onClick={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={ventana} role="dialog" aria-modal="true" aria-labelledby="hoja-celular" tabIndex={-1}>
        <Hoja {...resto} id="hoja-celular" alCerrar={alCerrar} />
      </div>
    </div>
  )
}

// Lo que comparten los dos modos de la tienda: encabezado, pie y la hoja, que es una sola.
// Al pasar de un modo al otro la hoja no se mueve ni se vacía; solo cambia el estante.
export default function Marco() {
  const { pathname, key } = useLocation()
  const conPrecios = pathname.endsWith("paquetes")
  // Al llegar desde la entrada, el foco queda en el título de la página y no se pierde.
  useEffect(() => {
    if (key !== "default" && document.activeElement === document.body) document.querySelector("main h1")?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al cambiar de página
  }, [pathname])
  const [datos, setDatos] = useState({ nombre: "", entidad: "", ciudad: "", nota: "" })
  const [quitado, setQuitado] = useState(null)
  const { valor: enHoja, abrir, cerrar } = useEncima("hoja")
  const renglones = useHoja()
  const hay = renglones.length
  // Mientras las fotos van en camino la barra no abre: el segundo toque de un doble toque en "Agregar" cae sobre ella.
  const llegaron = Math.max(0, hay - useEnCamino())
  const total = llegaron === hay && !porCotizar(renglones) ? totalDe(renglones) : 0
  const [cuenta, que] = cuentaDe(renglones.slice(0, llegaron))
  const props = { renglones, datos, setDatos, quitado, setQuitado, conPrecios }

  return (
    <div className="cotiza">
      <Header enTienda />
      <div className="tienda-marco" data-sola={(conPrecios && !hay) || undefined}>
        <div className="tienda-estante">
          <Modos />
          <Outlet context={renglones} />
        </div>
        <aside className="cotiza-lado" aria-label="Tu hoja">
          <Hoja {...props} />
        </aside>
      </div>
      <PieTienda />

      <button type="button" className="cotiza-barra foco-claro" data-abierta={Boolean(enHoja)} data-vacia={!llegaron} data-sin={!hay || undefined} onClick={() => llegaron === hay && abrir("1")}>
        <span className="cotiza-barra-cuenta">
          <Cifra valor={cuenta} />
        </span>
        <span>
          {llegaron ? que : "Tu hoja está vacía"}
          {total > 0 && (
            <strong>
              <Cifra valor={total}>{enPesos(total)}</Cifra>
            </strong>
          )}
        </span>
        <b>{llegaron ? <>Revisar<i> y enviar</i></> : "Ver"}</b>
      </button>
      <p className="sr-only" role="status">
        {hay > 0 ? `${cuentaDe(renglones).join(" ")}${total ? `, ${enPesos(total)}` : ""}` : ""}
      </p>

      {enHoja && <HojaEnCelular {...props} alCerrar={cerrar} />}
    </div>
  )
}
