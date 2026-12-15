/* El primer compás pasa en `main`, donde las únicas variables son `argc` y
   `argv`, y el trazador guarda `argv` como dirección. La escena genérica
   dibujaba una losa con la cadena entera escrita dentro, que es exactamente lo
   contrario de lo que dice el compás: «llega un puntero, no una cadena».
   Ver `_lib/cadena.js`. */

import { badge } from '../../components/iso/scenes.js'
import { cadenaContada, punteroACadena } from './_lib/cadena.js'
import { numDe } from './_lib/paso.js'

const entrada = (_paso, recorrido) => punteroACadena((recorrido?.args || [])[0], { nombre: 'argv[1]' })
const contando = (paso, recorrido) => {
  const txt = String((recorrido?.args || [])[0] ?? '')
  const i = numDe(paso, 'i') ?? 0
  const items = cadenaContada(txt, i)
  if (i >= txt.length) {
    items.push(badge('ret', 0, 0, 'return (i):', `${i} (sin contar \\0) ✓`, { tone: 'ok' }))
  }
  return items
}

/** La lección cuenta los caracteres del único argumento: que la salida sea
    su longitud es exactamente lo que afirma. */
export const verificar = (recorrido) =>
  (recorrido.args || []).length === 1 &&
  recorrido.stdout.trim() === String(recorrido.args[0].length)

export default {
  titulo: 'ft_strlen',
  idea: 'Contar caracteres hasta el \\0, porque en C nadie guarda la longitud aparte.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Llega un puntero, no una cadena',
      cuerpo: 'La función recibe la dirección del primer carácter. No recibe cuántos hay: eso nadie lo guarda. Tendrá que contarlos ella.',
      lineas: [1, 14],
      en: { linea: 12 },
      escena: entrada,
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'CONTADOR',
      titulo: 'i empieza en 0',
      cuerpo: 'El contador arranca en cero porque los índices en C empiezan en cero. i será, a la vez, la posición que se mira y cuántos caracteres van contados.',
      lineas: [3, 5],
      en: { linea: 5 },
      escena: contando,
      pie: 'Una sola variable hace de índice y de cuenta.',
    },
    {
      tag: 'PARADA',
      titulo: 'El \\0 es el freno',
      cuerpo: "str[i] vale verdadero mientras haya carácter. El byte nulo vale 0, que es falso, y ahí para el bucle. Ese byte es el único final que existe.",
      lineas: [6, 7],
      en: { linea: 7, vez: 1 },
      escena: contando,
      pie: 'El cursor en la primera letra.',
    },
    {
      tag: 'AVANCE',
      titulo: 'Una vuelta, un carácter',
      cuerpo: 'Cada vuelta suma uno a i y mira la celda siguiente. La cadena no se mueve; lo que se mueve es el cursor. Ocho vueltas, ocho caracteres contados.',
      lineas: [7],
      en: { linea: 7, vez: 8 },
      escena: contando,
      pie: 'La estructura quieta, el cursor avanzando.',
    },
    {
      tag: 'RETORNO',
      titulo: 'return (i), no (i - 1)',
      cuerpo: 'Al salir, i está sobre el \\0 y aún no lo ha contado: vale exactamente cuántos caracteres reales había. El terminador no forma parte de la longitud.',
      aviso: 'Devolver i - 1 es la trampa clásica: "hello" daría 4 en vez de 5. Y usar strlen() está prohibido; la Moulinette lo detecta.',
      lineas: [8],
      en: { linea: 8 },
      escena: contando,
      pie: 'i se para encima del \\0 sin contarlo.',
    },
  ],
}
