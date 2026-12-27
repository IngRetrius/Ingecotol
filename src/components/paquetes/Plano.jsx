import { useId } from "react"
import { camaras } from "../../data/paquetes"

const ANCHO = 600
const ALTO = 420
const LARGO = 420 // hasta dónde llega lo que ve; el cuarto lo recorta
const punto = (x, y, grados, radio) => [x + radio * Math.cos((grados * Math.PI) / 180), y + radio * Math.sin((grados * Math.PI) / 180)].map((n) => n.toFixed(1)).join(" ")
const vista = ({ x, y, mira }, angulo) => `M${x} ${y}L${punto(x, y, mira - angulo / 2, LARGO)}A${LARGO} ${LARGO} 0 0 1 ${punto(x, y, mira + angulo / 2, LARGO)}Z`

// Lo que alcanza a ver una cámara: el ancho es el de su lente y no pasa las paredes. Si gira, se marca todo el cuarto y el arco.
function Vista({ p, camara, puesta, id }) {
  const [x, y, x2, y2] = p.cuarto
  const arco = 58
  return (
    <g className="plano-vista" data-puesta={puesta || undefined} clipPath={`url(#${id}c)`} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={x} y={y} width={x2 - x} height={y2 - y} />
        </clipPath>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={p.x} cy={p.y} r="300">
          <stop offset="0" stopColor="#4A90E2" stopOpacity="0.6" />
          <stop offset="1" stopColor="#4A90E2" stopOpacity="0.14" />
        </radialGradient>
      </defs>
      {camara.giro && <rect className="plano-cuarto" x={x} y={y} width={x2 - x} height={y2 - y} />}
      <path className="plano-luz" d={vista(p, camara.angulo)} fill={`url(#${id}g)`} style={{ transformOrigin: `${p.x}px ${p.y}px` }} />
      {camara.giro && <path className="plano-giro" d={`M${punto(p.x, p.y, p.mira - 62, arco)}A${arco} ${arco} 0 0 1 ${punto(p.x, p.y, p.mira + 62, arco)}`} />}
    </g>
  )
}

export const Camara = (resto) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...resto}>
    <path d="M3 8.500 14.500 5l2 6.500L5 15zM16 9.500l4-1 .8 3-4 .9M8 14.200V19H3.500" />
  </svg>
)

// El plano del lugar con sus cámaras. Sin "alTocar" es solo un dibujo, para la entrada de la tienda; "viaja" es el que se tocó.
export default function Plano({ lugar, puestas, interior, exterior, alTocar, viaja = Boolean(alTocar) }) {
  const id = useId().replace(/\W/g, "")
  const cual = { interior, exterior }
  const deInteres = alTocar ? lugar.puntos : lugar.puntos.filter((p) => puestas.includes(p.id))
  return (
    <div className="plano" data-chico={!alTocar || undefined} style={viaja ? { viewTransitionName: `plano-${lugar.id}` } : undefined}>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
        {deInteres.map((p) => (
          <Vista key={p.id} p={p} camara={camaras.find((c) => c.id === cual[p.donde])} puesta={puestas.includes(p.id)} id={`${id}${p.id}`} />
        ))}
        <path className="plano-finos" d={lugar.finos} />
        <path className="plano-muros" d={lugar.muros} />
        {alTocar
          ? lugar.rotulos.map(([texto, x, y]) => (
              <text key={texto + x} x={x} y={y}>
                {texto}
              </text>
            ))
          : deInteres.map((p) => <circle key={p.id} className="plano-marca" cx={p.x} cy={p.y} r="19" />)}
      </svg>
      {alTocar && (
        <div role="group" aria-label={`Plano de ejemplo: ${lugar.nombre.toLowerCase()}. Dónde van las cámaras`}>
          {lugar.puntos.map((p) => {
            const puesta = puestas.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                className="plano-punto"
                data-donde={p.donde}
                aria-pressed={puesta}
                aria-label={`Cámara en ${p.nombre.toLowerCase()}, ${p.donde}`}
                title={puesta ? `${p.nombre}: quitar la cámara` : `${p.nombre}: poner una cámara`}
                style={{ left: `${(p.x / ANCHO) * 100}%`, top: `${(p.y / ALTO) * 100}%` }}
                onClick={() => alTocar(p.id)}
              >
                {puesta ? <Camara /> : <span aria-hidden="true">+</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
