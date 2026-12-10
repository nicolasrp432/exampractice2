/* `verificar` congela el caso contra el que está escrito este texto. No
   comprueba la prosa —eso no se puede automatizar—, pero impide que el caso
   cambie por debajo y deje el guion mintiendo. Pasó: al mejorar la elección
   automática de casos, cuatro guiones se quedaron con frases falsas y los 225
   tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["FOR THE KNIFE   "]' && recorrido.stdout.trim() === 'KNIFE'

export default {
  titulo: 'last_word',
  idea: 'Encontrar la última palabra yendo desde el final: primero los espacios de la cola, después el principio de la palabra.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Tres espacios al final',
      cuerpo: 'El argumento acaba en basura. La última palabra no termina donde termina la cadena, así que hay que buscar los dos extremos de la palabra, no uno.',
      lineas: [3, 8],
      en: { linea: 4 },
      pie: 'Lo que se escribió en el terminal, espacios incluidos.',
    },
    {
      tag: 'AL FINAL',
      titulo: 'Primero llegar al \\0',
      cuerpo: 'end avanza hasta el terminador y luego retrocede uno para pisar el último carácter de verdad. El mismo i-- de rev_print, y por la misma razón.',
      lineas: [10, 11, 12, 13],
      en: { linea: 13 },
      pie: 'El cursor sobre el último carácter real.',
    },
    {
      tag: 'LA COLA',
      titulo: 'Y tirar los espacios de atrás',
      cuerpo: 'Tres vueltas hacia atrás hasta salir de los espacios. El end >= 0 de la condición protege el caso de una cadena que sea solo espacios.',
      aviso: 'Sin ese end >= 0, una entrada de puros espacios hace que end baje a -1 y siga: se leen bytes de antes de la cadena.',
      lineas: [14, 15],
      en: { linea: 15, vez: 3 },
      pie: 'El cursor al final de la palabra.',
    },
    {
      tag: 'EL PRINCIPIO',
      titulo: 'start arranca donde está end',
      cuerpo: 'Ahora se conoce el final de la palabra y hay que buscar su principio. start parte del mismo sitio y retrocede mientras lo de delante no sea un espacio.',
      lineas: [16, 18, 19],
      en: { linea: 18 },
      pie: 'Los dos cursores, juntos de momento.',
    },
    {
      tag: 'HACIA ATRÁS',
      titulo: 'start - 1, no start',
      cuerpo: 'Se mira la posición anterior para que start se quede ENCIMA de la primera letra y no una antes. Y el start > 0 corta cuando la palabra empieza la cadena.',
      lineas: [19, 20],
      en: { linea: 20, vez: 4 },
      pie: 'Los dos extremos de la palabra, localizados.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'Y del principio al final, inclusive',
      cuerpo: 'start <= end, con el igual: end apunta a la última letra y hay que escribirla. Con un < estricto saldría «KNIF» en vez de «KNIFE».',
      lineas: [21, 23, 24],
      en: { linea: 23, vez: 1 },
      pie: 'Primera letra de la palabra enviada.',
    },
  ],
}
