import test from 'node:test'
import assert from 'node:assert/strict'
import { isChunkLoadError } from './lazyWithRetry.js'

test('detecta errores de carga de chunks dinámicos de Chrome, Safari y Firefox', () => {
  assert.equal(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://app/assets/PracticeMode-abc.js')), true)
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true)
  assert.equal(isChunkLoadError(new Error('error loading dynamically imported module')), true)
  const chunkErr = new Error('Loading chunk 42 failed')
  chunkErr.name = 'ChunkLoadError'
  assert.equal(isChunkLoadError(chunkErr), true)
})

test('no confunde errores normales de lógica con errores de chunk', () => {
  assert.equal(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'cls')")), false)
  assert.equal(isChunkLoadError(null), false)
})
