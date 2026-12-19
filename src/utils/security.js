/**
 * Utilidades centralizadas de seguridad, sanitización y control de abuso.
 * Compartidas entre server.ts, Vercel Serverless Functions (api/*),
 * vite.compiler.js y el cliente (para validaciones de URLs).
 */

const ALLOWED_TERMINAL_BINS = new Set([
  'gcc',
  'cc',
  'clang',
  'ls',
  'cat',
  'head',
  'tail',
  'wc',
  'grep',
  'pwd',
  'echo',
  'clear',
  'rm',
  'norminette',
  './solution',
  './solution_asan',
  './solution_gdb',
  './a.out',
])

const DANGEROUS_SHELL_RE = /(?:[;&|`\n\r]|\$\(|<\(|>\(|>>?|<<|\b(?:curl|wget|nc|netcat|ssh|scp|python|python3|perl|ruby|node|php|bash|sh|zsh|env|printenv|export|chmod|chown|sudo|su|kill|pkill|mkfs|dd|shutdown|reboot)\b)/i

/**
 * Divide una línea de comando simple respetando comillas simples y dobles.
 * No expande variables ni subshells.
 */
export function tokenizeSimpleCommand(input) {
  const tokens = []
  let current = ''
  let quote = null

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === quote) {
        quote = null
      } else if (quote === '"' && ch === '\\' && i + 1 < input.length) {
        current += input[++i]
      } else {
        current += ch
      }
      continue
    }

    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }

    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current)
        current = ''
      }
      continue
    }

    current += ch
  }

  if (quote) return null // Comilla sin cerrar
  if (current.length > 0) tokens.push(current)
  return tokens
}

/**
 * Valida un comando libre del terminal de estudio contra una lista blanca estricta.
 * Impide command injection, path traversal y exfiltración de entorno.
 */
export function validateTerminalCommand(rawCmd) {
  const cmd = String(rawCmd || '').trim()
  if (!cmd) return { ok: false, reason: 'No se especificó ningún comando.' }
  if (cmd.length > 400) {
    return { ok: false, reason: 'Comando demasiado largo (máximo 400 caracteres).' }
  }

  if (DANGEROUS_SHELL_RE.test(cmd)) {
    return {
      ok: false,
      reason: 'Operador o comando no permitido en el sandbox de evaluación 42.',
    }
  }

  const tokens = tokenizeSimpleCommand(cmd)
  if (!tokens || tokens.length === 0) {
    return { ok: false, reason: 'Sintaxis de comillas inválida en el comando.' }
  }

  const [bin, ...args] = tokens

  if (!ALLOWED_TERMINAL_BINS.has(bin)) {
    return {
      ok: false,
      reason: `Comando '${bin}' no permitido. Permitidos: gcc, cc, ls, cat, head, tail, wc, grep, pwd, echo, clear, rm (local) y ./solution.`,
    }
  }

  for (const arg of args) {
    // Bloquea path traversal o acceso a rutas absolutas del host
    if (arg.includes('..') || arg.startsWith('~') || arg.startsWith('/')) {
      return {
        ok: false,
        reason: `Ruta restringida '${arg}': solo puedes operar dentro del directorio de tu sesión.`,
      }
    }
    if ((bin === 'gcc' || bin === 'cc' || bin === 'clang') && arg.startsWith('@')) {
      return {
        ok: false,
        reason: `Argumento '${arg}' no permitido en compilación.`,
      }
    }
    if (bin === 'rm' && arg.startsWith('-')) {
      return {
        ok: false,
        reason: `Flags en 'rm' están desactivados en el sandbox (usa 'rm archivo.c').`,
      }
    }
  }

  return { ok: true, bin, args, cmd }
}

/**
 * Construye un entorno limpio para subprocesos sin exponer secretos
 * (GEMINI_API_KEY, STRIPE_SECRET_KEY, credenciales del servidor, etc.).
 */
export function buildSandboxedEnv(sessionDir, extra = {}) {
  return {
    PATH: '/usr/local/bin:/usr/bin:/bin',
    HOME: sessionDir,
    TMPDIR: sessionDir,
    LANG: 'C.UTF-8',
    TERM: 'xterm-256color',
    ...extra,
  }
}

/**
 * Verifica que un operationName de Gemini/Veo tenga el formato esperado.
 */
export function isValidGeminiOperationName(name) {
  if (typeof name !== 'string') return false
  const trimmed = name.trim()
  if (trimmed.length < 6 || trimmed.length > 240) return false
  if (trimmed.includes('..') || /\s/.test(trimmed)) return false
  return /^(models|operations)\/[A-Za-z0-9_.\-/]+$/.test(trimmed)
}

/**
 * Verifica que una URI de descarga pertenezca exclusivamente a APIs oficiales de Google sobre HTTPS.
 * Previene SSRF y filtración de x-goog-api-key hacia servidores terceros.
 */
export function isSafeGoogleApiUri(uri) {
  if (typeof uri !== 'string' || !uri.trim()) return false
  try {
    const parsed = new URL(uri)
    if (parsed.protocol !== 'https:') return false
    const host = parsed.hostname.toLowerCase()
    return host === 'generativelanguage.googleapis.com' || host.endsWith('.googleapis.com')
  } catch {
    return false
  }
}

/**
 * Valida y limpia URLs de video permitidas en VideoIntroPlayer.
 * Permite solo rutas locales `/videos/...` o URLs `https://...` válidas.
 */
export function sanitizeVideoUrl(rawUrl) {
  const raw = String(rawUrl || '').trim()
  if (!raw || raw.length > 1000) return ''
  if (/[\x00-\x1f\x7f]/.test(raw)) return ''

  // Ruta local relativa dentro de /videos/
  if (raw.startsWith('/videos/')) {
    if (raw.includes('..') || raw.startsWith('//')) return ''
    return raw
  }

  // Protocolo explícito obligatorio: solo https
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:') return ''
    return parsed.toString()
  } catch {
    return ''
  }
}

/**
 * Valida que un enlace de pago de Stripe sea estrictamente un dominio oficial de Stripe.
 */
export function isValidStripePaymentLink(url) {
  if (typeof url !== 'string' || !url.trim()) return false
  try {
    const parsed = new URL(url.trim())
    if (parsed.protocol !== 'https:') return false
    const host = parsed.hostname.toLowerCase()
    return host === 'buy.stripe.com' || host === 'donate.stripe.com'
  } catch {
    return false
  }
}

/**
 * Valida el importe de donación en céntimos (entre 1,00 € y 500,00 €).
 */
export function validateDonationAmountCents(amountCents) {
  const n = Number(amountCents)
  if (!Number.isInteger(n)) {
    return { ok: false, error: 'El importe debe ser un número entero en céntimos.' }
  }
  if (n < 100 || n > 50000) {
    return { ok: false, error: 'El importe debe estar entre 1 € y 500 €.' }
  }
  return { ok: true, amountCents: n }
}

const VALID_SUGGESTION_CATEGORIES = new Set(['idea', 'bug', 'content', 'ui'])

function stripControlChars(str) {
  return String(str || '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim()
}

/**
 * Valida y sanea una sugerencia enviada por un usuario.
 */
export function validateSuggestionPayload(body) {
  const raw = body && typeof body === 'object' ? body : {}
  const category = VALID_SUGGESTION_CATEGORIES.has(raw.category) ? raw.category : 'idea'
  const title = stripControlChars(raw.title).slice(0, 120)
  const description = stripControlChars(raw.description).slice(0, 2000)
  const contact = stripControlChars(raw.contact).slice(0, 120)
  const route = stripControlChars(raw.route).slice(0, 200)
  const viewport = stripControlChars(raw.viewport).slice(0, 60)

  if (title.length < 3) {
    return { ok: false, error: 'El título debe tener al menos 3 caracteres.' }
  }
  if (description.length < 10) {
    return { ok: false, error: 'Describe tu sugerencia con al menos 10 caracteres.' }
  }

  return {
    ok: true,
    data: {
      category,
      title,
      description,
      contact,
      route,
      viewport,
    },
  }
}

/**
 * Extrae la IP del cliente de forma segura en Express y Vercel Serverless.
 */
export function getClientIp(req) {
  const fwd = req?.headers?.['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64)
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return String(fwd[0]).split(',')[0].trim().slice(0, 64)
  }
  return String(req?.ip || req?.socket?.remoteAddress || 'unknown').slice(0, 64)
}

/**
 * Rate limiter ligero en memoria con ventana deslizante y auto-limpieza.
 */
export function createRateLimiter({ windowMs = 60_000, max = 30, maxEntries = 2000 } = {}) {
  const hits = new Map()

  function check(key) {
    const now = Date.now()
    const cutoff = now - windowMs

    if (hits.size > maxEntries) {
      for (const [k, list] of hits.entries()) {
        const fresh = list.filter((ts) => ts > cutoff)
        if (fresh.length === 0) hits.delete(k)
        else hits.set(k, fresh)
      }
    }

    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff)
    if (recent.length >= max) {
      const oldest = recent[0] || now
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
      hits.set(key, recent)
      return { allowed: false, remaining: 0, retryAfterSec }
    }

    recent.push(now)
    hits.set(key, recent)
    return { allowed: true, remaining: Math.max(0, max - recent.length), retryAfterSec: 0 }
  }

  function middleware(req, res, next) {
    const ip = getClientIp(req)
    const result = check(ip)
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec))
      return res.status(429).json({
        error: `Demasiadas peticiones seguidas. Espera ${result.retryAfterSec}s e inténtalo de nuevo.`,
        retryAfterSec: result.retryAfterSec,
      })
    }
    next()
  }

  return { check, middleware }
}
