// Utilidades puras (sin SDK de servidor) compartidas entre cliente y backend
// para construir prompts, parsear JSON de Gemini, normalizar tarjetas y clasificar errores.

export const FLASHCARD_CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
]

const VALID_CATEGORIES = new Set([
  'sintaxis',
  'resolucion',
  'memoria_punteros',
  'casos_limite',
])

const VALID_BLOQUES = new Set([
  'rank02',
  'libft',
  'fundamentos',
  'herramientas',
  'general',
])

export function buildFlashcardSystemInstruction() {
  return `Eres un preparador experto y examinador de C para la Escuela 42 (Rank 02, Libft y Fundamentos de C).
Tu objetivo es generar tarjetas de estudio técnicas (Flashcards Anki) ultra enfocadas en:
1. SINTAXIS Y CÓDIGO REAL EN C: operadores, punteros (* y **), casteos obligatorios como (unsigned char), llamadas a write y malloc, prototipos exactos.
2. LÓGICA DE RESOLUCIÓN PASO A PASO: cómo plantear el algoritmo mentalmente y estructurar los bucles e índices sin errores.
3. GESTIÓN DE MEMORIA Y CONDICIONES LÍMITE: cómo evitar Segfaults, terminadores '\\0', puntero NULL final en arrays, comprobación de malloc, INT_MIN, verificación estricta de argc.
4. TRAMPAS TÍPICAS DE MOULINETTE: fallos sutiles que causan KO o 0 inmediato.

REGLAS ESTRICTAS:
- Responde SIEMPRE en español técnico claro.
- NO inventes historias mnemónicas, personajes mágicos ni metáforas de palacios de la memoria.
- NO uses sintaxis LaTeX con signos $...$ (usa Unicode limpio como O(n), O(√n), 2⁷, ≥, ≠).
- Cada tarjeta debe ser distinta, concreta y enfocada en un aspecto real evaluable en 42.
- Devuelve EXCLUSIVAMENTE un array JSON válido (sin texto fuera del JSON) donde cada elemento tenga exactamente estas claves:
[
  {
    "titulo": "Título técnico y conciso (máx 80 caracteres)",
    "categoria": "sintaxis" | "resolucion" | "memoria_punteros" | "casos_limite",
    "nivel": 0 | 1 | 2 | 3 | 4,
    "pregunta": "Pregunta directa y concreta sobre C, algoritmo, punteros o caso límite",
    "pista": "Pista corta para estimular el recuerdo activo sin regalar toda la respuesta",
    "codigoReto": "Fragmento breve en C99 con ??? o código a analizar",
    "respuesta": "Explicación clara, precisa y accionable paso a paso",
    "codigoSolucion": "Fragmento de código C limpio, idiomático y válido en 42",
    "porQue": "Razón técnica en C (memoria, estándar, rendimiento o requisito de Moulinette)",
    "trampaMoulinette": "Trampa real y concreta que provoca KO, leak o Segfault"
  }
]`
}

export function buildFlashcardUserPrompt({
  topic = 'Algoritmos y Sintaxis C de Escuela 42',
  exerciseId = '',
  bloque = 'rank02',
  level = 2,
  category = 'general',
  count = 3,
  instructions = '',
  existingQuestions = [],
} = {}) {
  const safeCount = Math.max(1, Math.min(10, Number(count) || 3))
  const safeTopic = String(topic || 'Algoritmos C').trim().slice(0, 200)
  const safeExerciseId = String(exerciseId || '').trim().slice(0, 80)
  const safeInstructions = String(instructions || '').trim().slice(0, 400)
  const safeBloque = VALID_BLOQUES.has(bloque) ? bloque : 'rank02'

  const existingList = Array.isArray(existingQuestions)
    ? existingQuestions
        .map((q) => String(q || '').trim())
        .filter(Boolean)
        .slice(0, 20)
    : []

  const lines = [
    `Genera exactamente ${safeCount} flashcards técnicas NUEVAS y distintas para estudiar C en Escuela 42.`,
    `Bloque del temario: ${safeBloque}`,
    `Tema o ejercicio objetivo: "${safeTopic}"`,
  ]

  if (safeExerciseId) {
    lines.push(`Identificador del tema/ejercicio: "${safeExerciseId}"`)
  }
  if (safeBloque === 'rank02') {
    lines.push(`Nivel objetivo de Rank 02: Nivel ${Math.max(1, Math.min(4, Number(level) || 2))}`)
  }

  lines.push(
    `Enfoque preferente: ${
      category === 'general'
        ? 'Variado (combina sintaxis, resolución, memoria_punteros y casos_limite)'
        : category
    }`
  )

  if (safeInstructions) {
    lines.push(`Instrucciones adicionales del estudiante: ${safeInstructions}`)
  }

  if (existingList.length > 0) {
    lines.push(
      `EVITA repetir o parafrasear estas preguntas que el estudiante ya tiene en su mazo:\n${existingList
        .map((q, i) => `${i + 1}. ${q.slice(0, 140)}`)
        .join('\n')}`
    )
  }

  lines.push(
    'Devuelve únicamente el array JSON con las tarjetas nuevas, código C realista y trampas concretas de Moulinette.'
  )

  return lines.join('\n')
}

export function parseFlashcardsJson(rawText) {
  if (!rawText || typeof rawText !== 'string') return null

  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const tryParse = (text) => {
    try {
      const data = JSON.parse(text)
      if (Array.isArray(data)) return data
      if (data && Array.isArray(data.flashcards)) return data.flashcards
      if (data && Array.isArray(data.cards)) return data.cards
      return null
    } catch {
      return null
    }
  }

  const direct = tryParse(cleaned)
  if (direct) return direct

  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start !== -1 && end > start) {
    return tryParse(cleaned.slice(start, end + 1))
  }

  return null
}

export function normalizeGeneratedFlashcards(items, {
  topic = 'C 42',
  exerciseId = '',
  bloque = 'rank02',
  level = 2,
  category = 'resolucion',
  modelUsed = null,
} = {}) {
  if (!Array.isArray(items)) return []

  const nowIso = new Date().toISOString()
  const safeBloque = VALID_BLOQUES.has(bloque) ? bloque : 'rank02'
  const fallbackCategory = VALID_CATEGORIES.has(category) ? category : 'resolucion'
  const fallbackLevel =
    safeBloque === 'rank02'
      ? Math.max(1, Math.min(4, Number(level) || 2))
      : 0

  return items
    .filter((item) => item && (item.pregunta || item.respuesta))
    .map((item, idx) => {
      const rawLevel = Number(item.nivel)
      const normalizedLevel =
        safeBloque === 'rank02'
          ? (rawLevel >= 1 && rawLevel <= 4 ? rawLevel : fallbackLevel)
          : (rawLevel >= 0 && rawLevel <= 4 ? rawLevel : fallbackLevel)

      return {
        id: `ia-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        exerciseId: String(exerciseId || item.exerciseId || 'general').trim() || 'general',
        bloque: safeBloque,
        nivel: normalizedLevel,
        categoria: VALID_CATEGORIES.has(item.categoria)
          ? item.categoria
          : fallbackCategory,
        titulo: String(item.titulo || `Técnica C: ${topic}`).trim().slice(0, 140),
        pregunta: String(item.pregunta || '').trim(),
        pista: String(item.pista || '').trim(),
        codigoReto: String(item.codigoReto || '').trim(),
        respuesta: String(item.respuesta || '').trim(),
        codigoSolucion: String(item.codigoSolucion || '').trim(),
        porQue: String(item.porQue || '').trim(),
        trampaMoulinette: String(item.trampaMoulinette || '').trim(),
        origen: 'ia',
        modelUsed: modelUsed || null,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
    })
    .filter((card) => card.pregunta.length >= 6 && card.respuesta.length >= 6)
}

export function classifyGeminiError(err) {
  const raw = String(err?.message || err || '')
  const lower = raw.toLowerCase()

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('401') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    return {
      status: 401,
      code: 'invalid_api_key',
      message:
        'Tu API Key de Google Gemini no es válida o no tiene permisos activos. Verifica la clave en Google AI Studio (aistudio.google.com/apikey).',
    }
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      code: 'quota_exceeded',
      message:
        'Se alcanzó temporalmente la cuota de tu API Key de Gemini. Espera unos segundos o revisa tus límites en Google AI Studio.',
    }
  }

  return {
    status: 502,
    code: 'gemini_request_failed',
    message: `No se pudo generar con Gemini: ${raw.slice(0, 180) || 'error de conexión'}`,
  }
}
