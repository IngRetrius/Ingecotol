import { useEffect, useRef, useState } from "react"

// Lo que cambió en pantalla, dicho para quien usa lector de pantalla: va dentro de un role="status".
// Empieza vacío y se escribe cuando la persona deja de tocar, para no leer cada paso.
export default function useAviso(texto) {
  const [aviso, setAviso] = useState("")
  const antes = useRef(texto)
  useEffect(() => {
    if (antes.current === texto) return
    const espera = setTimeout(() => {
      antes.current = texto
      setAviso(texto)
    }, 500)
    return () => clearTimeout(espera)
  }, [texto])
  return aviso
}
