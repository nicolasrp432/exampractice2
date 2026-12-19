import { validateDonationAmountCents } from './security.js'

/**
 * Resuelve de forma segura la URL base de retorno para Stripe Checkout.
 * Prioriza APP_URL; si no existe, usa Origin/Host validado contra http/https.
 */
export function resolveReturnOrigin(req) {
  const configured = String(process.env.APP_URL || '').trim().replace(/\/+$/, '')
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured
  }
  const origin = String(req?.headers?.origin || '').trim().replace(/\/+$/, '')
  if (origin && /^https?:\/\/[a-zA-Z0-9._:-]+$/.test(origin)) {
    return origin
  }
  const host = String(req?.headers?.host || '').trim()
  if (host && /^[a-zA-Z0-9._:-]+$/.test(host)) {
    const proto = String(req?.headers?.['x-forwarded-proto'] || '').includes('https') ? 'https' : 'http'
    return `${proto}://${host}`
  }
  return 'http://localhost:3000'
}

/**
 * Crea una sesión oficial de Stripe Checkout (mode=payment, submit_type=donate)
 * usando la API REST de Stripe sin dependencias adicionales.
 */
export async function createStripeDonationSession({ amountCents, note = '', origin }) {
  const secretKey = String(process.env.STRIPE_SECRET_KEY || '').trim()
  if (!secretKey) {
    return {
      ok: false,
      status: 503,
      code: 'stripe_not_configured',
      error: 'Stripe Checkout aún no está configurado en el servidor.',
    }
  }

  const check = validateDonationAmountCents(amountCents)
  if (!check.ok) {
    return { ok: false, status: 400, code: 'invalid_amount', error: check.error }
  }

  const safeNote = String(note || '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 180)
  const cleanOrigin = String(origin || 'http://localhost:3000').replace(/\/+$/, '')

  const params = new URLSearchParams()
  params.set('mode', 'payment')
  params.set('submit_type', 'donate')
  params.set('line_items[0][price_data][currency]', 'eur')
  params.set('line_items[0][price_data][unit_amount]', String(check.amountCents))
  params.set('line_items[0][price_data][product_data][name]', 'Apoyo a 42 Prep Studio')
  params.set(
    'line_items[0][price_data][product_data][description]',
    'Donación voluntaria para el mantenimiento, servidores e IA de la plataforma gratuita 42 Prep Studio.'
  )
  params.set('line_items[0][quantity]', '1')
  params.set('success_url', `${cleanOrigin}/?donacion=gracias`)
  params.set('cancel_url', `${cleanOrigin}/?donacion=cancelada`)
  params.set('metadata[source]', '42-prep-studio')
  if (safeNote) params.set('metadata[note]', safeNote)

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data?.url) {
    console.error('Stripe checkout creation failed:', response.status, data?.error?.message)
    return {
      ok: false,
      status: 502,
      code: 'stripe_api_error',
      error: 'No se pudo iniciar la sesión segura con Stripe en este momento.',
    }
  }

  return {
    ok: true,
    status: 200,
    url: data.url,
    sessionId: data.id,
  }
}
