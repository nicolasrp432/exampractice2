import { textoDeValor } from './sceneFromTrace.js'
import { findFunctions } from '../tracer/parser.js'

/* ─────────────────────────────────────────────────────────────────────────────
   El pie de foto de cada paso de la traza: qué acaba de pasar, en una frase.

   POR QUÉ HACE FALTA
   ------------------
   El recorrido ya enseña el dibujo, la línea de código resaltada y la tabla de
   variables, los tres sincronizados. Falta lo que convierte eso en una
   explicación: el VERBO. La tabla dice `result = 42`; no dice que hace un
   instante valía 4. La transición es justo la información que no está en
   ningún otro panel, y es la que hace que un paso se entienda.

   El `desglose` escrito a mano da el POR QUÉ, pero solo engancha en el 43 % de
   los pasos —está redactado en pseudocódigo y bajar el listón del emparejador
   ataría explicaciones a líneas que no son—. Así que en 6 de cada 10 pasos el
   alumno veía un dibujo moviéndose sin una palabra.

   POR QUÉ SE DERIVA Y NO SE ESCRIBE
   ---------------------------------
   Porque 1709 frases escritas a mano serían 1709 ocasiones de mentir, y una
   explicación falsa con pinta de autoridad es peor que ninguna: el alumno no
   tiene cómo saber que le están mintiendo. Todo lo que se dice aquí sale de
   comparar el paso con el anterior y de leer la línea que el trazador dice que
   está ejecutando. Si de ahí no sale nada seguro, no se dice nada.
   ──────────────────────────────────────────────────────────────────────────── */

/** Un valor tal y como se lee dentro de una frase, con las comillas que le toquen. */
export function valorEnFrase(v) {
  const bruto = String(textoDeValor(v) ?? '')
  const tipo = String(v?.type || '')
  // `char` llega del trazador como `H (72)`: la letra y su ASCII. En una frase
  // se lee mejor con la letra entrecomillada y el número detrás.
  if (tipo === 'char') {
    // `.+` y no `.`: un carácter de control ya viene escapado como `\x02`.
    const m = bruto.match(/^(.+) \((\d+)\)$/)
    return m ? `'${m[1]}' (${m[2]})` : bruto
  }
  if (tipo === 'char *') return `"${bruto}"`
  // Punteros (`0xa1`, `NULL`), enteros, arrays (`[3,2,1]`) y listas
  // (`a → b → NULL`) ya se leen solos; entrecomillarlos sería mentir sobre su
  // tipo.
  return bruto === '' ? '""' : bruto
}

/**
 * La línea de la llave de apertura de cada función del código.
 *
 * Es el marcador fiable de «aquí empieza un marco nuevo»: el trazador pone una
 * sonda de entrada justo ahí. Hacía falta porque mirar si cambió el nombre de
 * la función NO detecta la recursión —`ft_putnbr` llamándose a sí misma sigue
 * llamándose `ft_putnbr`—, y son 36 entradas reales en las 56 trazas
 * grabadas: `fizzbuzz`, `do_op` y `add_prime_sum` entre ellas. Sin esto, una
 * llamada recursiva se narraba como si una variable hubiera nacido sola, y las
 * vueltas del marco nuevo se sumaban a las del anterior.
 */
export function llavesDe(fuente) {
  const mapa = new Map()
  const src = String(fuente || '')
  let funciones = []
  try {
    funciones = findFunctions(src).functions || []
  } catch {
    return mapa
  }
  for (const f of funciones) {
    if (!f?.name || typeof f.bodyStart !== 'number') continue
    // Offset de carácter → número de línea 1-based.
    let linea = 1
    for (let i = 0; i < f.bodyStart && i < src.length; i++) if (src[i] === '\n') linea++
    mapa.set(f.name, linea)
  }
  return mapa
}

/** ¿`corto` es el final de `largo`? Entonces el puntero avanzó, no cambió la cadena. */
function esSufijo(largo, corto) {
  const a = String(largo ?? '')
  const b = String(corto ?? '')
  return b.length < a.length && a.endsWith(b)
}

const porNombre = (paso) => {
  const m = new Map()
  for (const v of paso?.variables || []) m.set(v.name, v)
  return m
}


/**
 * Las frases de una traza entera, una por paso.
 *
 * Se calcula de golpe y no paso a paso porque casi toda frase necesita el paso
 * anterior —y la de una condición, el siguiente—, y porque así se memoiza una
 * vez por traza en lugar de recalcularse en cada clic.
 *
 * @param {Array} pasos pasos ya normalizados (`line`, `functionName`, `variables`)
 * @param {{fuente?: string}} opciones el código que se está trazando
 * @returns {Array<{texto: string, tipo: string, vuelta: number}|null>} misma longitud que `pasos`
 */
export function narrarTraza(pasos, { fuente = '' } = {}) {
  const lineas = String(fuente || '').split('\n')
  const llaves = llavesDe(fuente)
  const lista = pasos || []
  const vistas = new Set()

  // Una pila de marcos de verdad, no un contador global: cada marco cuenta sus
  // propias vueltas por línea, y al volver de una llamada se recuperan las del
  // marco que la hizo. Con un solo contador, `ft_putnbr` recursiva sumaba las
  // vueltas de las cuatro llamadas anidadas y el alumno leía «12ª vez» en la
  // primera línea de una función que acababa de empezar.
  const pila = [{ fn: lista[0]?.functionName, golpes: new Map() }]

  return lista.map((paso, i) => {
    const previo = i > 0 ? lista[i - 1] : null
    const fn = paso?.functionName
    const texto = (lineas[(paso?.line || 0) - 1] || '').trim()
    const entrada = llaves.get(fn) === paso?.line

    if (entrada && i > 0) {
      pila.push({ fn, golpes: new Map() })
    } else if (fn !== pila[pila.length - 1].fn) {
      // Volvemos: se descarta todo lo que quedara por encima de su marco.
      while (pila.length > 1 && pila[pila.length - 1].fn !== fn) pila.pop()
      if (pila[pila.length - 1].fn !== fn) pila[pila.length - 1] = { fn, golpes: new Map() }
    }

    const marco = pila[pila.length - 1]
    const clave = String(paso?.line)
    const vuelta = (marco.golpes.get(clave) || 0) + 1
    marco.golpes.set(clave, vuelta)

    const frase = frasePara(paso, previo, { texto, vistas, entrada })
    if (fn) vistas.add(fn)
    return frase ? { ...frase, vuelta } : null
  })
}

function frasePara(paso, previo, { texto, vistas, entrada }) {
  const fn = paso?.functionName

  // 1. Arranque y cambios de marco. Es lo primero porque un salto de función
  //    explica el paso entero: lo demás son detalles de dentro.
  if (!previo) {
    return { texto: `Arranca el programa en \`${fn}\``, tipo: 'marco' }
  }
  // La entrada se reconoce por la línea de la llave de apertura, no por el
  // cambio de nombre: así también se ve la recursión.
  if (entrada) {
    const vars = paso?.variables || []
    const args = vars.filter((v) => v.changed).map((v) => `\`${v.name}\` = ${valorEnFrase(v)}`)
    const cola = args.length ? ` con ${args.slice(0, 2).join(' y ')}` : ''
    return { texto: `Entra en \`${fn}\`${cola}`, tipo: 'marco' }
  }
  if (fn !== previo.functionName) {
    if (vistas.has(fn)) return { texto: `Vuelve a \`${fn}\``, tipo: 'marco' }
    return { texto: `Pasa a \`${fn}\``, tipo: 'marco' }
  }

  // 2. Lo que cambió de valor. El verbo y el valor ANTERIOR son lo único que
  //    no está en ninguna otra parte de la pantalla.
  const antes = porNombre(previo)
  const cambios = (paso?.variables || []).filter((v) => v.changed)
  if (cambios.length) {
    const trozos = cambios.map((v) => {
      const viejo = antes.get(v.name)
      if (!viejo) return `\`${v.name}\` arranca en ${valorEnFrase(v)}`
      const ahora = valorEnFrase(v)
      const antesTxt = valorEnFrase(viejo)
      if (ahora === antesTxt) return `\`${v.name}\` se reescribe con ${ahora}`
      // Un `char *` cuyo nuevo valor es el final del viejo no ha cambiado de
      // cadena: ha avanzado dentro de ella. Decir «"-42" → "42"» deja creer
      // que la cadena se modificó, que es justo el malentendido que arruina
      // los ejercicios de punteros.
      if (v.type === 'char *' && esSufijo(viejo.value, v.value)) {
        return `\`${v.name}\` avanza a ${ahora}`
      }
      return `\`${v.name}\`: ${antesTxt} → ${ahora}`
    })
    const sobran = trozos.length - 2
    return {
      texto: trozos.slice(0, 2).join(' · ') + (sobran > 0 ? ` · y ${sobran} más` : ''),
      tipo: 'cambio',
    }
  }

  // 3. Nada cambió. Son 475 de los 1709 pasos: llaves, declaraciones sin
  //    valor y un `return`. El trazador no pone sonda en las líneas de
  //    condición —solo en sentencias—, así que aquí nunca llega un `while`.
  if (/^return\b/.test(texto)) return { texto: `Llega al \`return\` de \`${paso.functionName}\``, tipo: 'marco' }
  if (/^\}/.test(texto)) return { texto: 'Cierra el bloque', tipo: 'control' }
  if (/^\{/.test(texto)) return { texto: 'Abre el bloque', tipo: 'control' }
  // Una declaración sin inicializar: `int\tresult;`. El trazador para aquí y
  // todavía no hay valor que contar.
  const decl = texto.match(/^(?:static\s+|unsigned\s+|const\s+)*(?:int|char|long|short|void|float|double|size_t|t_list)[\s*]+([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*;$/)
  if (decl) return { texto: `Reserva \`${decl[1]}\`, todavía sin valor`, tipo: 'control' }

  // 4. Lo que sale por pantalla. El trazador no captura la salida paso a paso,
  //    pero un `write` con literal lleva lo que escribe escrito en la propia
  //    línea, y un `write(1, &c, 1)` escribe el valor que `c` tiene AHORA, que
  //    sí está capturado. Son los 79 pasos mudos más frecuentes de las 56
  //    trazas, y en `fizzbuzz` son justo los que dan sentido al ejercicio: sin
  //    esto, el paso que escribe «fizz» no decía nada.
  const lit = texto.match(/^(?:write|ft_putstr|ft_putchar)\s*\(\s*(?:1|2)?\s*,?\s*"((?:[^"\\]|\\.)*)"/)
  if (lit) {
    const crudo = lit[1]
    if (crudo === '\\n') return { texto: 'Escribe un salto de línea', tipo: 'salida' }
    return { texto: `Escribe \`${crudo.replace(/\\n/g, '\u21b5')}\``, tipo: 'salida' }
  }
  const dir = texto.match(/^write\s*\(\s*(?:1|2)\s*,\s*&\s*([A-Za-z_]\w*)\s*,\s*1\s*\)/)
  if (dir) {
    const v = (paso?.variables || []).find((x) => x.name === dir[1])
    if (v) return { texto: `Escribe ${valorEnFrase(v)}`, tipo: 'salida' }
  }

  // Si de los datos no sale una frase segura, no se pone ninguna.
  return null
}
