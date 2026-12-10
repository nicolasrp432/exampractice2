/* La escena genérica dibujaba la lista encogiendo —`-2 0`, `0`, `NULL`—
   mientras el compás AVANZAR dice, con razón, que «la lista de main no
   cambia». El texto y el dibujo se contradecían. Ver `_lib/lista.js`.

   Lo que SÍ cambia aquí son los datos: `inc_int` suma uno a cada uno. Los
   nodos que quedan por delante se leen del propio puntero, así que llevan su
   valor de ahora; a los que ya pasaron hay que aplicarles la misma suma. */

import { callout } from '../../components/iso/scenes.js'
import { escenaRecorrido } from './_lib/lista.js'

const recorrido = escenaRecorrido('begin_list', {
  pasados: (v) => String(Number(v) + 1),
})

/* «Dos mallocs por nodo» es la frase, y la escena genérica dibujaba
   `head NULL · tail NULL · node … · value 0xa2`: cuatro cajas que no enseñan
   lo único que importa, que el nodo guarda la DIRECCIÓN de un entero que vive
   aparte. En el paso de la línea 39 los dos mallocs ya están hechos y el
   entero ya vale 1, pero los campos del nodo aún no se han rellenado —eso pasa
   en las líneas 40 y 41—, así que van en hueco y no en firme. */
const dosMallocs = (paso, recorrido) => {
  const primero = (recorrido?.args || [])[0] ?? '1'
  return [
    { key: 'next', x: 0, y: 0, h: 1, label: '?', sub: 'node->next · línea 41', tone: 'ghost' },
    { key: 'data', x: 2, y: 0, h: 1, label: '?', sub: 'node->data · línea 40', tone: 'ghost' },
    { key: 'val', x: 5, y: 0, h: 1, label: String(primero), sub: 'el int, ya escrito', tone: 'accent', hatch: true, pips: 1 },
    callout('m1', 1, 0, 'malloc #1: el nodo', { dx: 0, dy: -52, tone: 'base' }),
    callout('m2', 5, 0, 'malloc #2: el dato', { dx: 0, dy: -52 }),
  ]
}

/* Dentro de `inc_int` la única variable del paso es `data`, una dirección: por
   eso ese compás dibujaba una sola losa con `0xa3`. Lo que hay que enseñar ahí
   no es un dato sino una EXPRESIÓN, y se desarma en sus tres pasos, que es
   literalmente lo que dice el texto del compás. */
const cast = () => [
  { key: 'd', x: 0, y: 0, h: 1, label: 'data', sub: 'void *: una dirección sin tipo', tone: 'ghost' },
  { key: 'c', x: 2, y: 0, h: 1, label: '(int *)data', sub: '1. decir que apunta a un int', tone: 'base' },
  { key: 'v', x: 4, y: 0, h: 2, label: '*(int *)data', sub: '2. el entero que hay ahí', tone: 'base' },
  { key: 'i', x: 6, y: 0, h: 2, label: '++', sub: '3. y sumarle uno', tone: 'accent', hatch: true },
]

/* El texto habla de tres nodos y cita el +1 de `inc_int`, así que el caso va
   congelado: si la elección de caso cambia, este test rompe y alguien relee la
   prosa en vez de dejarla mintiendo. */
export const verificar = (r) =>
  (r.args || []).join(',') === '1,2,3' && r.stdout === '2\n3\n4\n'

export default {
  titulo: 'ft_list_foreach',
  idea: 'Recorrer la lista aplicando a cada dato una función que llega como parámetro.',
  compases: [
    {
      tag: 'LA LISTA',
      titulo: 'Dos mallocs por nodo',
      cuerpo: 'Uno para el nodo y otro para el entero que guarda. data es void *, así que el valor vive aparte y el nodo solo tiene su dirección.',
      lineas: [1, 4, 37, 38, 39],
      en: { linea: 39, vez: 1 },
      escena: dosMallocs,
      pie: 'Los dos trozos de memoria del primer nodo, aún sin enlazar.',
    },
    {
      tag: 'UN PARÁMETRO',
      titulo: 'void (*f)(void *): una función de argumento',
      cuerpo: 'Esa es toda la dificultad del ejercicio: leer la firma. f es un puntero a una función que recibe void * y no devuelve nada. La lista no sabe qué hace.',
      lineas: [8, 19, 53],
      en: { linea: 9 },
      escena: recorrido,
      pie: 'La lista, vista desde la función.',
    },
    {
      tag: 'LLAMAR',
      titulo: '(*f)(begin_list->data)',
      cuerpo: 'Se le pasa el dato, no el nodo: la función de fuera no debe saber que hay una lista. Los paréntesis alrededor de *f son por precedencia, aunque f(...) también valdría.',
      lineas: [10, 12],
      en: { linea: 12, vez: 1 },
      escena: recorrido,
      pie: 'El nodo cuyo dato se está procesando.',
    },
    {
      tag: 'AVANZAR',
      titulo: 'Y el cursor pasa al siguiente',
      cuerpo: 'begin_list = begin_list->next mueve el parámetro, que es una copia del puntero: la lista de quien llamó sigue intacta y su cabeza no se mueve.',
      lineas: [13, 14],
      en: { linea: 13, vez: 1 },
      escena: recorrido,
      pie: 'El cursor ya en el segundo nodo. La cabeza de main no se ha movido.',
    },
    {
      tag: 'EL CAST',
      titulo: 'Y la función sabe lo que la lista ignora',
      cuerpo: '(*(int *)data)++ hace tres cosas: trata el void * como puntero a int, lo desreferencia y suma uno. El valor sube dentro del nodo, no en una copia.',
      aviso: 'Sin el cast a (int *) el compilador no puede desreferenciar un void *: no sabe cuántos bytes leer. Es un error, no un aviso.',
      lineas: [20, 21],
      en: { linea: 21, vez: 2 },
      escena: cast,
      pie: 'El dato del segundo nodo.',
    },
    {
      tag: 'EL NULL',
      titulo: 'while (begin_list) y se acabó',
      cuerpo: 'El mismo mecanismo de parada de ft_list_size. No hay contador ni tamaño: el NULL del último nodo es el final de la lista.',
      lineas: [10, 13, 14, 15],
      en: { linea: 13, vez: 3 },
      escena: recorrido,
      pie: 'Los tres datos ya subidos y el cursor en NULL: el while se corta.',
    },
  ],
}
