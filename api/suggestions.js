import { createRateLimiter, getClientIp } from '../src/utils/security.js';
import { processSuggestion } from '../src/utils/suggestionsService.js';

const suggestionsLimiter = createRateLimiter({ windowMs: 60_000, max: 6 });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rl = suggestionsLimiter.check(getClientIp(req));
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `Has enviado varias sugerencias seguidas. Espera ${rl.retryAfterSec}s.`,
    });
  }

  try {
    const result = await processSuggestion(req.body);
    if (!result.ok) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(201).json({
      ok: true,
      id: result.suggestion.id,
      webhookSent: result.webhookSent,
    });
  } catch (err) {
    console.error('Error in Vercel api/suggestions:', err);
    return res.status(500).json({ error: 'Error al registrar la sugerencia.' });
  }
}
