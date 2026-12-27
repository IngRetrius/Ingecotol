import { Link } from "react-router"
import Anio from "../common/Anio"
import { WHATSAPP_VENTAS } from "../../data/soluciones"

export default function PieTienda() {
  return (
    <footer className="tienda-pie foco-claro">
      <p>
        ¿Prefieres que lo veamos contigo?{" "}
        <a href={`https://wa.me/${WHATSAPP_VENTAS}`} target="_blank" rel="noopener noreferrer">
          Escríbenos por WhatsApp
        </a>
      </p>
      <p>
        <Link to="/">Ir a la página de inicio</Link>
      </p>
      <p>
        &copy; <Anio /> Ingecotol ltda. Todos los derechos reservados.
      </p>
    </footer>
  )
}
