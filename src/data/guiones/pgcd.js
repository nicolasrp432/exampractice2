/* La escena es la de `lcm`: el bucle es el mismo algoritmo y está en `_lib/`.
   Aquí solo cambian los números de línea, porque el cuerpo del while está a
   otra altura en esta fuente. */

import { escenaEuclides } from './_lib/euclides.js'

const escena = escenaEuclides({ rescate: 10, resto: 11, giro: 12, retorno: 14 })

export const verificar = (recorrido) => {
  const [a, b] = (recorrido.args || []).map(Number)
  const mcd = (x, y) => (y ? mcd(y, x % y) : x)
  return Number.isFinite(a) && Number.isFinite(b) && recorrido.stdout.trim() === String(mcd(a, b))
}

export default {
  titulo: 'pgcd',
  idea: 'El algoritmo de Euclides: el máximo común divisor no cambia si se sustituye el mayor por el resto.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos números, un divisor común',
      cuerpo: '4 y 6. Probar divisores uno a uno funcionaría, pero Euclides lo resuelve en tres vueltas con una sola operación: el resto.',
      lineas: [4, 5, 6],
      en: { linea: 5 },
      escena,
      pie: 'Los dos números de partida.',
    },
    {
      tag: 'EL RESCATE',
      titulo: 'tmp guarda b antes de pisarlo',
      cuerpo: 'Igual que en ft_swap: b se va a sobrescribir con el resto, y su valor actual tiene que pasar a a. Sin tmp se perdería uno de los dos.',
      lineas: [8, 9, 10],
      en: { linea: 10, vez: 1 },
      escena,
      pie: 'El valor rescatado antes del giro.',
    },
    {
      tag: 'EL RESTO',
      titulo: 'b pasa a ser a % b',
      cuerpo: '4 % 6 da 4, porque 4 no llega a contener un 6. La primera vuelta solo intercambia los dos números; es a partir de la segunda cuando empiezan a bajar.',
      lineas: [11],
      en: { linea: 11, vez: 1 },
      escena,
      pie: 'El resto, ya calculado.',
    },
    {
      tag: 'EL GIRO',
      titulo: 'Y a recibe el b de antes',
      cuerpo: 'Tres asignaciones y la pareja ha girado: (4,6) pasa a (6,4). La propiedad de Euclides garantiza que el máximo común divisor de la pareja nueva es el mismo.',
      lineas: [12, 13],
      en: { linea: 12, vez: 1 },
      escena,
      pie: 'La pareja tras el primer giro.',
    },
    {
      tag: 'BAJANDO',
      titulo: '(6,4) y luego (4,2)',
      cuerpo: 'Segunda vuelta: 6 % 4 da 2. Tercera: 4 % 2 da 0, y ahí el while se corta. Cada vuelta hace los números más pequeños, así que siempre termina.',
      lineas: [8],
      en: { linea: 11, vez: 3 },
      escena,
      pie: 'La última vuelta, con b a punto de ser cero.',
    },
    {
      tag: 'RETORNO',
      titulo: 'Cuando b llega a 0, a es la respuesta',
      cuerpo: 'Se devuelve a, no b. El cero no es el resultado: es la señal de parada, y el divisor común es el número que quedó en la otra variable.',
      aviso: 'Devolver b en vez de a da siempre cero. Y el enunciado pide unsigned int: con negativos el resto en C no se comporta como esperas.',
      lineas: [14],
      en: { linea: 14 },
      escena,
      pie: 'El resultado, con b ya a cero.',
    },
  ],
}
