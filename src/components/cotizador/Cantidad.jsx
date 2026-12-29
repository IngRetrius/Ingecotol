import { useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import useAviso from "../../hooks/useAviso"
import { hoja, TOPE } from "../../lib/cotizacion"
import { conMovimiento, SALE } from "../../lib/movimiento"

// "1.500" son mil quinientos; "12,5" son 12: no se venden medios productos.
const leer = (texto) => (/^\d{1,3}([.,]\d{3})+$/.test(texto) ? Number(texto.replace(/[.,]/g, "")) : parseInt(texto, 10) || 0)

// − 2 +. Se puede escribir el número; si se borra, vuelve el que había.
export default function Cantidad({ id, cantidad, nombre, minimo = 0 }) {
  const [escrito, setEscrito] = useState(null)
  const [tocada, setTocada] = useState(false)
  const aviso = useAviso(tocada ? `${cantidad} de ${nombre}` : "")
  const campo = useRef(null)
  const antes = useRef(cantidad)
  useLayoutEffect(() => {
    if (antes.current === cantidad) return
    const lado = cantidad > antes.current ? 1 : -1
    antes.current = cantidad
    if (document.activeElement !== campo.current && conMovimiento())
      campo.current.animate([{ transform: `translateY(${lado * 45}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 160, easing: SALE })
  }, [cantidad])
  const poner = (n) => {
    setTocada(true)
    hoja.cantidad(id, n)
  }
  // En el mínimo el botón sigue ahí, sin hacer nada: apagarlo le quita el lugar a quien va con el teclado.
  // Al quitarlo vuelve el botón "Agregar": el foco se queda en ese lugar.
  const menos = (e) => {
    if (cantidad <= minimo) return
    const lugar = e.currentTarget.parentElement.parentElement
    flushSync(() => poner(cantidad - 1))
    if (cantidad === 1) lugar.querySelector("button")?.focus({ preventScroll: true })
  }
  return (
    <div className="cotiza-cantidad" role="group" aria-label={`Cantidad de ${nombre}`}>
      <button type="button" onClick={menos} aria-disabled={cantidad <= minimo} aria-label={cantidad === 1 && !minimo ? `Quitar ${nombre}` : "Una menos"}>
        <span aria-hidden="true">{cantidad === 1 && !minimo ? "×" : "−"}</span>
      </button>
      <input
        ref={campo}
        type="text"
        inputMode="numeric"
        aria-label="Cantidad"
        value={escrito ?? cantidad}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const texto = e.target.value.replace(/[^\d.,]/g, "").slice(0, 6)
          setEscrito(texto)
          if (leer(texto) > 0) poner(Math.min(TOPE, leer(texto)))
        }}
        onBlur={() => setEscrito(null)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
      <button type="button" onClick={() => cantidad < TOPE && poner(cantidad + 1)} aria-disabled={cantidad >= TOPE} aria-label="Una más">
        <span aria-hidden="true">+</span>
      </button>
      <span className="sr-only" role="status">
        {aviso}
      </span>
    </div>
  )
}
