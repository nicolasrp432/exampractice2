/* ─────────────────────────────────────────────────────────────────────────────
   De la traza real a una escena isométrica.

   El 3D que había elegía la escena por palabras clave del `id` del ejercicio:
   56 ejercicios caían en 8 arquetipos, así que casi ninguno veía algo suyo.
   Eso es lo que lo hacía "3D sin sentido".

   Aquí la forma la deciden LOS DATOS del alumno: lo que el trazador capturó al
   ejecutar su propio código. Una cadena se dibuja como fila de caracteres, un
   entero que se usa como índice se dibuja como puntero sobre esa fila, los
   demás enteros como contadores, y un entero sobre el que se opera a nivel de
   bit se dibuja como byte. Ningún ejercicio necesita escribir una escena.

   Regla que gobierna todo: **el reparto se decide UNA vez, con la traza
   entera**. Si cada paso recalculara su escena, el dibujo cambiaría de forma a
   cada paso y el movimiento dejaría de leerse como cambio.
   ──────────────────────────────────────────────────────────────────────────── */

import { charRow, bitRow, valueBars, pointer, displayChar } from '../../components/iso/scenes.js'

const ES_DIRECCION = (v) => /^0x[0-9a-f]+$/i.test(String(v ?? '').trim())
const NOMBRES_INDICE = /^(i|j|k|n|pos|idx|index|start|end|left|right|l|r)$/

/** ¿El valor de esta variable es una cadena legible y no una dirección? */
function esCadena(v) {
  return (v.type === 'char *' || v.type === 'string') && !ES_DIRECCION(v.value) && v.value !== 'NULL'
}

function esEntero(v) {
  return (v.type === 'int' || v.type === 'long' || v.type === 'unsigned') && /^-?\d+$/.test(String(v.value))
}

function esCaracter(v) {
  return v.type === 'char'
}

/**
 * Decide el reparto mirando la traza entera.
 *
 * @param {Array} steps pasos del trazador
 * @param {object} [opts]
 * @param {boolean} [opts.bits] dibujar los enteros como bytes (ejercicios de bits)
 * @returns {{carriles:Array, indices:Array, contadores:Array, caracteres:Array, vacio:boolean}}
 */
export function planScene(steps, opts = {}) {
  const pasos = Array.isArray(steps) ? steps : []
  const visto = new Map() // nombre -> { tipos:Set, valores:Set, maxLen }

  for (const p of pasos) {
    for (const v of p.variables || []) {
      if (!visto.has(v.name)) visto.set(v.name, { tipos: new Set(), valores: new Set(), maxLen: 0, ultima: v })
      const r = visto.get(v.name)
      r.tipos.add(v.type)
      r.valores.add(String(v.value))
      r.ultima = v
      if (esCadena(v)) r.maxLen = Math.max(r.maxLen, String(v.value).length)
    }
  }

  const carriles = []   // cadenas: una fila de caracteres cada una
  const indices = []    // enteros que apuntan a un carril
  const contadores = [] // el resto de enteros
  const caracteres = [] // chars sueltos

  // Primera pasada: qué hay. Las cadenas y los chars se resuelven aquí; los
  // enteros no, porque para saber si un entero es un cursor hay que saber
  // antes si existe algún carril al que apuntar.
  const enteros = []
  for (const [nombre, r] of visto) {
    const v = r.ultima
    if (esCadena(v)) carriles.push({ nombre, maxLen: r.maxLen })
    else if (esCaracter(v)) caracteres.push({ nombre })
    else if (esEntero(v)) enteros.push({ nombre, semueve: r.valores.size > 1 })
  }

  // El instrumentador captura `argv` como dirección, no como contenido: en un
  // ejercicio de tipo `programa` eso deja fuera del dibujo justo lo que el
  // bucle recorre. Como los argumentos los conocemos, se añaden como carril.
  const argv1 = String(opts.args?.[0] ?? '')
  if (!carriles.length && argv1) carriles.push({ nombre: 'argv[1]', maxLen: argv1.length, fijo: argv1 })

  // Segunda pasada: un entero es un índice si se llama como un índice, se mueve
  // y hay carril al que apuntar. Una constante llamada `n` no es un cursor.
  for (const e of enteros) {
    if (carriles.length && e.semueve && NOMBRES_INDICE.test(e.nombre)) indices.push({ nombre: e.nombre })
    else contadores.push({ nombre: e.nombre })
  }

  // Carril más largo primero: la fila principal arriba, las demás debajo.
  carriles.sort((a, b) => b.maxLen - a.maxLen)

  return {
    carriles,
    indices,
    contadores,
    caracteres,
    bits: Boolean(opts.bits),
    vacio: carriles.length === 0 && contadores.length === 0 && caracteres.length === 0,
  }
}

const valorDe = (step, nombre) => (step?.variables || []).find((v) => v.name === nombre)

/**
 * La escena de UN paso, con el reparto ya fijado.
 * Devuelve `items` para <IsometricStage>.
 */
export function sceneAt(plan, step) {
  if (!plan || !step) return []
  const items = []
  let y = 0

  // 1. Las cadenas, una fila por carril. Los índices que apuntan a la primera
  //    fila se dibujan como puntero debajo de su celda.
  for (const carril of plan.carriles) {
    const v = valorDe(step, carril.nombre)
    const texto = carril.fijo ?? (v && esCadena(v) ? String(v.value) : '')
    const cursores = y === 0
      ? plan.indices
          .map((ix) => ({ nombre: ix.nombre, n: Number(valorDe(step, ix.nombre)?.value) }))
          .filter((c) => Number.isInteger(c.n) && c.n >= 0 && c.n <= texto.length)
      : []
    const activos = new Set(cursores.map((c) => c.n))

    items.push(
      ...charRow(texto, {
        y,
        prefix: `s_${carril.nombre}_`,
        toneOf: (_c, i) => (activos.has(i) ? 'accent' : 'base'),
      })
    )
    items.push({
      type: 'callout', key: `lbl_${carril.nombre}`, x: -1, y, z: 0,
      text: carril.nombre, dx: -56, dy: 0, tone: 'base',
    })
    cursores.forEach((c, n) =>
      items.push(pointer(`p_${c.nombre}`, c.n, y, `${c.nombre} = ${c.n}`, { dy: 54 + n * 20 }))
    )
    y += 2
  }

  // 2. Un entero en modo bits se dibuja como byte: ahí el bit ES el significado.
  if (plan.bits) {
    for (const c of plan.contadores) {
      const v = valorDe(step, c.nombre)
      if (!v) continue
      items.push(...bitRow(Number(v.value), { y, prefix: `b_${c.nombre}_` }))
      items.push({
        type: 'callout', key: `lblb_${c.nombre}`, x: -1, y, z: 0,
        text: `${c.nombre} = ${v.value}`, dx: -14, dy: 0, tone: v.changed ? 'accent' : 'base',
      })
      y += 2
    }
    return items
  }

  // 3. Los escalares.
  //
  //    Si hay un carril, el carril ES el tema: los enteros sueltos ya salen en
  //    la tabla de Estado, con su resaltado de cambio. Dibujarlos además como
  //    cubos no añade nada que la tabla no diga y le quita sitio a lo único que
  //    un diagrama puede enseñar y una tabla no: la estructura que se recorre.
  //
  //    Si NO hay carril (fizzbuzz, lcm, pgcd…), entonces los números son lo
  //    único que hay, y ahí sí se dibujan: como barras, porque entre números lo
  //    que se compara es la magnitud.
  if (!plan.carriles.length) {
    const sueltos = [...plan.contadores, ...plan.caracteres]
      .map((c) => ({ c, v: valorDe(step, c.nombre) }))
      .filter((e) => e.v)

    const numeros = sueltos.filter((e) => /^-?\d+$/.test(String(e.v.value)))
    const otros = sueltos.filter((e) => !/^-?\d+$/.test(String(e.v.value)))

    items.push(
      ...valueBars(numeros.map((e) => Number(e.v.value)), {
        x: 0, prefix: 'n_',
        toneOf: (_v, i) => (numeros[i].v.changed ? 'accent' : 'base'),
      }).map((it, i) => ({ ...it, sub: numeros[i].c.nombre }))
    )

    otros.forEach((e, i) => {
      const m = String(e.v.value).match(/^(.)\s*\((\d+)\)$/)
      items.push({
        key: `k_${e.c.nombre}`,
        x: 3 + i, y: 0, h: 1,
        label: m ? displayChar(m[1]) : String(e.v.value),
        sub: e.c.nombre,
        tone: e.v.changed ? 'accent' : 'base',
        hatch: Boolean(e.v.changed),
      })
    })
  }

  return items
}

/** ¿Este ejercicio va de bits? Lo dice su código, no su nombre. */
export function pareceDeBits(codigo) {
  const src = String(codigo || '')
  return /<<|>>|&\s*1\b|\|\s*\(|\^\s*\(/.test(src) && /unsigned|char\s+octet|\bbit\b/i.test(src)
}
