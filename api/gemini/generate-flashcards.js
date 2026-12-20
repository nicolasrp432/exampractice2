import { generateFlashcardsWithGemini } from '../../src/utils/flashcardGenerator.js';
import { createRateLimiter, getClientIp } from '../../src/utils/security.js';

const flashcardsLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rl = flashcardsLimiter.check(getClientIp(req));
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `Demasiadas solicitudes seguidas. Espera ${rl.retryAfterSec}s.`,
      code: 'rate_limited',
    });
  }

  try {
    const {
      topic = 'Algoritmos y Sintaxis C de Escuela 42',
      exerciseId = '',
      bloque = 'rank02',
      level = 2,
      category = 'general',
      count = 3,
      instructions = '',
      existingQuestions = [],
      customKey = '',
    } = req.body || {};

    const result = await generateFlashcardsWithGemini({
      topic,
      exerciseId,
      bloque,
      level,
      category,
      count,
      instructions,
      existingQuestions,
      customKey,
    });

    if (!result.ok) {
      return res.status(result.status || 400).json({
        error: result.error,
        code: result.code,
      });
    }

    return res.status(200).json({
      flashcards: result.flashcards,
      source: result.source,
      modelUsed: result.modelUsed,
    });
  } catch (err) {
    console.error('Error in Vercel api/gemini/generate-flashcards:', err);
    return res.status(500).json({
      error: err?.message || 'Error interno al generar flashcards con IA.',
      code: 'internal_error',
    });
  }
}
