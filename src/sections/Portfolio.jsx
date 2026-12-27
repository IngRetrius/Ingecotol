import { Link } from "react-router"
import Imagen from "../components/common/Imagen"

// Cierre breve: el equipo, recortado de su foto, se asoma detrás del bloque de contacto.
export default function Portfolio() {
  return (
    <section id="portfolio-section" className="club" aria-labelledby="club-titulo">
      <div className="club-texto">
        <Imagen className="club-escudo" nombre="logo-ingecotol-fc-2d" sizes="176px" alt="Ingecotol FC" loading="lazy" />
        <div>
          <h2 id="club-titulo">Jugamos limpio, conectamos mejor</h2>
          <p>
            Los maestros del torneo Sergio Enrique Cortés tienen 10&nbsp;% de descuento en nuestra{" "}
            <Link to="/tienda" viewTransition>tienda</Link>.
          </p>
        </div>
      </div>
      <Imagen
        className="club-equipo"
        nombre="fc/equipo-recortado"
        sizes="(min-width: 900px) 62vw, 100vw"
        alt="Los jugadores de Ingecotol FC, abrazados y con el uniforme azul"
        loading="lazy"
      />
    </section>
  )
}
