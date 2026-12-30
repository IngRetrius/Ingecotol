import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ENLACE_VISITA, WHATSAPP_BOTONES } from "../../data/soluciones";
import { adelantarTienda } from "../../lib/adelantar";
import Imagen from "../common/Imagen";

const SECCIONES = [
  ["home-section", "Inicio"],
  ["soluciones-section", "Soluciones"],
  ["clientes-section", "Clientes"],
  ["about-section", "Nosotros"],
  ["", "Tienda"],
  ["contact-section", "Contacto"],
]

let yaEntro = false

// Encabezado de todo el sitio. En la tienda es el mismo, sin quedarse fijo al bajar: al pasar de una página a otra no se mueve.
export default function Header({ enTienda = false }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [primera] = useState(() => !yaEntro)
  const botonRef = useRef(null)

  useEffect(() => {
    yaEntro = true
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const alTeclear = (e) => {
      if (e.key !== "Escape") return
      setIsMenuOpen(false)
      botonRef.current.focus()
    }
    document.addEventListener("keydown", alTeclear)
    return () => document.removeEventListener("keydown", alTeclear)
  }, [isMenuOpen])

  const cerrar = () => setIsMenuOpen(false)
  const enlace = (seccion, texto, clase) => {
    if (!seccion)
      return (
        <Link to="/tienda" viewTransition aria-current={enTienda ? "true" : undefined} className={`${clase} aria-[current]:text-white aria-[current]:bg-white/10`} onClick={cerrar} onPointerEnter={adelantarTienda} onFocus={adelantarTienda}>
          {texto}
        </Link>
      )
    if (enTienda)
      return (
        <Link to={seccion === "home-section" ? "/" : `/#${seccion}`} viewTransition className={clase} onClick={cerrar}>
          {texto}
        </Link>
      )
    return (
      <a href={`#${seccion}`} className={clase} onClick={cerrar}>
        {texto}
      </a>
    )
  }

  const logo = (
    <Imagen
      nombre="logo-ingecotol"
      sizes="(min-width: 768px) 228px, 160px"
      alt="Ingecotol, ir al inicio"
      className="h-15 md:h-18 w-auto object-contain ml-2"
    />
  )
  const whatsapp = { href: enTienda ? `https://wa.me/${WHATSAPP_BOTONES}` : ENLACE_VISITA, target: "_blank", rel: "noopener noreferrer" }

  return (
    <header
      id="header-bar"
      data-primera={(primera && !enTienda) || undefined}
      className={`${enTienda ? "absolute z-50" : "fixed z-100"} top-0 left-0 right-0 bg-[#0A2342]/95 backdrop-blur-md shadow-lg`}
    >
      <div className="flex items-center justify-between h-16 md:h-20 pr-4 md:pr-6">
        {/* Logo - pegado a la izquierda */}
        {enTienda ? (
          <Link to="/" viewTransition className="flex items-center h-full">
            {logo}
          </Link>
        ) : (
          <a href="#home-section" className="flex items-center h-full">
            {logo}
          </a>
        )}

        {/* Navegación Desktop */}
        <nav aria-label="Principal" className="hidden lg:flex items-center gap-1">
          {SECCIONES.map(([seccion, texto]) => (
            <div key={texto} className="relative">
              {enlace(seccion, texto, "px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-all duration-200")}
            </div>
          ))}
        </nav>

        {/* Pide la visita; en la tienda ya se está cotizando y ofrece ayuda. Mide lo mismo en los dos para que el menú no se corra. */}
        <a
          {...whatsapp}
          className={`hidden lg:block w-40 py-2 border text-white text-sm font-semibold text-center rounded transition-colors duration-200 ${enTienda ? "border-white/60 hover:bg-white/10" : "border-transparent bg-[#DC3545] hover:bg-[#A02128]"}`}
        >
          {enTienda ? "Escríbenos" : "Agende su visita"}
        </a>

        {/* Botón Menú Mobile */}
        <button
          ref={botonRef}
          id="menu-button"
          type="button"
          className="lg:hidden p-2 text-white hover:bg-white/10 rounded-md transition-colors"
          onClick={() => {
            if (!isMenuOpen) adelantarTienda()
            setIsMenuOpen(!isMenuOpen)
          }}
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
            </svg>
          )}
        </button>
      </div>

      {/* Menú Mobile */}
      <nav
        id="mobile-menu"
        aria-label="Menú"
        data-abierto={isMenuOpen}
        inert={!isMenuOpen}
        className="lg:hidden overflow-hidden bg-[#0A2342]"
      >
        <ul className="px-4 space-y-1 border-t border-white/10 before:block before:h-4 after:block after:h-4">
          {SECCIONES.map(([seccion, texto]) => (
            <li key={texto}>
              {enlace(seccion, texto, "block px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors font-medium")}
            </li>
          ))}
          <li className="pt-2">
            <a
              {...whatsapp}
              onClick={cerrar}
              className="block px-4 py-3 bg-[#DC3545] hover:bg-[#A02128] text-white text-center font-semibold rounded-md transition-colors"
            >
              {enTienda ? "Escríbenos por WhatsApp" : "Agende su visita gratis"}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
