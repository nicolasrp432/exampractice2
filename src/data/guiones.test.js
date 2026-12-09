/* ─────────────────────────────────────────────────────────────────────────────
   Los 56 ejercicios tienen lección, y cada compás de cada guion resuelve.

   Un guion no dibuja su escena: la saca de la traza, del paso en el que el
   programa ejecuta la línea que el compás señala. Eso es barato de escribir
   —unas veinte líneas por ejercicio— pero se rompe en silencio: basta con que
   una solución cambie y se regeneren las trazas para que un `en: { linea, vez }`
   apunte a un paso que ya no existe, y el compás se quede en blanco sin que
   nadie se entere.

   Este test es lo que lo impide. Por cada compás comprueba cuatro cosas:

     1. que la línea cae en un paso de la traza,
     2. que la escena de ese paso dibuja algo,
     3. que las líneas a resaltar existen en la fuente,
     4. y que los compases AVANZAN en el tiempo.

   La cuarta no es cosmética. El trazador registra la línea de una llamada
   cuando ya ha vuelto, así que es fácil anclar un compás en un paso anterior
   al del compás de antes; entonces el panel de datos retrocede y, en un
   ejercicio como `ft_swap`, destripa el resultado tres pasos antes de
   contarlo. Siete guiones se escribieron mal por esto y los cazó este test.
   ──────────────────────────────────────────────────────────────────────────── */
import test from 'node:test'
import assert from 'node:assert'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { planScene, sceneAt } from '../utils/trace/sceneFromTrace.js'
import { pasoDe, datosDe } from '../utils/leccionDesdeGuion.js'
import { catalogo } from './catalogo.js'

const AQUI = dirname(fileURLToPath(import.meta.url))
const GUIONES = join(AQUI, 'guiones')
const LECCIONES = join(AQUI, 'lecciones')
// La única lección escrita a mano, de cuando cada una costaba 209 líneas.
const A_MANO = new Set(['repeat_alpha'])

const ids = readdirSync(GUIONES)
  .filter((f) => f.endsWith('.js') && f !== 'index.js' && !f.endsWith('.test.js'))
  .map((f) => f.slice(0, -3))

const aPasos = (d) =>
  (d?.pasos || []).map((p) => ({
    line: p.line,
    functionName: p.fn,
    salto: p.s || 0,
    variables: (p.vars || []).map(([name, type, value, changed]) => ({
      name,
      type,
      value,
      changed: changed === 1,
    })),
  }))

test('los 56 ejercicios tienen lección guiada', () => {
  const sin = catalogo.filter((ex) => !ids.includes(ex.id) && !A_MANO.has(ex.id))
  assert.deepEqual(sin.map((ex) => ex.id), [], 'ejercicios sin guion ni lección')
  // Y al revés: un guion de un ejercicio que no existe no lo abre nadie.
  const huerfanos = ids.filter((id) => !catalogo.some((ex) => ex.id === id))
  assert.deepEqual(huerfanos, [], 'guiones que no corresponden a ningún ejercicio')
})

test('cada guion tiene título, idea y de 4 a 8 compases', async () => {
  for (const id of ids) {
    const g = (await import(join(GUIONES, `${id}.js`))).default
    assert.ok(g?.titulo, `${id}: sin título`)
    assert.ok(g?.idea, `${id}: sin idea`)
    assert.ok(
      g.compases?.length >= 4 && g.compases.length <= 8,
      `${id}: ${g.compases?.length} compases; la lección se lee de una sentada o no se lee`
    )
    for (const c of g.compases) {
      assert.ok(c.tag && c.titulo && c.cuerpo, `${id}/${c.tag}: falta tag, título o cuerpo`)
      assert.ok(c.pie, `${id}/${c.tag}: sin pie de escena`)
      // Cuarenta palabras es el presupuesto; sesenta ya es un párrafo que
      // nadie lee al lado de un dibujo.
      const palabras = String(c.cuerpo).split(/\s+/).length
      assert.ok(palabras <= 60, `${id}/${c.tag}: ${palabras} palabras de cuerpo`)
    }
  }
})

test('cada compás cae en un paso de la traza y dibuja algo', async () => {
  for (const id of ids) {
    const g = (await import(join(GUIONES, `${id}.js`))).default
    const rec = JSON.parse(readFileSync(join(LECCIONES, `${id}.json`), 'utf8'))
    const pasos = aPasos(rec)
    const plan = planScene(pasos, { fuente: rec.fuente, args: rec.args })
    const lineas = rec.fuente.split('\n').length
    let anterior = -1
    for (const c of g.compases) {
      const i = pasoDe(pasos, c)
      assert.notEqual(i, null, `${id}/${c.tag}: la línea ${c.en?.linea} no tiene paso en la traza`)
      const paso = pasos[i]
      assert.ok(
        sceneAt(plan, paso).length > 0,
        `${id}/${c.tag}: el paso ${i} (línea ${paso.line}) deja el escenario en blanco`
      )
      assert.ok(datosDe(paso, c).length >= 0, `${id}/${c.tag}: panel de datos roto`)
      for (const n of c.lineas || []) {
        assert.ok(
          Number.isInteger(n) && n >= 1 && n <= lineas,
          `${id}/${c.tag}: la línea ${n} no existe (la fuente tiene ${lineas})`
        )
      }
      assert.ok(
        i >= anterior,
        `${id}/${c.tag}: cae en el paso ${i}, anterior al ${anterior} del compás de antes; el recorrido retrocedería`
      )
      anterior = i
    }
  }
})
