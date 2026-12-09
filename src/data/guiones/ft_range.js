/* La escena es compartida con el otro ejercicio del par: ver `_lib/rango.js`.
   Lo único que cambia entre los dos es esta fórmula, que es exactamente lo que
   dice el guion. Las celdas sin escribir se dibujan como `?` porque eso es lo
   que hay en un bloque recién salido de malloc: basura, no ceros.

   `verificar` recalcula el array desde los argumentos de la traza y lo compara
   con la salida real, así que si alguien cambia el caso de prueba el test
   avisa en vez de dejar el texto mintiendo. */

import { escenaRango, esperado } from './_lib/rango.js'

const FORMULA = (min, max, k) => min + k
const escena = escenaRango(FORMULA)

export const verificar = (recorrido) => {
  const [a, b] = recorrido.args || []
  const min = Number(a)
  const max = Number(b)
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return false
  return recorrido.stdout.trim().split('\n').join() === esperado(FORMULA, min, max).join()
}

export default {
  titulo: 'ft_range',
  idea: 'Reservar un array con los números de min a max - 1 y devolver su dirección.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos números, un array por construir',
      cuerpo: 'La función devuelve int *, así que el array tiene que sobrevivir al return. Eso descarta un array local y obliga a malloc.',
      lineas: [4, 5, 6, 7],
      en: { linea: 5 },
      escena,
      pie: 'Los dos extremos del rango.',
    },
    {
      tag: 'CUÁNTOS',
      titulo: 'max - min elementos, sin el +1',
      cuerpo: 'De 1 a 5 hay cuatro números: el 1, 2, 3 y 4. El máximo no entra, y por eso aquí no hay el +1 que sí llevaba ft_strdup.',
      aviso: 'Y el sizeof(int) tampoco es opcional: malloc pide BYTES, no elementos. Cuatro enteros son dieciséis bytes en la mayoría de máquinas.',
      lineas: [9, 10, 11],
      en: { linea: 11 },
      escena,
      pie: 'El bloque recién reservado.',
    },
    {
      tag: 'SI FALLA',
      titulo: 'malloc puede devolver NULL',
      cuerpo: 'Dos salidas por NULL en la misma función: una si el rango es imposible y otra si no hay memoria. Las dos las pide el enunciado.',
      lineas: [12, 13],
      en: { linea: 14 },
      escena,
      pie: 'El contador del relleno, en cero.',
    },
    {
      tag: 'RELLENAR',
      titulo: 'arr[i] = min + i',
      cuerpo: 'El índice va de 0 a 3 y el valor de 1 a 4: el desplazamiento es min. Es la traducción entre «posición en el array» y «número del rango».',
      lineas: [15, 17, 18],
      en: { linea: 17, vez: 1 },
      escena,
      pie: 'El primer valor, ya escrito.',
    },
    {
      tag: 'HASTA EL TOPE',
      titulo: 'Y la misma cuenta cierra el bucle',
      cuerpo: 'La condición repite max - min, el mismo número que se reservó. Si las dos cuentas no coinciden, se escribe fuera del bloque.',
      lineas: [15, 20],
      en: { linea: 17, vez: 4 },
      escena,
      pie: 'El array completo.',
    },
    {
      tag: 'QUIÉN LIBERA',
      titulo: 'La función reserva, main libera',
      cuerpo: 'Se devuelve la dirección del bloque y la función se desentiende. El free de main es la otra mitad del contrato.',
      lineas: [40, 43],
      en: { linea: 43 },
      escena,
      pie: 'El array, antes de liberarlo.',
    },
  ],
}
