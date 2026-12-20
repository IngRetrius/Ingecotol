import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Imagen from "../common/Imagen";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const botonRef = useRef(null)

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

  const navItems = [
    { href: "#home-section", content: "Inicio", type: "anchor" },
    { href: "#soluciones-section", content: "Soluciones", type: "anchor" },
    { href: "#clientes-section", content: "Clientes", type: "anchor" },
    { href: "#about-section", content: "Nosotros", type: "anchor" },
    { href: "#portfolio-section", content: "Ingecotol FC", type: "anchor" },
    { to: "/tienda", content: "Tienda", type: "link" },
    { href: "#contact-section", content: "Contacto", type: "anchor" },
  ]

  return (
    <header id="header-bar" className="fixed top-0 left-0 right-0 z-100 bg-[#0A2342]/95 backdrop-blur-md shadow-lg">
      <div className="flex items-center justify-between h-16 md:h-20 pr-4 md:pr-6">
        {/* Logo - pegado a la izquierda */}
        <a href="#home-section" className="flex items-center h-full">
          <Imagen
            nombre="logo-ingecotol"
            sizes="(min-width: 768px) 228px, 160px"
            alt="Ingecotol, ir al inicio"
            className="h-15 md:h-18 w-auto object-contain ml-2"
          />
        </a>

        {/* Navegación Desktop */}
        <nav aria-label="Principal" className="hidden lg:flex items-center gap-1">
          {navItems.map((item, index) => (
            <div key={index} className="relative">
              {item.type === "anchor" ? (
                <a
                  href={item.href}
                  className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-all duration-200"
                >
                  {item.content}
                </a>
              ) : (
                <Link
                  to={item.to}
                  className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-all duration-200"
                >
                  {item.content}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Botón CTA Desktop */}
        <a
          href="#contact-section"
          className="hidden lg:block px-5 py-2 bg-[#DC3545] hover:bg-[#A02128] text-white text-sm font-semibold rounded transition-colors duration-200"
        >
          Cotizar
        </a>

        {/* Botón Menú Mobile */}
        <button
          ref={botonRef}
          id="menu-button"
          type="button"
          className="lg:hidden p-2 text-white hover:bg-white/10 rounded-md transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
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
          {navItems.map((item, index) => (
            <li key={index}>
              {item.type === "anchor" ? (
                <a
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors font-medium"
                >
                  {item.content}
                </a>
              ) : (
                <Link
                  to={item.to}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors font-medium"
                >
                  {item.content}
                </Link>
              )}
            </li>
          ))}
          <li className="pt-2">
            <a
              href="#contact-section"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-3 bg-[#DC3545] hover:bg-[#A02128] text-white text-center font-semibold rounded-md transition-colors"
            >
              Cotizar Ahora
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
