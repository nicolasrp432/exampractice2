/* `verificar` congela el caso contra el que está escrito este texto. No
   comprueba la prosa —eso no se puede automatizar—, pero impide que el caso
   cambie por debajo y deje el guion mintiendo. Pasó: al mejorar la elección
   automática de casos, cuatro guiones se quedaron con frases falsas y los 225
   tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["\\thello there"]' && recorrido.stdout.trim() === 'hello'

export default {
  titulo: 'first_word',
  idea: 'Saltar los espacios de delante, imprimir hasta el siguiente separador, y pararse ahí.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un tabulador antes de la palabra',
      cuerpo: 'El argumento empieza por un tabulador. La primera palabra no empieza en la posición cero: empieza donde deje de haber espacios y tabuladores, y el tabulador cuenta igual que el espacio.',
      aviso: 'Si argc no es exactamente 2, hay que imprimir solo el salto de línea. Un argumento de más también es un caso de error.',
      lineas: [3, 7, 9],
      en: { linea: 4 },
      pie: 'Lo que se escribió en el terminal, espacios incluidos.',
    },
    {
      tag: 'SALTAR',
      titulo: 'Primer bucle: tirar lo de delante',
      cuerpo: 'Mientras haya espacio o tabulador, avanzar. Este bucle no imprime nada: solo mueve el cursor hasta la primera letra de verdad.',
      lineas: [12, 13, 14],
      en: { linea: 14, vez: 1 },
      pie: 'El cursor saliendo de los espacios.',
    },
    {
      tag: 'EMPEZAR',
      titulo: 'Segundo bucle: ahora sí, imprimir',
      cuerpo: 'El cursor está sobre la h. Desde aquí se escribe byte a byte, pero con tres frenos: el \\0, el espacio y el tabulador. Cualquiera de los tres corta.',
      lineas: [15, 17],
      en: { linea: 17, vez: 1 },
      pie: 'Primera letra de la palabra.',
    },
    {
      tag: 'CORTAR',
      titulo: 'La primera palabra, no la línea',
      cuerpo: 'Aquí el bucle no llega al \\0: para en el espacio que hay detrás de «hello», y «there» no se imprime. Eso es justo lo que se pide, la PRIMERA palabra.',
      lineas: [15, 18, 19],
      en: { linea: 18, vez: 5 },
      pie: 'El cursor al final de la palabra.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Un salto de línea, siempre',
      cuerpo: 'Haya palabra o no, la salida termina en \\n. Está fuera del bucle porque se escribe una vez, no una por carácter.',
      lineas: [20, 21],
      en: { linea: 20 },
      pie: 'Estado final del cursor.',
    },
  ],
}
