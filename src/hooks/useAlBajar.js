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

// Entrada corta, una sola vez y a su propio ritmo: nada queda a medio aparecer si se deja de bajar.
export const aparecer = (selector) =>
  gsap.utils.toArray(selector).forEach((elemento) => {
    const entrada = gsap.from(elemento, { y: 48, opacity: 0, duration: 0.8, ease: "power3.out", paused: true })
    ScrollTrigger.create({
      trigger: elemento,
      // Se mide el lugar final del elemento, sin contar lo que la entrada lo baja.
      start: () => `top-=${gsap.getProperty(elemento, "y")} 85%`,
      once: true,
      onEnter: () => entrada.play(),
    })
  })

// Va una sola vez, en Layout: sincroniza con Lenis y vuelve a medir cuando cambia el alto de la página
// (fuentes, imágenes o el panel de Soluciones).
export function useMedidasAlBajar(ref) {
  useLenis(ScrollTrigger.update)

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
