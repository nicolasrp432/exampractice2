import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { comandoDe } from './comandosTerminal.js'

// El argumento real del test de `rostring`: nueve espacios seguidos dentro de
// un único argumento. Es el caso que el alumno veía partido en nueve.
const ROSTRING = 'Que la      lumiere soit et la lumiere fut'
// Lo que el shell expandiría o ejecutaría si las comillas fueran dobles.
const HOSTILES = ['$HOME', '`id -un`', '$(id -un)', 'dos  espacios', "l'apostrophe", '', 'a"b', 'a\\b', '*', ';ls']

/** Un programa que dice exactamente qué argv recibió. */
function prepara() {
  const dir = mkdtempSync(join(tmpdir(), 'cmdterm-'))
  writeFileSync(
    join(dir, 'solution.c'),
    `#include <stdio.h>
int main(int argc, char **argv) {
    printf("argc=%d\\n", argc);
    for (int i = 1; i < argc; i++) printf("[%s]\\n", argv[i]);
    return 0;
}
`
  )
  // En la aplicacion, `compile` va antes que `run`: aqui igual.
  execFileSync('/bin/sh', ['-c', comandoDe('compile', 'solution.c')], { cwd: dir, stdio: 'pipe' })
  return dir
}

/** Lo que el programa dice haber recibido, al ejecutarse SIN shell. */
function verdad(dir, args) {
  return execFileSync(join(dir, 'solution'), args, { encoding: 'utf8' })
}

/** Lo que recibe al pasar por la línea que construye el terminal. */
function viaTerminal(dir, action, args) {
  const cmd = comandoDe(action, 'solution.c', args)
  const salida = execFileSync('/bin/sh', ['-c', cmd], { cwd: dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] })
  return salida
}

test('run: el argv que recibe el programa es el que pidió el alumno', () => {
  const dir = prepara()
  try {
    for (const caso of [[ROSTRING], HOSTILES, ['uno', 'dos'], []]) {
      assert.equal(
        viaTerminal(dir, 'run', caso),
        verdad(dir, caso),
        `argv difiere para ${JSON.stringify(caso)}`
      )
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('asan: mismo argv, y compila con el sanitizer', () => {
  const dir = prepara()
  try {
    const esperado = verdad(dir, [ROSTRING, '$HOME'])
    const salida = viaTerminal(dir, 'asan', [ROSTRING, '$HOME'])
    assert.ok(salida.includes(esperado.trim()), `asan no entregó el argv:\n${salida}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('gdb: --args entrega el argv entero, no partido por los espacios', () => {
  // Esto es lo que fallaba con -ex "run ...": dos niveles de entrecomillado.
  const dir = prepara()
  try {
    const salida = viaTerminal(dir, 'gdb', [ROSTRING, '$HOME', '`id -un`'])
    assert.ok(salida.includes('argc=4'), `gdb partió los argumentos:\n${salida}`)
    assert.ok(salida.includes(`[${ROSTRING}]`), 'el argumento con espacios llegó partido')
    assert.ok(salida.includes('[$HOME]'), '$HOME se expandió')
    assert.ok(salida.includes('[`id -un`]'), 'los acentos graves se ejecutaron')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('nada de lo que escribe el alumno se ejecuta como comando', () => {
  // La prueba de la inyección: si el shell interpretara los argumentos, el
  // programa no vería estos caracteres, vería el resultado de ejecutarlos.
  const dir = prepara()
  try {
    const salida = viaTerminal(dir, 'run', ['`id -un`', '$(id -un)', '$USER'])
    const usuario = execFileSync('id', ['-un'], { encoding: 'utf8' }).trim()
    assert.ok(salida.includes('[`id -un`]'), `se ejecutó id:\n${salida}`)
    assert.ok(salida.includes('[$(id -un)]'), `se ejecutó la sustitución:\n${salida}`)
    assert.ok(!salida.includes(`[${usuario}]`), `algo se expandió al usuario real:\n${salida}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('compile es la línea de 42, con sus tres banderas', () => {
  assert.equal(comandoDe('compile', 'solution.c'), 'gcc -Wall -Wextra -Werror -std=c99 -g \'solution.c\' -o solution')
})

test('una acción que no es nuestra devuelve null, para dejar paso al comando libre', () => {
  for (const a of ['custom', 'norm', '', undefined, 'ls']) assert.equal(comandoDe(a, 'solution.c'), null)
})

test('sin argumentos no se cuelga un espacio al final del comando', () => {
  // El comando se le muestra al alumno: debe parecerse al que escribiría.
  for (const a of ['run', 'asan', 'gdb']) {
    const cmd = comandoDe(a, 'solution.c', [])
    assert.equal(cmd, cmd.trimEnd(), `${a} deja un espacio colgando`)
  }
})

test('un nombre de fichero raro no rompe la línea', () => {
  const cmd = comandoDe('compile', "ra'ro.c")
  assert.ok(cmd.includes(`'ra'\\''ro.c'`), cmd)
})
