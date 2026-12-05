import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resaltarC, resaltarLinea } from './resaltarC.js'

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

const clases = (linea, dentro = false) =>
  resaltarLinea(linea, dentro).trozos.map((t) => `${t.clase}:${t.t}`)

test('no se pierde ni un carácter: el texto se reconstruye entero', () => {
  // Es la propiedad que importa. Un resaltador que se come un `*` o duplica
  // un `)` enseña C que no compila, y nadie lo mira dos veces porque los
  // colores distraen de que el texto cambió.
  const malas = []
  for (const ex of ejercicios) {
    for (const v of ex.versiones || []) {
      if (!v.codigo) continue
      const rehecho = resaltarC(v.codigo)
        .map((trozos) => trozos.map((t) => t.t).join(''))
        .join('\n')
      if (rehecho !== v.codigo) malas.push(ex.id)
    }
  }
  assert.deepEqual(malas, [], 'estas soluciones no se reconstruyen igual')
})

test('palabras reservadas sí, identificadores que se les parecen no', () => {
  // `intento` empieza por `int` y `iffy` por `if`. Pintarlos como reservadas
  // enseñaría que son palabras del lenguaje, que es peor que no pintar nada.
  assert.deepEqual(clases('int i;'), ['reservada:int', 'llano: i;'])
  assert.deepEqual(clases('intento = 1;'), ['llano:intento = ', 'numero:1', 'llano:;'])
  assert.deepEqual(clases('iffy++;'), ['llano:iffy++;'])
  assert.deepEqual(clases('return (0);'), ['reservada:return', 'llano: (', 'numero:0', 'llano:);'])
})

test('cadenas y caracteres, con sus escapes', () => {
  assert.deepEqual(clases('write(1, "\\n", 1);'), [
    'llano:write(', 'numero:1', 'llano:, ', 'cadena:"\\n"', 'llano:, ', 'numero:1', 'llano:);',
  ])
  // Una comilla escapada no cierra la cadena.
  assert.deepEqual(clases('s = "di \\"hola\\"";'), ['llano:s = ', 'cadena:"di \\"hola\\""', 'llano:;'])
  assert.deepEqual(clases("c = '\\0';"), ['llano:c = ', "cadena:'\\0'", 'llano:;'])
  // Sin cerrar, se corta al final de la línea y no se traga el resto.
  assert.deepEqual(clases('puts("sin cerrar'), ['llano:puts(', 'cadena:"sin cerrar'])
})

test('un comentario de bloque cruza líneas y luego las suelta', () => {
  const a = resaltarLinea('x = 1; /* abre', false)
  assert.equal(a.dentroDeBloque, true)
  assert.deepEqual(a.trozos.at(-1), { t: '/* abre', clase: 'comentario' })

  const b = resaltarLinea('   sigue dentro', true)
  assert.equal(b.dentroDeBloque, true)
  assert.deepEqual(b.trozos, [{ t: '   sigue dentro', clase: 'comentario' }])

  const c = resaltarLinea('cierra */ y = 2;', true)
  assert.equal(c.dentroDeBloque, false)
  assert.deepEqual(clases('cierra */ y = 2;', true), ['comentario:cierra */', 'llano: y = ', 'numero:2', 'llano:;'])
})

test('el preprocesador va entero, sin cadena dentro', () => {
  // `#include <unistd.h>` no lleva una cadena: lleva un nombre de cabecera.
  assert.deepEqual(clases('#include <unistd.h>'), ['preproc:#include <unistd.h>'])
  assert.deepEqual(clases('# define TOPE 10'), ['preproc:# define TOPE 10'])
})

test('lo que no se reconoce se queda sin color', () => {
  // La puerta de seguridad: ante la duda, texto normal. Un `ft_strlen` pintado
  // como palabra del lenguaje sería mentir; sin color, solo es sobrio.
  assert.deepEqual(clases('ft_strlen(str);'), ['llano:ft_strlen(str);'])
  assert.deepEqual(clases('\tptr->next = NULL;'), ['llano:\tptr->next = ', 'constante:NULL', 'llano:;'])
})
