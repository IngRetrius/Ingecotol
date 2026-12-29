import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { UNSAFE_DataRouterContext as Enrutador, useSearchParams } from "react-router"

const NADA = new URLSearchParams()
const quieto = () => () => {}

// El HTML ya viene escrito sin filtros: lo que diga la dirección se lee después de la primera pintada.
export function useParametros() {
  const [parametros, setParametros] = useSearchParams()
  const listo = useSyncExternalStore(quieto, () => true, () => false)
  // Se parte de lo último que se pidió: de afán, el toque anterior puede no estar pintado todavía y se perdería.
  // La barra del navegador no sirve para saberlo: Safari la deja atrás cuando los cambios son muchos (main.jsx).
  const { router } = useContext(Enrutador)
  const cambiar = useCallback((que, opciones) => setParametros(typeof que === "function" ? que(new URLSearchParams(router.state.location.search)) : que, opciones), [router, setParametros])
  return [listo ? parametros : NADA, cambiar, listo]
}

// Lo que se abre encima de la página (una ficha, la hoja en celular) tiene su propia dirección: "Atrás" lo cierra.
// "ultimo" recuerda desde dónde se abrió, para que la foto crezca desde su tarjeta y vuelva a ella.
export default function useEncima(llave) {
  const [parametros, setParametros] = useParametros()
  const [ultimo, setUltimo] = useState(null)
  const abiertaAqui = useRef(false)
  // Un doble toque no abre dos veces ni cierra de más: se espera a que la dirección cambie.
  const enCurso = useRef(false)
  const valor = parametros.get(llave)
  useEffect(() => {
    enCurso.current = false
  }, [valor])

  const poner = (valor, replace) =>
    setParametros(
      (antes) => {
        const nuevos = new URLSearchParams(antes)
        if (valor) nuevos.set(llave, valor)
        else nuevos.delete(llave)
        return nuevos
      },
      { replace, preventScrollReset: true, viewTransition: true },
    )

  return {
    valor,
    ultimo,
    abrir(cual) {
      if (enCurso.current || valor) return
      enCurso.current = true
      abiertaAqui.current = true
      flushSync(() => setUltimo(String(cual)))
      poner(cual, false)
    },
    // Si se abrió desde aquí, cerrar es volver; si llegó por un enlace, se quita de la dirección.
    cerrar() {
      if (enCurso.current || !valor) return
      enCurso.current = true
      if (abiertaAqui.current) window.history.back()
      else poner("", true)
      abiertaAqui.current = false
    },
  }
}
