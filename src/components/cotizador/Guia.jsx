import { GAMAS, GUIAS, vale, vecesDe } from "../../data/guias"
import Dibujo from "./Dibujo"

// Uno de gama alta vale lo de tres básicos: se dibujan tres. De "uno y medio", el segundo queda a medio pintar.
export function Equivale({ veces, dibujo }) {
  return (
    <span className="guia-piezas" data-muchas={veces > 5 || undefined} aria-hidden="true">
      {Array.from({ length: Math.ceil(veces) }, (_, i) => (
        <span key={i} data-media={veces - i < 1 || undefined}>
          <Dibujo categoria={dibujo} />
        </span>
      ))}
    </span>
  )
}

// Dos preguntas para quien no conoce referencias. Todo vive en la dirección: se puede compartir y "Atrás" funciona.
export default function Guia({ guia, uso, nivel, cuantos, alElegir }) {
  const { pregunta, usos, gamas } = GUIAS[guia.id]
  const hay = (u, n) => cuantos.get(`${u}|${n}`) ?? 0
  const textos = usos[uso]?.gamas ?? gamas
  // Si cada uso tiene sus propias gamas, sin uso no se puede decir cuál es la económica.
  const falta = guia.porUso && !uso
  return (
    <div className="guia">
      <div role="group" aria-labelledby="guia-uso">
        <h3 id="guia-uso">{pregunta}</h3>
        <div className="guia-usos">
          {guia.usos
            .filter((u) => hay(u, 0))
            .map((u) => (
              <button key={u} type="button" className="guia-opcion" aria-pressed={uso === u} onClick={() => alElegir({ u: uso === u ? "" : u, g: guia.porUso && uso === u ? "" : nivel && !hay(u, nivel) && uso !== u ? "" : (GAMAS[nivel - 1]?.[0] ?? "") })}>
                <b>{usos[u].nombre}</b>
                <span>{usos[u].dice}</span>
              </button>
            ))}
        </div>
      </div>
      <div role="group" aria-labelledby="guia-gama" hidden={falta}>
        <h3 id="guia-gama">¿Cuánto quieres invertir?</h3>
        <div className="guia-gamas">
          {GAMAS.map(([id, nombre], i) => {
            const vacia = !hay(uso, i + 1)
            return (
              <button key={id} type="button" className="guia-opcion" aria-pressed={nivel === i + 1} disabled={vacia} onClick={() => alElegir({ u: uso, g: nivel === i + 1 ? "" : id })}>
                <b>Gama {nombre}</b>
                <span>{textos[i]}</span>
                {!vacia && (
                  <>
                    <span className="guia-vale">{vale(guia, uso, i + 1)}</span>
                    <Equivale veces={vecesDe(guia, uso, i + 1)} dibujo={guia.id} />
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
