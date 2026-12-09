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
const DIR_A = '0xa2'
const DIR_B = '0xa3'

/**
 * Los dos huecos de memoria, y opcionalmente los punteros y `tmp`.
 *
 * `valores` es el par [a, b] DESPUÉS de ejecutar la línea del compás; `tmp`,
 * null mientras no exista. `cambia` dice cuál de los dos acaba de escribirse.
 */
const memoria = (valores, { punteros = false, tmp = null, cambia = -1 } = {}) => {
  // La memoria DETRÁS (y = 0) y los punteros DELANTE (y = 2). En la proyección
  // isométrica una `y` mayor está más cerca y se pinta encima, así que al
  // revés —punteros detrás— las cajas altas de la memoria les comían la
  // etiqueta. Visto en pantalla: el `0xa2` del puntero salía medio tapado por
  // el 3 que tiene delante.
  const items = [
    // `&a`, no `a`: la caja vale 3, y lo que está en 0xa2 es su SITIO. Poner
    // `a = 0xa2` al lado de un 3 dice una cosa falsa justo donde más daño hace.
    { key: 'ca', x: 0, y: 0, h: 2, label: String(valores[0]), sub: `&a = ${DIR_A}`, tone: cambia === 0 ? 'accent' : 'base', hatch: cambia === 0 },
    { key: 'cb', x: 2, y: 0, h: 2, label: String(valores[1]), sub: `&b = ${DIR_B}`, tone: cambia === 1 ? 'accent' : 'base', hatch: cambia === 1 },
  ]
  if (tmp !== null) {
    items.push({ key: 'tmp', x: 4, y: 0, h: 2, label: String(tmp), sub: 'tmp', tone: 'accent', hatch: true })
  }
  if (punteros) {
    items.push(
      // Sin pastilla: el texto del compás ya lo dice, y en pantalla la pastilla
      // se montaba encima de estas dos etiquetas.
      { key: 'pa', x: 0, y: 2, h: 1, label: DIR_A, sub: 'a (ft_swap)', tone: 'ghost' },
      { key: 'pb', x: 2, y: 2, h: 1, label: DIR_B, sub: 'b (ft_swap)', tone: 'ghost' }
    )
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
      escena: () => memoria([3, 7], { punteros: true, tmp: 3 }),
      pie: 'tmp guarda una COPIA del 3; los huecos siguen igual.',
    },
    {
      tag: 'PISAR',
      titulo: 'Ahora sí se puede destruir a',
      cuerpo: '*a = *b escribe el 7 encima del 3. El 3 original ya no está en a, pero sigue en tmp. Sin ese rescate, este paso lo habría perdido para siempre.',
      aviso: 'Hacerlo al revés —*a = *b antes de guardar— deja los dos con 7. Es el fallo que más se repite.',
      lineas: [6],
      en: { linea: 6 },
      escena: () => memoria([7, 7], { punteros: true, tmp: 3, cambia: 0 }),
      pie: 'El hueco de a ya pisado. Sin tmp, el 3 se habría perdido aquí.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Y el 3 vuelve, pero al otro hueco',
      cuerpo: '*b = tmp cierra el triángulo. Son tres asignaciones y ninguna se puede adelantar ni retrasar: el orden guardar, pisar, devolver es el algoritmo entero.',
      lineas: [7],
      en: { linea: 7 },
      escena: () => memoria([7, 3], { punteros: true, tmp: 3, cambia: 1 }),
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
