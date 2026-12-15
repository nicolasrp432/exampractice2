/* LAS SEIS ESCENAS ERAN LA GENÉRICA
   ---------------------------------
   En un ejercicio que es «medir, reservar y copiar», con dos filas de
   caracteres y un bloque pedido al montón. La genérica dibujaba `s`, `dest` y
   `len` como losas con la cadena escrita dentro, que es lo contrario de lo que
   dicen los compases.

   Y dos compases caían en el MISMO paso: `EL +1` y `SI FALLA` estaban los dos
   anclados en la línea 33. Ahora `EL +1` va en la 32 —«el estado justo antes de
   reservar», que es lo que dice su pie— y `SI FALLA` en la 33, con `dest` ya
   asignado. Las líneas 34 y 35 no tienen sondeo, así que anclar ahí caía en el
   primer paso posterior, que es la copia ya hecha. */

import { arc, badge, charRow, pointer, rangeWindow } from '../../components/iso/scenes.js'
import { cadenaContada, copiaEnCurso, punteroACadena } from './_lib/cadena.js'
import { numDe, varDe } from './_lib/paso.js'

const fuente = (recorrido) => String((recorrido?.args || [])[0] ?? '')

const entrada = (_paso, recorrido) => punteroACadena(fuente(recorrido), { nombre: 's' })

const medir = (paso, recorrido) => cadenaContada(fuente(recorrido), numDe(paso, 'i'))

/* EL +1, DIBUJADO
   La fuente arriba y el bloque que se va a pedir abajo: se cuentan las casillas
   y se ve que son len + 1, no len. */
const reservar = (paso, recorrido) => {
  const s = fuente(recorrido)
  const len = numDe(paso, 'len') ?? s.length
  const items = charRow(s, { y: 0, prefix: 's', terminator: true })
  items.push(...charRow('?'.repeat(len + 1), { y: 3, prefix: 'd', terminator: false, toneOf: (_c, k) => (k === len ? 'warn' : 'ghost') }))
  items.push(rangeWindow('rw_mal', 0, len, 3, '', { tone: 'accent' }))
  items.push(arc('mal_arc', { x: len, y: 0, z: 1 }, { x: len, y: 3, z: 1 }, '+1 para \\0', { tone: 'warn', lift: 44 }))
  items.push(pointer('ptr', 0, 0, `s · ${len} + \\0`, { dy: -48, tone: 'base' }))
  items.push(pointer('pd', 0, 3, `malloc(${len} + 1)`, { dy: 70, tone: 'accent' }))
  items.push(badge('bmal', 0, 0, 'reserva:', `${len + 1} bytes en heap`, { tone: 'accent' }))
  return items
}

/* Las dos cosas que malloc puede devolver, una al lado de la otra. No sale de
   la traza porque el caso que falla no ocurre: es el contrato, no un estado. */
const siFalla = () => [
  { key: 'ok', x: 0, y: 0, h: 1, label: 'dest', sub: 'hay memoria', tone: 'ok', hatch: true },
  { key: 'nul', x: 2, y: 0, h: 1, label: 'NULL', sub: 'sin memoria', tone: 'err' },
  { key: 'ret', x: 5, y: 0, h: 1, label: 'return (NULL)', sub: 'salida segura', tone: 'warn' },
  arc('fail_arc', { x: 2, y: 0, z: 1 }, { x: 5, y: 0, z: 1 }, 'if (!dest)', { tone: 'err', lift: 56 }),
  badge('bchk', 0, 0, 'guarda:', 'if (!dest) return (NULL)', { tone: 'warn' }),
]

/* La copia, carácter a carácter: arriba el origen y abajo el destino, con lo
   ya copiado en firme y lo que falta en hueco. */
const copiar = (paso, recorrido) =>
  copiaEnCurso(fuente(recorrido), varDe(paso, 'dest'), {
    rotuloOrigen: 'src · la de main',
    rotuloDestino: 'dest · la del montón',
  })

/* Quién libera: el bloque sigue ahí después de volver, y por eso hay que
   soltarlo a mano. */
const liberar = (_paso, recorrido) => {
  const s = fuente(recorrido)
  const items = charRow(s, { prefix: 'd', terminator: true, toneOf: () => 'ok' })
  items.push(rangeWindow('rw_dup', 0, s.length, 0, '', { tone: 'ok' }))
  items.push(pointer('ptr', 0, 0, 'dup · bloque en heap', { dy: 66, tone: 'ok' }))
  items.push({
    key: 'free', x: 0, y: 3, h: 1,
    label: 'free(dup)', sub: 'libera memoria', tone: 'accent', hatch: true,
  })
  items.push(arc('fr_arc', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'main libera', { tone: 'accent', lift: 42 }))
  items.push(badge('bfr', 0, 0, 'contrato:', 'malloc aquí · free en main', { tone: 'info' }))
  return items
}

/* La lección duplica el único argumento: que la salida sea ese argumento es
   exactamente lo que el ejercicio afirma. */
export const verificar = (r) =>
  (r.args || []).length === 1 && r.stdout === `${r.args[0]}\n`

export default {
  titulo: 'ft_strdup',
  idea: 'Una copia que sobrevive a la función: medir, pedir memoria al montón y copiar.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'La copia tiene que durar más que la función',
      cuerpo: 'Un char dest[100] local desaparece al volver, y devolver su dirección es devolver basura. Esa es la razón de que este ejercicio lleve malloc.',
      lineas: [27, 28, 29],
      en: { linea: 28 },
      escena: entrada,
      pie: 'La cadena que se va a duplicar.',
    },
    {
      tag: 'MEDIR',
      titulo: 'Primero hay que saber cuánto mide',
      cuerpo: 'No se puede pedir memoria sin saber cuánta. ft_strlen cuenta hasta el \\0 y devuelve 5, que es lo que hay que reservar... más uno.',
      lineas: [4, 11, 32],
      en: { linea: 11 },
      escena: medir,
      pie: 'La longitud contada.',
    },
    {
      tag: 'EL +1',
      titulo: 'len + 1, y ese uno es el \\0',
      cuerpo: 'malloc(5) daría sitio para «hello» y para nada más. El terminador también ocupa un byte, y sin él la copia no es una cadena.',
      aviso: 'Olvidar el +1 escribe un byte fuera del bloque reservado. Es el error mortal de este ejercicio y no siempre se nota al probarlo.',
      lineas: [32, 33],
      en: { linea: 32 },
      escena: reservar,
      pie: 'El estado justo antes de reservar.',
    },
    {
      tag: 'SI FALLA',
      titulo: 'malloc puede devolver NULL',
      cuerpo: 'Comprobarlo no es paranoia de manual: el enunciado lo pide y la Moulinette lo mira. Si no hay memoria, la función devuelve NULL y quien llama decide.',
      lineas: [34, 35],
      en: { linea: 33 },
      escena: siFalla,
      pie: 'dest ya tiene dirección: esta vez no falló.',
    },
    {
      tag: 'COPIAR',
      titulo: 'Y la copia cierra con el terminador',
      cuerpo: 'El bucle copia los cinco caracteres y esta línea pone el \\0 en la sexta posición: la que el +1 del malloc dejó libre. Las dos decisiones encajan.',
      lineas: [14, 21, 24],
      en: { linea: 24 },
      escena: copiar,
      pie: 'La copia completa en el bloque nuevo.',
    },
    {
      tag: 'QUIÉN LIBERA',
      titulo: 'La función reserva, el que llama libera',
      cuerpo: 'ft_strdup devuelve la dirección del bloque y se desentiende. El free de main es la otra mitad del contrato: sin él la memoria se queda ocupada.',
      lineas: [37, 48],
      en: { linea: 48 },
      escena: liberar,
      pie: 'Estado final, antes de liberar.',
    },
  ],
}
