import { useEffect, useRef } from "react"

// El HTML se escribe al construir el sitio: si ya cambió el año, se corrige al abrir la página.
export default function Anio() {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.textContent = new Date().getFullYear()
  }, [])
  return <span ref={ref} suppressHydrationWarning>{new Date().getFullYear()}</span>
}
