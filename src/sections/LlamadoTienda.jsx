import { Link } from "react-router"
import { adelantarTienda } from "../lib/adelantar"

// La puerta a la tienda, para quien no necesita una visita. Va después de Clientes y sin botón rojo: el rojo es de la visita.
export default function LlamadoTienda() {
  return (
    <section id="tienda-section" className="llamado" aria-labelledby="llamado-titulo">
      <div>
        <h2 id="llamado-titulo">¿Ya sabe qué necesita?</h2>
        <p>Cotícelo usted mismo: cámaras instaladas en su casa o local, o puede revisar cualquiera de nuestros productos.</p>
      </div>
      <Link to="/tienda" viewTransition className="llamado-boton" onPointerEnter={adelantarTienda} onFocus={adelantarTienda}>
        Cotizar en la tienda
      </Link>
    </section>
  )
}
