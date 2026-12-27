import { NavLink } from "react-router"
import { MODOS } from "../../data/modos"

// Los dos modos de la tienda, que son también el título de la página: se cambia de uno a otro sin devolverse.
export default function Modos() {
  return (
    <nav className="tienda-modos" aria-label="Formas de comprar">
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
  )
}
