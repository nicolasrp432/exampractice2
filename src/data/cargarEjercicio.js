/* ─────────────────────────────────────────────────────────────────────────────
   Un ejercicio, cargado cuando se va a enseñar.

   Cada uno de los 56 ejercicios vive en su propio trozo (~9 KB). Si un
   despliegue cambia los hashes mientras el usuario tenía la pestaña abierta,
   se reintenta una vez y, si es error de chunk obsoleto, se recarga una sola
   vez en lugar de mostrar «Ejercicio no encontrado» o una pantalla en blanco.
   ──────────────────────────────────────────────────────────────────────────── */
import { isChunkLoadError, reloadOnceForChunkError } from '@/utils/lazyWithRetry'

const MODULOS = import.meta.glob('./exercises/*/*.js')

// El nombre del archivo ES el id en los 56; `src/data/catalogo.test.js` lo
// comprueba contra los ejercicios reales, así que no se puede desalinear sin
// que salte una prueba.
const RUTAS = new Map(
  Object.keys(MODULOS).map((ruta) => [ruta.slice(ruta.lastIndexOf('/') + 1, -3), ruta])
)

const memoria = new Map()

/** ¿Existe ese ejercicio? Sin descargar nada. */
export function hayEjercicio(id) {
  return RUTAS.has(String(id))
}

/** El ejercicio entero, o null. Se recuerda solo si cargó correctamente. */
export async function cargarEjercicio(id) {
  const clave = String(id)
  if (memoria.has(clave)) return memoria.get(clave)
  const ruta = RUTAS.get(clave)
  if (!ruta) return null

  const cargar = async () => {
    const mod = await MODULOS[ruta]()
    return mod?.default ?? null
  }

  try {
    const ejercicio = await cargar()
    if (ejercicio) memoria.set(clave, ejercicio)
    return ejercicio
  } catch (firstErr) {
    if (isChunkLoadError(firstErr)) {
      await new Promise((r) => setTimeout(r, 200))
      try {
        const ejercicio = await cargar()
        if (ejercicio) memoria.set(clave, ejercicio)
        return ejercicio
      } catch {
        reloadOnceForChunkError()
        return null
      }
    }
    return null
  }
}

/** Varios a la vez, en paralelo. Los que no existen salen como null. */
export function cargarEjercicios(ids) {
  return Promise.all((ids || []).map((id) => cargarEjercicio(id)))
}
