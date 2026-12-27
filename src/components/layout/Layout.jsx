import Header from "./Header";
import SEO from "../common/SEO";
import { useLayoutEffect, useRef } from "react";
import Home from "../../sections/Home";
import About from "../../sections/About";
import Soluciones from "../../sections/Soluciones";
import Clientes from "../../sections/Clientes";
import Contact from "../../sections/Contact";
import { ReactLenis } from 'lenis/react'
import { useEffect } from "react";
import gsap from "gsap";
import LlamadoTienda from "../../sections/LlamadoTienda";
import Portfolio from "../../sections/Portfolio";
import { adelantarTienda } from "../../lib/adelantar";
import { useMedidasAlBajar } from "../../hooks/useAlBajar";

export default function Layout() {
  const lenisRef = useRef()
  const mainRef = useRef()
  useMedidasAlBajar(mainRef)

  // El desplazamiento suave es para los enlaces de esta página, no para llegar a ella ni para salir.
  useLayoutEffect(() => {
    const raiz = document.documentElement
    const espera = setTimeout(() => (raiz.dataset.suave = ""), 300)
    return () => {
      clearTimeout(espera)
      delete raiz.dataset.suave
    }
  }, [])

  useEffect(() => {
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    // Con la página ya quieta se adelanta la Tienda, para que abra al instante.
    const adelantar = setTimeout(adelantarTienda, 6000)

    return () => {
      gsap.ticker.remove(update)
      clearTimeout(adelantar)
    }
  }, [])

  return (
    <>
      <SEO
        title="Ingecotol Ltda Ingeniería y Telecomunicaciones"
        description="Computadores, redes, cámaras, sonido y software para empresas, colegios y entidades públicas del Tolima. Visita sin costo en Ibagué."
        ruta="/"
      />
      <ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />
      <div className="font-family-lato min-h-dvh min-w-dvw flex flex-col overflow-x-clip">
        {/* Skip link para accesibilidad */}
        <a href="#main-content" className="skip-link">
          Saltar al contenido principal
        </a>

        <Header />

        <main ref={mainRef} id="main-content" tabIndex={-1} className="flex-grow pt-16 md:pt-20 outline-none [view-transition-name:inicio]">
          <Home />
          <Soluciones />
          <Clientes />
          <LlamadoTienda />
          <About />
          <Portfolio />
        </main>

        <Contact />
      </div>
    </>
  );
}
