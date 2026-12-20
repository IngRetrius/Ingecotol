export default function BotonPausa({ pausado, alternar, className }) {
  return (
    <button type="button" onClick={alternar} aria-label={pausado ? "Reanudar el carrusel" : "Pausar el carrusel"} className={className}>
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={pausado ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
      </svg>
    </button>
  )
}
