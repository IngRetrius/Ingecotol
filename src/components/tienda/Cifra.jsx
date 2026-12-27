import { useLayoutEffect, useRef } from "react"
import { conMovimiento, SALE } from "../../lib/movimiento"

// Un número que cambia: entra desde abajo si subió y desde arriba si bajó.
export default function Cifra({ valor, children }) {
  const lugar = useRef(null)
  const antes = useRef(valor)
  useLayoutEffect(() => {
    if (antes.current === valor) return
    const lado = valor > antes.current ? 1 : -1
    antes.current = valor
    if (conMovimiento()) lugar.current.animate([{ transform: `translateY(${lado * 60}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: SALE })
  }, [valor])
  return (
    <span ref={lugar} className="cifra">
      {children ?? valor}
    </span>
  )
}
