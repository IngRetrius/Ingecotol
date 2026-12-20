import { useEffect, useRef, useState } from "react"
import Imagen from "./Imagen"

const ANCHOS = "(min-width: 1024px) min(60vw, 130vh - 125px), 110vw"
const ESPERA = 400 // ms con la sede apagada antes de empezar
const RECORRIDO = 4600 // ms que tarda el cable en llegar al equipo más lejano
const ENCENDIDO = 0.04 // parte del recorrido que tarda cada punto en encenderse

// Dos renders de la misma maqueta: apagada y sin cable, y encendida. El mapa de tiempos (sede-tiempos.webp) dice,
// en gris, cuántos metros de cable hay desde el gabinete hasta cada punto: así cada equipo se enciende justo
// cuando le llega el cable. Las tres imágenes se generan con 08-marketing/maqueta-sede/, en el repositorio principal.
export default function MaquetaSede() {
  const [terminada, setTerminada] = useState(false)
  const encendidaRef = useRef(null)
  const lienzoRef = useRef(null)

  useEffect(() => {
    if (terminada) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setTerminada(true)
    const encendida = encendidaRef.current
    const lienzo = lienzoRef.current
    const mapa = new Image()
    mapa.src = "/images/inicio/sede-tiempos.webp"
    let cuadro
    let cancelada = false

    // En el celular la maqueta queda más abajo: la animación espera a que se vea.
    let observador
    const aLaVista = new Promise((listo) => {
      observador = new IntersectionObserver(([entrada]) => entrada.isIntersecting && listo(), { threshold: 0.5 })
      observador.observe(lienzo)
    })

    const animar = () => {
      if (cancelada) return
      const mascara = document.createElement("canvas")
      mascara.width = mapa.naturalWidth
      mascara.height = mapa.naturalHeight
      const pincelMascara = mascara.getContext("2d", { willReadFrequently: true })
      pincelMascara.drawImage(mapa, 0, 0)
      const datos = pincelMascara.getImageData(0, 0, mascara.width, mascara.height)
      const tiempos = new Uint8Array(datos.data.length / 4)
      for (let i = 0; i < tiempos.length; i++) tiempos[i] = datos.data[i * 4]

      lienzo.width = Math.min(2000, Math.round(lienzo.clientWidth * devicePixelRatio))
      lienzo.height = Math.round((lienzo.width * 1534) / 2000)
      const pincel = lienzo.getContext("2d")
      const opacidad = new Uint8Array(256)
      let inicio

      const pintar = (ahora) => {
        inicio ??= ahora + ESPERA
        const avance = Math.max(0, (ahora - inicio) / RECORRIDO)
        if (avance >= 1 + ENCENDIDO) return setTerminada(true)
        for (let t = 0; t < 256; t++) opacidad[t] = 255 * Math.min(1, Math.max(0, (avance - t / 255) / ENCENDIDO))
        for (let i = 0; i < tiempos.length; i++) datos.data[i * 4 + 3] = opacidad[tiempos[i]]
        pincelMascara.putImageData(datos, 0, 0)
        pincel.globalCompositeOperation = "copy"
        pincel.drawImage(mascara, 0, 0, lienzo.width, lienzo.height)
        pincel.globalCompositeOperation = "source-in"
        pincel.drawImage(encendida, 0, 0, lienzo.width, lienzo.height)
        cuadro = requestAnimationFrame(pintar)
      }
      cuadro = requestAnimationFrame(pintar)
    }

    // Si algo no carga, se muestra la sede encendida sin animación.
    Promise.all([encendida.decode(), mapa.decode(), aLaVista]).then(animar).catch(() => !cancelada && setTerminada(true))
    return () => {
      cancelada = true
      observador.disconnect()
      cancelAnimationFrame(cuadro)
    }
  }, [terminada])

  return (
    <div className="maqueta" data-terminada={terminada}>
      <Imagen nombre="inicio/sede-apagada-2000" sizes={ANCHOS} alt="" fetchPriority="high" />
      <Imagen
        nombre="inicio/sede-encendida-2000"
        sizes={ANCHOS}
        ref={encendidaRef}
        className="maqueta-encendida"
        fetchPriority="low"
        alt="Maqueta de una sede con computadores, pantallas, sonido, wifi y cámaras conectados a un gabinete de red"
      />
      {!terminada && <canvas ref={lienzoRef} className="maqueta-lienzo" aria-hidden="true" />}
    </div>
  )
}
