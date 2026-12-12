import { arc, badge } from '../../../components/iso/scenes.js'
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
    tone: k === cursor ? 'accent' : hechos && hechos.has(k) ? 'ok' : 'base',
    hatch: k === cursor,
    pips: hechos && hechos.has(k) ? 1 : 0,
  }))
  const enFin = cursor >= (valores || []).length
  items.push({
    key: 'fin',
    x: (valores || []).length * 2, y: 0, h: 1,
    label: 'NULL',
    sub: enFin ? 'fin del while' : 'final',
    tone: enFin ? 'err' : 'ghost',
    hatch: enFin,
  })
  if (cursor > 0 && cursor <= (valores || []).length) {
    items.push(
      arc('lst_step', { x: (cursor - 1) * 2, y: 0, z: 1 }, { x: cursor * 2, y: 0, z: 1 }, '->next', {
        tone: enFin ? 'err' : 'accent',
        lift: 54,
      })
    )
  }
  const curX = Math.max(0, Math.min(cursor, (valores || []).length)) * 2
  items.push({
    type: 'callout',
    key: 'cur',
    x: curX,
    y: 0, z: 0,
    text: nombre,
    dx: 0, dy: 64,
    tone: enFin ? 'err' : 'accent',
    isPointer: true,
  })
  items.push(
    badge('hlst', 0, 0, 'visitados:', enFin ? `${valores.length} / ${valores.length} → NULL ✓` : `${hechos ? hechos.size : 0} de ${valores.length}`, {
      tone: enFin ? 'ok' : 'info',
    })
  )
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
