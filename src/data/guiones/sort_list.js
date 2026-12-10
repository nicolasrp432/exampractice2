import { escenaListaSwap } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["5","3"]' && recorrido.stdout.trim() === '3\n5'

const esc = (modo) => () => {
  if (modo === 'lista') {
    return escenaListaSwap(['5', '3'], {
      toneOf: (_v, k) => (k === 0 ? 'info' : 'base'),
      hud: { label: 'nodos:', value: '5 → 3 → NULL', tone: 'info' },
    })
  }
  if (modo === 'funcion') {
    return escenaListaSwap(['5', '3'], {
      toneOf: () => 'warn',
      swapArc: { from: 0, to: 1, text: 'cmp(5, 3) == 0', tone: 'warn' },
    })
  }
  if (modo === 'centinela') {
    return escenaListaSwap(['5', '3'], {
      toneOf: () => 'base',
      hud: { label: 'pasada 1:', value: 'swapped = 0', tone: 'info' },
    })
  }
  if (modo === 'datos') {
    return escenaListaSwap(['5', '3'], {
      toneOf: () => 'accent',
      swapArc: { from: 0, to: 1, text: 'swap(data) ↔', tone: 'accent' },
      hud: { label: 'cruce:', value: 'swapped = 1', tone: 'accent' },
    })
  }
  if (modo === 'avanzar') {
    return escenaListaSwap(['3', '5'], {
      toneOf: (_v, k) => (k === 1 ? 'warn' : 'ok'),
      hud: { label: 'ptr->next:', value: 'NULL → fin pasada', tone: 'warn' },
    })
  }
  return escenaListaSwap(['3', '5'], {
    toneOf: () => 'ok',
    hud: { label: 'ordenada:', value: 'swapped = 0 ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'sort_list',
  idea: 'Ordenar una lista enlazada por burbuja, intercambiando los datos y no los nodos.',
  compases: [
    {
      tag: 'LA LISTA',
      titulo: 'Cada nodo guarda un puntero, no un número',
      cuerpo: 'data es void *, así que la lista no sabe qué contiene. main reserva un int aparte por cada nodo y guarda su dirección.',
      lineas: [2, 57, 58, 59, 60],
      en: { linea: 59, vez: 1 },
      escena: esc('lista'),
      pie: 'El primer valor, recién reservado.',
    },
    {
      tag: 'LA FUNCIÓN',
      titulo: 'cmp es un parámetro, no una decisión',
      cuerpo: 'La función de comparar llega como argumento. Eso es lo que permite ordenar cualquier tipo: la lista mueve punteros y quien llama decide qué significa «mayor».',
      lineas: [8, 38, 40, 69],
      en: { linea: 9 },
      escena: esc('funcion'),
      pie: 'La lista completa, vista desde la función.',
    },
    {
      tag: 'EL CENTINELA',
      titulo: 'swapped dice si hace falta otra pasada',
      cuerpo: 'Arranca a uno para que el while entre al menos una vez, y se pone a cero al principio de cada pasada. Si una pasada entera no cruza nada, la lista está ordenada.',
      lineas: [16, 17, 19, 20],
      en: { linea: 19, vez: 1 },
      escena: esc('centinela'),
      pie: 'El centinela al empezar la pasada.',
    },
    {
      tag: 'LOS DATOS',
      titulo: 'Se cruzan los datos, no los nodos',
      cuerpo: 'Reenlazar nodos obliga a llevar el anterior y tratar la cabeza aparte. Intercambiar los punteros data hace lo mismo con tres líneas y sin casos especiales.',
      aviso: 'La contrapartida: si alguien guardó la dirección de un nodo, su contenido cambia bajo sus pies. Para el examen es el camino correcto.',
      lineas: [23, 25, 26, 27],
      en: { linea: 26 },
      escena: esc('datos'),
      pie: 'Los dos datos a medio cruzar.',
    },
    {
      tag: 'AVANZAR',
      titulo: 'while (ptr->next), no while (ptr)',
      cuerpo: 'Se compara cada nodo con el siguiente, así que hay que parar en el penúltimo. Con while (ptr) el último compararía contra NULL y el programa reventaría.',
      lineas: [21, 30],
      en: { linea: 30, vez: 1 },
      escena: esc('avanzar'),
      pie: 'El cursor en el nodo siguiente.',
    },
    {
      tag: 'OTRA PASADA',
      titulo: 'Y se repite hasta que nada se mueve',
      cuerpo: 'La segunda pasada recorre la lista sin cruzar nada, swapped se queda a cero y el while de fuera termina. Se devuelve la misma cabeza: no ha cambiado.',
      lineas: [32, 33],
      en: { linea: 33 },
      escena: esc('otra'),
      pie: 'La lista ya ordenada.',
    },
  ],
}
