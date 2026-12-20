import imagenes from "../../data/imagenes.json"

// Imagen en varios tamaños: el navegador baja solo el que necesita la pantalla.
// Las versiones y sus medidas salen de scripts/imagenes.py. "sizes" es el ancho que ocupa en la página.
export default function Imagen({ nombre, sizes, ...resto }) {
  const { ancho, alto, versiones } = imagenes[nombre]
  return (
    <img
      srcSet={versiones.map(([w, ruta]) => `${ruta} ${w}w`).join(", ")}
      sizes={sizes}
      src={versiones[versiones.length > 2 ? 1 : 0][1]}
      width={ancho}
      height={alto}
      decoding="async"
      {...resto}
    />
  )
}
