import test from 'node:test'
import assert from 'node:assert/strict'

/* ─────────────────────────────────────────────────────────────────────────────
   Los 56 ejercicios, de verdad.

   Compila la solución oficial de cada uno con el instrumentador, la ejecuta y
   comprueba que el recorrido visual DIBUJA ALGO QUE CAMBIA. No se mira si hay
   cursor: para Euclides, dos números encogiendo son el dibujo correcto y no
   llevan cursor. Lo que no vale es un dibujo quieto durante 222 pasos.

   Tarda unos 3 s porque compila 56 programas. Vale la pena: cada uno de los
   fallos que encontró era invisible desde fuera —el archivo instrumentado no
   compilaba, o el parser descartaba pasos en silencio, o el dibujo era una
   celda sola— y ninguno habría salido en un test de unidad.
   ──────────────────────────────────────────────────────────────────────────── */

process.env.AUDIT_ESCENAS_SILENCIO = '1'
const { filas } = await import('../../../scripts/audit-escenas.mjs')

test('los 56 ejercicios se instrumentan, compilan y trazan', () => {
  const rotos = filas.filter((f) => ['no-compila', 'instrumentar-falla', 'no-ejecuta', 'sin-traza'].includes(f.estado))
  assert.deepEqual(rotos.map((f) => `${f.id}: ${f.estado}`), [])
  assert.equal(filas.length, 56, 'deberían ser los 56 ejercicios')
})

test('ninguno dibuja una escena que no cambia', () => {
  // `tab_mult` pintaba una celda con el "9" quieta mientras sus cursores iban
  // del 1 al 9, fuera de ella.
  const quietos = filas.filter((f) => f.estado === 'ESTATICO' || f.estado === 'VACIO')
  assert.deepEqual(quietos.map((f) => `${f.id} (${f.cuadros} cuadro, ${f.pasos} pasos)`), [])
})

test('cada ejercicio produce al menos un par de pasos trazados', () => {
  const cortos = filas.filter((f) => (f.pasos || 0) < 3)
  assert.deepEqual(cortos.map((f) => `${f.id}: ${f.pasos} pasos`), [])
})

test('la lista de ejercicios sin movimiento está fijada y justificada', () => {
  // Un dibujo quieto no siempre es un fallo: `swap_bits` es una sola
  // expresión (`return ((octet << 4) | (octet >> 4));`) y ninguna variable
  // cambia de valor en toda la traza, así que el dibujo quieto es fiel.
  //
  // Se fija la lista a propósito. Si mañana otro ejercicio aparece aquí será
  // porque algo dejó de capturarse, no porque su código sea una expresión; y
  // este test obliga a mirarlo en vez de dejarlo pasar como "ya iba así".
  const quietos = filas.filter((f) => f.estado === 'quieto').map((f) => f.id)
  assert.deepEqual(quietos, ['swap_bits'])
})
