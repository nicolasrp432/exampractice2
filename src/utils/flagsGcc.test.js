import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { filtrarFlagsGcc } from './flagsGcc.js'

test('los flags normales pasan', () => {
  const { flags, ignorados } = filtrarFlagsGcc('-g -O0 -std=c89 -pedantic -fsanitize=address')
  assert.deepEqual(flags, ['-g', '-O0', '-std=c89', '-pedantic', '-fsanitize=address'])
  assert.deepEqual(ignorados, [])
})

test('no se repite lo que ya está en la línea', () => {
  const { flags } = filtrarFlagsGcc('-Wall -g -Wall', ['-Wall', '-Wextra', '-Werror'])
  assert.deepEqual(flags, ['-g'])
})

test('lo que no es un flag se descarta Y se devuelve', () => {
  // Devolverlo es la mitad del arreglo: si desapareciera en silencio, el
  // alumno pediría -fsanitize, no lo tendría, y nada se lo diría.
  const { flags, ignorados } = filtrarFlagsGcc('-g $(id) `id` @opciones.txt /etc/passwd ../otro.c -o /tmp/x')
  assert.deepEqual(flags, ['-g'])
  assert.deepEqual(ignorados, ['$(id)', '`id`', '@opciones.txt', '/etc/passwd', '../otro.c', '-o', '/tmp/x'])
})

test('-o y sus variantes no pasan nunca', () => {
  for (const malo of ['-o', '-o=/tmp/x', '--output', '--output=/tmp/x']) {
    const { flags, ignorados } = filtrarFlagsGcc(malo)
    assert.deepEqual(flags, [], `${malo} no debería pasar`)
    assert.deepEqual(ignorados, [malo])
  }
})

test('entradas vacías o no-cadenas no explotan', () => {
  for (const v of ['', '   \n  ', null, undefined, 42, {}, []]) {
    assert.deepEqual(filtrarFlagsGcc(v), { flags: [], ignorados: [] })
  }
})

test('gcc acepta de verdad los flags que dejamos pasar', () => {
  // La lista blanca sería inútil si rechazara flags legítimos o dejara pasar
  // algo que a gcc le hace fallar. Se compila de verdad para comprobarlo.
  const dir = mkdtempSync(join(tmpdir(), 'flags-'))
  const src = join(dir, 'x.c')
  writeFileSync(src, 'int main(void) { return 0; }\n')
  const { flags } = filtrarFlagsGcc('-g -O0 -std=c99 -pedantic -Wno-unused-variable')
  execFileSync('gcc', [...flags, src, '-o', join(dir, 'x')], { stdio: 'pipe' })
})
