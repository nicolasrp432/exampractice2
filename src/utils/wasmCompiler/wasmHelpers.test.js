import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWasmClangArgs,
  makeWasmCacheKey,
  concatUint8Arrays,
  classifyWasiRuntimeError,
} from './wasmHelpers.js'

test('buildWasmClangArgs includes strict Moulinette flags and disables color diagnostics', () => {
  const res = buildWasmClangArgs({ strictMoulinette: true, compilerOptionRaw: '-Wall\n-O2\n-Wextra' })
  assert.deepEqual(res.args, [
    'clang',
    '-fno-color-diagnostics',
    '-std=c99',
    '-Wall',
    '-Wextra',
    '-Werror',
    '-O2',
    'main.c',
    '-o',
    'program.wasm',
  ])
  assert.deepEqual(res.flagsIgnorados, [])
  assert.equal(res.strippedSanitizer, false)
})

test('buildWasmClangArgs omits Moulinette warnings when strictMoulinette is false', () => {
  const res = buildWasmClangArgs({ strictMoulinette: false, compilerOptionRaw: '-Wno-unused-parameter' })
  assert.deepEqual(res.args, [
    'clang',
    '-fno-color-diagnostics',
    '-std=c99',
    '-Wno-unused-parameter',
    'main.c',
    '-o',
    'program.wasm',
  ])
  assert.deepEqual(res.flagsIgnorados, [])
  assert.equal(res.strippedSanitizer, false)
})

test('buildWasmClangArgs rejects dangerous flags and strips unsupported wasm flags', () => {
  const res = buildWasmClangArgs({
    strictMoulinette: true,
    compilerOptionRaw: '-fsanitize=address -m64 -I/etc -o /tmp/x -O1 -fstack-protector-strong -march=native',
  })
  assert.deepEqual(res.args, [
    'clang',
    '-fno-color-diagnostics',
    '-std=c99',
    '-Wall',
    '-Wextra',
    '-Werror',
    '-O1',
    'main.c',
    '-o',
    'program.wasm',
  ])
  assert.equal(res.strippedSanitizer, true)
  assert.ok(res.flagsIgnorados.includes('-fsanitize=address'))
  assert.ok(res.flagsIgnorados.includes('-m64'))
  assert.ok(res.flagsIgnorados.includes('-I/etc'))
  assert.ok(res.flagsIgnorados.includes('-o'))
  assert.ok(res.flagsIgnorados.includes('-fstack-protector-strong'))
  assert.ok(res.flagsIgnorados.includes('-march=native'))
})

test('makeWasmCacheKey changes when code or flags change', () => {
  const baseArgs = ['clang', '-std=c99', 'main.c', '-o', 'program.wasm']
  const altArgs = ['clang', '-std=c99', '-Wall', 'main.c', '-o', 'program.wasm']
  const k1 = makeWasmCacheKey('int main(){return 0;}', baseArgs)
  const k2 = makeWasmCacheKey('int main(){return 0;}', baseArgs)
  const k3 = makeWasmCacheKey('int main(){return 1;}', baseArgs)
  const k4 = makeWasmCacheKey('int main(){return 0;}', altArgs)

  assert.equal(k1, k2)
  assert.notEqual(k1, k3)
  assert.notEqual(k1, k4)
})

test('concatUint8Arrays preserves exact raw bytes without altering trailing newlines', () => {
  const enc = new TextEncoder()
  const dec = new TextDecoder()

  assert.equal(concatUint8Arrays([]).byteLength, 0)
  const merged = concatUint8Arrays([enc.encode('abc'), enc.encode(''), enc.encode('def')])
  assert.equal(dec.decode(merged), 'abcdef')

  const single = enc.encode('sin-salto')
  assert.equal(concatUint8Arrays([single]), single)
  assert.equal(dec.decode(concatUint8Arrays([enc.encode('a'), enc.encode('\n')])), 'a\n')
})

test('classifyWasiRuntimeError maps Wasm traps to POSIX signals', () => {
  const fpe = classifyWasiRuntimeError(new Error('integer divide by zero'))
  assert.equal(fpe.signal, 8)
  assert.equal(fpe.exitCode, -1)

  const oob = classifyWasiRuntimeError(new Error('memory access out of bounds'))
  assert.equal(oob.signal, 11)
  assert.equal(oob.exitCode, -1)

  const unreach = classifyWasiRuntimeError(new Error('unreachable'))
  assert.equal(unreach.signal, 11)
  assert.equal(unreach.exitCode, -1)

  const generic = classifyWasiRuntimeError(new Error('unexpected failure'))
  assert.equal(generic.signal, null)
  assert.equal(generic.exitCode, 1)
})
