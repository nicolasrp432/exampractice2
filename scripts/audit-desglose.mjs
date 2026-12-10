/* ─────────────────────────────────────────────────────────────────────────────
   ¿El plan de cada ejercicio habla del código que el alumno va a ver correr?

   POR QUÉ EXISTE ESTE INFORME
   ---------------------------
   El recorrido visual pone el `desglose` y la ejecución de la solución oficial
   uno al lado del otro. Eso destapó algo que antes no se podía ver: en
   `sort_int_tab` el plan dice `while (j < size - 1 - i)` y la solución no
   tiene ninguna `j` —usa solo `i` y la reinicia a 0 tras cada intercambio—.
   El alumno lee un algoritmo y ve otro.

   LO QUE ESTO MIDE, Y LO QUE NO
   -----------------------------
   Mide una sola cosa, comprobable: entradas del desglose que PARECEN código y
   nombran una variable que la solución oficial no contiene. No mide si el
   algoritmo es el mismo, que es lo que de verdad importa y no se puede
   decidir sin leerlo.

   Por eso no dice «error». Hay tres clases de resultado y hacen falta ojos:

     · nombre distinto  — `ft_swap` explica `temp`, la solución usa `tmp`.
       El algoritmo es idéntico. Es cosmético, pero tiene coste real: el
       resaltado en vivo no ancla esa línea, así que el alumno lee `temp` en
       el plan mientras el panel de estado le enseña `tmp`.
     · abstracción      — `wdmatch` llama `s1` y `s2` a `argv[1]` y `argv[2]`.
       Es pseudocódigo deliberado y está bien. Falso positivo.
     · algoritmo otro   — `sort_int_tab`. Esto sí es un defecto de contenido.

   Un informe que clasificara solo no serviría: acertaría dos de cada tres y
   presentaría las tres con la misma autoridad, que es exactamente el problema
   que este proyecto ya tenía en la pestaña Lógica y en el gdb inventado.

   Uso:  node scripts/audit-desglose.mjs
   ──────────────────────────────────────────────────────────────────────────── */
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const base = join(ROOT, 'src/data/exercises')

/** Nombres de variable, no prosa: la primera versión se inundó de español. */
const ES_VARIABLE = /^(?:[a-z]|[ijkmnpqrs][0-9]?|idx|pos|len|cnt|tmp|temp|aux|cur|prev|next)$/
/** Una entrada es código si trae un operador o un índice, no un paréntesis suelto. */
const PARECE_CODIGO = /[;{}]|[<>=!+\-*/%]=|\w\s*\[|\+\+|--/

const filas = []
for (const lvl of readdirSync(base)) {
  for (const f of readdirSync(join(base, lvl))) {
    const ex = (await import(join(base, lvl, f))).default
    const v = ex.versiones?.find((x) => x.recomendada) || ex.versiones?.[0]
    if (!v?.codigo || !ex.desglose?.lineas?.length) continue

    const huerfanos = new Map()
    for (const l of ex.desglose.lineas) {
      const txt = String(l.codigo || '')
      if (!PARECE_CODIGO.test(txt)) continue
      for (const id of txt.match(/\b[a-zA-Z_]\w*\b/g) || []) {
        if (!ES_VARIABLE.test(id)) continue
        if (new RegExp(`\\b${id}\\b`).test(v.codigo)) continue
        if (!huerfanos.has(id)) huerfanos.set(id, txt)
      }
    }
    if (huerfanos.size) filas.push({ id: ex.id, nivel: ex.nivel, huerfanos })
  }
}

filas.sort((a, b) => a.nivel - b.nivel || a.id.localeCompare(b.id))
for (const f of filas) {
  console.log(`\n  ${f.nivel}  ${f.id}`)
  for (const [nombre, linea] of f.huerfanos) {
    console.log(`       \`${nombre}\` no está en la solución · «${linea.trim()}»`)
  }
}
console.log(
  `\n${filas.length} de 56 desgloses nombran una variable que su solución no tiene.` +
  `\nNo son 15 errores: hay que mirarlos. Ver la cabecera de este archivo.\n`
)
