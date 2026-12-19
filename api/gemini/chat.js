import { GoogleGenAI } from '@google/genai';
import { buildSystemInstruction, buildUserPrompt } from '../../src/utils/tutorPrompt.js';
import { generateSocraticResponse } from '../../src/utils/socraticTutor.js';
import { createRateLimiter, getClientIp } from '../../src/utils/security.js';

const chatLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
];

function getAiClient(customKey) {
  const rawKey = customKey?.trim() || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!rawKey) return null;
  const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rl = chatLimiter.check(getClientIp(req));
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({ error: `Demasiadas preguntas seguidas. Espera ${rl.retryAfterSec}s.` });
  }

  try {
    const {
      message,
      history = [],
      context,
      exerciseContext,
      codeContext = '',
      testSummary = '',
      mode = 'guiado',
      platformProgress = null,
      customKey,
    } = req.body || {};

    const cleanMessage = String(message || '').trim().slice(0, 4000);
    if (!cleanMessage) {
      return res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
    }
    const safeCodeContext = String(codeContext || '').slice(0, 16000);
    const safeTestSummary = String(testSummary || '').slice(0, 4000);

    const activeContext = context || exerciseContext || null;
    const ai = getAiClient(customKey);
    const systemInstruction = buildSystemInstruction({
      context: activeContext,
      mode,
      platformProgress,
    });
    const contextEnrichedMessage = buildUserPrompt({
      message: cleanMessage,
      codeContext: safeCodeContext,
      testSummary: safeTestSummary,
    });

    let lastApiError = null;

    if (ai) {
      const contents = (Array.isArray(history) ? history : [])
        .slice(-10)
        .filter((msg) => msg && (msg.text || msg.content))
        .map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: String(msg.text || msg.content || '') }],
        }));

      contents.push({
        role: 'user',
        parts: [{ text: contextEnrichedMessage }],
      });

      for (const model of CANDIDATE_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
              temperature: mode === 'directo' ? 0.35 : 0.55,
            },
          });

          const replyText = response.text;
          if (replyText && replyText.trim()) {
            return res.status(200).json({
              reply: replyText.trim(),
              modelUsed: model,
              provider: 'gemini',
              isFallback: false,
            });
          }
        } catch (apiErr) {
          lastApiError = apiErr?.message || String(apiErr);
          console.warn(`Model ${model} failed on Vercel:`, lastApiError);
        }
      }
    }

    // Fallback pedagógico local visual e inteligente si no hay API key o falló la cuota
    const fallbackReply = generateSocraticResponse({
      message,
      context: activeContext,
      code: codeContext,
      mode,
      testSummary,
      platformProgress,
    });

    return res.status(200).json({
      reply: fallbackReply,
      provider: 'local',
      isFallback: true,
      fallbackReason: ai ? (lastApiError || 'quota_or_network') : 'no_api_key',
    });
  } catch (err) {
    console.error('Error in Vercel api/gemini/chat:', err);
    return res.status(500).json({ error: err.message || 'Error interno del tutor' });
  }
}
