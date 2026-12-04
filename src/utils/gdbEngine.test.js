import test from 'node:test'
import assert from 'node:assert/strict'
import { createSession, runCommand, evalExpr, findVar } from './gdbEngine.js'

/** Traza de juguete: un bucle que recorre "ab" contando en i. */
const steps = [
  { id: 1, lineNumber: 15, functionName: 'main', sourceLine: 'i = 0;', variables: [{ name: 'i', value: '0', type: 'int' }] },
  { id: 2, lineNumber: 16, functionName: 'main', sourceLine: 'while (s[i])', variables: [{ name: 'i', value: '0' }, { name: 's', value: 'ab' }] },
  { id: 3, lineNumber: 18, functionName: 'main', sourceLine: 'c = s[i];', variables: [{ name: 'i', value: '0' }, { name: 's', value: 'ab' }, { name: 'c', value: 'a' }] },
  { id: 4, lineNumber: 19, functionName: 'main', sourceLine: 'i++;', variables: [{ name: 'i', value: '1' }, { name: 's', value: 'ab' }, { name: 'c', value: 'a' }] },
  { id: 5, lineNumber: 18, functionName: 'helper', sourceLine: 'return (1);', variables: [{ name: 'i', value: '1' }] },
  { id: 6, lineNumber: 22, functionName: 'main', sourceLine: 'return (0);', variables: [{ name: 'i', value: '2' }] },
]

const lastOut = (s) => s.log[s.log.length - 1]

test('run sin breakpoints avisa de que no hay dónde parar', () => {
  let s = createSession(steps)
  s = runCommand(s, 'run')
  assert.match(lastOut(s).text, /terminó normalmente/)
  assert.match(lastOut(s).text, /break/)
})

test('break + run para en la línea pedida', () => {
  let s = createSession(steps, { file: 'ej.c' })
  s = runCommand(s, 'break 18')
  assert.match(lastOut(s).text, /Breakpoint 1 at ej\.c:18/)
  s = runCommand(s, 'run')
  assert.equal(lastOut(s).kind, 'hit')
  assert.equal(s.steps[s.index].lineNumber, 18)
})

test('los alias cortos funcionan igual que el comando entero', () => {
  let a = createSession(steps)
  let b = createSession(steps)
  a = runCommand(a, 'break 18'); a = runCommand(a, 'run')
  b = runCommand(b, 'b 18'); b = runCommand(b, 'r')
  assert.equal(a.index, b.index)
})

test('continue salta al siguiente breakpoint', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')
  const first = s.index
  s = runCommand(s, 'continue')
  assert.ok(s.index > first, 'debería haber avanzado')
  assert.equal(s.steps[s.index].lineNumber, 18)
})

test('next no entra en otra función y step sí', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 19')
  s = runCommand(s, 'run')          // paso 4, main
  const conNext = runCommand(s, 'next')
  assert.equal(conNext.steps[conNext.index].functionName, 'main')

  const conStep = runCommand(s, 'step')
  assert.equal(conStep.steps[conStep.index].functionName, 'helper')
})

test('finish sale de la función actual', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')
  s = runCommand(s, 'finish')
  assert.notEqual(s.steps[s.index].functionName, 'main')
})

test('watch para cuando la variable cambia', () => {
  let s = createSession(steps)
  s = runCommand(s, 'watch i')
  s = runCommand(s, 'run')
  assert.equal(lastOut(s).kind, 'hit')
  assert.match(lastOut(s).text, /watchpoint: i/)
  assert.match(lastOut(s).text, /Antes: 0/)
  assert.match(lastOut(s).text, /Ahora: 1/)
})

test('print resuelve variable, desreferencia, índice y aritmética', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 19')
  s = runCommand(s, 'run')
  assert.match(evalExpr(s, 'i'), /\$ = 1/)
  assert.match(evalExpr(s, '*s'), /'a'/)
  assert.match(evalExpr(s, 's[1]'), /'b'/)
  assert.match(evalExpr(s, 'i + 2'), /\$ = 3/)
})

test('print de un símbolo inexistente responde como gdb', () => {
  const s = createSession(steps)
  assert.match(evalExpr(s, 'noexiste'), /No symbol "noexiste" in current context\./)
})

test('leer una posición fuera de la cadena se señala, no se inventa', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')
  assert.match(evalExpr(s, 's[9]'), /fuera de rango/)
})

test('info locals lista las variables del paso actual', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')
  s = runCommand(s, 'info locals')
  assert.match(lastOut(s).text, /i = 0/)
  assert.match(lastOut(s).text, /c = a/)
})

test('break por nombre de función resuelve su línea', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break helper')
  assert.match(lastOut(s).text, /:18/)
})

test('next antes de run avisa en vez de romper', () => {
  let s = createSession(steps)
  s = runCommand(s, 'next')
  assert.equal(lastOut(s).kind, 'err')
  assert.match(lastOut(s).text, /run/)
})

test('un comando desconocido no lanza y sugiere help', () => {
  let s = createSession(steps)
  s = runCommand(s, 'frobnicate')
  assert.equal(lastOut(s).kind, 'err')
  assert.match(lastOut(s).text, /help/)
})

test('delete sin número borra todo', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'watch i')
  s = runCommand(s, 'delete')
  assert.equal(s.breakpoints.length, 0)
  assert.equal(s.watchpoints.length, 0)
})

test('la sesión es inmutable: cada comando devuelve una nueva', () => {
  const s0 = createSession(steps)
  const s1 = runCommand(s0, 'break 18')
  assert.equal(s0.breakpoints.length, 0)
  assert.equal(s1.breakpoints.length, 1)
})

test('indexar o desreferenciar una dirección cruda no inventa un valor', () => {
  // Regresión: `print argv[1]` indexaba el TEXTO "0x7ffe…" y devolvía 'x',
  // una respuesta plausible y falsa.
  const conPuntero = [{
    lineNumber: 18, functionName: 'main',
    variables: [{ name: 'argv', value: '0x7ffe18d61598', type: 'puntero' }],
  }]
  const s = createSession(conPuntero)
  for (const expr of ['argv[1]', '*argv']) {
    const r = evalExpr(s, expr)
    assert.match(r, /DIRECCIÓN/, `${expr} debería explicarlo`)
    assert.doesNotMatch(r, /^\$ = '/, `${expr} no debe devolver un carácter inventado`)
  }
})

test('indexar una cadena real sí funciona', () => {
  const conCadena = [{
    lineNumber: 18, functionName: 'main',
    variables: [{ name: 's', value: 'abc', type: 'char *' }],
  }]
  const s = createSession(conCadena)
  assert.match(evalExpr(s, 's[0]'), /'a'/)
  assert.match(evalExpr(s, 's[3]'), /\\0/)
})

test('un breakpoint que nunca salta explica por qué, en vez de callarse', () => {
  // La traza solo guarda las líneas donde pasó algo. Sin esta explicación el
  // alumno ve «terminó normalmente» y concluye que el depurador está roto.
  let s = createSession(steps, { file: 'ej.c' })
  s = runCommand(s, 'break 999')
  s = runCommand(s, 'run')
  const texto = lastOut(s).text
  assert.match(texto, /999 no llegó a ejecutarse/)
  assert.match(texto, /Líneas que sí se ejecutaron/)
})

test('con el breakpoint en una línea real no se da esa explicación', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')
  assert.doesNotMatch(lastOut(s).text, /no llegó a ejecutarse/)
})
