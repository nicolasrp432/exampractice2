/**
 * La traza real de la solución oficial de un ejercicio, cargada en diferido.
 *
 * POR QUÉ ES UN MÓDULO Y NO CÓDIGO DENTRO DE UN COMPONENTE
 * --------------------------------------------------------
 * Porque hacen falta en dos sitios: el recorrido visual del ejercicio y el
 * laboratorio de depuración. Estaba dentro de `RecorridoOficial.jsx`, y el
 * segundo sitio habría sido una copia. Este proyecto ya tenía cinco copias del
 * entrecomillado de shell escritas a mano y la del servidor era la que estaba
 * mal; las copias no se arreglan todas, se arregla una.
 *
 * POR QUÉ EN DIFERIDO
 * -------------------
 * Los 56 recorridos pesan 348 KB. En el bundle los pagaría quien abre
 * cualquier página; cargados a mano los paga quien los pide, y solo el suyo
 * (unos 6 KB). `import.meta.glob` en modo perezoso deja un trozo por
 * ejercicio.
 */

const RECORRIDOS = import.meta.glob('../data/lecciones/*.json')

/** ¿Hay traza grabada para este ejercicio? Sin cargar nada. */
export function hayRecorrido(id) {
  return Boolean(id && RECORRIDOS[`../data/lecciones/${id}.json`])
}

/** La traza de ese ejercicio, o null si no la hay. */
export async function cargarRecorrido(id) {
  const carga = RECORRIDOS[`../data/lecciones/${id}.json`]
  if (!carga) return null
  try {
    const mod = await carga()
    return mod.default || mod
  } catch {
    return null
  }
}

// La conversión vive aparte porque es pura y este módulo no lo es: aquí dentro
// hay un `import.meta.glob`, que solo existe bajo Vite. Se re-exporta para que
// quien ya la pedía aquí la siga pidiendo aquí.
export { aPasos } from './pasosCompactos.js'
