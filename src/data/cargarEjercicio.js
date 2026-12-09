/* ─────────────────────────────────────────────────────────────────────────────
   Un ejercicio, cargado cuando se va a enseñar.

   EL PROBLEMA
   -----------
   `src/data/index.js` importa los 56 de forma estática, así que basta tocarlo
   para arrastrar los 498 KB de TODOS. Medido por campo sobre los 56:
   `versiones` 108 KB, `trampas` 71, `gdbSteps` 61, `campayoMetodo` 55,
   `palacio` 36. Son 331 KB (el 65 %) que usa una sola pestaña de un solo
   ejercicio cada uno. Para abrir `ft_atoi` se descargaban las soluciones
   alternativas de los otros 55.

   `catalogo.js` ya resolvió la mitad: lo mínimo para LISTAR sin cargar. Esto
   es la otra mitad: lo entero de UNO, en su propio trozo.

   POR QUÉ NO SE PARTEN LOS CAMPOS
   -------------------------------
   Se podría sacar `versiones` y compañía a ficheros aparte y dejar el módulo
   ligero. Sería más barato de implementar y peor de mantener: cambiar un
   ejercicio pasaría a tocar dos sitios, y este proyecto ya ha pagado caro
   tener el mismo dato en varios lados. Un ejercicio sigue siendo un archivo;
   lo que cambia es cuándo se baja.
   ──────────────────────────────────────────────────────────────────────────── */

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

/** El ejercicio entero, o null. Se recuerda: volver a una pestaña no re-descarga. */
export async function cargarEjercicio(id) {
  const clave = String(id)
  if (memoria.has(clave)) return memoria.get(clave)
  const ruta = RUTAS.get(clave)
  if (!ruta) return null
  try {
    const mod = await MODULOS[ruta]()
    const ejercicio = mod?.default ?? null
    memoria.set(clave, ejercicio)
    return ejercicio
  } catch {
    return null
  }
}

/** Varios a la vez, en paralelo. Los que no existen salen como null. */
export function cargarEjercicios(ids) {
  return Promise.all((ids || []).map((id) => cargarEjercicio(id)))
}
