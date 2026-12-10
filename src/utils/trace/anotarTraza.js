/* ─────────────────────────────────────────────────────────────────────────────
   Ata el `desglose` del ejercicio a las líneas del código que se está trazando.

   POR QUÉ
   -------
   Los 56 ejercicios ya traen un `desglose`: línea de código + por qué está ahí.
   Hasta ahora se mostraba como una lista entera, de golpe, en una pestaña: un
   muro que se salta. Y el recorrido visual, por su parte, enseñaba QUÉ pasa sin
   decir nunca POR QUÉ.

   Juntarlos no cuesta texto nuevo: cuando la traza está en la línea 18, se
   enseña la explicación de la línea 18 y solo esa. El mismo contenido deja de
   ser un muro y pasa a ser el pie de foto de lo que estás viendo.

   El emparejamiento es por TEXTO, no por posición: el `desglose` está escrito a
   mano y puede saltarse líneas, reordenar o resumir dos en una.
   ──────────────────────────────────────────────────────────────────────────── */

import { findFunctions } from '../tracer/parser.js'

const TIPOS = /\b(static|unsigned|signed|const|struct|int|char|long|short|void|float|double|size_t|t_list)\b/g

/**
 * Deja una línea de C en su esqueleto comparable.
 *
 * Quita los tipos a propósito: la norma de 42 prohíbe declarar e inicializar en
 * la misma línea, así que el `int i = 0;` que escribió quien redactó el
 * desglose aparece en el código como `int\ti;` arriba y `i = 0;` abajo. Sin
 * esto no engancharía ni una.
 */
export function normalizar(linea, { tipos = false } = {}) {
  let s = String(linea || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/.*$/g, ' ')
  if (!tipos) s = s.replace(TIPOS, ' ')
  return s
    .replace(/\bav\b/g, 'argv')   // el desglose abrevia argv como av
    .replace(/\bac\b/g, 'argc')
    .replace(/\s+/g, '')
    .replace(/;$/, '')
    .toLowerCase()
}

/** Cuántos trozos significativos comparten dos líneas normalizadas. */
function parecido(a, b) {
  if (!a || !b) return 0
  if (a === b) return 1
  const larga = a.length >= b.length ? a : b
  const corta = a.length >= b.length ? b : a
  if (corta.length >= 6 && larga.includes(corta)) return 0.9
  // Trigramas: tolera un `av[1]` frente a un `argv[1]`.
  const tri = (s) => new Set(Array.from({ length: Math.max(0, s.length - 2) }, (_, i) => s.slice(i, i + 3)))
  const ta = tri(a)
  const tb = tri(b)
  if (!ta.size || !tb.size) return 0
  let comunes = 0
  for (const t of ta) if (tb.has(t)) comunes++
  return comunes / Math.max(ta.size, tb.size)
}

/**
 * Alto a propósito.
 *
 * El `desglose` está escrito en pseudocódigo —`while (str[i])` donde el código
 * real dice `while (argv[1][i])`— así que muchas entradas no tienen una línea
 * a la que agarrarse. Bajar el listón para enganchar más ataría explicaciones
 * equivocadas a líneas que no son: una explicación falsa con pinta de buena es
 * peor que no tener ninguna. Lo que no engancha con confianza no engancha.
 */
const UMBRAL = 0.72

/**
 * Para cada entrada del desglose, busca su línea en el código.
 *
 * Avanza en orden: una entrada nunca se empareja con una línea anterior a la de
 * la entrada previa. Sin eso, un `i++` casa con el primer `i++` del archivo
 * aunque hable del último.
 *
 * @param {{lineas?: Array<{codigo:string, porque:string, concepto?:string}>}} desglose
 * @param {string} source código completo que se está trazando
 * @returns {Map<number, {porque:string, concepto?:string, codigo:string}>}
 */
/**
 * Qué función ocupa cada línea del archivo.
 *
 * Se reutiliza el mismo analizador que usa el trazador, así que el nombre que
 * sale aquí es exactamente el que trae cada paso de la traza y se pueden
 * comparar sin traducir nada.
 */
function mapaDeFunciones(texto) {
  const { functions = [] } = findFunctions(texto) || {}
  const rangos = functions.map((f) => ({
    nombre: f.name,
    desde: texto.slice(0, f.bodyStart).split('\n').length,
    hasta: texto.slice(0, f.bodyEnd).split('\n').length,
  }))
  return (linea) => rangos.find((r) => linea >= r.desde && linea <= r.hasta)?.nombre ?? null
}

export function anotarTraza(desglose, source) {
  const notas = new Map()
  const entradas = desglose?.lineas
  if (!Array.isArray(entradas) || !entradas.length || !source) return notas

  const texto = String(source)
  const lineas = texto.split('\n').map((l) => normalizar(l))
  const funcionDe = mapaDeFunciones(texto)
  let desde = 0

  for (const [indice, entrada] of entradas.entries()) {
    const objetivo = normalizar(entrada.codigo)
    if (!objetivo) continue

    // El orden es una PREFERENCIA, no una regla: si una entrada no encuentra su
    // línea, con la regla dura se perdían también todas las siguientes. Ir
    // hacia atrás penaliza, pero no se prohíbe.
    let mejor = -1
    let mejorPunt = UMBRAL
    for (let i = 0; i < lineas.length; i++) {
      if (notas.has(i + 1)) continue
      const p = parecido(objetivo, lineas[i]) * (i >= desde ? 1 : 0.7)
      if (p > mejorPunt) { mejorPunt = p; mejor = i }
    }
    if (mejor < 0) continue

    // +1: las líneas se cuentan desde 1, como gcc y como el editor.
    notas.set(mejor + 1, {
      porque: entrada.porque,
      concepto: entrada.concepto,
      codigo: entrada.codigo,
      fn: funcionDe(mejor + 1),
      // Qué entrada del desglose es, no solo qué dice. Dos entradas pueden
      // tener el mismo texto —`sort_int_tab` escribe `i = 0;` dos veces, una
      // para arrancar y otra para reiniciar tras el intercambio— y quien las
      // pinta las distinguía por el texto: se encendían las dos a la vez y
      // las dos enseñaban el mismo número de línea.
      indice,
    })
    desde = mejor + 1
  }

  return notas
}

/**
 * La nota que toca para una línea: la suya, o la última anterior.
 *
 * El trazador para en líneas que el desglose no comenta (el `{` de un bloque,
 * un `i++`). Dejar el pie de foto en blanco en esos pasos haría que el texto
 * parpadeara; mantener el último explica el bloque en el que seguimos.
 *
 * Pero solo dentro de la MISMA FUNCIÓN, cuando se dice cuál. El archivo que
 * se ejecuta lleva también el `main` del arnés, y «la última nota anterior»
 * encendía la explicación de la última línea de la solución mientras el
 * programa estaba leyendo `argv`: un pie de foto que habla de código que no
 * se está ejecutando es peor que ninguno, porque parece que sí.
 *
 * Acotarlo por número de línea no valía: el `main` del arnés empieza tres
 * líneas después de la última comentada, así que no hay hueco que distinga
 * una cosa de la otra. La función sí.
 */
export function notaPara(notas, linea, fn = null) {
  if (!notas?.size || !Number.isInteger(linea)) return null
  if (notas.has(linea)) return notas.get(linea)

  let mejor = null
  let mejorLinea = -1
  for (const [n, nota] of notas) {
    // Solo se hereda dentro de la misma función. Fuera de ella la «última
    // nota anterior» es la de otro código.
    if (fn && nota.fn && nota.fn !== fn) continue
    if (n <= linea && n > mejorLinea) { mejorLinea = n; mejor = nota }
  }
  return mejor
}
