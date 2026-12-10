/* LAS CINCO ESCENAS ERAN LA GENÉRICA
   ----------------------------------
   Y en `main` las únicas variables son `argc` y `argv`, que el trazador guarda
   como un número y una dirección: dos losas que no enseñan nada. Lo que hay que
   ver es la línea de órdenes, con `argv[0]` fuera de la cuenta, porque el
   ejercicio entero es ese −1.

   Los argumentos salen de la traza y `argc` del paso: nada va copiado. */

import { numDe, varDe } from './_lib/paso.js'

/** La línea de órdenes: argv[0] aparte y los argumentos de verdad contados. */
const lineaDeOrdenes = (paso, recorrido, opts = {}) => {
  const { argvEnHueco = false } = opts
  const args = (recorrido?.args || []).map(String)
  const argc = numDe(paso, 'argc')
  const items = [
    { key: 'a0', x: 0, y: 0, h: 1, label: './a.out', sub: 'argv[0]: el programa', tone: 'ghost' },
    ...args.map((a, k) => ({
      key: `a${k + 1}`, x: (k + 1) * 2, y: 0, h: 1,
      label: a,
      sub: argvEnHueco ? '' : `argv[${k + 1}]`,
      tone: argvEnHueco ? 'ghost' : 'base',
      pips: argvEnHueco ? 0 : 1,
    })),
    /* En proyección isométrica «debajo» no es subir `y`: una fila en y = 2
       cruza por encima de la fila en y = 0 y le tapa las losas. Lo de debajo
       sube x E y a la vez, que es lo que mantiene la misma diagonal. */
    {
      key: 'argc', x: 4, y: 4, h: 1,
      label: `argc = ${argc ?? args.length + 1}`,
      sub: 'cuenta también ./a.out',
      tone: 'ghost',
    },
    {
      key: 'res', x: 9, y: 4, h: 1,
      label: String((argc ?? args.length + 1) - 1),
      sub: 'argc − 1: lo que se pide',
      tone: 'accent', hatch: true,
    },
  ]
  return items
}

const entrada = (paso, recorrido) => lineaDeOrdenes(paso, recorrido)

/* El (void): ninguno de los argumentos se mira, y aun así hay que nombrar a
   `argv` o el compilador no deja pasar. */
const elVoid = (paso, recorrido) => [
  ...lineaDeOrdenes(paso, recorrido, { argvEnHueco: true }),
  {
    key: 'void', x: 14, y: 4, h: 1,
    label: '(void)argv', sub: 'nombrado sin leerlo', tone: 'base',
  },
]

/* La conversión, desarmada: lo que hay que entender no es un dato sino la
   expresión, igual que el cast de ft_list_foreach. */
const conversion = (paso) => {
  const n = numDe(paso, 'n')
  const c = varDe(paso, 'c')
  if (n === null) return []
  const resto = n % 10
  return [
    { key: 'n', x: 0, y: 0, h: 1, label: String(n), sub: 'n · un entero', tone: 'base' },
    { key: 'r', x: 2, y: 0, h: 1, label: String(resto), sub: `n % 10 = ${resto}, el último dígito`, tone: 'base' },
    { key: 'z', x: 4, y: 0, h: 1, label: "'0'", sub: 'vale 48 en la tabla ASCII', tone: 'ghost' },
    /* Antes de la línea 9 `c` no existe, y rellenarla con el valor que VA a
       tener sería dibujar algo que el programa todavía no ha hecho. */
    {
      key: 'c', x: 6, y: 0, h: 1,
      label: c === null ? '?' : String(c),
      sub: c === null ? 'c, aún sin asignar' : `'0' + ${resto}: el carácter que write sabe mandar`,
      tone: c === null ? 'ghost' : 'accent',
      hatch: c !== null,
    },
    { key: 'rec', x: 0, y: 2, h: 1, label: n >= 10 ? 'n >= 10: antes, los de arriba' : 'n < 10: un solo dígito', sub: 'la recursión', tone: 'ghost' },
  ]
}

/* El salto de línea: lo que ya salió, y el \n que cierra. */
const cerrar = (_paso, recorrido) => {
  const salida = String(recorrido?.stdout ?? '').replace(/\n+$/, '')
  return [
    { key: 's', x: 0, y: 0, h: 1, label: salida || '…', sub: 'lo que put_nbr ya mandó', tone: 'base', pips: 1 },
    { key: 'n', x: 2, y: 0, h: 1, label: '\\n', sub: 'write(1, "\\n", 1), una sola vez', tone: 'accent', hatch: true },
  ]
}

/* El texto habla de cinco argumentos y de que la recursión no hace falta: el
   caso va congelado. */
export const verificar = (r) =>
  (r.args || []).length === 5 && r.stdout === '5\n'

export default {
  titulo: 'paramsum',
  idea: 'Contar cuántos argumentos llegaron: argc - 1, porque el primero es el nombre del programa.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'argc cuenta el programa también',
      cuerpo: 'Al llamar «./a.out hola», argc vale 2: el nombre del ejecutable y el argumento. Por eso lo que se pide es argc - 1, no argc.',
      aviso: 'Imprimir argc a secas es el error del ejercicio: con cero argumentos daría 1 en vez de 0. El -1 es toda la lógica que hay.',
      lineas: [13, 14, 16],
      en: { linea: 14 },
      escena: entrada,
      pie: 'El argumento que se pasó por el terminal.',
    },
    {
      tag: 'EL (void)',
      titulo: '(void)argv: callar al compilador',
      cuerpo: 'El ejercicio no usa argv, y con -Wall -Wextra -Werror un parámetro sin usar es un error de compilación. Ese cast lo marca como usado a propósito.',
      lineas: [15],
      en: { linea: 15 },
      escena: elVoid,
      pie: 'Estado de main antes de imprimir.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'Y write no sabe escribir números',
      cuerpo: 'Hay que convertir el entero a caracteres. La función auxiliar divide entre diez para sacar los dígitos por la derecha, y se llama a sí misma para los de arriba.',
      lineas: [3, 7, 8],
      en: { linea: 4 },
      escena: conversion,
      pie: 'El marco de la conversión.',
    },
    {
      tag: 'UN DÍGITO',
      titulo: "'0' + n % 10",
      cuerpo: 'El resto de dividir entre diez es el último dígito; sumarle «0» lo convierte en el carácter que se puede escribir. Con un solo argumento, la recursión no hace falta.',
      lineas: [9, 10],
      en: { linea: 9 },
      escena: conversion,
      pie: 'El dígito convertido en carácter.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Y el salto de línea obligatorio',
      cuerpo: 'Fuera de la conversión, una sola vez. Es el write que casi todos los ejercicios del examen comparten y el que más veces se olvida.',
      lineas: [17, 18],
      en: { linea: 17 },
      escena: cerrar,
      pie: 'Estado final.',
    },
  ],
}
