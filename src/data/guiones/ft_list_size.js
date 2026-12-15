/* La escena genérica dibujaba lo que el puntero alcanza desde donde está, así
   que la lista ENCOGÍA: `a b c`, luego `b c`, luego `NULL`. Es justo el error
   que este ejercicio tiene que corregir. Ver `_lib/lista.js`. */

import { arc, badge, pointer } from '../../components/iso/scenes.js'
import { escenaRecorrido } from './_lib/lista.js'

const recorrido = escenaRecorrido('begin_list')

const construir = (cuantos) => (_paso, rec) => {
  const args = (rec?.args || ['a', 'b', 'c']).map(String)
  const items = args.map((v, k) => ({
    key: `n${k}`,
    x: k * 2,
    y: 0,
    h: 1,
    label: k < cuantos ? v : '?',
    sub: k < cuantos ? (k === cuantos - 1 ? 'next → NULL' : 'next →') : 'pendiente',
    tone: k === cuantos - 1 ? 'accent' : k < cuantos ? 'ok' : 'ghost',
    hatch: k === cuantos - 1,
  }))
  items.push({
    key: 'fin',
    x: args.length * 2,
    y: 0,
    h: 1,
    label: 'NULL',
    sub: 'final',
    tone: 'ghost',
  })
  if (cuantos >= 2) {
    items.push(
      arc('lst_step', { x: (cuantos - 2) * 2, y: 0, z: 1 }, { x: (cuantos - 1) * 2, y: 0, z: 1 }, 'tail->next', {
        tone: 'accent',
        lift: 54,
      })
    )
  }
  items.push(pointer('cur', 0, 0, 'head', { dy: 64, tone: 'info' }))
  items.push(badge('hlst', 0, 0, 'nodos:', `${cuantos} de ${args.length} creados`, { tone: 'info' }))
  return items
}

export const verificar = (r) =>
  r.stdout.trim() === String((r.args || []).length)

export default {
  titulo: 'ft_list_size',
  idea: 'Contar los nodos de una lista enlazada caminando por los punteros hasta NULL.',
  compases: [
    {
      tag: 'LA LISTA',
      titulo: 'Tres nodos encadenados',
      cuerpo: 'main construye la lista con malloc: cada nodo guarda su dato y la dirección del siguiente. El último apunta a NULL, y ese NULL es el final.',
      lineas: [1, 33, 34, 35],
      en: { linea: 34, vez: 1 },
      escena: construir(1),
      pie: 'El primer nodo, recién creado.',
    },
    {
      tag: 'ENCADENAR',
      titulo: 'tail->next es lo que los une',
      cuerpo: 'El nodo nuevo se engancha al final del anterior. head se queda apuntando al primero: es el único puntero desde el que se puede llegar a todos.',
      lineas: [36, 37, 38, 39, 40],
      en: { linea: 37, vez: 1 },
      escena: construir(2),
      pie: 'Los dos primeros nodos, ya unidos.',
    },
    {
      tag: 'ENTRADA',
      titulo: 'La función solo recibe el primero',
      cuerpo: 'No recibe cuántos hay: igual que con las cadenas, el tamaño no se guarda en ningún sitio. Hay que caminar la lista para saberlo.',
      lineas: [7, 8, 11],
      en: { linea: 11 },
      escena: recorrido,
      pie: 'La lista completa, vista desde la función.',
    },
    {
      tag: 'CAMINAR',
      titulo: 'El puntero avanza, la lista no se mueve',
      cuerpo: 'begin_list = begin_list->next desplaza el parámetro al nodo siguiente. Es legal y no estropea la lista: el parámetro es una copia del puntero.',
      lineas: [12, 14, 15],
      en: { linea: 15, vez: 1 },
      escena: recorrido,
      pie: 'El cursor en el segundo nodo.',
    },
    {
      tag: 'EL NULL',
      titulo: 'while (begin_list), igual que el \\0',
      cuerpo: 'Un puntero vale falso cuando es NULL. La condición es el mismo mecanismo de parada que el terminador de las cadenas, con otro tipo de dato.',
      aviso: 'Preguntar por begin_list->next en vez de por begin_list deja el último nodo sin contar, y con la lista vacía revienta al desreferenciar NULL.',
      lineas: [12, 16],
      en: { linea: 15, vez: 3 },
      escena: recorrido,
      pie: 'El último salto: el cursor llega a NULL.',
    },
    {
      tag: 'DEVOLVER',
      titulo: 'Y el contador vale 3',
      cuerpo: 'Al salir, el cursor está en NULL y count tiene los nodos recorridos. La lista original sigue intacta porque solo se leyeron sus punteros.',
      lineas: [17],
      en: { linea: 17 },
      escena: recorrido,
      pie: 'El contador final, con el cursor ya en NULL.',
    },
  ],
}
