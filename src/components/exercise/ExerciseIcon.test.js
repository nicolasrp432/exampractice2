import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catalogo } from '../../data/catalogo.js'

const src = readFileSync(new URL('./ExerciseIcon.jsx', import.meta.url), 'utf8')

test('los 56 ejercicios del catálogo tienen su propio icono vectorial único', () => {
  const missing = []
  for (const ex of catalogo) {
    const glyphRe = new RegExp(`\\b${ex.id}:\\s*\\(`)
    const levelRe = new RegExp(`\\b${ex.id}:\\s*[1-4]\\b`)
    if (!glyphRe.test(src)) missing.push(`glyph:${ex.id}`)
    if (!levelRe.test(src)) missing.push(`level:${ex.id}`)
  }
  assert.deepEqual(missing, [])
  assert.equal(catalogo.length, 56)
})
