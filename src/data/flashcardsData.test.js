import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILTIN_FLASHCARDS, FLASHCARD_BLOCKS } from './flashcardsData.js'
import { catalogo } from './catalogo.js'
import { catalogoLibft } from './libft/catalogo.js'
import { TODAS_LAS_LECCIONES_IDS } from './fundamentos/curso.js'
import { HERRAMIENTAS_LECCIONES } from './herramientas/leccionesHerramientas.js'

const VALID_CATEGORIES = new Set([
  'sintaxis',
  'resolucion',
  'memoria_punteros',
  'casos_limite',
])

const VALID_BLOCKS = new Set(['rank02', 'libft', 'fundamentos', 'herramientas'])

test('BUILTIN_FLASHCARDS tiene al menos 180 tarjetas sin IDs duplicados ni campos vacíos', () => {
  assert.ok(BUILTIN_FLASHCARDS.length >= 180, `Esperadas >= 180 tarjetas, hay ${BUILTIN_FLASHCARDS.length}`)
  const seenIds = new Set()

  for (const card of BUILTIN_FLASHCARDS) {
    assert.ok(card.id, 'Toda tarjeta debe tener id')
    assert.equal(seenIds.has(card.id), false, `ID duplicado: ${card.id}`)
    seenIds.add(card.id)

    assert.ok(VALID_BLOCKS.has(card.bloque), `Bloque inválido en ${card.id}: ${card.bloque}`)
    assert.ok(VALID_CATEGORIES.has(card.categoria), `Categoría inválida en ${card.id}: ${card.categoria}`)
    assert.ok(card.exerciseId?.trim(), `exerciseId vacío en ${card.id}`)
    assert.ok(card.titulo?.trim().length >= 6, `titulo demasiado corto en ${card.id}`)
    assert.ok(card.pregunta?.trim().length >= 15, `pregunta demasiado corta en ${card.id}`)
    assert.ok(card.respuesta?.trim().length >= 15, `respuesta demasiado corta en ${card.id}`)
    assert.equal(card.origen, 'predefinida', `origen debe ser 'predefinida' en ${card.id}`)

    // Ninguna tarjeta debe mostrar LaTeX crudo ($...$) sin renderizar
    for (const field of [card.pregunta, card.respuesta, card.porQue, card.trampaMoulinette]) {
      if (field) {
        assert.doesNotMatch(field, /\$[^$]+\$/, `LaTeX crudo detectado en ${card.id}: ${field}`)
      }
    }
  }
})

test('Cobertura 100% de los 56 ejercicios de Rank 02 con al menos 2 tarjetas cada uno', () => {
  for (const ex of catalogo) {
    const cards = BUILTIN_FLASHCARDS.filter(
      (c) => c.bloque === 'rank02' && c.exerciseId === ex.id
    )
    assert.ok(
      cards.length >= 2,
      `El ejercicio Rank 02 "${ex.id}" (nivel ${ex.nivel}) solo tiene ${cards.length} tarjetas; se exigen >= 2`
    )
    for (const c of cards) {
      assert.equal(c.nivel, ex.nivel, `Nivel desajustado en ${c.id}: esperado ${ex.nivel}, obtenido ${c.nivel}`)
    }
  }
})

test('Cobertura 100% de las 43 funciones de Libft', () => {
  for (const fn of catalogoLibft) {
    const cards = BUILTIN_FLASHCARDS.filter(
      (c) => c.bloque === 'libft' && c.exerciseId === fn.id
    )
    assert.ok(cards.length >= 1, `Falta flashcard de Libft para "${fn.id}"`)
  }
})

test('Cobertura 100% de las 22 lecciones de Fundamentos y las 7 Herramientas Universales', () => {
  for (const lesId of TODAS_LAS_LECCIONES_IDS) {
    const cards = BUILTIN_FLASHCARDS.filter(
      (c) => c.bloque === 'fundamentos' && c.exerciseId === lesId
    )
    assert.ok(cards.length >= 1, `Falta flashcard de Fundamentos para "${lesId}"`)
  }

  for (const herrId of Object.keys(HERRAMIENTAS_LECCIONES)) {
    const cards = BUILTIN_FLASHCARDS.filter(
      (c) => c.bloque === 'herramientas' && c.exerciseId === herrId
    )
    assert.ok(cards.length >= 1, `Falta flashcard de Herramientas para "${herrId}"`)
  }
})

test('Preserva los IDs clásicos de tarjetas predefinidas para no perder progreso de usuarios existentes', () => {
  const ids = new Set(BUILTIN_FLASHCARDS.map((c) => c.id))
  const legacyIds = [
    'l1-ft_strlen-sintaxis',
    'l1-ft_swap-punteros',
    'l1-ft_putstr-write',
    'l1-first_word-espacios',
    'l1-repeat_alpha-aritmetica',
    'l1-search_and_replace-validacion',
    'l1-fizzbuzz-orden',
    'l2-ft_atoi-fases',
    'l2-ft_strcmp-unsigned',
    'l2-inter-lookup-table',
    'l2-union-diferencia',
    'l2-print_bits-operadores',
    'l2-swap_bits-nibbles',
    'l2-is_power_of_2-truco',
    'l3-ft_range-calculo',
    'l3-ft_rrange-diferencia',
    'l3-add_prime_sum-is_prime',
    'l3-ft_atoi_base-digitos',
    'l3-epur_str-espaciado',
    'l4-ft_split-dos_pasadas',
    'l4-ft_itoa-int_min',
    'l4-sort_list-swap_data',
    'l4-fprime-factores',
    'l4-flood_fill-condiciones',
  ]

  for (const id of legacyIds) {
    assert.ok(ids.has(id), `Se perdió el ID legacy ${id}`)
  }

  assert.ok(FLASHCARD_BLOCKS.some((b) => b.id === 'ia'))
})
