import portadas from "../../data/portadas.json"
import Dibujo from "./Dibujo"

// La foto que representa una categoría. Al entrar, la misma foto pasa de su casilla al título.
export default function FotoCategoria({ id, viaja, ...resto }) {
  return (
    <span className="cotiza-foto" data-sin-foto={!portadas[id] || undefined} style={viaja ? { viewTransitionName: "foto-categoria" } : undefined}>
      {portadas[id] ? <img src={`/catalogo/${portadas[id]}.webp`} alt="" width="400" height="400" decoding="async" {...resto} /> : <Dibujo categoria={id} />}
    </span>
  )
}
