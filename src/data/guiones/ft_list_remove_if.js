/* POR QUÉ CASI NINGÚN COMPÁS USABA LA ESCENA GENÉRICA BIEN
   -------------------------------------------------------
   Cuatro de los seis compases no traían escena, así que dibujaban las
   variables crudas del paso: `head`, `tail`, `value`, `node`, `data`. Cinco
   losas con direcciones que no explican nada, en el ejercicio más difícil de
   los 56. Lo que hay que ver aquí es UNA cosa: la lista y por dónde va el
   cursor de la recursión, nivel a nivel. `_lib/lista.js` ya la dibuja.

   POR QUÉ SE CAYÓ «ENCADENAR»
   ---------------------------
   Decía «son t_list ** porque la función tiene que poder cambiar a dónde
   apuntan», que es palabra por palabra el argumento de DOBLE PUNTERO, y lo
   decía sobre `push_back`, que es el arnés y no se evalúa. Dos compases para
   la misma idea, uno de ellos sobre código que el alumno no escribe. En su
   sitio va el resultado, que no se veía en ninguna parte.

   POR QUÉ CAMBIA EL ORDEN
   -----------------------
   COMPARAR estaba al final y la comparación ocurre ANTES de elegir rama. El
   texto de DOS CAMINOS habla del 0 que devuelve cmp, así que leerlo antes de
   ver qué es cmp es leerlo al revés.

   La lista y la referencia salen de los argumentos de la traza: el `main` de
   este ejercicio toma argv[1] como referencia y el resto como nodos. */

import { listaConCursor, nodosDe, varDe } from './_lib/lista.js'

const partes = (recorrido) => {
  const args = (recorrido?.args || []).map(String)
  return { ref: args[0], lista: args.slice(1) }
}

/** La referencia, como losa suelta debajo de la lista. */
const losaRef = (ref, sub) => ({
  key: 'ref', x: 0, y: 2, h: 1,
  label: String(ref), sub, tone: 'accent', hatch: true,
})

/* La lista entera y la referencia, con el que coincide señalado: el texto de
   este compás ya dice que es el primero, así que ocultarlo en el dibujo sería
   esconder lo que la prosa acaba de contar. */
const laLista = (_paso, recorrido) => {
  const { ref, lista } = partes(recorrido)
  if (!lista.length) return []
  const items = listaConCursor(lista, -1, {
    nombre: 'head',
    subDe: (v, k) => (v === ref ? `coincide con ${ref}` : k === lista.length - 1 ? 'next → NULL' : 'next →'),
  })
  items.push(losaRef(ref, 'data_ref = argv[1]'))
  return items
}

/* POR QUÉ ESTO NO USA `escenaRecorrido`
   `escenaRecorrido` modela recorrer SIN borrar: los nodos que el cursor ya
   pasó siguen ahí, que es el caso de `ft_list_foreach` y `ft_list_size`. Aquí
   se libera, y usarlo dibujaba `1 2 3` en el segundo nivel cuando el nodo 1 ya
   estaba liberado: la escena contradecía al pie, que dice justo lo contrario.

   Un nodo que el cursor dejó atrás está liberado si y solo si su dato
   coincidía con la referencia; los demás siguen en la lista. Eso es derivable,
   así que se deriva en vez de adivinarse: los liberados no se dibujan y la
   lista se acorta, que es exactamente lo que le pasa a la de verdad. */
const nivel = (paso, recorrido) => {
  const { ref, lista } = partes(recorrido)
  if (!lista.length) return []
  const cola = nodosDe(varDe(paso, 'begin_list'))
  const atras = lista.slice(0, Math.max(0, lista.length - cola.length))
  const vivos = atras.filter((v) => v !== ref)
  return listaConCursor([...vivos, ...cola], vivos.length, { nombre: '*begin_list' })
}

/* Este compás no habla de un nodo concreto, habla del CONTRATO de cmp: la
   lista, el dato de referencia y la regla. No se marca cuál coincide, porque
   el compás es «cmp decide, la lista no» y adelantarlo sería contestar la
   pregunta antes de hacerla. */
const comparar = (_paso, recorrido) => {
  const { ref, lista } = partes(recorrido)
  if (!lista.length) return []
  const items = listaConCursor(lista, -1, { nombre: '*begin_list' })
  items.push(losaRef(ref, 'data_ref'))
  items.push({
    key: 'regla', x: 3, y: 2, h: 1,
    label: 'cmp(nodo, ref) == 0', sub: 'esa es la orden de borrar', tone: 'base',
  })
  return items
}

/* La función ya volvió, así que `head` ES la lista que queda: se dibuja tal
   cual, sin cursor y sin reconstruir nada. */
const resultado = (paso) => {
  const nodos = nodosDe(varDe(paso, 'head'))
  if (!nodos.length) return []
  return listaConCursor(nodos, -1, { nombre: 'head' })
}

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["1","1","2","3"]' && recorrido.stdout.trim() === '2\n3'

export default {
  titulo: 'ft_list_remove_if',
  idea: 'Borrar los nodos cuyo dato coincide, recibiendo la dirección DEL puntero para poder cambiar la cabeza.',
  compases: [
    {
      tag: 'LA LISTA',
      titulo: 'Tres nodos, y el que sobra es la cabeza',
      cuerpo: 'argv[1] es el dato de referencia y el resto son los nodos: referencia 1 y lista 1, 2, 3. El nodo que coincide es el PRIMERO, que es el caso difícil.',
      lineas: [43, 44, 45, 46, 47],
      en: { linea: 47, vez: 3 },
      escena: laLista,
      pie: 'La lista montada, y la referencia debajo.',
    },
    {
      tag: 'DOBLE PUNTERO',
      titulo: 'Y por eso la firma pide t_list **',
      cuerpo: 'Si la cabeza es uno de los nodos a borrar, hay que cambiar el puntero de quien llamó. Un t_list * no deja: solo se podría modificar la copia local.',
      aviso: 'Es el error de diseño que hunde este ejercicio. Con t_list * se borran los nodos de en medio y el primero queda apuntando a memoria liberada.',
      lineas: [9, 13, 14],
      en: { linea: 10 },
      escena: nivel,
      pie: 'La lista completa, vista desde la función.',
    },
    {
      tag: 'EL CURSOR',
      titulo: 'cur = *begin_list: el nodo de este nivel',
      cuerpo: 'La función no lleva bucle: trata UN nodo y se llama a sí misma con el resto. cur es el nodo que toca examinar ahora.',
      lineas: [15, 16],
      en: { linea: 15, vez: 1 },
      escena: nivel,
      pie: 'Primer nivel: el cursor en el nodo 1.',
    },
    {
      tag: 'COMPARAR',
      titulo: 'cmp decide, la lista no',
      cuerpo: 'La comparación llega como parámetro, igual que en sort_list. Devuelve 0 cuando los datos son iguales, al estilo de strcmp, y ese 0 es la orden de borrar.',
      lineas: [28, 29, 30],
      en: { linea: 29, vez: 1 },
      escena: comparar,
      pie: 'El contrato: la lista, la referencia y la regla.',
    },
    {
      tag: 'DOS CAMINOS',
      titulo: 'Y la recursión cambia de puntero según el caso',
      cuerpo: 'Si borra, vuelve a llamarse con el MISMO begin_list, porque el nuevo primero también puede coincidir. Si no, se llama con &cur->next: el siguiente eslabón.',
      lineas: [18, 19, 20, 22, 23],
      en: { linea: 15, vez: 2 },
      escena: nivel,
      pie: 'Segundo nivel: el 1 ya está liberado y el nuevo primero es el 2.',
    },
    {
      tag: 'EL RESULTADO',
      titulo: 'Y la cabeza de main apuntaba a otro sitio',
      cuerpo: 'main nunca reasignó head: lo pasó por dirección y la función lo movió. Eso es lo que el doble puntero compra, y la razón de que el enunciado lo pida.',
      lineas: [65, 66, 71],
      en: { linea: 71 },
      escena: resultado,
      pie: 'La lista que queda, ya sin el nodo que coincidía.',
    },
  ],
}
