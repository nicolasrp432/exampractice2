/* La escena es compartida con el otro ejercicio del par: ver `_lib/rango.js`.
   Lo único que cambia entre los dos es esta fórmula, que es exactamente lo que
   dice el guion. Las celdas sin escribir se dibujan como `?` porque eso es lo
   que hay en un bloque recién salido de malloc: basura, no ceros.

   `verificar` recalcula el array desde los argumentos de la traza y lo compara
   con la salida real, así que si alguien cambia el caso de prueba el test
   avisa en vez de dejar el texto mintiendo. */

import { escenaRango, esperado } from './_lib/rango.js'

const FORMULA = (min, max, k) => max - 1 - k
const escena = escenaRango(FORMULA)

export const verificar = (recorrido) => {
  const [a, b] = recorrido.args || []
  const min = Number(a)
  const max = Number(b)
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return false
  return recorrido.stdout.trim().split('\n').join() === esperado(FORMULA, min, max).join()
}

export default {
  titulo: 'ft_rrange',
  idea: 'El mismo array que ft_range pero al revés, y el cambio cabe en una línea.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Idéntico a ft_range salvo en una línea',
      cuerpo: 'Misma firma, misma reserva, mismo bucle. Lo único que cambia es la fórmula que calcula el valor de cada posición.',
      lineas: [4, 5],
      en: { linea: 5 },
      escena,
      pie: 'Los dos extremos del rango.',
    },
    {
      tag: 'CUÁNTOS',
      titulo: 'max - min elementos y el sizeof',
      cuerpo: 'De 1 a 5 hay cuatro números. malloc pide bytes, no elementos, así que el sizeof(int) multiplica. Cuatro enteros son dieciséis bytes.',
      aviso: 'Sin el sizeof se reservan cuatro BYTES para cuatro enteros: el bucle escribe fuera del bloque y el programa se corrompe sin avisar.',
      lineas: [9, 10, 11, 12, 13],
      en: { linea: 11 },
      escena,
      pie: 'El bloque recién reservado.',
    },
    {
      tag: 'AL REVÉS',
      titulo: 'arr[i] = max - 1 - i',
      cuerpo: 'Ahí está todo el ejercicio. Con i = 0 el valor es max - 1, el más alto del rango; cada paso del índice baja uno el valor.',
      lineas: [14, 15, 17],
      en: { linea: 17, vez: 1 },
      escena,
      pie: 'El primer valor: el más alto.',
    },
    {
      tag: 'EL MENOS UNO',
      titulo: 'Y el -1 es porque max no entra',
      cuerpo: 'El rango de 1 a 5 son 1, 2, 3 y 4. Sin el menos uno el primer valor sería 5, que está fuera, y el último sería 2 en lugar de 1.',
      lineas: [17, 18],
      en: { linea: 17, vez: 2 },
      escena,
      pie: 'El segundo valor, uno menos.',
    },
    {
      tag: 'COMPLETO',
      titulo: 'Cuatro vueltas y el array lleno',
      cuerpo: 'La condición del while usa la misma cuenta que el malloc: así el bucle no puede pasarse del bloque reservado.',
      lineas: [15, 20],
      en: { linea: 17, vez: 4 },
      escena,
      pie: 'El array completo, de mayor a menor.',
    },
    {
      tag: 'QUIÉN LIBERA',
      titulo: 'La función reserva, main libera',
      cuerpo: 'main recorre el array y lo libera. El puntero que devolvió la función es el único rastro del bloque: perderlo es perder la memoria.',
      lineas: [40, 43],
      en: { linea: 43 },
      escena,
      pie: 'El array, antes de liberarlo.',
    },
  ],
}
