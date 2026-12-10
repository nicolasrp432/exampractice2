/* EL PRIMER COMPÁS DIBUJABA BASURA, LITERALMENTE
   ----------------------------------------------
   «\ufffd \x03 \0»: el trazador lee `dst[4096]` como cadena C desde el índice 0,
   y antes de la copia ahí no hay nada escrito. Tres losas con bytes al azar,
   presentadas como un dato del programa.

   La ironía es que el compás habla justo de eso —«main declara dst[4096] y pasa
   su dirección»— así que el hueco vacío SÍ es lo que hay que enseñar; lo que no
   se puede es enseñar los bytes concretos que hoy tocaron, como si significaran
   algo. Ver `_lib/cadena.js`. */

import { copiaEnCurso } from './_lib/cadena.js'
import { varDe } from './_lib/paso.js'

const copia = (paso, recorrido) =>
  copiaEnCurso(
    varDe(paso, 'src') ?? (recorrido?.args || [])[0],
    varDe(paso, 'dest', 'dst'),
    { rotuloOrigen: 'src · lo que se lee', rotuloDestino: 'dest · el hueco de main' }
  )

/* La lección copia el único argumento: que la salida sea ese argumento es
   exactamente lo que el ejercicio afirma. */
export const verificar = (r) =>
  (r.args || []).length === 1 && r.stdout === `${r.args[0]}\n`

export default {
  titulo: 'ft_strcpy',
  idea: 'Copiar byte a byte de un sitio a otro, y cerrar el destino a mano porque el bucle no copia el \\0.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'El destino lo reserva quien llama',
      cuerpo: 'main declara dst[4096] y pasa su dirección. La función no reserva nada ni comprueba si cabe: confía en que el hueco existe y es suficiente.',
      aviso: 'ft_strcpy no mira el tamaño de dest. Si src es más largo, escribe fuera del buffer. Esa comprobación es responsabilidad del que llama.',
      lineas: [17, 19],
      en: { linea: 17 },
      escena: copia,
      pie: 'El texto de origen, antes de copiarse.',
    },
    {
      tag: 'UN ÍNDICE',
      titulo: 'La misma i para leer y escribir',
      cuerpo: 'Un solo índice sirve para los dos carriles porque la copia es posición a posición: lo que está en src[3] acaba en dest[3]. No hay desfase que llevar.',
      lineas: [3, 5],
      en: { linea: 5 },
      escena: copia,
      pie: 'Un cursor para origen y destino.',
    },
    {
      tag: 'COPIA',
      titulo: 'Lee de src, escribe en dest',
      cuerpo: 'dest[i] = src[i] mueve un byte. La condición del while mira src[i], el original: el destino no se consulta nunca, solo se rellena.',
      lineas: [6, 8],
      en: { linea: 8, vez: 1 },
      escena: copia,
      pie: 'Primer byte copiado.',
    },
    {
      tag: 'AVANCE',
      titulo: 'Siete bytes, siete vueltas',
      cuerpo: '«abc123!» mide siete caracteres, así que el bucle da siete vueltas y para. El \\0 que cierra src hace falsa la condición y el cuerpo no se ejecuta con él.',
      lineas: [9],
      en: { linea: 8, vez: 5 },
      escena: copia,
      pie: 'La copia a mitad de camino.',
    },
    {
      tag: 'CERRAR',
      titulo: 'El \\0 hay que ponerlo a mano',
      cuerpo: 'El while se paró ANTES de copiar el terminador, así que dest no es todavía una cadena válida. Esta línea es lo que lo convierte en una.',
      aviso: 'Olvidar dest[i] = \'\\0\' es el error mortal del ejercicio: compila, parece funcionar y luego cualquier función que lea dest se sale del buffer.',
      lineas: [11],
      en: { linea: 11 },
      escena: copia,
      pie: 'El cierre, en la posición donde paró el cursor.',
    },
    {
      tag: 'RETORNO',
      titulo: 'Devuelve dest, no i',
      cuerpo: 'La firma promete char *. Devolver dest permite encadenar, como ft_putstr(ft_strcpy(buf, src)). Sin el return la función devuelve basura.',
      lineas: [1, 12],
      en: { linea: 12 },
      escena: copia,
      pie: 'El destino, ya completo.',
    },
  ],
}
