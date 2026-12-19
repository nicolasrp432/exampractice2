import { createRateLimiter, getClientIp } from '../../src/utils/security.js';
import { createStripeDonationSession, resolveReturnOrigin } from '../../src/utils/stripeCheckout.js';

const stripeLimiter = createRateLimiter({ windowMs: 60_000, max: 12 });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rl = stripeLimiter.check(getClientIp(req));
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `Demasiadas solicitudes seguidas. Espera ${rl.retryAfterSec}s.`,
    });
  }

  try {
    const { amountCents, note } = req.body || {};
    const origin = resolveReturnOrigin(req);
    const result = await createStripeDonationSession({ amountCents, note, origin });

    if (!result.ok) {
      return res.status(result.status).json({
        error: result.error,
        code: result.code,
      });
    }

    return res.status(200).json({
      url: result.url,
      sessionId: result.sessionId,
    });
  } catch (err) {
    console.error('Error in Vercel api/stripe/checkout:', err);
    return res.status(500).json({ error: 'Error interno al conectar con Stripe.' });
  }
}
