// Dibujo de cada categoría, para los productos sin foto y para la guía de gamas. Trazo propio, 48 x 48.
const TRAZOS = {
  camaras: "M7 15h25l5 6v5l-5 6H7zM37 21l5-3v11l-5-3M14 32v8h12M13 23.500a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0",
  redes: "M6 28h36v11H6zM12 33.500h.1M18 33.500h.1M24 33.500h12M14 28V13M34 28V13M19 14a7 7 0 0 1 10 0M21.500 17.500a3.500 3.500 0 0 1 5 0",
  cableado: "M15 5h18v17l-4 5H19l-4-5zM19 5v7M24 5v7M29 5v7M24 27v6c0 6-12 3-12 10",
  computadores: "M10 10h28v20H10zM5 38h38l-4-8H9z",
  accesorios: "M5 16h29v17H5zM10 21h.1M15 21h.1M20 21h.1M25 21h.1M29 21h.1M12 28h15M38 21a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0zM42 19v4",
  tablets: "M12 5h24v38H12zM22 38h4",
  impresion: "M14 18V7h20v11M8 18h32v16h-6M14 34H8V18M14 28h20v13H14zM34 23h.1",
  tinta: "M20 5h8v7h-8zM18 12h12v5l4 5v21H14V22l4-5zM14 28h20M24 32c2 3 3 4 3 5.500a3 3 0 0 1-6 0c0-1.500 1-2.500 3-5.500",
  toner: "M5 17h38v15H5zM9 17v-5h30v5M9 32v4h30v-4M5 25h27M37 22v5",
  "video-sonido": "M5 9h38v24H5zM17 40h14M24 33v7M20 16l9 5-9 5z",
  acceso: "M12 5h24v38H12zM30 24h.1M18 13h12M18 18h7",
  alarmas: "M12 33V22a12 12 0 0 1 24 0v11M8 33h32v7H8zM24 5v3M8 11l2 2M40 11l-2 2M24 22v6",
  incendio: "M24 5c2 8 12 12 12 23a12 12 0 0 1-24 0c0-5 3-8 5-11c1 3 2 4 4 5c-1-7 1-13 3-17z",
  energia: "M12 6h24v36H12zM26 13l-7 12h10l-7 11",
  electrico: "M10 10h28v28H10zM19 20v6M29 20v6M21 32a3 3 0 0 1 6 0",
  radios: "M15 16h18v27H15zM29 16V4M19 21h10v6H19zM20 33h.1M24 33h.1M28 33h.1M20 38h.1M24 38h.1M28 38h.1",
  software: "M6 9h36v30H6zM6 17h36M11 13h.1M15 13h.1M18 25l-4 4 4 4M30 25l4 4-4 4M26 23l-4 12",
  negocio: "M9 22h30v17H9zM14 22V8h20v14M18 13h12M18 17h7M9 30h30M22 34h4",
  nota: "M9 39l3-10L33 8l7 7-21 21zM29 12l7 7",
  hogar: "M6 24L24 8l18 16M11 20v20h26V20M20 40V29h8v11",
}

const MISMO = { impresoras: "impresion", wifi: "redes", ups: "energia" }

export default function Dibujo({ categoria }) {
  return (
    <svg className="cotiza-dibujo" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[MISMO[categoria] ?? categoria]} />
    </svg>
  )
}
