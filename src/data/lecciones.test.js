import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const LECCIONES = join(dirname(fileURLToPath(import.meta.url)), 'lecciones')
const archivos = readdirSync(LECCIONES).filter((f) => f.endsWith('.json'))
const leer = (f) => JSON.parse(readFileSync(join(LECCIONES, f), 'utf8'))

/* ─────────────────────────────────────────────────────────────────────────────
   Las trazas grabadas tienen que poder EXISTIR.

   El generador submuestreaba: repartía los pasos «interesantes» a lo largo de
   la traza para que cupieran 48. Y como los retornos no cambian ninguna
   variable, los tiraba: en `fizzbuzz` se leían tres «entra en ft_putnbr»
   seguidos sin volver nunca, y la `i` del bucle saltaba de 1 a 4 y de 4 a 19.
   No era una traza recortada, era un programa imposible. Pasaba en 13 de los
   56 ejercicios, y en los difíciles: `ft_split`, `flood_fill`, `sort_list`.

   Ahora se guarda un tramo contiguo, y los huecos se declaran. Esta prueba
   vigila justo eso, porque es un fallo que no se ve compilando ni mirando la
   pantalla un rato: hay que seguir la traza paso a paso para notarlo.
   ──────────────────────────────────────────────────────────────────────────── */

test('hay una traza por ejercicio y todas traen lo que el recorrido necesita', () => {
  assert.ok(archivos.length >= 56, `solo ${archivos.length} trazas grabadas`)
  for (const f of archivos) {
    const d = leer(f)
    assert.equal(typeof d.fuente, 'string', `${f}: sin código fuente`)
    assert.ok(d.fuente.length > 40, `${f}: código sospechosamente corto`)
    assert.ok(Array.isArray(d.pasos) && d.pasos.length >= 4, `${f}: sin pasos`)
    assert.equal(typeof d.total, 'number', `${f}: no dice de cuántos pasos viene`)
    assert.ok(d.total >= d.pasos.length, `${f}: total ${d.total} < mostrados ${d.pasos.length}`)
    for (const p of d.pasos) {
      assert.ok(Number.isInteger(p.line) && p.line > 0, `${f}: paso sin línea`)
      assert.ok(typeof p.fn === 'string' && p.fn, `${f}: paso sin función`)
    }
  }
})

test('ninguna traza esconde un hueco: todos van declarados', () => {
  // Antes se exigia un hueco como maximo, porque el generador guardaba un
  // tramo contiguo y el unico salto era el del final. Al colapsar las vueltas
  // repetidas de una misma linea puede haber varios, y eso esta bien: el
  // recorrido pinta el aviso POR PASO, asi que cada hueco se dice donde esta.
  // Lo que no puede fallar es la cuenta, y eso es lo que mide este test.
  for (const f of archivos) {
    const d = leer(f)
    const huecos = d.pasos.filter((p) => p.s)
    // Lo mostrado más lo omitido tiene que dar la traza entera: si no cuadra,
    // hay pasos desaparecidos sin declarar.
    const omitidos = huecos.reduce((a, p) => a + p.s, 0)
    assert.equal(
      d.pasos.length + omitidos,
      d.total,
      `${f}: ${d.pasos.length} mostrados + ${omitidos} omitidos ≠ ${d.total} trazados`
    )
    // El primer paso nunca lleva salto: es el principio de la ejecución.
    assert.ok(!d.pasos[0].s, `${f}: el primer paso dice que se salta algo antes`)
  }
})

test('cada entrada en una función tiene su línea de apertura en el código', async () => {
  const { llavesDe } = await import('../utils/trace/narrarPaso.js')
  let entradas = 0
  for (const f of archivos) {
    const d = leer(f)
    const llaves = llavesDe(d.fuente)
    const lineas = d.fuente.split('\n')
    for (const [fn, linea] of llaves) {
      assert.ok(
        (lineas[linea - 1] || '').trim().startsWith('{'),
        `${f}: la apertura de ${fn} apunta a la línea ${linea}, que no es una llave`
      )
    }
    entradas += d.pasos.filter((p) => llaves.get(p.fn) === p.line).length
  }
  // Si esto cae a cero, el detector de marcos dejó de funcionar y la narración
  // volvería a contar una llamada recursiva como una variable nacida sola.
  assert.ok(entradas > 100, `solo ${entradas} entradas detectadas en 56 trazas`)
})
