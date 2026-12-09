/* ─────────────────────────────────────────────────────────────────────────────
   Registro de lecciones visuales. Una lección = una escena + N pasos.

   Un ejercicio sin lección simplemente no muestra el bloque.

   Perezoso, como `cargarEjercicio.js`: la lección de `repeat_alpha` son 209
   líneas y cuando estén las 56 serán unas 11 000. La pestaña Lógica no puede
   bajárselas todas para enseñar una. `hayLeccion(id)` responde al instante
   —solo mira las claves del glob, que Vite resuelve al compilar— y
   `cargarLeccion(id)` baja un chunk de unos 3 KB.
   ──────────────────────────────────────────────────────────────────────────── */

const MODULOS = import.meta.glob('./*.js')

const RUTAS = new Map(
  Object.keys(MODULOS)
    .filter((ruta) => ruta !== './index.js')
    .map((ruta) => [ruta.slice(2, -3), ruta])
)

const memoria = new Map()

export function hayLeccion(id) {
  return RUTAS.has(String(id))
}

export async function cargarLeccion(id) {
  const clave = String(id)
  if (memoria.has(clave)) return memoria.get(clave)
  const ruta = RUTAS.get(clave)
  if (!ruta) return null
  const mod = await MODULOS[ruta]()
  const leccion = mod?.default ?? null
  memoria.set(clave, leccion)
  return leccion
}
