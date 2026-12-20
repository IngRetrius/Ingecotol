// Datos de productos de tecnología - Fuente única de verdad.
// Las imágenes son nombres de src/data/imagenes.json (scripts/imagenes.py los genera desde public/images/tienda/).
export const products = [
  {
    id: 1,
    name: "Smart Watch Pro 2",
    category: "Wearables",
    price: "$300.000",
    image: "tienda/watchpro2/1",
    images: [
      "tienda/watchpro2/1",
      "tienda/watchpro2/2",
      "tienda/watchpro2/3",
      "tienda/watchpro2/4",
      "tienda/watchpro2/5",
    ],
    video: "/images/web/tienda/watchpro2/6-720.mp4",
  },
  {
    id: 2,
    name: "Lenovo thinkplus XT88",
    category: "Audio",
    price: "$50.000",
    image: "tienda/xt88/1",
    images: [
      "tienda/xt88/1",
      "tienda/xt88/2",
      "tienda/xt88/3",
      "tienda/xt88/4",
    ],
  },
  {
    id: 3,
    name: "Colmi P81",
    category: "Wearables",
    price: "$85.000",
    image: "tienda/colmip81/1",
    images: [
      "tienda/colmip81/1",
      "tienda/colmip81/2",
      "tienda/colmip81/3",
      "tienda/colmip81/4",
      "tienda/colmip81/5",
    ],
  },
  {
    id: 4,
    name: "Cable HDMI",
    category: "Cables",
    price: "$10.500", // Precio base (mostrado en tarjeta)
    hasVariants: true,
    variants: [
      { label: "1.5 metros", price: "$10.500" },
      { label: "1.8 metros", price: "$13.000" },
      { label: "3 metros", price: "$18.000" },
      { label: "5 metros", price: "$30.000" },
    ],
    image: "tienda/hdmi/1",
    images: [
      "tienda/hdmi/1",
      "tienda/hdmi/2",
    ],
  },
  {
    id: 5,
    name: "Tarjetero MagSafe iPhone",
    category: "Accesorios",
    price: "$30.000", // Precio base
    hasColorAndPackaging: true, // Nuevo tipo de variante: color + empaque
    colors: [
      { label: "Negro", image: "tienda/wallet/black-1" },
      { label: "Azul", image: "tienda/wallet/blue-1" },
      { label: "Café", image: "tienda/wallet/brown-1" },
      { label: "Morado Oscuro", image: "tienda/wallet/dark-purple-1" },
    ],
    packagingOptions: [
      { label: "Sin caja", price: "$30.000" },
      { label: "Con caja", price: "$40.000" },
    ],
    // Disponibilidad: color -> opciones de empaque disponibles
    availability: {
      "Negro": ["Sin caja"],
      "Azul": ["Sin caja"],
      "Café": ["Sin caja"],
      "Morado Oscuro": ["Con caja"],
    },
    image: "tienda/wallet/black-1",
    images: [
      "tienda/wallet/black-1",
      "tienda/wallet/blue-1",
      "tienda/wallet/brown-1",
      "tienda/wallet/dark-purple-1",
    ],
  },
  {
    id: 6,
    name: "Toner Genérico",
    category: "Impresión",
    price: "$30.000",
    hasVariants: true,
    variantLabel: "referencia",
    variants: [
      { label: "CF258A No Chip", price: "$30.000", image: "tienda/toner/cf258a-nochip" },
      { label: "MLT-D111 Upgraded", price: "$30.000", image: "tienda/toner/mlt-d11l-upgraded" },
    ],
    image: "tienda/toner/cf258a-nochip",
    images: [
      "tienda/toner/cf258a-nochip",
      "tienda/toner/mlt-d11l-upgraded",
    ],
  },
];

export default products;
