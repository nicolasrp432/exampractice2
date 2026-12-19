import { validateSuggestionPayload } from './security.js'

const CATEGORY_LABELS = {
  idea: '💡 Mejora / Idea',
  bug: '🐛 Error / Bug',
  content: '📚 Nuevo contenido',
  ui: '🎨 Diseño / Móvil',
}

/**
 * Valida y procesa una sugerencia en el servidor.
 * Si existe FEEDBACK_WEBHOOK_URL (Discord/Slack), reenvía una notificación limpia.
 */
export async function processSuggestion(body) {
  const check = validateSuggestionPayload(body)
  if (!check.ok) {
    return { ok: false, status: 400, error: check.error }
  }

  const entry = {
    id: `sug_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    ...check.data,
    status: 'open',
    createdAt: new Date().toISOString(),
  }

  const webhookUrl = String(process.env.FEEDBACK_WEBHOOK_URL || '').trim()
  let webhookSent = false

  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      const catLabel = CATEGORY_LABELS[entry.category] || entry.category
      const text = [
        `**[42 Prep · Sugerencia]** ${catLabel}`,
        `**Título:** ${entry.title}`,
        `**Detalle:** ${entry.description}`,
        entry.route ? `**Ruta:** \`${entry.route}\`` : null,
        entry.contact ? `**Contacto:** ${entry.contact}` : null,
        entry.viewport ? `**Pantalla:** ${entry.viewport}` : null,
      ]
        .filter(Boolean)
        .join('\n')

      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 4000)
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          content: text, // Discord
          text,          // Slack
        }),
      })
      clearTimeout(timeout)
      webhookSent = res.ok
    } catch (err) {
      console.warn('Webhook de sugerencias no disponible:', err?.message)
    }
  }

  return {
    ok: true,
    status: 201,
    suggestion: entry,
    webhookSent,
  }
}
