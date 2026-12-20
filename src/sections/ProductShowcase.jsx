import { useRef } from "react";
import { Link } from "react-router";
import BotonPausa from "../components/common/BotonPausa";
import Imagen from "../components/common/Imagen";
import { products } from "../data/products";
import useAlBajar, { aparecer } from "../hooks/useAlBajar";
import useCarrusel from "../hooks/useCarrusel";

export default function ProductShowcase() {
  const ref = useRef(null);
  const { actual, ir, siguiente, anterior, pausado, alternarPausa, girando, zona } = useCarrusel(products.length, 5000);
  const currentProduct = products[actual];

  useAlBajar(ref, () => aparecer("#showcase-title, #product-carousel, #showcase-cta"));

  return (
    <section
      ref={ref}
      id="product-showcase-section"
      className="py-16 lg:py-20 px-5 md:px-10 lg:px-14 flex flex-col justify-center bg-[#E8EEF2]"
      aria-labelledby="showcase-heading"
    >
      {/* Heading oculto para accesibilidad */}
      <h2 id="showcase-heading" className="sr-only">
        Productos destacados de nuestra tienda
      </h2>

      {/* Anuncia el producto cuando la persona lo cambia, no en cada avance automático */}
      <div aria-live={girando ? "off" : "polite"} aria-atomic="true" className="sr-only">
        {`Mostrando ${currentProduct.name}, producto ${actual + 1} de ${products.length}`}
      </div>

      {/* Grid principal */}
      <div className="max-w-[90rem] mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-16 xl:gap-20 items-center">
        {/* Columna izquierda - Título */}
        <div id="showcase-title" className="text-center lg:text-left">
          <span className="text-sm lg:text-base xl:text-lg font-semibold text-[#C22A39] uppercase tracking-wider">
            Nuestra Tienda
          </span>
          <h3 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-family-oswald text-[#0A2342] mt-2 leading-tight">
            Productos{" "}
            <span className="text-[#2f5597]">Destacados</span>
          </h3>
          <p className="text-lg lg:text-xl xl:text-2xl text-[#4A5568] mt-4 max-w-md lg:max-w-lg mx-auto lg:mx-0">
            Tecnología de calidad seleccionada para ti
          </p>
        </div>

        {/* Columna central - Carrusel */}
        <div
          id="product-carousel"
          className="relative lg:scale-110 xl:scale-115 2xl:scale-120 origin-center"
          role="group"
          aria-roledescription="carrusel"
          aria-label="Productos destacados"
          {...zona}
        >
          <div className="relative overflow-hidden rounded-2xl shadow-2xl bg-white">
            {/* Imagen del producto */}
            <div className="aspect-[4/3] md:aspect-square lg:aspect-[4/3] relative">
              {products.map((product, index) => (
                <Imagen
                  key={product.id}
                  nombre={product.image}
                  sizes="(min-width: 1024px) 30vw, 92vw"
                  alt={`${product.name} - ${product.category}`}
                  aria-hidden={index !== actual}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-contain p-8 transition-opacity duration-700 ${
                    index === actual ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>

            {/* Info del producto */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0A2342] via-[#0A2342]/85 via-60% to-transparent p-4 pt-12">
              <span className="text-[#FF8E99] text-xs font-semibold uppercase tracking-wider">
                {currentProduct.category}
              </span>
              <h4 className="text-white text-lg font-family-oswald font-bold mt-0.5">
                {currentProduct.name}
              </h4>
              <span className="text-[#8FAEDD] text-base font-bold">
                {currentProduct.price}
              </span>
            </div>

            {/* Controles de navegación */}
            <button
              type="button"
              onClick={anterior}
              aria-label="Producto anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#0A2342]/80 hover:bg-[#0A2342] text-white p-2 rounded-full transition-all hover:scale-110"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={siguiente}
              aria-label="Siguiente producto"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#0A2342]/80 hover:bg-[#0A2342] text-white p-2 rounded-full transition-all hover:scale-110"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* Indicadores: el punto es pequeño, pero el área para tocar mide 24 px */}
          <div className="flex justify-center items-center lg:gap-1 mt-3 lg:mt-5">
            {products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                aria-label={`Producto ${index + 1}: ${product.name}`}
                aria-current={index === actual}
                onClick={() => ir(index)}
                className="group h-6 min-w-6 grid place-items-center"
              >
                <span
                  className={`h-3 lg:h-4 rounded-full transition-all duration-300 ${
                    index === actual ? "bg-[#DC3545] w-8 lg:w-10" : "bg-[#CBD5E0] group-hover:bg-[#4A90E2] w-3 lg:w-4"
                  }`}
                />
              </button>
            ))}
            <BotonPausa pausado={pausado} alternar={alternarPausa} className="ml-2 w-6 h-6 grid place-items-center text-[#2f5597] hover:text-[#0A2342]" />
          </div>
        </div>

        {/* Columna derecha - CTA */}
        <div id="showcase-cta" className="text-center lg:text-left">
          <p className="text-lg lg:text-xl xl:text-2xl text-[#4A5568] mb-6 lg:mb-8 max-w-xs lg:max-w-sm mx-auto lg:mx-0">
            Descubre nuestra selección de{" "}
            <span className="text-[#0A2342] font-semibold">
              tecnología de calidad
            </span>{" "}
            a precios accesibles
          </p>
          <Link
            to="/tienda"
            className="group inline-flex items-center justify-center gap-3 px-8 py-4 lg:px-10 lg:py-5 bg-[#DC3545] hover:bg-[#A02128] text-white font-semibold rounded-lg transition-all duration-300 text-lg lg:text-xl shadow-lg hover:shadow-xl hover:scale-105"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform group-hover:scale-110 lg:w-7 lg:h-7"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            Explorar Tienda
          </Link>
          <p className="text-sm lg:text-base text-[#2f5597] mt-4 lg:mt-6">Envíos a toda Colombia</p>
        </div>
      </div>
    </section>
  );
}
