/* LAS SEIS ESCENAS ERAN LA GENÉRICA
   ---------------------------------
   Y este ejercicio es, literalmente, «rellenar un buffer de derecha a
   izquierda»: lo que hay que ver es el buffer. La genérica dibujaba `nbr`, `n`,
   `res` y `len` como cuatro losas sueltas, y `res` encima miente mientras el
   buffer no está completo —el trazador lo lee como cadena C desde el índice 0,
   que todavía es basura, así que sale `""`—.

   De qué se deriva cada cosa, para que nada vaya copiado:
   · el texto final, de `stdout`;
   · qué posiciones están escritas, de `len`, que es el índice que baja;
   · cuántos dígitos se han contado, de `len` dentro de `len_nbr`.
   Si el caso cambia, el dibujo cambia con él. */

import { arc, badge, charRow, pointer } from '../../components/iso/scenes.js'
import { numDe, varDe } from './_lib/paso.js'

const textoFinal = (recorrido) => String(recorrido?.stdout ?? '').replace(/\n+$/, '')

/* CONTAR DÍGITOS
   `len_nbr` divide entre diez, así que cuenta de derecha a izquierda. Los
   dígitos ya contados van en firme y los que faltan en hueco. El `len` de
   verdad incluye el sitio del signo, y la losa de abajo lo desglosa. */
const contar = (paso, recorrido) => {
  const final = textoFinal(recorrido)
  if (!final) return []
  const signo = final.startsWith('-')
  const digitos = signo ? final.slice(1) : final
  const len = numDe(paso, 'len')
  const contados = len === null ? 0 : Math.max(0, len - (signo ? 1 : 0))
  const desde = digitos.length - contados
  const items = charRow(digitos, {
    terminator: false,
    toneOf: (_c, k) => (k === desde ? 'accent' : k > desde ? 'ok' : 'ghost'),
    subOf: (_c, k) => (k === desde ? 'la última división' : ''),
  })
  items.push({
    key: 'len', x: 0, y: 2, h: 1,
    label: String(len ?? '?'),
    sub: signo ? `${contados} dígitos + 1 del signo` : `${contados} dígitos`,
    tone: 'info', hatch: true,
  })
  if (contados > 0 && desde < digitos.length - 1) {
    items.push(arc('div', { x: digitos.length - 1, y: 0 }, { x: desde, y: 0 }, 'n /= 10', { tone: 'warn', lift: 68 }))
  }
  items.push(badge('lenb', 0, 0, 'len', `${len ?? '?'} huecos`, { tone: 'info' }))
  return items
}

/* EL BUFFER
   `len` es el índice que baja, así que las posiciones de `len` en adelante ya
   están escritas y las de antes no. Cuando `res` ya vale el texto completo
   —después de `res[0] = '-'`— se dibuja entero: lo dice la propia traza, no un
   número de línea escrito a mano aquí. */
const buffer = (paso, recorrido) => {
  const final = textoFinal(recorrido)
  if (!final) return []
  const len = numDe(paso, 'len')
  const completo = String(varDe(paso, 'res') ?? '') === final
  const escrito = completo ? 0 : len === null ? final.length : len
  const celdas = final.split('').map((c, k) => (k >= escrito ? c : '?'))
  const items = charRow(celdas.join(''), {
    terminator: true,
    toneOf: (_c, k) => (completo ? 'ok' : k === escrito ? 'accent' : k > escrito ? 'ok' : 'ghost'),
    subOf: (_c, k) => (k === escrito && !completo ? 'lo último escrito' : ''),
  })
  items.push(pointer('len', escrito, 0, completo ? 'res, ya entera' : `len = ${len}`, { dy: 66 }))
  if (!completo && escrito < final.length) {
    items.push(arc('back', { x: final.length, y: 0 }, { x: escrito, y: 0 }, 'res[--len]', { tone: 'ok', lift: 70 }))
  }
  items.push(
    badge('bufb', 0, 0, completo ? 'resultado' : 'buffer', completo ? `"${final}"` : `len = ${len ?? final.length}`, {
      tone: completo ? 'ok' : 'info',
    })
  )
  return items
}

/* POR QUÉ `long`
   Un solo número lo exige, y el dibujo lo enseña: el int más negativo no tiene
   positivo que quepa en un int, porque el rango no es simétrico. */
const elLong = (paso) => {
  const nbr = numDe(paso, 'nbr')
  const n = numDe(paso, 'n')
  if (nbr === null) return []
  return [
    { key: 'nbr', x: 0, y: 0, h: 1, label: String(nbr), sub: 'nbr · int, con su signo', tone: 'info' },
    { key: 'n', x: 2, y: 0, h: 1, label: String(n), sub: 'n · long, ya en positivo', tone: 'ok', hatch: true },
    { key: 'min', x: 5, y: 0, h: 1, label: '−2147483648', sub: 'el int más negativo', tone: 'err' },
    { key: 'max', x: 5, y: 2, h: 1, label: '+2147483647', sub: 'el mayor: uno menos, y por eso −n se desborda', tone: 'warn' },
    arc('cast', { x: 0, y: 0 }, { x: 2, y: 0 }, '(long) -nbr', { tone: 'ok', lift: 68 }),
    badge('safe', 0, 0, 'INT_MIN', 'long evita overflow', { tone: 'warn' }),
  ]
}

/* El caso va congelado: el texto habla de un negativo de cinco dígitos y de que
   el bucle para en la posición 1. */
export const verificar = (r) => (r.args || [])[0] === '-13268' && r.stdout === '-13268\n'

export default {
  titulo: 'ft_itoa',
  idea: 'Un número a texto: medir cuántos dígitos ocupa, reservar, y rellenar de derecha a izquierda.',
  compases: [
    {
      tag: 'MEDIR',
      titulo: 'Primero cuántos dígitos son',
      cuerpo: 'No se puede reservar sin saber cuánto. La función auxiliar divide entre diez hasta agotar el número y cuenta las divisiones.',
      lineas: [4, 8, 11, 12],
      en: { linea: 11, vez: 1 },
      escena: contar,
      pie: 'El contador de dígitos arrancando.',
    },
    {
      tag: 'EL SIGNO',
      titulo: 'len = (n <= 0) reserva sitio al menos',
      cuerpo: 'Esa línea vale 1 si el número es negativo o cero, y 0 si es positivo. Con una comparación reserva el hueco del guion y el dígito del cero a la vez.',
      lineas: [8, 14],
      en: { linea: 14 },
      escena: contar,
      pie: 'La longitud contada, con el signo incluido.',
    },
    {
      tag: 'RESERVAR',
      titulo: 'len + 1 y el \\0 se pone primero',
      cuerpo: 'El uno de más es el terminador, y se escribe antes de los dígitos: así el final de la cadena ya está puesto mientras se rellena hacia atrás.',
      lineas: [25, 26, 27, 28],
      en: { linea: 28 },
      escena: buffer,
      pie: 'El bloque reservado y cerrado.',
    },
    {
      tag: 'LONG, NO INT',
      titulo: 'n es long por un solo número',
      cuerpo: 'El int más negativo no tiene positivo que quepa en un int: negarlo se desborda. Copiarlo a un long es lo que permite hacer -n sin estropearlo.',
      aviso: 'Es el caso límite que la Moulinette prueba. Con int, ft_itoa(-2147483648) devuelve basura por esa única línea.',
      lineas: [19, 23, 31, 32],
      en: { linea: 32 },
      escena: elLong,
      pie: 'El número ya en positivo.',
    },
    {
      tag: 'DE DERECHA',
      titulo: 'res[--len] rellena hacia atrás',
      cuerpo: 'El resto de dividir entre diez da el último dígito, así que los dígitos salen al revés. Rellenar desde el final los coloca en orden sin darles la vuelta después.',
      lineas: [33, 35, 36],
      en: { linea: 35, vez: 1 },
      escena: buffer,
      pie: 'El primer dígito, escrito en la última posición.',
    },
    {
      tag: 'EL GUION',
      titulo: 'Y el menos va al final, en res[0]',
      cuerpo: 'El bucle paró en la posición 1 porque len llegó a 1: ese hueco es el que la primera línea reservó. Fíjate en que la condición mira nbr, no n, que ya está en positivo.',
      lineas: [38, 39, 40],
      en: { linea: 39 },
      escena: buffer,
      pie: 'La cadena completa, con su signo.',
    },
  ],
}
