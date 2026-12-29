import Imagen from "../common/Imagen"
import Dibujo from "./Dibujo"

const lista = (img) => img && (img.dataset.lista = "")

// Foto de un producto, venga del catálogo o de los que tienen precio; sin foto, su dibujo o el de su categoría.
// "nombre" enlaza la misma foto entre dos vistas: el navegador la lleva de una a otra.
export default function Foto({ producto, nombre, sizes = "11rem", ...resto }) {
  const { foto, fotos, categoria, dibujo = categoria } = producto
  return (
    <span className="cotiza-foto" data-foto data-sin-foto={(!foto && !fotos) || undefined} style={nombre ? { viewTransitionName: nombre } : undefined}>
      {fotos ? (
        <Imagen nombre={fotos[0]} sizes={sizes} alt="" {...resto} />
      ) : foto ? (
        <img ref={(img) => img?.complete && lista(img)} onLoad={(e) => lista(e.currentTarget)} src={foto} alt="" width="400" height="400" decoding="async" loading="lazy" data-aparece {...resto} />
      ) : (
        <Dibujo categoria={dibujo} />
      )}
    </span>
  )
}
