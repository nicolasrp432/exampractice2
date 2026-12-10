import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { shellQuote, splitShellLine, toShellArgString, normalizeArgs } from './shellArgs.js'

test('shellQuote envuelve en comillas simples', () => {
  assert.equal(shellQuote('abc'), "'abc'")
  assert.equal(shellQuote(''), "''")
})

test('shellQuote escapa comillas simples internas', () => {
  assert.equal(shellQuote("it's"), "'it'\\''s'")
})

test('un argumento con espacios sigue siendo UN argumento', () => {
  // Regresión del bug que rompía 246 tests: unir con espacios sin entrecomillar.
  assert.equal(toShellArgString(['abacadaba 42!']), "'abacadaba 42!'")
  assert.notEqual(toShellArgString(['abacadaba 42!']), 'abacadaba 42!')
})

test('un argumento vacío no desaparece', () => {
  // Regresión del bug que rompía 38 tests: [''] debe dar argc = 2.
  assert.equal(toShellArgString(['']), "''")
})

test('sin argumentos produce cadena vacía (argc = 1)', () => {
  assert.equal(toShellArgString([]), '')
  assert.equal(toShellArgString(undefined), '')
  assert.equal(toShellArgString(null), '')
})

test('normalizeArgs distingue "sin argumentos" de "argumento vacío"', () => {
  assert.deepEqual(normalizeArgs([]), [])
  assert.deepEqual(normalizeArgs(['']), [''])
  assert.deepEqual(normalizeArgs(undefined), [])
})

test('metacaracteres de shell no se interpretan', () => {
  for (const peligroso of ['a;rm -rf /', 'a && b', '$HOME', '`id`', 'a|b', 'a>b', '*']) {
    const quoted = toShellArgString([peligroso])
    assert.equal(quoted, `'${peligroso}'`, `no entrecomillado: ${peligroso}`)
  }
})

// ── Prueba de extremo a extremo con un binario real ──────────────────────────
// Compila un programa que imprime su argv y comprueba que, al pasar por el
// shell con nuestro entrecomillado, argc y argv llegan exactamente igual que
// si se hubieran pasado como array a execFile.

test('end-to-end: argv llega idéntico a través del shell', (t) => {
  let gccOk = true
  const dir = mkdtempSync(join(tmpdir(), 'shellargs-'))
  try {
    writeFileSync(
      join(dir, 'show.c'),
      '#include <stdio.h>\nint main(int argc,char**argv){printf("%d",argc);for(int i=1;i<argc;i++)printf("\\n%s",argv[i]);return 0;}\n'
    )
    try {
      execFileSync('gcc', ['-o', join(dir, 'show'), join(dir, 'show.c')], { stdio: 'pipe' })
    } catch {
      gccOk = false
    }
    if (!gccOk) return t.skip('gcc no disponible')

    const casos = [
      ['abacadaba 42!'],
      [''],
      ['Alex;1;'],
      ["it's here"],
      ['a', 'b'],
      [],
      ['--weird -x'],
      ['$HOME `id`'],
    ]

    for (const caso of casos) {
      const esperado = execFileSync(join(dir, 'show'), caso, { encoding: 'utf8' })
      const viaShell = execFileSync(
        '/bin/sh',
        ['-c', `${join(dir, 'show')} ${toShellArgString(caso)}`],
        { encoding: 'utf8' }
      )
      assert.equal(viaShell, esperado, `argv difiere para ${JSON.stringify(caso)}`)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

/* ── Trocear: la operación inversa ───────────────────────────────────────────
   `shellQuote` arregla los argumentos que salen de un test. `splitShellLine`
   lee los que escribe el alumno, que es de donde viene el malentendido. */

test('trocear deshace lo que entrecomilla: ida y vuelta', () => {
  const casos = [
    ['hola'],
    ['hola mundo'],
    [''],
    ["o'clock"],
    ['con "dobles" dentro'],
    ['barra \\ suelta'],
    ['a', 'b c', ''],
    ['  espacios  a los lados  '],
  ]
  for (const args of casos) {
    const linea = toShellArgString(args)
    assert.deepEqual(splitShellLine(linea).args, args, linea)
  }
})

test('el fallo que rompe el examen: sin comillas son dos argumentos', () => {
  assert.deepEqual(splitShellLine('./rev_wstr hello world').args,
    ['./rev_wstr', 'hello', 'world'])
  assert.deepEqual(splitShellLine("./rev_wstr 'hello world'").args,
    ['./rev_wstr', 'hello world'])
})

test('una comilla sin cerrar se dice, no se disimula', () => {
  assert.equal(splitShellLine("./a 'sin cerrar").abierta, "'")
  assert.equal(splitShellLine('./a "sin cerrar').abierta, '"')
  assert.equal(splitShellLine("./a 'cerrada'").abierta, false)
})

test('las comillas simples son literales absolutos', () => {
  assert.deepEqual(splitShellLine(String.raw`'a\nb'`).args, [String.raw`a\nb`])
  assert.deepEqual(splitShellLine(String.raw`"a\nb"`).args, [String.raw`a\nb`])
  assert.deepEqual(splitShellLine(String.raw`"a\"b"`).args, ['a"b'])
})

test('un argumento vacío existe y cuenta al trocear', () => {
  assert.deepEqual(splitShellLine("./a ''").args, ['./a', ''])
  assert.deepEqual(splitShellLine('./a').args, ['./a'])
})

/* El troceo tiene que coincidir con el shell de verdad, no con mi idea de él. */
test('end-to-end: el troceo coincide con lo que hace sh', (t) => {
  let dir
  try {
    dir = mkdtempSync(join(tmpdir(), 'split-'))
  } catch {
    return t.skip('sin sistema de ficheros escribible')
  }
  try {
    const js = join(dir, 'argv.cjs')
    writeFileSync(js, 'process.argv.slice(2).forEach((a) => console.log(JSON.stringify(a)))')
    for (const linea of [
      "./p 'hello world'",
      './p hello world',
      './p a "b c" d',
      String.raw`./p a\ b c`,
      "./p ''",
      String.raw`./p "a\"b"`,
    ]) {
      const orden = linea.replace('./p', `node ${JSON.stringify(js)}`)
      const salida = execFileSync('/bin/sh', ['-c', orden], { encoding: 'utf8' })
      const delShell = salida.split('\n').filter(Boolean).map((l) => JSON.parse(l))
      assert.deepEqual(splitShellLine(linea).args.slice(1), delShell, linea)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
