/* `verificar` congela el caso de prueba contra el que está escrito este texto.
   No comprueba la prosa —eso no se puede automatizar: de las 92 citas «...» de
   los 56 guiones, 35 son ejemplos genéricos legítimos—, pero sí impide que el
   caso cambie por debajo sin que nadie se entere. Ya pasó: al mejorar la
   elección de casos, cuatro guiones se quedaron con afirmaciones falsas y los
   225 tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["bar","foobar"]' && recorrido.stdout.trim() === 'bar'

export default {
  titulo: 'wdmatch',
  idea: 'Comprobar si la primera cadena se puede escribir usando las letras de la segunda, en orden y sin repetir.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos cursores, uno por cadena',
      cuerpo: 'No es comparar: es ver si s1 cabe dentro de s2 como subsecuencia. Para eso hacen falta dos índices que avanzan a ritmos distintos.',
      lineas: [3, 8],
      en: { linea: 4 },
      pie: 'Las dos cadenas del problema.',
    },
    {
      tag: 'LOS RITMOS',
      titulo: 'j siempre avanza, i solo si acierta',
      cuerpo: 'Fíjate en dónde están los dos ++: el de i está dentro del if y el de j fuera. s2 se recorre entero pase lo que pase; s1 solo progresa cuando encuentra su letra.',
      lineas: [10, 11, 12],
      en: { linea: 11 },
      pie: 'Los dos cursores en la salida.',
    },
    {
      tag: 'ACIERTO',
      titulo: 'Coinciden: los dos suben',
      cuerpo: 'La b de s1 está en s2, en la posición 3. i pasa a 1 y j a 4: la siguiente letra de s1 se buscará a partir de ahí, nunca antes.',
      lineas: [14, 15, 16],
      en: { linea: 15, vez: 1 },
      pie: 'Primer acierto, los dos cursores avanzados.',
    },
    {
      tag: 'EL ORDEN',
      titulo: 'Y por eso el orden importa',
      cuerpo: 'j no vuelve atrás nunca. «rab» no se podría formar con «foobar» aunque tenga las tres letras: la r está detrás de la a y de la b.',
      lineas: [12, 16],
      en: { linea: 16, vez: 5 },
      pie: 'Los dos cursores al final del recorrido.',
    },
    {
      tag: 'LA PRUEBA',
      titulo: '!argv[1][i]: se gastó s1 entera',
      cuerpo: 'Al salir del bucle hay dos motivos posibles: o se acabó s1 (éxito) o se acabó s2 (fracaso). Esta condición distingue uno del otro.',
      aviso: 'Si no se consumió s1 entera no se imprime nada, solo el salto de línea. Imprimir lo que se llevaba encontrado es el error típico.',
      lineas: [18, 19, 20],
      en: { linea: 20 },
      pie: 'El cursor de la impresión, reiniciado.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'Y se escribe s1, no lo encontrado',
      cuerpo: 'Un segundo recorrido desde cero sobre argv[1]. El j++ de dentro del write avanza dentro de la propia expresión: idiomático en C y perfectamente legal.',
      lineas: [21, 22, 25],
      en: { linea: 22, vez: 1 },
      pie: 'Primera letra de la salida.',
    },
  ],
}
