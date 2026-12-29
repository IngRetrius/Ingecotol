import { useState } from "react"
import Clientes from "./Clientes"
import Soluciones from "./Soluciones"

// La solución elegida es una sola: lo que se escoge en Soluciones cambia también Clientes, y al revés.
export default function SolucionesYClientes() {
  const [solucion, setSolucion] = useState(0)

  return (
    <>
      <Soluciones activa={solucion} alElegir={setSolucion} />
      <Clientes solucion={solucion} alElegir={setSolucion} />
    </>
  )
}
