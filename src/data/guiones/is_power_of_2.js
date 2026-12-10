/* `verificar` congela el caso contra el que está escrito este texto. No
   comprueba la prosa —eso no se puede automatizar—, pero impide que el caso
   cambie por debajo y deje el guion mintiendo. Pasó: al mejorar la elección
   automática de casos, cuatro guiones se quedaron con frases falsas y los 225
   tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["8"]' && recorrido.stdout.trim() === '1'

export default {
  titulo: 'is_power_of_2',
  idea: 'Una potencia de dos tiene un único bit a 1, y eso se comprueba con una resta y un and.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un número sin signo',
      cuerpo: 'La firma pide unsigned int. No es un detalle de estilo: el truco se apoya en cómo están colocados los bits, y en los negativos esa colocación es otra.',
      lineas: [7, 11],
      en: { linea: 11 },
      pie: 'El número que se va a comprobar.',
    },
    {
      tag: 'UN SOLO BIT',
      titulo: 'En binario, las potencias llevan un 1',
      cuerpo: 'n vale 8, que es 00001000: un único bit encendido, el de 2³. Lo mismo vale para 1 (00000001), 2 (00000010) o 4 (00000100). Cualquier otro número tiene dos o más.',
      lineas: [1, 2],
      en: { linea: 2 },
      pie: 'Los ocho bits del número, con uno solo encendido.',
    },
    {
      tag: 'LA RESTA',
      titulo: 'n - 1 enciende todo lo de debajo',
      cuerpo: 'Restar uno apaga el bit más bajo que estaba encendido y enciende todos los que había por debajo. 8 es 00001000 y 7 es 00000111: no comparten ni un bit.',
      lineas: [3],
      en: { linea: 3 },
      pie: 'El número, justo antes de la operación.',
    },
    {
      tag: 'EL AND',
      titulo: 'Y por eso n & (n - 1) da 0',
      cuerpo: 'El and deja encendidos solo los bits que están en los dos números. Si no comparten ninguno, el resultado es cero, y eso prueba que había un único bit.',
      aviso: 'El n > 0 de delante no es decorativo: con n = 0 el and también da cero, y la función diría que el cero es potencia de dos. No lo es.',
      lineas: [3],
      en: { linea: 12 },
      pie: 'El resultado, de vuelta en main.',
    },
  ],
}
