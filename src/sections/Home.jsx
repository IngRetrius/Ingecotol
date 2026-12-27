import { Link } from "react-router"
import MaquetaSede from "../components/common/MaquetaSede"
import { ENLACE_VISITA } from "../data/soluciones"
import { adelantarTienda } from "../lib/adelantar"

export default function Home() {
  return (
    <section id="home-section" className="inicio" aria-labelledby="inicio-titulo">
      <div className="inicio-texto">
        <h1 id="inicio-titulo">Su tecnología, instalada y&nbsp;funcionando</h1>
        <p>Computadores, redes, cámaras, sonido y software para empresas y colegios del Tolima.</p>
        <div className="inicio-acciones">
          <a className="inicio-boton" href={ENLACE_VISITA} target="_blank" rel="noopener noreferrer">
            Agende su visita gratis en Ibagué
          </a>
          <a className="inicio-enlace" href="#soluciones-section">Ver soluciones</a>
          <Link className="inicio-enlace" to="/tienda" viewTransition onPointerEnter={adelantarTienda} onFocus={adelantarTienda}>
            Cotizar en la tienda
          </Link>
          <a className="inicio-enlace" href="/brochure/ingecotol-portafolio.pdf" download>
            Descargar brochure (PDF)
          </a>
        </div>
      </div>
      <MaquetaSede />
    </section>
  )
}
