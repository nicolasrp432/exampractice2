import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')

/* Esto no es una prueba de estilo: es una prueba de que el código que se ve
   es el código que hay que teclear.

   JetBrains Mono trae ligaduras activadas, y en el Dojo —el único sitio que
   pinta el código sin resaltar, así que las ligaduras no se rompen en <span>—
   `if (argc != 2)` se leía `if (argc ≠ 2)` e `i++` se leía como un solo glifo.
   En un examen de C el alumno teclea `!=`: `≠` no está en el teclado. */
test('el código se pinta sin ligaduras', () => {
  const regla = css.slice(css.indexOf('code, pre, .font-mono'))
  const cuerpo = regla.slice(regla.indexOf('{'), regla.indexOf('}'))
  assert.match(cuerpo, /font-variant-ligatures:\s*none/)
  assert.match(cuerpo, /font-feature-settings:[^;]*'liga'\s*0/)
  assert.match(cuerpo, /font-feature-settings:[^;]*'calt'\s*0/)
})
