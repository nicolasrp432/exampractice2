import { GoogleGenAI } from '@google/genai'
import {
  FLASHCARD_CANDIDATE_MODELS,
  buildFlashcardSystemInstruction,
  buildFlashcardUserPrompt,
  parseFlashcardsJson,
  normalizeGeneratedFlashcards,
  classifyGeminiError,
} from './flashcardPrompt.js'

export {
  FLASHCARD_CANDIDATE_MODELS,
  buildFlashcardSystemInstruction,
  buildFlashcardUserPrompt,
  parseFlashcardsJson,
  normalizeGeneratedFlashcards,
  classifyGeminiError,
}

export function resolveGeminiApiKey(customKey) {
  const rawKey =
    (typeof customKey === 'string' ? customKey.trim() : '') ||
    (typeof process !== 'undefined' && process.env
      ? process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || ''
      : '')
  if (!rawKey) return ''
  return rawKey.replace(/^["']|["']$/g, '').trim()
}

export async function generateFlashcardsWithGemini({
  topic = 'Algoritmos y Sintaxis C de Escuela 42',
  exerciseId = '',
  bloque = 'rank02',
  level = 2,
  category = 'general',
  count = 3,
  instructions = '',
  existingQuestions = [],
  customKey = '',
} = {}) {
  const safeCount = Math.max(1, Math.min(10, Number(count) || 3))
  const apiKey = resolveGeminiApiKey(customKey)

  if (!apiKey) {
    return {
      ok: false,
      status: 400,
      code: 'missing_api_key',
      error:
        'Añade tu Google Gemini API Key para generar flashcards personalizadas con IA.',
    }
  }

  const ai = new GoogleGenAI({ apiKey })
  const systemInstruction = buildFlashcardSystemInstruction()
  const prompt = buildFlashcardUserPrompt({
    topic,
    exerciseId,
    bloque,
    level,
    category,
    count: safeCount,
    instructions,
    existingQuestions,
  })

  let lastError = null

  for (const model of FLASHCARD_CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.45,
        },
      })

      const parsed = parseFlashcardsJson(response.text || '')
      if (parsed && parsed.length > 0) {
        const flashcards = normalizeGeneratedFlashcards(parsed.slice(0, safeCount), {
          topic,
          exerciseId,
          bloque,
          level,
          category,
          modelUsed: model,
        })

        if (flashcards.length > 0) {
          return {
            ok: true,
            status: 200,
            flashcards,
            source: 'gemini',
            modelUsed: model,
          }
        }
      }
      lastError = new Error('Gemini devolvió una respuesta vacía o sin formato JSON válido.')
    } catch (apiErr) {
      lastError = apiErr
      const classified = classifyGeminiError(apiErr)
      if (classified.code === 'invalid_api_key') {
        return {
          ok: false,
          status: classified.status,
          code: classified.code,
          error: classified.message,
        }
      }
      console.warn(`Gemini generate-flashcards (${model}) failed:`, apiErr?.message || apiErr)
    }
  }

  const classified = classifyGeminiError(lastError)
  return {
    ok: false,
    status: classified.status,
    code: classified.code,
    error: classified.message,
  }
}
