import { varDe } from './paso.js'

/* ─────────────────────────────────────────────────────────────────────────────
   La lista entera, con un cursor encima.

   EL DEFECTO QUE ARREGLA
   ----------------------
   La escena genérica dibuja lo que el puntero alcanza DESDE donde está, así que
   en `ft_list_size` salía `a b c NULL`, luego `b c NULL`, luego `NULL`: la
   lista encogía. Y eso es exactamente el error que el ejercicio tiene que
   corregir. `begin_list = begin_list->next` **no consume nada**: mueve una
   copia local del puntero. Los nodos siguen ahí, y quien se queda con la idea
   contraria escribe un `ft_list_remove_if` que pierde media lista.

   Aquí la lista se dibuja completa siempre y lo que se mueve es el cursor.

   DE DÓNDE SALEN LOS DATOS
   ------------------------
   El trazador serializa una lista como `\x01a\x01b\x01c`, así que de la
   variable del paso se saca CUÁNTOS nodos quedan por delante. Los valores de
   todos los nodos salen de los argumentos de la traza, porque el `main` de
   estos ejercicios crea un nodo por argumento. Con las dos cosas, la posición
   del cursor es una resta.
   ──────────────────────────────────────────────────────────────────────────── */

const SEP = '\u0001'

/** Los valores que quedan por delante, leídos de la serialización del trazador. */
export function nodosDe(valor) {
  const t = String(valor ?? '')
  if (!t || t === 'NULL') return []
  return t.split(SEP).filter((p) => p !== '')
}

/** Cuántos nodos quedan por delante. */
export const restantes = (valor) => nodosDe(valor).length

/** El valor de una variable del paso, tal cual. */
// Se re-exporta porque varios guiones ya la pedían aquí.
export { varDe } from './paso.js'

/**
 * @param {string[]} valores  todos los nodos, en orden
 * @param {number}   cursor   índice del nodo señalado; `valores.length` = ya pasó al NULL
 * @param {object}   [opts]
 * @param {string}   [opts.nombre='begin_list'] rótulo del cursor
 * @param {(v:string,k:number)=>string} [opts.subDe] pie de cada nodo
 * @param {Set<number>|null} [opts.hechos] nodos ya procesados (llevan punto)
 */
export function listaConCursor(valores, cursor, opts = {}) {
  const { nombre = 'begin_list', subDe = null, hechos = null } = opts
  const items = (valores || []).map((v, k) => ({
    key: `n${k}`,
    x: k * 2, y: 0, h: 1,
    label: String(v),
    sub: subDe ? subDe(v, k) : k === valores.length - 1 ? 'next → NULL' : 'next →',
    // Todos los nodos existen durante todo el recorrido: ninguno se pone en
    // gris por haber pasado. Lo que se mueve es el cursor.
    tone: k === cursor ? 'accent' : 'base',
    hatch: k === cursor,
    pips: hechos && hechos.has(k) ? 1 : 0,
  }))
  items.push({
    key: 'fin',
    x: (valores || []).length * 2, y: 0, h: 1,
    label: 'NULL',
    sub: cursor >= (valores || []).length ? 'el while se corta aquí' : 'el final de la lista',
    tone: cursor >= (valores || []).length ? 'accent' : 'ghost',
    hatch: cursor >= (valores || []).length,
  })
  /* Con `cursor` negativo —«ninguno en concreto», que es lo que pide el compás
     de la comparación— esto daba x = −2 y la etiqueta se dibujaba a la
     izquierda del primer nodo, fuera de la lista. */
  items.push({
    type: 'callout',
    key: 'cur',
    x: Math.max(0, Math.min(cursor, (valores || []).length)) * 2,
    y: 0, z: 0,
    text: nombre,
    dx: 0, dy: -52,
    tone: 'accent',
  })
  return items
}

/**
 * La escena completa para un marco que recorre la lista con un solo puntero.
 * @param {string} nombre el puntero que camina (`begin_list`, `lst`…)
 */
export function escenaRecorrido(nombre = 'begin_list', opts = {}) {
  const { listaDe = null, pasados = null, ...resto } = opts
  return (paso, recorrido) => {
    const args = (recorrido?.args || []).map(String)
    const lista = listaDe ? listaDe(args) : args
    if (!lista.length) return []

    /* Los nodos que quedan por delante se leen del propio puntero, así que si
       el ejercicio MODIFICA los datos —`ft_list_foreach` suma uno a cada uno—
       lo que se dibuja es el valor de ahora, no el de la entrada. Para los que
       ya pasaron, el puntero no los alcanza: ahí hace falta saber qué les hizo
       el ejercicio, y eso lo dice el guion con `pasados`. */
    const cola = nodosDe(varDe(paso, nombre))
    const cursor = Math.max(0, lista.length - cola.length)
    const valores = lista.map((v, k) =>
      k >= cursor ? (cola[k - cursor] ?? v) : pasados ? pasados(v, k) : v
    )

    const hechos = new Set()
    for (let k = 0; k < cursor; k++) hechos.add(k)
    return listaConCursor(valores, cursor, { nombre, hechos, ...resto })
  }
}
