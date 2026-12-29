import { useEffect } from "react"
import { useGSAP } from "@gsap/react"
import { useLenis } from "lenis/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

// Animaciones de una sección al bajar por la página. No corren si la persona pidió menos movimiento.
// animar recibe { pc } y sus selectores solo buscan dentro de la sección.
export default function useAlBajar(ref, animar) {
  useGSAP(() => {
    gsap.matchMedia().add(
      { pc: "(min-width: 1024px)", celular: "(max-width: 1023px)", quieto: "(prefers-reduced-motion: reduce)" },
      ({ conditions }) => (conditions.quieto ? undefined : animar(conditions)),
      ref,
    )
  }, { scope: ref })
}

// Va una sola vez, en Layout: sincroniza con Lenis y vuelve a medir cuando cambia el alto de la página
// (fuentes, imágenes o el panel de Soluciones).
export function useMedidasAlBajar(ref) {
  useLenis(ScrollTrigger.update)

  // Para medir, ScrollTrigger sube la página a 0 y la devuelve a donde estaba. Con el desplazamiento suave de CSS encendido,
  // en Safari esa vuelta era un viaje que se cortaba, y la página se quedaba arriba: mientras mide, va sin suavidad.
  useEffect(() => {
    const raiz = document.documentElement
    const seca = () => { raiz.style.scrollBehavior = "auto" }
    const suave = () => requestAnimationFrame(() => { raiz.style.scrollBehavior = "" })
    ScrollTrigger.addEventListener("refreshInit", seca)
    ScrollTrigger.addEventListener("refresh", suave)
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", seca)
      ScrollTrigger.removeEventListener("refresh", suave)
      raiz.style.scrollBehavior = ""
    }
  }, [])

  useEffect(() => {
    let alto = ref.current.offsetHeight
    let espera
    const observador = new ResizeObserver(() => {
      if (ref.current?.offsetHeight === alto) return
      alto = ref.current?.offsetHeight
      clearTimeout(espera)
      espera = setTimeout(() => ScrollTrigger.refresh(true), 200)
    })
    observador.observe(ref.current)
    return () => {
      clearTimeout(espera)
      observador.disconnect()
    }
  }, [ref])
}
