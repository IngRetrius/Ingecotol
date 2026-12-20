import { useEffect, useState } from "react"

// Carrusel que avanza solo. Se detiene con el botón de pausa, con el puntero o el teclado encima,
// y no arranca si la persona pidió menos movimiento.
export default function useCarrusel(total, milisegundos) {
  const [actual, setActual] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [encima, setEncima] = useState(false)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPausado(true)
  }, [])

  useEffect(() => {
    if (pausado || encima) return
    const avance = setInterval(() => setActual((previo) => (previo + 1) % total), milisegundos)
    return () => clearInterval(avance)
  }, [pausado, encima, total, milisegundos])

  return {
    actual,
    ir: setActual,
    siguiente: () => setActual((previo) => (previo + 1) % total),
    anterior: () => setActual((previo) => (previo - 1 + total) % total),
    pausado,
    alternarPausa: () => setPausado((previo) => !previo),
    girando: !pausado && !encima,
    zona: {
      onPointerEnter: (e) => e.pointerType === "mouse" && setEncima(true),
      onPointerLeave: () => setEncima(false),
      onFocus: (e) => e.target.matches(":focus-visible") && setEncima(true),
      onBlur: () => setEncima(false),
    },
  }
}
