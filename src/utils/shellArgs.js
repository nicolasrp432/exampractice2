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
