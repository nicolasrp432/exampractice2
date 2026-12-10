// Paso seguro de argumentos a los compiladores remotos.
//
// POR QUÉ EXISTE ESTE FICHERO
// ---------------------------
// Judge0 recibe los argumentos como UN solo string (`command_line_arguments`)
// que luego el shell vuelve a trocear. Si unimos los argumentos con espacios
// sin más, un único argumento que contenga un espacio se convierte en dos,
// y un argumento vacío desaparece:
//
//   test.entrada = ['abacadaba 42!']   → el programa recibe argc=3, no argc=2
//   test.entrada = ['']                → el programa recibe argc=1, no argc=2
//
// Como casi todos los ejercicios del examen empiezan con
// `if (argc != 2) return (write(1, "\n", 1), 0);`, eso hacía fallar 284 de los
// 726 tests con código PERFECTAMENTE correcto.
//
// La solución es entrecomillar cada argumento en comillas simples, que en sh
// son literales absolutos: lo único que hay que tratar es la propia comilla
// simple, cerrando-escapando-reabriendo ('\'').

/**
 * Entrecomilla un argumento para que el shell lo entregue intacto a argv.
 * @param {unknown} arg
 * @returns {string}
 */
export function shellQuote(arg) {
  return `'${String(arg ?? '').replace(/'/g, "'\\''")}'`
}

/**
 * Convierte una lista de argumentos en la cadena que espera Judge0,
 * preservando espacios, argumentos vacíos, comillas y metacaracteres.
 *
 * @param {unknown[]|unknown} args
 * @returns {string} cadena lista para `command_line_arguments`
 */
export function toShellArgString(args) {
  const list = normalizeArgs(args)
  return list.map(shellQuote).join(' ')
}

/**
 * Normaliza cualquier forma de entrada a un array de strings.
 * Un `undefined`/`null`/ausencia de argumentos produce [] (argc = 1),
 * que NO es lo mismo que [''] (argc = 2 con argumento vacío).
 *
 * @param {unknown[]|unknown} args
 * @returns {string[]}
 */
export function normalizeArgs(args) {
  if (Array.isArray(args)) return args.map((a) => String(a ?? ''))
  if (args === undefined || args === null) return []
  return [String(args)]
}

/**
 * Trocea una línea de órdenes como lo haría `sh`: la operación inversa de
 * `shellQuote`.
 *
 * POR QUÉ HACE FALTA
 * ------------------
 * `shellQuote` arregla el problema cuando los argumentos vienen de un test. No
 * arregla el malentendido, que es anterior: un alumno escribe
 *
 *   ./rev_wstr hello world
 *
 * y su programa recibe `argc = 3`, así que el `if (argc != 2)` le imprime un
 * salto de línea y se va. El código está bien; lo que está mal es la orden.
 * Para enseñar eso hay que poder trocear lo que el alumno escribe y
 * ENSEÑARLE el argv que sale, que es justo lo que hace el pilar 7.
 *
 * Devuelve también `abierta` cuando queda una comilla sin cerrar: el shell
 * pediría otra línea, y callarlo haría pensar que el troceo es el definitivo.
 *
 * @param {string} linea
 * @returns {{ args: string[], abierta: false|"'"|'"' }}
 */
export function splitShellLine(linea) {
  const texto = String(linea ?? '')
  const args = []
  let actual = null // null = todavía no hemos empezado una palabra
  let comilla = false // false | "'" | '"'
  const empujar = (c) => { actual = (actual ?? '') + c }
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    if (comilla === "'") {
      // En comillas simples NADA es especial, ni la barra invertida.
      if (c === "'") comilla = false
      else empujar(c)
      continue
    }
    if (comilla === '"') {
      if (c === '"') { comilla = false; continue }
      // Dentro de dobles, la barra solo escapa a unos pocos.
      if (c === '\\' && i + 1 < texto.length && '"\\$`'.includes(texto[i + 1])) {
        empujar(texto[++i])
        continue
      }
      empujar(c)
      continue
    }
    if (c === "'" || c === '"') { comilla = c; actual = actual ?? ''; continue }
    if (c === '\\' && i + 1 < texto.length) { empujar(texto[++i]); continue }
    if (c === ' ' || c === '\t') {
      if (actual !== null) { args.push(actual); actual = null }
      continue
    }
    empujar(c)
  }
  if (actual !== null) args.push(actual)
  return { args, abierta: comilla }
}
