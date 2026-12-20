import { useRef } from "react"
import gsap from "gsap"
import useAlBajar from "../hooks/useAlBajar"

export default function About() {
  const ref = useRef(null)

  // Las dos líneas entran desde lados opuestos y se encuentran en el centro.
  useAlBajar(ref, () => {
    const scrollTrigger = { trigger: ref.current, start: "top bottom", end: "center 55%", scrub: 0.4 }
    gsap.from("h2 span:first-child", { xPercent: -40, ease: "power1.out", scrollTrigger })
    gsap.from("h2 span:last-child", { xPercent: 40, ease: "power1.out", scrollTrigger: { ...scrollTrigger } })
  })

  return (
    <section ref={ref} id="about-section" className="nosotros" aria-labelledby="nosotros-titulo">
      <h2 id="nosotros-titulo">
        <span>Empresa de Ibagué desde 2009</span> <span>al servicio de los tolimenses</span>
      </h2>
      <p>NIT 900.275.427-6</p>
    </section>
  )
}
