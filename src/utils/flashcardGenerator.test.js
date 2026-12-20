import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildFlashcardUserPrompt,
  classifyGeminiError,
  generateFlashcardsWithGemini,
  normalizeGeneratedFlashcards,
  parseFlashcardsJson,
} from './flashcardGenerator.js'
import {
  calculateNextSM2,
  getPreviewIntervals,
  isFlashcardDue,
  mergeCustomCards,
  mergeFlashcardProgress,
} from './flashcardEngine.js'

test('parseFlashcardsJson soporta JSON puro, bloques markdown y objeto envuelto', () => {
  const rawArray = '[{"titulo":"A","pregunta":"¿Qué hace?","respuesta":"Esto hace."}]'
  assert.equal(parseFlashcardsJson(rawArray).length, 1)

  const fenced = '```json\n[{"titulo":"B","pregunta":"¿P2?","respuesta":"Respuesta 2"}]\n```'
  assert.equal(parseFlashcardsJson(fenced).length, 1)

  const wrapped = '{"flashcards":[{"titulo":"C","pregunta":"¿P3?","respuesta":"Respuesta 3"}]}'
  assert.equal(parseFlashcardsJson(wrapped).length, 1)

  const noisy = 'Aquí tienes:\n[{"titulo":"D","pregunta":"¿P4?","respuesta":"Respuesta 4"}]\nListo.'
  assert.equal(parseFlashcardsJson(noisy).length, 1)

  assert.equal(parseFlashcardsJson('no json'), null)
})

test('normalizeGeneratedFlashcards sanea campos y filtra entradas vacías', () => {
  const cards = normalizeGeneratedFlashcards(
    [
      {
        titulo: 'ft_split NULL',
        categoria: 'memoria_punteros',
        nivel: 4,
        pregunta: '¿Por qué es obligatorio reservar words + 1 punteros?',
        respuesta: 'Para almacenar el puntero NULL terminador al final del array.',
        codigoSolucion: 'res[words] = NULL;',
      },
      {
        titulo: 'Incompleta',
        pregunta: 'a',
        respuesta: '',
      },
    ],
    {
      topic: 'ft_split',
      exerciseId: 'ft_split',
      bloque: 'rank02',
      level: 4,
      modelUsed: 'gemini-2.5-flash',
    }
  )

  assert.equal(cards.length, 1)
  assert.equal(cards[0].origen, 'ia')
  assert.equal(cards[0].bloque, 'rank02')
  assert.equal(cards[0].nivel, 4)
  assert.equal(cards[0].modelUsed, 'gemini-2.5-flash')
  assert.ok(cards[0].id.startsWith('ia-'))
  assert.ok(cards[0].createdAt)
})

test('buildFlashcardUserPrompt incluye preguntas existentes para evitar duplicados', () => {
  const prompt = buildFlashcardUserPrompt({
    topic: 'Libft · ft_memmove',
    exerciseId: 'ft_memmove',
    bloque: 'libft',
    count: 5,
    instructions: 'Enfócate en solapamiento de memoria',
    existingQuestions: ['¿Por qué copiar hacia atrás cuando dest > src?'],
  })

  assert.match(prompt, /5 flashcards técnicas NUEVAS/)
  assert.match(prompt, /EVITA repetir/)
  assert.match(prompt, /dest > src/)
  assert.match(prompt, /solapamiento de memoria/)
})

test('generateFlashcardsWithGemini exige API key cuando no hay ninguna configurada', async () => {
  const prev1 = process.env.GEMINI_API_KEY
  const prev2 = process.env.VITE_GEMINI_API_KEY
  delete process.env.GEMINI_API_KEY
  delete process.env.VITE_GEMINI_API_KEY

  try {
    const res = await generateFlashcardsWithGemini({
      topic: 'ft_split',
      customKey: '',
    })
    assert.equal(res.ok, false)
    assert.equal(res.code, 'missing_api_key')
  } finally {
    if (prev1 !== undefined) process.env.GEMINI_API_KEY = prev1
    if (prev2 !== undefined) process.env.VITE_GEMINI_API_KEY = prev2
  }
})

test('classifyGeminiError diferencia API key inválida de cuota agotada', () => {
  const invalid = classifyGeminiError(new Error('API_KEY_INVALID: API key not valid'))
  assert.equal(invalid.code, 'invalid_api_key')
  assert.equal(invalid.status, 401)

  const quota = classifyGeminiError(new Error('429 RESOURCE_EXHAUSTED quota exceeded'))
  assert.equal(quota.code, 'quota_exceeded')
  assert.equal(quota.status, 429)
})

test('SM-2: "otra_vez" mantiene la tarjeta pendiente en la sesión y "bien"/"facil" programan futuro', () => {
  const now = new Date('2026-06-01T10:00:00.000Z')

  const again = calculateNextSM2(null, 'otra_vez', now)
  assert.equal(again.state, 'aprendizaje')
  assert.equal(again.intervaloDias, 0)
  assert.equal(isFlashcardDue(again, now.getTime()), true)

  const good1 = calculateNextSM2(null, 'bien', now)
  assert.equal(good1.state, 'repaso')
  assert.equal(good1.intervaloDias, 1)
  assert.equal(isFlashcardDue(good1, now.getTime()), false)

  const good2 = calculateNextSM2(good1, 'bien', now)
  assert.equal(good2.intervaloDias, 3)

  const preview = getPreviewIntervals(null)
  assert.equal(preview.otra_vez, 'Ahora')
  assert.equal(preview.bien, '1d')
  assert.equal(preview.facil, '3d')
})

test('mergeFlashcardProgress y mergeCustomCards sincronizan bidireccionalmente sin perder tarjetas', () => {
  const localProg = {
    cardA: { ultimoRepaso: '2026-06-02T10:00:00.000Z', repeticiones: 2, state: 'repaso' },
    cardLocalOnly: { ultimoRepaso: '2026-06-01T10:00:00.000Z', repeticiones: 1, state: 'repaso' },
  }
  const cloudProg = {
    cardA: { ultimoRepaso: '2026-06-01T10:00:00.000Z', repeticiones: 1, state: 'repaso' },
    cardCloudOnly: { ultimoRepaso: '2026-06-03T10:00:00.000Z', repeticiones: 4, state: 'dominada' },
  }

  const progMerge = mergeFlashcardProgress(localProg, cloudProg)
  assert.equal(progMerge.merged.cardA.repeticiones, 2)
  assert.equal(progMerge.merged.cardCloudOnly.state, 'dominada')
  assert.equal(progMerge.merged.cardLocalOnly.repeticiones, 1)
  assert.equal(progMerge.changedLocal, true)
  assert.equal(progMerge.changedCloud, true)

  const localCards = [
    { id: 'ia-local-1', pregunta: '¿Pregunta local?', respuesta: 'Respuesta local', createdAt: '2026-06-02T00:00:00.000Z' },
    { id: 'ia-deleted', pregunta: '¿Borrada?', respuesta: 'Borrada', createdAt: '2026-06-01T00:00:00.000Z' },
  ]
  const cloudCards = [
    { id: 'ia-cloud-1', pregunta: '¿Pregunta nube?', respuesta: 'Respuesta nube', createdAt: '2026-06-03T00:00:00.000Z' },
    { id: 'ia-deleted', pregunta: '¿Borrada?', respuesta: 'Borrada', createdAt: '2026-06-01T00:00:00.000Z' },
  ]

  const cardsMerge = mergeCustomCards(localCards, cloudCards, ['ia-deleted'])
  assert.equal(cardsMerge.merged.length, 2)
  assert.deepEqual(cardsMerge.merged.map((c) => c.id), ['ia-cloud-1', 'ia-local-1'])
  assert.deepEqual(cardsMerge.toPushToCloud.map((c) => c.id), ['ia-local-1'])
  assert.equal(cardsMerge.changedLocal, true)
})
