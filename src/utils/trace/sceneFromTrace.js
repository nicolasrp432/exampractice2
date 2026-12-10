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

import { charRow, barRow, nodeRow, bitRow, valueBars, pointer, displayChar } from '../../components/iso/scenes.js'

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
 * El numero que hay dentro de una variable, sea entero o char.
 *
 * El trazador escribe los chars como `\x01 (1)`: el byte y, entre parentesis,
 * su valor. Para dibujar bits hace falta ese numero, no el caracter.
 */
function numeroDe(v) {
  const bruto = String(v?.value ?? '')
  const entre = bruto.match(/\((-?\d+)\)\s*$/)
  if (entre) return Number(entre[1])
  if (/^-?\d+$/.test(bruto.trim())) return Number(bruto.trim())
  return null
}

/**
 * En modo bits, ¿esta variable ES el byte del que va el ejercicio?
 *
 * Un `char` lo es por definicion. Un entero puede serlo, pero `i` y `j` casi
 * nunca: en `print_bits`, `i` cuenta de 7 a 0 para recorrer los bits, y
 * dibujar ese 7 como `00000111` no ensena nada sobre el algoritmo y ocupa el
 * sitio del byte que si importa. Pasaba: se dibujaba el indice y no el octeto,
 * porque el modo bits solo miraba los enteros y el octeto es un char.
 */
const INDICE = /^(?:i|j|k|n?[ij])$/
function esByteDeBits(v, nombre) {
  if (numeroDe(v) === null) return false
  if (v.type === 'char') return true
  return esEntero(v) && !INDICE.test(nombre)
}

/** ¿Es el contenido de un array de enteros, `[3,2,1]`? */
function esArray(v) {
  return v.type === 'int[]' && v.value !== 'NULL'
}

/** ¿Es la carga de los nodos de una lista enlazada? */
function esLista(v) {
  return v.type === 'str[]'
}

/** La carga de cada nodo de una lista; el `…` final dice que la cadena seguía. */
/**
 * Una lista enlazada, dicha como se dice en voz alta: `3 → 5 → NULL`.
 *
 * La carga de los nodos viaja separada por un 0x01 porque meter JSON dentro de
 * JSON se rompia con la primera comilla sin escapar. Ese separador es un
 * detalle del transporte: si llega a la pantalla, el alumno ve `0x013 0x015`,
 * que no significa nada. Pasaba: estaba arreglado en la escena del recorrido y
 * no en el panel de variables del depurador, porque habia dos copias del mismo
 * formateo. Ahora hay una.
 *
 * El `NULL` del final no es adorno: es la condicion de parada del bucle.
 */
export function textoDeValor(v) {
  // Un `char` llega del trazador como `H (72)`. Si la letra es de control, el
  // glifo crudo viaja hasta la tabla de Estado y allí no hay quien lo lea.
  if (v?.type === 'char') {
    const m = String(v.value ?? '').match(/^([\s\S]) \((\d+)\)$/)
    if (m) return `${displayChar(m[1])} (${m[2]})`
  }
  if (v?.type !== 'str[]') return v?.value
  const { textos, hayMas } = textosDe(v.value)
  if (!textos.length && !hayMas) return v.value
  return [...textos, hayMas ? '\u2026' : 'NULL'].join(' \u2192 ')
}

export function textosDe(valor) {
  const trozos = String(valor ?? '').split('\u0001')
  // El primer trozo es lo que hay ANTES del primer separador: siempre vacío en
  // una lista bien formada. Si llega algo que no empieza por 0x01, no es una.
  if (trozos.length < 2 || trozos[0] !== '') return { textos: [], hayMas: false }
  const textos = trozos.slice(1)
  const hayMas = textos[textos.length - 1] === '\u2026'
  if (hayMas) textos.pop()
  return { textos, hayMas }
}

/** Los enteros de un `[3,2,1]`; el `…` final marca que había más y no es uno. */
export function valoresDe(texto) {
  const dentro = String(texto ?? '').trim().replace(/^\[|\]$/g, '')
  if (!dentro) return { valores: [], hayMas: false }
  const trozos = dentro.split(',')
  const hayMas = trozos[trozos.length - 1] === '\u2026'
  return {
    valores: (hayMas ? trozos.slice(0, -1) : trozos).map(Number).filter(Number.isFinite),
    hayMas,
  }
}

/**
 * La altura de referencia de las barras de un marco, fija para toda la traza.
 *
 * Si cada paso recalcula su máximo, las barras se reescalan solas y dejan de
 * ser comparables entre pasos. Ver a `i` subir hacia `n` es lo único que una
 * barra enseña y una tabla no; con la escala móvil, `n` encogía al mismo ritmo
 * que `i` crecía y no se veía acercarse a nada.
 *
 * El máximo a secas vale porque el instrumentador ya no sonda una variable
 * antes de su primera escritura: lo que llega aquí son valores del programa,
 * no la basura de una local sin inicializar.
 */
function escalaDe(visto, contadores) {
  let max = 1
  for (const c of contadores) {
    for (const valor of visto.get(c.nombre)?.valores || []) {
      if (/^-?\d+$/.test(valor)) max = Math.max(max, Math.abs(Number(valor)))
    }
  }
  return max
}

/** El reparto de UNA función, decidido con todos sus pasos. */
/**
 * ¿Puede este marco tener en la mano los argumentos del programa?
 *
 * El plan de un marco que no dibuja nada hereda los argumentos del terminal
 * —ver `argumentos` más abajo, y el motivo es bueno: une lo que escribes en
 * `./solution "hola"` con lo que entra en la función—. Pero se aplicaba a
 * TODOS los marcos, y la mayoría no ven ese texto en su vida.
 *
 * Medido sobre los 56: **149 pasos de 12 ejercicios** dibujaban el argumento
 * en un marco donde no está. El peor era `flood_fill`: sus 29 pasos dentro de
 * `make_area`, `print_area` y `free_area` pintaban las letras `s a m p l e`
 * —el token que el arnés le pasa por la línea de órdenes— mientras el texto
 * de la lección hablaba de la rejilla. No es un dibujo pobre: es un dibujo de
 * otra cosa, con un pie de foto que afirma lo que no se ve. Eso es peor que
 * el lienzo en blanco, porque el alumno no tiene cómo saber que le engañan.
 *
 * El criterio son dos casos, y los dos son comprobables:
 *
 *   1. El marco tiene `argv` o `argc` entre sus variables: son suyos.
 *   2. Su firma recibe un `char *` —UNA estrella—, así que la cadena que
 *      recorre puede ser el argumento. `ft_atoi(char *str)` sí;
 *      `make_area(t_point size, char **zone)` no, y `cmp_int(int *a, int *b)`
 *      tampoco.
 *
 * El tipo trazado no sirve para esto: el instrumentador aplana `char *`,
 * `char **` e `int *` a la palabra «puntero». La firma sí lo distingue, y la
 * fuente ya viaja hasta aquí para el detector de bits.
 */
function recibeCadena(fuente, fn, pasos) {
  if (!fn) return true
  if ((pasos || []).some((p) => (p.variables || []).some((v) => v.name === 'argv' || v.name === 'argc'))) return true
  if (!fuente) return true // Sin fuente no se puede decidir: mejor de más.
  // La firma: el nombre seguido de un paréntesis, con la lista de parámetros
  // hasta el cierre. `[^)]*` basta porque en C un parámetro no lleva paréntesis
  // propios salvo punteros a función, que no aparecen en estos 56.
  const m = new RegExp(`\\b${fn}\\s*\\(([^)]*)\\)`).exec(fuente)
  if (!m) return true
  return m[1].split(',').some((par) => /\bchar\b[^,*]*\*(?!\s*\*)/.test(par))
}

function planDeMarco(pasos, opts) {
  // ¿Puede este marco estar tocando el argumento del terminal? Se decide antes
  // de nada porque de ello dependen los DOS sitios que lo dibujan: el carril
  // inventado de más abajo y los campos `argumentos`/`args` del final.
  const puedeArgs = recibeCadena(opts.fuente, opts.fn, pasos)
  const visto = new Map() // nombre -> { tipos:Set, valores:Set, maxLen, ultima }

  for (const p of pasos) {
    for (const v of p.variables || []) {
      if (!visto.has(v.name)) visto.set(v.name, { tipos: new Set(), valores: new Set(), maxLen: 0, ultima: v })
      const r = visto.get(v.name)
      r.tipos.add(v.type)
      r.valores.add(String(v.value))
      r.ultima = v
      // El reparto se decidía por el ÚLTIMO valor, y eso borraba del dibujo a
      // quien acaba en NULL: `begin_list` recorre la lista hasta `NULL`, y en
      // su último paso ya no parece una lista sino un puntero nulo, así que
      // `ft_list_size` se quedaba con el contador y sin los nodos. Lo que
      // decide es el último valor que dice ALGO: un nombre que alguna vez
      // llevó una lista es una lista, aunque termine vacía.
      if (v.type !== 'puntero' && String(v.value) !== 'NULL') r.rico = v
      if (esCadena(v)) {
        const t = String(v.value)
        r.maxLen = Math.max(r.maxLen, t.length)
        // La cadena más larga vista: si el puntero avanza, las siguientes son
        // sufijos de esta, y con eso se sabe por dónde va sin inventar nada.
        if (!r.base || t.length > r.base.length) r.base = t
        ;(r.cadenas ||= []).push(t)
      }
      if (esLista(v)) {
        const { textos } = textosDe(v.value)
        r.maxLen = Math.max(r.maxLen, textos.length)
      }
      if (esArray(v)) {
        const { valores } = valoresDe(v.value)
        r.maxLen = Math.max(r.maxLen, valores.length)
        // El pico se fija con TODOS los pasos: si cada paso reescala, las
        // barras se mueven aunque el array no cambie y el dibujo miente.
        for (const n of valores) r.pico = Math.max(r.pico || 1, Math.abs(n))
      }
    }
  }

  const carriles = []   // cadenas: una fila de caracteres cada una
  const arrays = []     // arrays de enteros: una fila de barras cada uno
  const nodos = []      // listas enlazadas con carga de texto: una fila de celdas
  const indices = []    // enteros que apuntan a un carril o a un array
  const contadores = [] // el resto de enteros
  const caracteres = [] // chars sueltos

  // Primera pasada: qué hay. Las cadenas y los chars se resuelven aquí; los
  // enteros no, porque para saber si un entero es un cursor hay que saber
  // antes si existe algún carril al que apuntar.
  const enteros = []
  for (const [nombre, r] of visto) {
    const v = r.rico || r.ultima
    // `argc` y `argv` son la fontanería del arranque, no el algoritmo. `argc`
    // vale 2 de principio a fin y, dibujado como barra, compite por el sitio
    // con los números que sí se mueven; `argv` es una dirección que no dice
    // nada. Siguen en la tabla de Estado, que es el estado literal.
    if (nombre === 'argc' || nombre === 'argv') continue
    if (esLista(v)) nodos.push({ nombre, maxLen: r.maxLen })
    else if (esArray(v)) arrays.push({ nombre, maxLen: r.maxLen, pico: r.pico || 1 })
    else if (esCadena(v)) {
      // ¿Es un puntero que camina?
      //
      // `ft_atoi` no lleva índice: avanza `str` con `str++`, que es el idioma
      // de C de toda la vida. El carril entonces redibujaba una cadena más
      // corta en cada paso —`-42`, `42`, `2`— y funcionaba, pero el alumno
      // perdía de vista dónde empezó y cuánto lleva recorrido.
      //
      // Si cada valor es un sufijo del más largo, el puntero solo ha avanzado.
      // Entonces se dibuja la cadena ENTERA, quieta, con un cursor en la
      // posición: que es exactamente lo que el programador tiene en la cabeza.
      // Si alguna no es sufijo, la cadena se modificó y se dibuja tal cual.
      const camina =
        r.base && r.base.length > 1 &&
        (r.cadenas || []).every((t) => r.base.endsWith(t)) &&
        new Set(r.cadenas).size > 1
      carriles.push({ nombre, maxLen: r.maxLen, base: camina ? r.base : null })
    }
    else if (esCaracter(v)) caracteres.push({ nombre })
    else if (esEntero(v)) enteros.push({ nombre, semueve: r.valores.size > 1 })
  }

  // El instrumentador captura `argv` como dirección, no como contenido: en un
  // ejercicio de tipo `programa` eso deja fuera del dibujo justo lo que el
  // bucle recorre. Como los argumentos los conocemos, se añaden como carril.
  //
  // Pero SOLO si hay algo que lo recorra. `pgcd 3 6` no camina por el texto
  // "3": lo convierte a número y hace Euclides. Pintarle una fila de un solo
  // carácter no es un apoyo visual, es ruido que además tapa lo único que de
  // verdad cambia —los números— porque los escalares solo se dibujan cuando no
  // hay carril. Sin índice que lo señale, no hay carril que inventar.
  //
  // Y solo si el marco puede tener ese texto en la mano: ver `recibeCadena`.
  // Sin esa condición, `make_area` y `print_area` de `flood_fill` pintaban las
  // letras de `s a m p l e` —el token que el arnés le pasa por la línea de
  // órdenes— porque tienen una `i` y una `j` que se mueven, y la `i` necesitaba
  // algo a lo que apuntar.
  const argv1 = String(opts.args?.[0] ?? '')
  const hayQuienLoRecorra = enteros.some((e) => e.semueve && NOMBRES_INDICE.test(e.nombre))
  if (!carriles.length && argv1 && hayQuienLoRecorra && puedeArgs) {
    carriles.push({ nombre: 'argv[1]', maxLen: argv1.length, fijo: argv1 })
  }

  // Una fila de un solo carácter no es una fila: no hay recorrido que enseñar.
  // `tab_mult 9` pintaba una celda con el "9" quieta mientras sus cursores
  // iban del 1 al 9, fuera de ella: 222 pasos y el mismo dibujo en todos.
  //
  // Este descarte va ANTES de repartir los cursores, y el orden importa: al
  // revés, `i` y `n` se marcaban como cursores del carril que luego se
  // borraba, y acababan sin fila a la que apuntar Y sin barra propia, porque
  // un cursor nunca se dibuja como escalar.
  // Pero el descarte es solo para el carril INVENTADO, el `argv[1]` que se
  // añade unas lineas mas arriba cuando el trazador solo tiene la direccion.
  // Una cadena de verdad que llega como parametro se dibuja aunque mida uno:
  // en `do_op 6 + 7`, `ft_atoi` recibe `str = "6"` y su marco se quedaba en
  // blanco tres pasos seguidos —`result` y `sign` aun no existen—. Una celda
  // con el "6" dice de donde sale el numero; el lienzo vacio no dice nada.
  for (let i = carriles.length - 1; i >= 0; i--) {
    if (carriles[i].maxLen < 2 && carriles[i].fijo !== undefined) carriles.splice(i, 1)
  }

  // Segunda pasada: un entero es un índice si se llama como un índice, se mueve
  // y hay carril al que apuntar. Una constante llamada `n` no es un cursor.
  // Un array de enteros también es algo a lo que apuntar: en `sort_int_tab`,
  // `i` recorre `tab` igual que en `ft_strlen` recorre una cadena.
  const hayFila = carriles.length > 0 || arrays.length > 0 || nodos.length > 0
  for (const e of enteros) {
    if (hayFila && e.semueve && NOMBRES_INDICE.test(e.nombre)) indices.push({ nombre: e.nombre })
    else contadores.push({ nombre: e.nombre })
  }

  // Carril más largo primero: la fila principal arriba, las demás debajo.
  carriles.sort((a, b) => b.maxLen - a.maxLen)

  // Se calcula antes del return porque de el depende si se dibujan los
  // argumentos del programa.
  const vacio =
    carriles.length === 0 && arrays.length === 0 && nodos.length === 0 &&
    contadores.length === 0 && caracteres.length === 0

  return {
    carriles,
    arrays,
    nodos,
    indices,
    contadores,
    caracteres,
    escala: escalaDe(visto, contadores),
    // El marco de `main` casi nunca tiene nada que dibujar: sus variables
    // son `argc`, un numero que no cambia, y `argv`, que el instrumentador
    // captura como direccion. Medido, 24 de los 56 ejercicios abrian el
    // escenario EN BLANCO por esto, y el alumno pulsaba «ver la solucion
    // ejecutandose» para no ver nada hasta avanzar tres o cuatro pasos.
    //
    // Los argumentos si los conocemos: son los que se le pasan al programa
    // en el terminal. Dibujarlos aqui une las dos mitades de la pagina —lo
    // que escribes en `./solution "hola"` y lo que entra en la funcion— que
    // es justo lo que un primer fotograma tiene que decir.
    // Solo donde el marco no dibuja NADA mas. Con una regla mas suelta se
    // probo en pantalla y salian las dos cosas que se venian a quitar:
    // en `first_word` el mismo texto dos veces (la fila de argv y el carril
    // que ya existia), y en `max` la barra de `tab` —que son esos mismos
    // tres numeros— montada encima de las cajas de argv.
    argumentos: vacio && puedeArgs ? (opts.args || []).map(String) : [],
    // Y aparte, los argumentos a secas: el marco puede dibujar mucho y aun
    // asi tener PASOS sueltos sin nada —la llave de apertura, las
    // declaraciones, antes de que ninguna variable tenga valor—. `sceneAt`
    // los usa como ultimo recurso para ese paso concreto. Medido: 55 de los
    // 1709 pasos abrian el escenario en blanco, y `max` abria seis seguidos.
    args: puedeArgs ? (opts.args || []).map(String) : [],
    // `sceneAt` dibuja con el plan DEL MARCO, no con el de cabeza, asi que
    // estos dos tienen que viajar hasta aqui o el modo bits no se entera.
    bits: Boolean(opts.bits),
    bitVars: opts.bitVars,
    vacio,
  }
}

/**
 * Decide el reparto mirando la traza entera: UN reparto POR FUNCIÓN.
 *
 * Antes se agrupaba solo por nombre de variable, y eso junta cosas que no son
 * la misma: en `tab_mult` la `n` de `main` vale 9 y el parámetro `n` de
 * `ft_putnbr` llega a 81. Fundidas en una sola entrada, la escala de las
 * barras salía 81 y las dos barras de `main` se dibujaban planas contra el
 * suelo. Un marco de pila es un contexto distinto: tiene sus variables y su
 * propia escala, y el dibujo sigue al marco en el que está la ejecución —que
 * es además lo que ya hacía la tabla de Estado, así que ahora concuerdan.
 *
 * @param {Array} steps pasos del trazador
 * @param {object} [opts]
 * @param {boolean} [opts.bits] dibujar los enteros como bytes (ejercicios de bits)
 */
export function planScene(steps, opts = {}) {
  const pasos = Array.isArray(steps) ? steps : []
  const porFn = new Map()
  for (const p of pasos) {
    const fn = p.functionName || ''
    if (!porFn.has(fn)) porFn.set(fn, [])
    porFn.get(fn).push(p)
  }

  // Antes cada sitio que llamaba aqui tenia que acordarse de pasar
  // `bits: pareceDeBits(fuente)`. Con `fuente` lo decide un solo sitio, y de
  // paso sale la lista de variables que el codigo toca bit a bit.
  const resuelto = {
    ...opts,
    bits: Boolean(opts.bits ?? pareceDeBits(opts.fuente)),
    bitVars: opts.bitVars ?? variablesDeBits(opts.fuente),
  }

  const marcos = new Map()
  for (const [fn, suyos] of porFn) marcos.set(fn, planDeMarco(suyos, { ...resuelto, fn }))

  // El marco con más pasos representa al plan para quien solo pregunta si hay
  // algo que dibujar, y da el reparto por defecto si un paso no dice función.
  let principal = null
  let masPasos = -1
  for (const [fn, suyos] of porFn) {
    if (suyos.length > masPasos) { masPasos = suyos.length; principal = fn }
  }
  const cabeza = marcos.get(principal) || planDeMarco([], resuelto)

  return {
    ...cabeza,
    marcos,
    principal,
    bits: resuelto.bits,
    bitVars: resuelto.bitVars,
    vacio: marcos.size === 0 || [...marcos.values()].every((m) => m.vacio),
  }
}

const valorDe = (step, nombre) => (step?.variables || []).find((v) => v.name === nombre)

/**
 * La escena de UN paso, con el reparto ya fijado.
 * Devuelve `items` para <IsometricStage>.
 */
/** Una caja por argumento con su `argv[n]` debajo: lo que se escribe en el
 *  terminal, puesto donde empieza la ejecucion. Sin cartel encima: los `sub`
 *  ya lo dicen, y un titulo tapaba la primera caja cuando solo hay tres. */
function filaDeArgumentos(args, y) {
  return args.map((a, i) => ({
    key: `ar_${i}`, x: i, y, h: 1,
    label: a === '' ? '""' : a,
    sub: `argv[${i + 1}]`,
    tone: 'base',
  }))
}

/* ULTIMO RECURSO. Si el paso no dibuja nada, y estamos en el marco donde vive
   `argv` —o sea, en `main`—, se pinta la linea de comandos. No es relleno: en
   `int i;`, antes de que ninguna variable tenga valor, el unico estado que
   existe de verdad ES lo que se tecleo en el terminal.

   Por PASO y no por marco, que es la diferencia con el bloque 0bis de
   `escenaDe`: `max` dibuja su array `tab` casi todo el rato, asi que su marco
   no cuenta como vacio, y aun asi abria con seis pasos seguidos en blanco. Y
   por paso no duplica: donde el array ya se dibuja, esta fila no se anade.

   Va envolviendo y no dentro porque `escenaDe` tiene un `return` temprano
   —el modo bits— que se lo saltaba. Medido: 55 pasos en blanco de 1709 en 13
   ejercicios; metido dentro bajaban a 10, pero `print_bits` conservaba los
   seis suyos justamente por ese return. Envolviendo quedan 4, y con la fila de
   punteros de abajo, 2: los dos de `fizzbuzz`, que no recibe argumentos y abre
   con `int i;` sin una sola variable con valor. Ahi no hay nada que dibujar. */
/* Una caja por puntero, etiquetada con la direccion que lleva dentro y con el
   nombre debajo. No es relleno ni invento: la direccion es el valor trazado.

   Es el unico dibujo posible —y el que hace falta— en el marco de una funcion
   que solo recibe punteros. `ft_swap` entraba con `a = 0xa2` y `b = 0xa3` y el
   escenario salia en blanco dos pasos seguidos, que es precisamente donde hay
   que ensenar que `a` no es un numero sino un sitio. El instrumentador no sabe
   a que apunta, asi que no se dibuja flecha: se dibuja que es una direccion. */
function filaDePunteros(variables, y) {
  return variables.map((v, i) => ({
    key: `pt_${i}`, x: i, y, h: 2,
    label: String(v.value),
    sub: `${v.name} →`,
    tone: v.changed ? 'accent' : 'base',
    hatch: Boolean(v.changed),
  }))
}

export function sceneAt(planCompleto, step) {
  const items = escenaDe(planCompleto, step)
  if (items.length) return items
  const plan = planCompleto?.marcos?.get(step?.functionName || '') ?? planCompleto
  const vars = step?.variables || []
  if (plan?.args?.length && vars.some((v) => v.name === 'argv')) {
    return filaDeArgumentos(plan.args, 0)
  }
  // Fuera de `main` no hay `argv` que dibujar, pero puede haber punteros.
  const punteros = vars.filter((v) => v.name !== 'argv' && ES_DIRECCION(v.value))
  if (punteros.length) return filaDePunteros(punteros, 0)
  return items
}

function escenaDe(planCompleto, step) {
  if (!planCompleto || !step) return []
  // El dibujo sigue al marco de pila: dentro de `ft_putnbr` se ven SUS
  // variables, no las de `main`, igual que hace la tabla de Estado.
  const plan = planCompleto.marcos?.get(step.functionName || '') ?? planCompleto
  const items = []
  let y = 0

  // 0bis. Los argumentos del programa, solo en el marco de `main`. Una caja
  //       por argumento con su `argv[n]` debajo: lo mismo que se ve escrito
  //       en el terminal, puesto donde empieza la ejecucion.
  if (plan.argumentos?.length) {
    items.push(...filaDeArgumentos(plan.argumentos, y))
    y += 2
  }

  // 0. Los arrays de enteros, arriba del todo: cuando hay uno, ES el
  //    algoritmo. En `sort_int_tab` el cursor señala la celda que se está
  //    comparando y las barras cambian de altura al intercambiarse, que es
  //    exactamente lo que el alumno necesita ver y antes no veía: hasta ahora
  //    `tab` era una dirección y lo que se animaba eran los contadores.
  for (const arr of plan.arrays || []) {
    const v = valorDe(step, arr.nombre)
    const { valores, hayMas } = v && esArray(v) ? valoresDe(v.value) : { valores: [], hayMas: false }
    const cursores = plan.indices
      .map((ix) => ({ nombre: ix.nombre, n: Number(valorDe(step, ix.nombre)?.value) }))
      .filter((c) => Number.isInteger(c.n) && c.n >= 0 && c.n < valores.length)
    const activos = new Set(cursores.map((c) => c.n))

    items.push(
      ...barRow(valores, {
        y,
        prefix: `a_${arr.nombre}_`,
        peak: arr.pico,
        hayMas,
        toneOf: (_n, i) => (activos.has(i) ? 'accent' : 'base'),
      })
    )
    // La etiqueta solo si hay fila que etiquetar: en `max`, `tab` existe
    // desde la primera linea de `main` pero esta vacio hasta el bucle, y el
    // cartel se quedaba con su linea apuntando al aire.
    if (valores.length) {
      items.push({
        type: 'callout', key: `lbl_${arr.nombre}`, x: -1, y, z: 0,
        text: arr.nombre, dx: -56, dy: 0, tone: 'base',
      })
    }
    cursores.forEach((c, n) =>
      items.push(pointer(`pa_${arr.nombre}_${c.nombre}`, c.n, y, `${c.nombre} = ${c.n}`, { dy: 54 + n * 20 }))
    )
    y += 2
  }

  // 0b. Las listas enlazadas con carga de texto: una fila de nodos que acaba
  //     en el NULL donde para el `while (lst)`.
  for (const lista of plan.nodos || []) {
    const v = valorDe(step, lista.nombre)
    const { textos, hayMas } = v && esLista(v)
      ? textosDe(v.value)
      : { textos: [], hayMas: false }

    // Sin cursor de índice, a propósito. Una lista enlazada no se indexa: en C
    // no existe `lst[2]`, se llega al tercer nodo siguiendo dos punteros. El
    // dibujo le ponía encima el `i` del bucle de `main` —que cuenta argumentos,
    // no nodos— y además lo repetía en cada fila, con la misma clave de React.
    // La posición del puntero ya se ve: su fila arranca en el nodo al que
    // apunta, así que la fila se acorta a medida que avanza.
    items.push(...nodeRow(textos, { y, prefix: `nd_${lista.nombre}_`, hayMas }))
    items.push({
      type: 'callout', key: `lbl_${lista.nombre}`, x: -1, y, z: 0,
      text: lista.nombre, dx: -56, dy: 0, tone: 'base',
    })
    y += 2
  }

  // 1. Las cadenas, una fila por carril. Los índices que apuntan a la primera
  //    fila se dibujan como puntero debajo de su celda.
  for (const carril of plan.carriles) {
    const v = valorDe(step, carril.nombre)
    const ahora = v && esCadena(v) ? String(v.value) : ''
    // Un puntero que camina: se dibuja la cadena entera y el cursor marca
    // cuánto lleva avanzado, en vez de redibujar una cadena más corta.
    const camina = Boolean(carril.base) && carril.base.endsWith(ahora)
    const texto = carril.fijo ?? (camina ? carril.base : ahora)

    const cursores = y === 0 && !(plan.arrays || []).length
      ? plan.indices
          .map((ix) => ({ nombre: ix.nombre, n: Number(valorDe(step, ix.nombre)?.value) }))
          .filter((c) => Number.isInteger(c.n) && c.n >= 0 && c.n <= texto.length)
      : []
    // Un puntero que anda NO es un índice. Su flecha decía `str = 1`, y `str`
    // no vale 1: vale una dirección, y el 1 es lo que ha avanzado. Rotularlo
    // como un índice enseña justo el error que arruina los ejercicios de
    // punteros. Lo que de verdad hay en la casilla señalada es `*str`, que
    // además es la notación que el alumno tiene que aprender a leer.
    if (camina) cursores.push({ nombre: carril.nombre, n: carril.base.length - ahora.length, anda: true })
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
      items.push(
        pointer(`p_${c.nombre}`, c.n, y, c.anda ? `*${c.nombre}` : `${c.nombre} = ${c.n}`, {
          dy: 54 + n * 20,
        })
      )
    )
    y += 2
  }

  // 2. Un entero en modo bits se dibuja como byte: ahí el bit ES el significado.
  if (plan.bits) {
    // El indice NO se dibuja como byte; se usa para senalar QUE bit se esta
    // mirando. En `print_bits`, `i` va de 7 a 0: pintarlo como `00000111` no
    // decia nada, y en cambio puesto como cursor sobre el octeto cuenta el
    // algoritmo entero. Es el mismo recurso que usan las cadenas y los
    // arrays aqui mismo: la estructura quieta, el cursor moviendose.
    const indices = plan.contadores
      .map((c) => ({ nombre: c.nombre, v: valorDe(step, c.nombre) }))
      .filter((c) => c.v && INDICE.test(c.nombre))
      .map((c) => ({ nombre: c.nombre, n: numeroDe(c.v) }))
      .filter((c) => Number.isInteger(c.n) && c.n >= 0 && c.n < 8)

    // Los chars PRIMERO: el byte del que va el ejercicio suele ser un
    // `unsigned char octet`, y antes no se dibujaba ninguno porque el modo
    // bits solo miraba los enteros.
    const tocados = plan.bitVars
    for (const c of [...plan.caracteres, ...plan.contadores]) {
      const v = valorDe(step, c.nombre)
      if (!v || !esByteDeBits(v, c.nombre)) continue
      // Si sabemos que variables toca el codigo bit a bit, solo esas. Si no
      // lo sabemos (no llego el fuente), se dibujan todas: mejor de mas que
      // dejar el ejercicio sin nada, que es de donde se viene.
      if (tocados && tocados.size && !tocados.has(c.nombre)) continue
      const n = numeroDe(v)
      // El bit que se está mirando se enciende EN EL OCTETO, no solo en una
      // flecha debajo. Antes `bitRow` no recibía `toneOf`, así que el tono lo
      // fijaba el valor del bit y las ocho casillas no cambiaban en toda la
      // traza: `print_bits` son 34 pasos y el alumno veía dos dibujos. Que el
      // 1 siga distinguiéndose no depende del tono —lleva trama y lleva su
      // etiqueta—, así que el color queda libre para lo que sí se mueve.
      const columnas = new Set(indices.map((idx) => idx.n))
      items.push(
        ...bitRow(n, {
          y,
          prefix: `b_${c.nombre}_`,
          toneOf: columnas.size ? (bit, i) => (columnas.has(i) ? 'accent' : 'base') : null,
        })
      )
      items.push({
        type: 'callout', key: `lblb_${c.nombre}`, x: -1, y, z: 0,
        text: `${c.nombre} = ${n}`, dx: -14, dy: 0, tone: v.changed ? 'accent' : 'base',
      })
      // `bitRow` dibuja del bit 7 al 0, asi que la columna del bit k es 7-k.
      /* 84 y no 54: debajo de una losa hay DOS bandas ocupadas, no una. La
         suya propia, con su `2^n`, y la de la losa siguiente, que cae en la
         misma columna de pantalla 48 px más abajo. Una pastilla centrada en
         54 aterriza justo en la segunda. Medido con getBBox() sobre los 329
         compases, no a ojo: ver `legible.mjs`. */
      indices.forEach((idx, k) =>
        items.push(pointer(`pb_${c.nombre}_${idx.nombre}`, 7 - idx.n, y, `${idx.nombre} = ${idx.n}`, { dy: 84 + k * 26 }))
      )
      // 3 y no 2: cada celda lleva su `2^n` debajo, y con 2 las filas se
      // montaban una encima de otra. Se vio en una captura, no en un test.
      y += 3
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
  //
  //    Un array de enteros es un carril igual que una cadena, y al principio
  //    no estaba contemplado aquí: `size` y `temp` se dibujaban en x=0, y=0,
  //    que es LA MISMA CELDA que el primer elemento de `tab`. Dos cubos en el
  //    mismo sitio, uno tapando al otro.
  // 3. Escalares sueltos. Un número dentro de un cubo es una tabla con pasos
  //    de más, así que SOLO se dibujan cuando no hay ninguna estructura que
  //    recorrer: ahí el diagrama no compite con la tabla de Estado, y lo
  //    que se compara es la magnitud.
  //
  //    Lo intenté al revés —dibujar también el acumulador cuando hay carril,
  //    porque son 19 marcos los que tienen uno sin dibujar— y la prueba de
  //    aquí al lado tenía razón: `n` en un cubo junto a `n` en la tabla es la
  //    misma variable dos veces. Que `fprime` enseñe tres dibujos en 35 pasos
  //    no es un fallo del dibujante; es que `fprime` no recorre nada, y una
  //    estructura inventada para rellenar sería peor que la cadena quieta.
  //    Lo que faltaba ahí era la frase de cada paso, y eso ya está.
  if (!plan.carriles.length && !(plan.arrays || []).length && !(plan.nodos || []).length) {
    const sueltos = [...plan.contadores, ...plan.caracteres]
      .map((c) => ({ c, v: valorDe(step, c.nombre) }))
      .filter((e) => e.v)

    const numeros = sueltos.filter((e) => /^-?\d+$/.test(String(e.v.value)))
    const otros = sueltos.filter((e) => !/^-?\d+$/.test(String(e.v.value)))

    items.push(
      ...valueBars(numeros.map((e) => Number(e.v.value)), {
        x: 0, prefix: 'n_', peak: plan.escala,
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

/**
 * Que variables manipula el codigo BIT A BIT.
 *
 * Sin esto, el modo bits dibujaba como byte cualquier char que hubiera en el
 * marco. En `print_bits` eso metia `c`, que guarda el caracter '0' o '1' que
 * se va a imprimir: su fila decia `00110000`, el ASCII del cero. Es cierto
 * —un char es un byte— y es ruido: compite por la pantalla con el octeto, que
 * es de lo que va el ejercicio, y el alumno no tiene como saber cual mirar.
 *
 * Se decide por el codigo, igual que `pareceDeBits`: el nombre que aparece a
 * un lado de `<<`, `>>`, `&`, `|`, `^`, o del `% 2`, `* 2`, `/ 2` con que se
 * escriben esas mismas operaciones sin operadores.
 */
export function variablesDeBits(codigo) {
  const src = String(codigo || '')
  const nombres = new Set()
  const apunta = (re) => { for (const m of src.matchAll(re)) nombres.add(m[1] || m[2]) }
  // A la izquierda del operador: `octet >> i`, `n & 1`, `mascara |= ...`.
  apunta(/\b([A-Za-z_]\w*)\s*(?:<<|>>|&(?!&)|\|(?!\|)|\^)=?/g)
  // A la derecha, solo de una mascara y solo si el operador es binario de
  // verdad, es decir si tiene operando a su izquierda. Sin ese `[\w)\]]` el
  // `&c` de `write(1, &c, 1)` —coger la direccion, no hacer un and— metia a
  // `c` en la lista, que es justo el ruido que se viene a quitar. La derecha
  // de un desplazamiento no entra nunca: eso es cuantos bits, no el byte.
  apunta(/[\w)\]]\s*(?:&(?!&)|\|(?!\|)|\^)\s*\(?\s*([A-Za-z_]\w*)/g)
  // La descomposicion binaria escrita sin operadores de bits.
  apunta(/\b([A-Za-z_]\w*)\s*[%*/]\s*2\b/g)
  nombres.delete(undefined)
  return nombres
}

/** ¿Este ejercicio va de bits? Lo dice su código, no su nombre. */
export function pareceDeBits(codigo) {
  const src = String(codigo || '')
  // `[\w)\]]\s*&\s*\(` es el and con un parentesis a la derecha: el idioma de
  // `n & (n - 1)`. Pide operando a la IZQUIERDA para no confundirse con el `&`
  // de coger una direccion, que nunca lo lleva. Sin esto, `is_power_of_2`
  // —cuyo ejercicio entero ES un truco de bits— dibujaba su `n` como una barra
  // de altura 1 en vez de como los ocho bits que explican por que funciona.
  // Medido sobre los 56: el unico que cambia de criterio es ese.
  if (/<<|>>|&\s*1\b|\|\s*\(|\^\s*\(|[\w)\]]\s*&\s*\(/.test(src) && /unsigned|char\s+octet|\bbit\b/i.test(src)) return true
  // `reverse_bits` no lleva un solo operador de bits: hace `bit * 2 + octet % 2`
  // y `octet / 2`, que es desplazar y leer el bit bajo escrito con aritmética.
  // Sigue decidiéndolo el código —no el nombre del ejercicio—, solo que ahora
  // también reconoce el idioma sin operadores. El `2` es lo que lo distingue de
  // `print_hex`, que hace lo mismo en base 16 y no es un ejercicio de bits.
  return /%\s*2\b/.test(src) && /[*/]\s*2\b/.test(src) && /unsigned|\bbit\b|\boctet\b/i.test(src)
}
