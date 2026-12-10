/* `verificar` congela el caso de prueba contra el que está escrito este texto.
   No comprueba la prosa —eso no se puede automatizar: de las 92 citas «...» de
   los 56 guiones, 35 son ejemplos genéricos legítimos—, pero sí impide que el
   caso cambie por debajo sin que nadie se entere. Ya pasó: al mejorar la
   elección de casos, cuatro guiones se quedaron con afirmaciones falsas y los
   225 tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello","hello!"]' && recorrido.stdout.trim() === '-33'

export default {
  titulo: 'ft_strcmp',
  idea: 'Avanzar mientras los dos caracteres coincidan y devolver la diferencia del primero que no.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos cadenas, dos punteros',
      cuerpo: 'La función no devuelve «sí» o «no»: devuelve un número con signo. Negativo si s1 va antes, positivo si va después, cero si son iguales.',
      lineas: [1, 2],
      en: { linea: 2 },
      pie: 'Las dos cadenas que se comparan.',
    },
    {
      tag: 'UN ÍNDICE',
      titulo: 'La misma i para las dos',
      cuerpo: 'Se comparan posición contra posición, así que un solo índice sirve. Si una cadena fuera más corta, su \\0 llegaría antes y ahí se decidiría.',
      lineas: [3, 5],
      en: { linea: 5 },
      pie: 'Un cursor para los dos carriles.',
    },
    {
      tag: 'LA CONDICIÓN',
      titulo: 'Iguales Y además no terminadas',
      cuerpo: 'El while pide dos cosas: que los caracteres coincidan y que s1[i] no sea el \\0. Una sola de las dos no basta para parar en el sitio correcto.',
      aviso: 'El orden importa: con s1[i] primero, dos cadenas iguales pararían bien, pero invirtiendo los términos se pueden leer bytes de más allá del final.',
      lineas: [6, 7],
      en: { linea: 7, vez: 1 },
      pie: 'Primer par de caracteres, idénticos.',
    },
    {
      tag: 'EL FINAL',
      titulo: 'Las dos acaban a la vez',
      cuerpo: 'Cinco vueltas y el cursor llega al \\0 de s1. En s2 ahí hay un «!», así que la condición falla por el primer término: los caracteres dejan de coincidir.',
      lineas: [6],
      en: { linea: 7, vez: 5 },
      pie: 'El cursor al final de las dos cadenas.',
    },
    {
      tag: 'LA RESTA',
      titulo: 'Y la diferencia es cero',
      cuerpo: 'Se restan los dos bytes donde paró: el \\0 de s1 vale 0 y el «!» de s2 vale 33. 0 - 33 da -33, negativo, que significa que «hello» va antes.',
      aviso: 'El cast a unsigned char no es decorativo: con char firmado, un byte de más de 127 es negativo y el signo del resultado sale al revés.',
      lineas: [8],
      en: { linea: 8 },
      pie: 'La posición donde se decide el resultado.',
    },
  ],
}
