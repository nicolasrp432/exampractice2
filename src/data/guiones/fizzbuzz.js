import { badge } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

/* La salida del programa no pasa por la traza: el instrumentador guarda las
   variables, no lo que se escribe en el terminal. Pero está grabada en el
   recorrido (`stdout`), y es justo lo que explica este ejercicio: viendo los
   quince primeros de un tirón se ve POR QUÉ el 15 tiene que preguntarse antes
   que el 3 y el 5.

   `verificar` comprueba contra ese `stdout` que esta lista no se ha quedado
   vieja; lo ejecuta el test de los guiones. Sin eso, un cambio en la solución
   dejaría aquí un dibujo que ya no es el del programa. */

/** Los quince primeros de `stdout`, en orden. */
const SALIDA = ['1', '2', 'fizz', '4', 'buzz', 'fizz', '7', '8', 'fizz', 'buzz', '11', 'fizz', '13', '14', 'fizzbuzz']

/** El número en curso: `i` en `main`, `n` dentro de `ft_putnbr`. */
const enCurso = (paso) => numDe(paso, 'i', 'n')

/**
 * La tira de salida, con lo ya escrito en firme y lo que falta en gris.
 *
 * EN UNA SOLA FILA, y lo probé en dos de ocho: salía peor. En la proyección
 * isométrica la fila de delante tapa a la de atrás, y aquí las etiquetas son
 * largas —«fizzbuzz» no cabe en una losa—, así que medio «fizz», el 7 y el 8
 * quedaban detrás. La rejilla de `flood_fill` sí se lee en cinco filas porque
 * sus etiquetas son de UN carácter. En una fila se va en diagonal y las losas
 * salen más pequeñas, pero se leen las dieciséis.
 */
const tira = (paso) => {
  const n = enCurso(paso)
  const items = SALIDA.map((texto, k) => {
    const val = k + 1
    const activo = Boolean(n && val === n)
    const pasado = Boolean(n && val < n)
    const esEspecial = texto === 'fizzbuzz' ? 'ok' : texto === 'fizz' ? 'warn' : texto === 'buzz' ? 'info' : 'base'
    return {
      key: `s${k}`,
      x: k, y: 0, h: 1,
      label: texto,
      tone: activo ? 'accent' : pasado ? esEspecial : 'ghost',
      hatch: activo,
    }
  })
  items.push({ key: 'mas', x: SALIDA.length, y: 0, h: 1, label: '…100', tone: 'ghost' })
  if (n) {
    const txt = n % 15 === 0 ? 'i % 15 == 0 → fizzbuzz' : n % 3 === 0 ? 'i % 3 == 0 → fizz' : n % 5 === 0 ? 'i % 5 == 0 → buzz' : `escribe "${n}"`
    items.push(badge('hfb', 0, 0, `i = ${n}:`, txt, { tone: n % 15 === 0 ? 'ok' : n % 3 === 0 ? 'warn' : n % 5 === 0 ? 'info' : 'accent' }))
  }
  return items
}

export const verificar = (recorrido) => {
  const reales = String(recorrido.stdout).trim().split('\n').slice(0, SALIDA.length)
  return reales.join() === SALIDA.join()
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
      escena: tira,
      pie: 'La salida del programa. En gris, lo que aún no se ha escrito.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'write no sabe de números',
      cuerpo: 'El 1 no es múltiplo de nada, así que toca escribir el número. Y write solo manda bytes: un int no es texto, hay que convertirlo dígito a dígito.',
      aviso: 'printf no está permitido. De ahí sale la función auxiliar: convertir un entero a caracteres es trabajo tuyo.',
      lineas: [23, 24, 25, 26],
      en: { linea: 25, vez: 1 },
      escena: tira,
      pie: 'Encendido, lo que sale en esta vuelta: el propio número.',
    },
    {
      tag: 'ORDEN',
      titulo: 'El 15 se pregunta primero',
      cuerpo: 'i vale 3 y sale «fizz». Pero fíjate en el orden de los if: el 15 se comprueba antes que el 3 y el 5. Es la única decisión de diseño del ejercicio.',
      aviso: 'Si preguntas por el 3 primero, el 15 entra por ahí y nunca llega a «fizzbuzz»: 15, 30, 45... todos saldrían como «fizz». Es el fallo clásico.',
      lineas: [17, 18, 19, 20],
      en: { linea: 20, vez: 1 },
      escena: tira,
      pie: 'Mira la posición 15 de la tira: eso es lo que el orden protege.',
    },
    {
      tag: 'MÚLTIPLOS',
      titulo: 'El resto, como prueba de divisibilidad',
      cuerpo: 'i % 5 == 0 pregunta si al dividir entre cinco no sobra nada. Es la forma de preguntar «¿es múltiplo?» en C: no hay operador de divisibilidad.',
      lineas: [21, 22],
      en: { linea: 22, vez: 1 },
      escena: tira,
      pie: 'Quinta posición: «buzz», porque 5 es múltiplo de 5 y no de 3.',
    },
    {
      tag: 'RECURSIÓN',
      titulo: 'Once se parte en uno y uno',
      cuerpo: 'ft_putnbr(11) se llama a sí misma con 11 / 10 = 1, que ya cabe en un dígito y se escribe. Al volver escribe 11 % 10 = 1. El orden de la pila pone los dígitos en su sitio.',
      aviso: 'Si escribes el resto ANTES de la llamada, el número sale al revés: 11 da igual, pero 123 saldría 321.',
      lineas: [3, 5, 6, 7],
      en: { linea: 6 },
      escena: tira,
      pie: 'Posición 11 de la tira: el número que se está partiendo en dígitos.',
    },
    {
      tag: 'AVANCE',
      titulo: 'Y otra vez, cien veces',
      cuerpo: 'i++ al final del cuerpo, fuera de los if. Pase lo que pase en la decisión, el contador sube: olvidarlo dentro de una rama cuelga el programa.',
      lineas: [28, 29, 30],
      en: { linea: 28, vez: 11 },
      escena: tira,
      pie: 'El contador ya en 12, y la tira escrita hasta ahí.',
    },
  ],
}
