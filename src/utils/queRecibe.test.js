import test from 'node:test'
import assert from 'node:assert/strict'
import { allExercises } from '../data/index.js'
import { queRecibe, parametrosDelPrototipo, ejemploDeArgumentos, cuantosParametros } from './queRecibe.js'

test('los 56 contestan algo, y ninguno contesta su propio nombre', () => {
  // El fallo que esto cierra: la respuesta era
  // `archivosEsperados[0].replace('.c','')`, o sea el nombre del fichero. La
  // ficha de `ft_strlen` decia que `ft_strlen` recibe «ft_strlen».
  const mudos = []
  const narcisos = []
  for (const e of allExercises) {
    const r = queRecibe(e)
    if (!r || r === '—') mudos.push(e.id)
    if (r === e.id) narcisos.push(e.id)
  }
  assert.deepEqual(mudos, [], 'sin respuesta')
  assert.deepEqual(narcisos, [], 'contesta con su propio nombre')
})

test('un puntero a funcion no corta el prototipo por la mitad', () => {
  // `[^)]*` paraba en el primer `)` y dejaba `t_list *lst, int (*cmp`.
  const sub = 't_list *sort_list(t_list *lst, int (*cmp)(void *, void *));'
  assert.equal(
    parametrosDelPrototipo(sub, 'sort_list'),
    't_list *lst, int (*cmp)(void *, void *)'
  )
})

test('un prototipo sin parametros se dice, no se deja en blanco', () => {
  assert.equal(parametrosDelPrototipo('int f(void);', 'f'), 'nada (void)')
  assert.equal(parametrosDelPrototipo('int f();', 'f'), 'nada (void)')
})

test('lo que no esta en el subject no se inventa', () => {
  assert.equal(parametrosDelPrototipo('no hay prototipo aqui', 'f'), null)
})

test('un programa contesta con lo que se escribe en el terminal', () => {
  const ej = { tipoEntrega: 'programa', tests: [{ entrada: [] }, { entrada: ['hola mundo', '2'] }] }
  // Entrecomillado solo donde hace falta: asi se puede copiar al terminal.
  assert.equal(ejemploDeArgumentos(ej), 'argv: "hola mundo" 2')
  assert.equal(queRecibe(ej), 'argv: "hola mundo" 2')
})

test('un programa sin argumentos lo dice en vez de poner una raya', () => {
  assert.equal(queRecibe({ tipoEntrega: 'programa', tests: [{ entrada: [] }] }),
    'nada: se ejecuta sin argumentos')
})

test('se cuentan los parametros, y una coma dentro de un puntero no cuenta', () => {
  assert.equal(cuantosParametros('char *str'), 1)
  assert.equal(cuantosParametros('int min, int max'), 2)
  // La coma de `(void *, void *)` es del puntero a funcion, no separa un
  // parametro de `sort_list`: son dos, no tres.
  assert.equal(cuantosParametros('t_list *lst, int (*cmp)(void *, void *)'), 2)
  assert.equal(cuantosParametros('nada (void)'), 0)
  assert.equal(cuantosParametros(''), 0)
})
