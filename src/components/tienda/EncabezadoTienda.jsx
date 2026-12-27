import { Link, NavLink } from "react-router"
import { MODOS } from "../../data/modos"
import Imagen from "../common/Imagen"

// Encabezado de toda la tienda. Adentro lleva los dos modos: se cambia de uno a otro sin devolverse.
export default function EncabezadoTienda({ modos = true }) {
  return (
    <header className="tienda-encabezado foco-claro">
      <Link to="/" className="tienda-logo">
        <Imagen nombre="logo-ingecotol" sizes="190px" alt="Ingecotol, volver al inicio" />
      </Link>
      {modos ? (
        <nav className="tienda-modos" aria-label="Tienda">
          {MODOS.map(({ a, nombre }) => (
            <NavLink key={a} to={a} viewTransition>
              {({ isActive }) => (
                <>
                  {nombre}
                  {isActive && <i aria-hidden="true" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      ) : (
        <Link to="/" className="tienda-volver">
          Volver al inicio
        </Link>
      )}
    </header>
  )
}
