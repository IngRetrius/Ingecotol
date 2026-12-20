import { useRef } from "react"
import { Link } from "react-router"
import BotonPausa from "../components/common/BotonPausa"
import Imagen from "../components/common/Imagen"
import useAlBajar, { aparecer } from "../hooks/useAlBajar"
import useCarrusel from "../hooks/useCarrusel"

const fotos = [
  { nombre: "fc/equipo", alt: "Jugadores de Ingecotol FC formados en la cancha, con uniforme azul" },
  { nombre: "fc/equipo2", alt: "Seis integrantes de Ingecotol FC levantan un trofeo" },
  { nombre: "fc/equipo3", alt: "Ingecotol FC con la bandera del Torneo de Integración Institucional" },
  { nombre: "fc/final", alt: "Afiche de la final de la Copa Dynamic, 6 de diciembre de 2025: APR contra Ingecotol" },
  { nombre: "fc/reconocimiento", alt: "Reconocimiento al mejor delegado, Yefferzon Perea, 12 de noviembre de 2022" },
]

const FLECHA = "absolute top-1/2 -translate-y-1/2 bg-[#0A2342]/80 hover:bg-[#0A2342] text-white p-2 rounded-full transition-colors"

export default function Portfolio() {
  const ref = useRef(null)
  const { actual, ir, siguiente, anterior, pausado, alternarPausa, zona } = useCarrusel(fotos.length, 4000)

  useAlBajar(ref, () => aparecer("#portfolio-title, #portfolio-eslogan, #team-logo, #carousel-container, #promo-section"))

  return (
    <section ref={ref} id="portfolio-section" className="scroll-mt-16 md:scroll-mt-20 min-h-screen px-5 py-16 md:px-10 lg:px-14 flex flex-col justify-center bg-white">
      {/* Título principal */}
      <h2 id="portfolio-title" className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-family-oswald mb-8 text-[#0A2342] text-center">
        Ingecotol FC
      </h2>

      {/* Eslogan principal */}
      <div id="portfolio-eslogan" className="text-center mb-12">
        <p className="text-2xl md:text-3xl font-family-oswald text-[#0A2342]">
          Jugamos limpio, <span className="text-[#DC3545]">conectamos mejor</span>
        </p>
      </div>

      {/* Grid de 3 columnas */}
      <div className="max-w-8xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">

        {/* Columna izquierda - Logo */}
        <div id="team-logo" className="flex justify-center items-center">
          <Imagen
            nombre="logo-ingecotol-fc-2d"
            sizes="(min-width: 1536px) 448px, (min-width: 1280px) 384px, (min-width: 1024px) 320px, 288px"
            alt="Escudo de Ingecotol FC"
            loading="lazy"
            className="w-64 h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 xl:w-96 xl:h-96 2xl:w-[28rem] 2xl:h-[28rem] object-contain"
          />
        </div>

        {/* Columna central - Carrusel */}
        <div id="carousel-container" className="relative" role="group" aria-roledescription="carrusel" aria-label="Fotos de Ingecotol FC" {...zona}>
          <div className="foco-claro relative overflow-hidden rounded-xl shadow-2xl" style={{ aspectRatio: '4/3' }}>
            {fotos.map(({ nombre, alt }, index) => (
              <Imagen
                key={nombre}
                nombre={nombre}
                sizes="(min-width: 1024px) 30vw, 92vw"
                alt={alt}
                aria-hidden={index !== actual}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  index === actual ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}

            {/* Controles del carrusel */}
            <button type="button" onClick={anterior} aria-label="Foto anterior" className={`${FLECHA} left-3`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6"/>
              </svg>
            </button>
            <button type="button" onClick={siguiente} aria-label="Foto siguiente" className={`${FLECHA} right-3`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </button>

            {/* Indicadores: el punto es pequeño, pero el área para tocar mide 24 px. */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex">
              {fotos.map(({ nombre }, index) => (
                <button
                  key={nombre}
                  type="button"
                  onClick={() => ir(index)}
                  aria-label={`Foto ${index + 1} de ${fotos.length}`}
                  aria-current={index === actual}
                  className="w-6 h-6 grid place-items-center"
                >
                  <span className={`w-2 h-2 rounded-full transition-colors ${index === actual ? 'bg-[#DC3545]' : 'bg-white/60'}`} />
                </button>
              ))}
            </div>
            <BotonPausa
              pausado={pausado}
              alternar={alternarPausa}
              className="absolute bottom-3 right-3 bg-[#0A2342]/80 hover:bg-[#0A2342] text-white p-2 rounded-full transition-colors"
            />
          </div>
        </div>

        {/* Columna derecha - Promoción */}
        <div id="promo-section" className="flex flex-col justify-center text-center lg:text-left px-4">
          <p className="text-3xl md:text-4xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-family-oswald font-bold text-[#0A2342] leading-tight mb-6">
            <span className="text-[#DC3545]">10%</span> de descuento
          </p>
          <p className="text-xl md:text-2xl text-[#4A5568] leading-relaxed">
            Para todos los <strong className="text-[#0A2342]">maestros participantes</strong> del torneo
          </p>
          <p className="text-2xl md:text-3xl font-family-oswald text-[#2f5597] mt-4">
            "Sergio Enrique Cortés"
          </p>
          <p className="text-lg text-[#4A5568] mt-6">
            Válido en toda la tienda Ingecotol
          </p>
          <Link
            to="/tienda"
            className="mt-6 inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#DC3545] hover:bg-[#A02128] text-white font-semibold rounded-lg transition-colors text-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
            </svg>
            Ir a la Tienda
          </Link>
        </div>
      </div>
    </section>
  )
}
