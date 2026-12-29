import { useState } from "react"
import { hoja } from "../../lib/cotizacion"
import { destacar } from "../../lib/movimiento"

// Lo que no está en el catálogo se pide igual: queda escrito en la hoja.
export default function Pedir({ q, solo, dice }) {
  const [pedido, setPedido] = useState("")
  if (pedido === q)
    return (
      <p className="cotiza-pedir" role="status">
        Listo: «{q}» quedó en tu hoja.
      </p>
    )
  return (
    <p className="cotiza-pedir">
      {dice ?? (solo ? `No encontramos «${q}» en el catálogo. Pídelo y lo buscamos.` : `¿No es lo que buscas?`)}
      <button
        type="button"
        className="cotiza-agregar"
        onClick={() => {
          const id = hoja.escribir(q)
          setPedido(q)
          requestAnimationFrame(() => destacar(id))
        }}
      >
        Pedir «{q}»
      </button>
    </p>
  )
}
