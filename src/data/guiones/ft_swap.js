/* Las cajas de memoria no salen de la traza, y no pueden: dentro de `ft_swap`
   las variables `a` y `b` son DIRECCIONES (`0xa2`, `0xa3`), y el instrumentador
   no sabe qué hay dentro. Pero sí sabemos los extremos —`main` traza `a = 3,
   b = 7` antes y `a = 7, b = 3` después— y los tres pasos de en medio son lo
   que hacen las tres asignaciones, una por compás. Eso es lo que se dibuja: dos
   huecos de memoria con su valor y su dirección, y encima los dos punteros que
   los señalan.

   Es el único ejercicio cuyo TEMA es que una variable sea un sitio y no un
   número, y era el que peor lo enseñaba: dos cajas con un `0xa2` dentro.

   `verificar` comprueba los extremos contra la traza. Lo ejecuta el test. */
import { arc, graphEdge, memorySlab } from '../../components/iso/scenes.js'

const DIR_A = '0xa2'
const DIR_B = '0xa3'

const memoria = (valores, { punteros = false, tmp = null, cambia = -1, flecha = null } = {}) => {
  const slots = [
    { key: 'ca', addr: DIR_A, val: valores[0], tone: cambia === 0 ? 'accent' : 'base', hatch: cambia === 0, tag: 'a', tagTone: cambia === 0 ? 'accent' : 'base' },
    { key: 'm_gap1', addr: '0xa2+4', val: null },
    { key: 'cb', addr: DIR_B, val: valores[1], tone: cambia === 1 ? 'accent' : 'base', hatch: cambia === 1, tag: 'b', tagTone: cambia === 1 ? 'accent' : 'base' },
    { key: 'm_gap2', addr: '0xa4', val: null },
    {
      key: 'tmp',
      addr: '0xa5',
      val: tmp !== null ? tmp : null,
      tone: tmp !== null ? 'warn' : 'ghost',
      hatch: tmp !== null && cambia === -1,
      tag: tmp !== null ? 'tmp' : undefined,
      tagTone: 'warn',
    },
  ]
  const items = [...memorySlab(slots, { y: 0, prefix: 'ram' })]

  if (punteros) {
    items.push(
      ...memorySlab(
        [
          { key: 'pa', addr: 'ptr a', val: DIR_A, tone: 'info', tag: '*a', tagTone: 'info' },
          { key: 'p_gap', addr: '…', val: null },
          { key: 'pb', addr: 'ptr b', val: DIR_B, tone: 'info', tag: '*b', tagTone: 'info' },
        ],
        { y: 3, prefix: 'ptr' }
      ),
      graphEdge('ea', { x: 0, y: 3, z: 1 }, { x: 0, y: 0, z: 1 }, '', { tone: 'info' }),
      graphEdge('eb', { x: 2, y: 3, z: 1 }, { x: 2, y: 0, z: 1 }, '', { tone: 'info' })
    )
  }
  if (flecha) {
    items.push(arc('sw_arc', { x: flecha.from, y: 0, z: 1.2 }, { x: flecha.to, y: 0, z: 1.2 }, flecha.text, { tone: flecha.tone || 'accent', lift: 54 }))
  }
  return items
}

export const verificar = (recorrido) => {
  const enLinea = (fn, linea) => recorrido.pasos.find((q) => (q.fn || 'main') === fn && q.line === linea)
  const par = (p) => (p?.vars || []).filter((v) => v[0] === 'a' || v[0] === 'b').map((v) => v[2]).join()
  const dentro = enLinea('ft_swap', 2)
  return par(enLinea('main', 17)) === '3,7'
    && par(enLinea('main', 19)) === '7,3'
    && par(dentro) === [DIR_A, DIR_B].join()
}

export default {
  titulo: 'ft_swap',
  idea: 'Intercambiar dos valores desde fuera de la función: eso exige punteros y una variable de rescate.',
  compases: [
    {
      tag: 'ANTES',
      titulo: 'Dos enteros en main',
      cuerpo: 'a vale 3 y b vale 7. Viven en main, cada uno en su hueco de memoria. Lo que se quiere es que acaben al revés sin que main los toque.',
      lineas: [16, 17],
      en: { linea: 17 },
      escena: () => memoria([3, 7]),
      pie: 'Los dos huecos de memoria, con su valor y su dirección.',
    },
    {
      tag: 'PUNTEROS',
      titulo: '&a no es a: es dónde está a',
      cuerpo: 'Se llama con &a y &b, las direcciones. Si se pasaran los valores, la función recibiría copias y el intercambio moriría al volver. Por eso la firma pide int *.',
      aviso: 'Pasar a y b en vez de &a y &b compila con aviso y no cambia nada fuera: el error clásico de este ejercicio.',
      lineas: [1, 18],
      en: { linea: 2 },
      escena: () => memoria([3, 7], { punteros: true }),
      pie: 'Arriba, lo que cruzó la llamada: dos direcciones, no dos números.',
    },
    {
      tag: 'RESCATE',
      titulo: 'tmp guarda el 3 antes de pisarlo',
      cuerpo: 'Dentro de la función, a y b ya no son números: son direcciones. *a lee el 3 que hay en la de a y lo copia a tmp, que es el único sitio donde ese 3 va a sobrevivir.',
      lineas: [3, 5],
      en: { linea: 5 },
      escena: () => memoria([3, 7], { punteros: true, tmp: 3, flecha: { from: 0, to: 4, text: 'tmp = *a (3)', tone: 'warn' } }),
      pie: 'tmp guarda una COPIA del 3; los huecos siguen igual.',
    },
    {
      tag: 'PISAR',
      titulo: 'Ahora sí se puede destruir a',
      cuerpo: '*a = *b escribe el 7 encima del 3. El 3 original ya no está en a, pero sigue en tmp. Sin ese rescate, este paso lo habría perdido para siempre.',
      aviso: 'Hacerlo al revés —*a = *b antes de guardar— deja los dos con 7. Es el fallo que más se repite.',
      lineas: [6],
      en: { linea: 6 },
      escena: () => memoria([7, 7], { punteros: true, tmp: 3, cambia: 0, flecha: { from: 2, to: 0, text: '*a = *b (7)', tone: 'accent' } }),
      pie: 'El hueco de a ya pisado. Sin tmp, el 3 se habría perdido aquí.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Y el 3 vuelve, pero al otro hueco',
      cuerpo: '*b = tmp cierra el triángulo. Son tres asignaciones y ninguna se puede adelantar ni retrasar: el orden guardar, pisar, devolver es el algoritmo entero.',
      lineas: [7],
      en: { linea: 7 },
      escena: () => memoria([7, 3], { punteros: true, tmp: 3, cambia: 1, flecha: { from: 4, to: 2, text: '*b = tmp (3)', tone: 'ok' } }),
      pie: 'Y el 3 vuelve desde tmp al hueco de b.',
    },
    {
      tag: 'DESPUÉS',
      titulo: 'main sí ve el cambio',
      cuerpo: 'De vuelta en main nadie ha asignado nada, y aun así a vale 7 y b vale 3. Eso es lo que compran los punteros: escribir en la memoria de otro.',
      lineas: [19],
      en: { linea: 19 },
      escena: () => memoria([7, 3]),
      pie: 'Las mismas dos cajas, en las mismas direcciones, cruzadas.',
    },
  ],
}
