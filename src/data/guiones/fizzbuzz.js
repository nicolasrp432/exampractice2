import { badge, pointer } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

/* La salida del programa no pasa por la traza: el instrumentador guarda las
   variables, no lo que se escribe en el terminal. Pero está grabada en el
   recorrido (`stdout`), y es justo lo que explica este ejercicio: viendo los
   quince primeros de un tirón —y el cierre en 100— se ve POR QUÉ el 15 tiene
   que preguntarse antes que el 3 y el 5, y por qué la condición es `i <= 100`.

   `verificar` comprueba contra ese `stdout` que esta lista y el cierre en 100
   siguen coincidiendo con la salida real del programa. */

/** Los quince primeros de `stdout`, en orden. */
const SALIDA = ['1', '2', 'fizz', '4', 'buzz', 'fizz', '7', '8', 'fizz', 'buzz', '11', 'fizz', '13', '14', 'fizzbuzz']

/** El número en curso: `i` en `main`, `n` dentro de `ft_putnbr`. */
const enCurso = (paso) => numDe(paso, 'i', 'n')

/**
 * La tira completa de FizzBuzz (1..15 + cierre en 100), con el número `i`
 * impreso en el borde oscuro de cada casilla (`rim`) para ver a golpe de vista
 * por qué 3→fizz, 5→buzz, 15→fizzbuzz y 100→buzz.
 */
const tira = (overrideN = null, { completo = false } = {}) => (paso) => {
  const n = completo ? 100 : (overrideN ?? enCurso(paso) ?? 1)
  const items = SALIDA.map((texto, k) => {
    const val = k + 1
    const activo = !completo && val === n
    const pasado = completo || val < n
    const esEspecial = texto === 'fizzbuzz' ? 'ok' : texto === 'fizz' ? 'warn' : texto === 'buzz' ? 'info' : 'base'
    return {
      key: `s${k}`,
      x: k, y: 0, h: 1,
      label: texto,
      rim: String(val),
      tone: activo ? (texto === 'fizzbuzz' ? 'ok' : 'accent') : pasado ? esEspecial : 'ghost',
      hatch: activo,
    }
  })

  // Última casilla: el cierre en i = 100 (múltiplo de 5 → buzz)
  items.push({
    key: 'mas',
    x: SALIDA.length,
    y: 0,
    h: 1,
    label: completo ? 'buzz' : '…100',
    rim: '100',
    tone: completo ? 'ok' : 'ghost',
    hatch: completo,
  })

  if (completo) {
    items.push(pointer('pfb', SALIDA.length, 0, 'i = 100 ✓', { dy: 64, tone: 'ok' }))
    items.push(badge('hfb', 0, 0, '1 .. 100:', '100 líneas escritas · return 0 ✓', { tone: 'ok' }))
  } else if (n) {
    const idx = Math.min(SALIDA.length - 1, Math.max(0, n - 1))
    const txt =
      n % 15 === 0
        ? 'i % 15 == 0 → fizzbuzz ✓'
        : n % 3 === 0
        ? 'i % 3 == 0 → fizz'
        : n % 5 === 0
        ? 'i % 5 == 0 → buzz'
        : `ft_putnbr(${n}) → "${n}"`
    const tone = n % 15 === 0 ? 'ok' : n % 3 === 0 ? 'warn' : n % 5 === 0 ? 'info' : 'accent'
    items.push(pointer('pfb', idx, 0, `i = ${n}`, { dy: 64, tone }))
    items.push(badge('hfb', 0, 0, `i = ${n}:`, txt, { tone }))
  }
  return items
}

export const verificar = (recorrido) => {
  const lineas = String(recorrido.stdout).trim().split('\n')
  const primeros = lineas.slice(0, SALIDA.length)
  return lineas.length === 100 && primeros.join() === SALIDA.join() && lineas[99] === 'buzz'
}

export default {
  titulo: 'fizzbuzz',
  idea: 'Un bucle del 1 al 100 y tres condiciones en el orden correcto: la del 15 va primero o nunca se cumple.',
  compases: [
    {
      tag: 'CONTADOR',
      titulo: 'Empieza en 1, no en 0',
      cuerpo: 'Casi todos los bucles de C arrancan en cero porque cuentan posiciones. Este cuenta números, y el enunciado pide del 1 al 100, así que arranca en uno.',
      aviso: 'La condición es i <= 100, no i < 100. Con < el 100 no sale y la Moulinette falla por un solo número.',
      lineas: [12, 14, 15],
      en: { linea: 14 },
      escena: tira(1),
      pie: 'La salida del programa del 1 al 15 y el cierre en 100.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'write no sabe de números',
      cuerpo: 'El 1 no es múltiplo de nada, así que toca escribir el número. Y write solo manda bytes: un int no es texto, hay que convertirlo dígito a dígito.',
      aviso: 'printf no está permitido. De ahí sale la función auxiliar: convertir un entero a caracteres es trabajo tuyo.',
      lineas: [23, 24, 25, 26],
      en: { linea: 25, vez: 1 },
      escena: tira(1),
      pie: 'Encendido, lo que sale en esta vuelta: el propio número.',
    },
    {
      tag: 'FIZZ (% 3)',
      titulo: 'i = 3: múltiplo de 3 → escribe «fizz»',
      cuerpo: 'Con i = 3, i % 15 == 0 es falso, así que cae al else if (i % 3 == 0) y escribe «fizz». Fíjate en el orden de los if: el 15 va siempre primero.',
      aviso: 'Si preguntas por el 3 primero, el 15 entra por ahí y nunca llega a «fizzbuzz»: 15, 30, 45… todos saldrían como «fizz».',
      lineas: [17, 18, 19, 20],
      en: { linea: 20, vez: 1 },
      escena: tira(3),
      pie: 'Posición 3 encendida con «fizz».',
    },
    {
      tag: 'BUZZ (% 5)',
      titulo: 'i = 5: múltiplo de 5 → escribe «buzz»',
      cuerpo: 'i % 5 == 0 pregunta si al dividir entre cinco no sobra nada. Es la forma idiomática de comprobar divisibilidad en C.',
      lineas: [21, 22],
      en: { linea: 22, vez: 1 },
      escena: tira(5),
      pie: 'Quinta posición: «buzz», porque 5 es múltiplo de 5 y no de 3.',
    },
    {
      tag: 'RECURSIÓN',
      titulo: 'i = 11: dos dígitos con ft_putnbr',
      cuerpo: 'ft_putnbr(11) se llama a sí misma con 11 / 10 = 1, que ya cabe en un dígito y se escribe. Al volver escribe 11 % 10 = 1. El orden de la pila coloca los dígitos en su sitio.',
      aviso: 'Si escribes el resto ANTES de la llamada, el número sale al revés: 11 da igual, pero 123 saldría 321.',
      lineas: [3, 5, 6, 7],
      en: { linea: 6 },
      escena: tira(11),
      pie: 'Posición 11: el número de dos cifras partido por la recursión.',
    },
    {
      tag: 'FIZZBUZZ (% 15)',
      titulo: 'i = 15: múltiplo de 3 y 5 → entra en la primera rama',
      cuerpo: 'Como 15 es divisible entre 3 y entre 5 a la vez (15 % 15 == 0), entra en el primer if y emite «fizzbuzz» sin tocar las ramas else if.',
      lineas: [17, 18, 28],
      en: { linea: 28, vez: 11 },
      datos: [
        { label: 'i', valor: '15' },
        { label: 'i % 15 == 0', valor: 'sí → "fizzbuzz\\n"' },
      ],
      escena: tira(15),
      pie: 'Posición 15 completada: «fizzbuzz» protegido por el orden de los if.',
    },
    {
      tag: 'CIERRE 100',
      titulo: 'i = 100 imprime «buzz», sube a 101 y termina el bucle',
      cuerpo: 'El patrón se repite hasta i = 100 (múltiplo de 5 → «buzz»). Al hacer i++, i vale 101, falla while (i <= 100) y main devuelve 0 con exactamente 100 líneas.',
      lineas: [15, 28, 30],
      en: { linea: 30 },
      datos: [
        { label: 'i final', valor: '101 (sale de i <= 100)' },
        { label: 'líneas', valor: '100 · última = "buzz" ✓' },
      ],
      escena: tira(100, { completo: true }),
      pie: 'Secuencia completa del 1 al 100 terminada con return (0).',
    },
  ],
}
