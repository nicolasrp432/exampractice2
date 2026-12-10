/* ─────────────────────────────────────────────────────────────────────────────
   Guiones de lección: lo único que se escribe a mano por ejercicio.

   Un guion son cinco o siete compases. Cada compás lleva un título, unas
   cuarenta palabras, una trampa y **un número de línea** de la fuente trazada
   (`src/data/lecciones/<id>.json`, campo `fuente`). La escena no se dibuja
   aquí: la saca `leccionDesdeGuion.js` de la traza real, del paso en el que el
   programa está ejecutando esa línea.

   Por eso un guion son unas veinte líneas y la lección escrita a mano de
   `repeat_alpha` son 209.

   Perezoso, como `cargarEjercicio.js`: la pestaña Lógica baja el guion del
   ejercicio que se está mirando, no los 56.
   ──────────────────────────────────────────────────────────────────────────── */

const MODULOS = import.meta.glob('./*.js')

const RUTAS = new Map(
  Object.keys(MODULOS)
    .filter((ruta) => ruta !== './index.js' && !ruta.endsWith('.test.js'))
    .map((ruta) => [ruta.slice(2, -3), ruta])
)

const memoria = new Map()

export function hayGuion(id) {
  return RUTAS.has(String(id))
}

export async function cargarGuion(id) {
  const clave = String(id)
  if (memoria.has(clave)) return memoria.get(clave)
  const ruta = RUTAS.get(clave)
  if (!ruta) return null
  const guion = (await MODULOS[ruta]())?.default ?? null
  memoria.set(clave, guion)
  return guion
}
