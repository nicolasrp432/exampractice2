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

test('ya no queda ningún ejercicio sin movimiento', () => {
  // Esta lista tuvo a `swap_bits` dentro, con esta justificación: es una sola
  // expresión (`return ((octet << 4) | (octet >> 4));`) y ninguna variable
  // cambia, así que un dibujo quieto era fiel.
  //
  // Era fiel y era inútil. Lo que faltaba no era movimiento, era el dibujo:
  // el modo bits solo miraba los ENTEROS, y el byte de estos ejercicios es un
  // `unsigned char octet`. Se dibujaba el índice del bucle —`i = 7` pintado
  // como `00000111`, que no dice nada— y no el octeto. Arreglado eso,
  // `swap_bits` enseña sus ocho bits y el índice pasa a ser el cursor que
  // señala qué bit se mira.
  //
  // La lista se deja fijada en vacío a propósito: si mañana aparece alguien
  // aquí será porque algo dejó de capturarse, y habrá que mirarlo.
  const quietos = filas.filter((f) => f.estado === 'quieto').map((f) => f.id)
  assert.deepEqual(quietos, [])
})
