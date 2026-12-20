import { useEffect, useRef } from "react"

const ENFOCABLES = 'a[href], button:not([disabled]), input, video[controls], [tabindex="0"]'

// Ventanas que tapan la página: el foco entra, no se sale con Tab, Escape cierra y al cerrar vuelve a donde estaba.
export default function useVentana(ref, abierta, alCerrar) {
  const cerrar = useRef(alCerrar)
  useEffect(() => {
    cerrar.current = alCerrar
  })

  useEffect(() => {
    if (!abierta) return
    const ventana = ref.current
    const antes = document.activeElement
    ventana.focus({ preventScroll: true })
    document.body.style.overflow = "hidden"

    const alTeclear = (e) => {
      if (e.key === "Escape") return cerrar.current()
      if (e.key !== "Tab") return
      const lista = [...ventana.querySelectorAll(ENFOCABLES)]
      const borde = e.shiftKey ? lista[0] : lista.at(-1)
      if (document.activeElement !== borde && document.activeElement !== ventana && ventana.contains(document.activeElement)) return
      if (document.activeElement === ventana && !e.shiftKey) return
      e.preventDefault()
      ;(e.shiftKey ? lista.at(-1) : lista[0])?.focus()
    }
    document.addEventListener("keydown", alTeclear)
    return () => {
      document.removeEventListener("keydown", alTeclear)
      document.body.style.overflow = ""
      antes?.focus?.({ preventScroll: true })
    }
  }, [ref, abierta])
}
