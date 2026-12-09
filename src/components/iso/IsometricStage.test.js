import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

/* El fichero es JSX y `node:test` no lo compila, así que las dos funciones se
   leen del fuente y se evalúan sueltas. Son aritmética pura: no tocan React. */
const src = readFileSync(new URL('./IsometricStage.jsx', import.meta.url), 'utf8')
const trozo = src.slice(src.indexOf('const CUERPO_MIN'), src.indexOf('function BlockDecor'))
const { cuerpoDeLetra, recortado } = (new Function(
  trozo.replace(/export function/g, 'function') +
  '\nreturn { cuerpoDeLetra, recortado }'
))()

test('el rótulo encoge hasta caber en la cara del cubo', () => {
  assert.equal(cuerpoDeLetra('a'), 15, 'un carácter va grande')
  assert.equal(cuerpoDeLetra('42'), 15)
  assert.equal(cuerpoDeLetra('abc'), 12, 'a partir de tres, el tope es 12')
  assert.equal(cuerpoDeLetra('0123456789'), 12, 'diez caracteres todavía caben a 12')
  // `./ft_strlen "hello world"`: once caracteres a 12 px medían 79 px en una
  // cara de 72 y se salían por los dos lados.
  assert.ok(cuerpoDeLetra('hello world') < 12)
  assert.ok(cuerpoDeLetra('hello world') * 0.6 * 11 <= 72, 'ya cabe')
  assert.equal(cuerpoDeLetra('Wingardium Leviosa'), 9, 'el suelo es 9: por debajo no se lee')
})

test('lo que no cabe ni al mínimo se recorta', () => {
  assert.equal(recortado('hello world'), 'hello world', 'once caracteres caben')
  // El más largo de los 56: `rostring "     AkjhZ zLKIJz , 23y"`.
  const largo = '     AkjhZ zLKIJz , 23y'
  assert.ok(recortado(largo).length < largo.length)
  assert.ok(recortado(largo).endsWith('…'))
  assert.ok(recortado(largo).length * 0.6 * 9 <= 72, 'el recorte cabe')
})
