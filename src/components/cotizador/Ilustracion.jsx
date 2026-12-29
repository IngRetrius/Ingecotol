import { caratula, dibujoDe } from "../../lib/dibujos"

// Lo que se ve cuando un producto no tiene foto: un dibujo propio de lo que es o, si es un programa, una caja con su nombre.
// Se nota que es un dibujo: nadie debe creer que es la foto de ese producto.
export default function Ilustracion({ producto, dibujo = dibujoDe(producto), ...resto }) {
  if (dibujo !== "programa") return <img className="cotiza-ilustracion" src={`/dibujos/${dibujo}.svg`} alt="" width="120" height="120" decoding="async" {...resto} />
  const renglones = caratula(producto.nombre)
  return (
    <svg className="cotiza-ilustracion" viewBox="14 4 96 110" aria-hidden="true">
      <path d="M24 14l8-6h68l-8 6z" fill="#D3DFEE" />
      <path d="M92 14l8-6v92l-8 10z" fill="#2F5597" />
      <rect x="24" y="14" width="68" height="96" fill="#0A2342" />
      <rect x="24" y="92" width="68" height="18" fill="#2F5597" />
      <circle cx="33" cy="101" r="2.6" fill="#DC3545" />
      <path d="M41 101h26" stroke="#D3DFEE" strokeWidth="2.6" strokeLinecap="round" />
      <text x="31" y={56 - (renglones.length - 1) * 7.5} fill="#fff" fontFamily="var(--font-family-oswald)" fontSize="11.5" fontWeight="500">
        {renglones.map((renglon, i) => (
          <tspan key={i} x="31" dy={i ? 15 : 0} {...(renglon.length > 10 && { textLength: 55, lengthAdjust: "spacingAndGlyphs" })}>
            {renglon}
          </tspan>
        ))}
      </text>
    </svg>
  )
}
