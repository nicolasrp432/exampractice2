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
import { pasoDe, datosDe, construirLeccion } from '../utils/leccionDesdeGuion.js'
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

test('los datos embebidos en un guion siguen coincidiendo con su traza', async () => {
  // Un compás con `escena` propia dibuja datos que no vienen de la traza: la
  // rejilla de `flood_fill`, la tira de salida de `fizzbuzz`, la tabla de
  // `tab_mult`, los huecos de memoria de `ft_swap`. Eso está bien —el dato
  // existe, en el código o en la salida—, pero es copiado, y lo copiado se
  // queda viejo. Un guion que embeba datos exporta `verificar(recorrido)`, y
  // aquí se ejecuta: si una solución cambia y se regeneran las trazas, salta.
  // La otra mitad de lo mismo: un guion también puede CITAR valores concretos
  // en su prosa —«0 - 33 da -33»— y eso tampoco se puede comprobar solo. De
  // las 92 citas «...» de los 56 guiones, 35 son ejemplos genéricos legítimos,
  // así que un test sobre las citas sería todo falsos positivos. Lo que sí se
  // puede es congelar el caso contra el que está escrito el texto: así, si el
  // caso cambia, el test rompe y alguien relee. Hizo falta: al mejorar la
  // elección de casos, cuatro guiones se quedaron con afirmaciones falsas
  // —`ft_strcmp` decía «0 - 0 da 0» con un resultado de -33— y los 225 tests
  // siguieron en verde.
  let comprobados = 0
  for (const id of ids) {
    const mod = await import(join(GUIONES, `${id}.js`))
    const conEscena = mod.default.compases.some((c) => c.escena)
    if (conEscena) {
      assert.equal(
        typeof mod.verificar, 'function',
        `${id}: tiene compases con escena propia y no exporta verificar()`
      )
    }
    if (typeof mod.verificar !== 'function') continue
    const rec = JSON.parse(readFileSync(join(LECCIONES, `${id}.json`), 'utf8'))
    assert.ok(mod.verificar(rec), `${id}: los datos del guion ya no coinciden con su traza`)
    comprobados++
  }
  assert.ok(comprobados >= 6, `solo se comprobaron ${comprobados} guiones`)
})

test('cada compás cae en un paso de la traza y dibuja algo', async () => {
  for (const id of ids) {
    const g = (await import(join(GUIONES, `${id}.js`))).default
    const rec = JSON.parse(readFileSync(join(LECCIONES, `${id}.json`), 'utf8'))
    const pasos = aPasos(rec)
    const lineas = rec.fuente.split('\n').length
    // Por `construirLeccion` y no por `sceneAt` a pelo: es el camino que usa la
    // app, así que es el que hay que comprobar. La diferencia importa desde que
    // un compás puede traer su propia `escena` —`flood_fill`, cuya rejilla no
    // pasa por la traza—: midiendo el escenario por la traza, una `escena`
    // rota no se vería.
    const leccion = construirLeccion(g, rec, pasos)
    assert.ok(leccion, `${id}: construirLeccion devuelve null`)
    assert.equal(leccion.steps.length, g.compases.length, `${id}: faltan pasos`)
    let anterior = -1
    g.compases.forEach((c, k) => {
      const i = pasoDe(pasos, c)
      assert.notEqual(i, null, `${id}/${c.tag}: la línea ${c.en?.linea} no tiene paso en la traza`)
      const paso = pasos[i]
      const esc = leccion.steps[k].scene()
      assert.ok(
        Array.isArray(esc) && esc.length > 0,
        `${id}/${c.tag}: el paso ${i} (línea ${paso.line}) deja el escenario en blanco`
      )
      // Una caja sin nada escrito es una caja que no dice nada.
      assert.ok(
        esc.some((it) => it && (it.label !== undefined || it.text !== undefined)),
        `${id}/${c.tag}: el escenario tiene ${esc.length} piezas y ninguna lleva texto`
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
    })
  }
})
