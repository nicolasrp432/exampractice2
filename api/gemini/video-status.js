import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';
import { isValidGeminiOperationName } from '../../src/utils/security.js';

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

  try {
    const { operationName, customKey } = req.body || {};
    if (!isValidGeminiOperationName(operationName)) {
      return res.status(400).json({ error: 'Identificador de operación inválido.' });
    }
    const ai = getAiClient(customKey);
    if (!ai) return res.status(400).json({ error: 'API Key no configurada' });

    const op = new GenerateVideosOperation();
    op.name = operationName.trim();
    const updated = await ai.operations.getVideosOperation({ operation: op });
    return res.status(200).json({ done: Boolean(updated.done) });
  } catch (err) {
    console.error('Error in Vercel api/gemini/video-status:', err);
    return res.status(500).json({ error: 'Error al consultar el estado del video.' });
  }
}
