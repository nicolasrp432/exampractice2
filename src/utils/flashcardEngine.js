/**
 * Motor puro de Flashcards Anki (SM-2 modificado) y utilidades de sincronización/merge.
 * Sin dependencias de navegador ni Vite para poder probarse directamente con `node --test`.
 */

export function calculateNextSM2(prevProgress, rating, nowInput = new Date()) {
  const now = new Date(nowInput)
  const nowIso = now.toISOString()

  const current = prevProgress || {
    state: 'nueva',
    repeticiones: 0,
    factorFacilidad: 2.5,
    intervaloDias: 0,
    proximaFecha: nowIso,
    ultimoRepaso: null,
    historial: [],
  }

  let reps = current.repeticiones || 0
  let ef = current.factorFacilidad || 2.5
  let interval = current.intervaloDias || 0
  let state = current.state || 'nueva'

  const nextDate = new Date(now)

  if (rating === 'otra_vez') {
    reps = 0
    interval = 0
    ef = Math.max(1.3, Number((ef - 0.2).toFixed(2)))
    state = 'aprendizaje'
    nextDate.setTime(now.getTime())
  } else if (rating === 'dificil') {
    reps = reps + 1
    interval = interval === 0 ? 1 : Math.max(1, Math.round(interval * 1.2))
    ef = Math.max(1.3, Number((ef - 0.15).toFixed(2)))
    state = interval >= 14 ? 'dominada' : 'repaso'
    nextDate.setDate(nextDate.getDate() + interval)
  } else if (rating === 'bien') {
    reps = reps + 1
    if (reps === 1) {
      interval = 1
    } else if (reps === 2) {
      interval = 3
    } else {
      interval = Math.max(1, Math.round(interval * ef))
    }
    state = interval >= 14 ? 'dominada' : 'repaso'
    nextDate.setDate(nextDate.getDate() + interval)
  } else if (rating === 'facil') {
    reps = reps + 1
    if (reps === 1) {
      interval = 3
    } else {
      interval = Math.max(1, Math.round((interval || 1) * ef * 1.3))
    }
    ef = Number((ef + 0.15).toFixed(2))
    state = interval >= 14 || reps >= 2 ? 'dominada' : 'repaso'
    nextDate.setDate(nextDate.getDate() + interval)
  }

  return {
    state,
    repeticiones: reps,
    factorFacilidad: ef,
    intervaloDias: interval,
    proximaFecha: nextDate.toISOString(),
    ultimoRepaso: nowIso,
    historial: [
      ...(current.historial || []).slice(-19),
      {
        fecha: nowIso,
        calificacion: rating,
        intervalo: interval,
      },
    ],
  }
}

export function isFlashcardDue(progress, nowMs = Date.now()) {
  if (!progress) return true
  if (progress.state === 'nueva' || progress.state === 'aprendizaje') return true
  if (!progress.proximaFecha) return true
  const nextMs = new Date(progress.proximaFecha).getTime()
  if (Number.isNaN(nextMs)) return true
  return nextMs <= nowMs
}

export function getPreviewIntervals(cardProgress) {
  const current = cardProgress || {
    repeticiones: 0,
    factorFacilidad: 2.5,
    intervaloDias: 0,
  }

  const ef = current.factorFacilidad || 2.5
  const interval = current.intervaloDias || 0
  const reps = current.repeticiones || 0

  const tAgain = 'Ahora'

  const dDiff = interval === 0 ? 1 : Math.max(1, Math.round(interval * 1.2))
  const tDiff = `${dDiff}d`

  let dGood = 1
  if (reps === 0) dGood = 1
  else if (reps === 1) dGood = 3
  else dGood = Math.max(1, Math.round(interval * ef))
  const tGood = `${dGood}d`

  let dEasy = 3
  if (reps === 0) dEasy = 3
  else dEasy = Math.max(1, Math.round((interval || 1) * ef * 1.3))
  const tEasy = `${dEasy}d`

  return {
    otra_vez: tAgain,
    dificil: tDiff,
    bien: tGood,
    facil: tEasy,
  }
}

export function sanitizeCardForStorage(card) {
  const nowIso = new Date().toISOString()
  return {
    id: String(card.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`),
    exerciseId: String(card.exerciseId || 'general').trim() || 'general',
    bloque: ['rank02', 'libft', 'fundamentos', 'herramientas', 'general'].includes(card.bloque)
      ? card.bloque
      : (Number(card.nivel) >= 1 && Number(card.nivel) <= 4 ? 'rank02' : 'general'),
    nivel: Number.isFinite(Number(card.nivel)) ? Number(card.nivel) : 0,
    categoria: ['sintaxis', 'resolucion', 'memoria_punteros', 'casos_limite'].includes(card.categoria)
      ? card.categoria
      : 'resolucion',
    titulo: String(card.titulo || 'Flashcard C').trim(),
    pregunta: String(card.pregunta || '').trim(),
    pista: String(card.pista || '').trim(),
    codigoReto: String(card.codigoReto || '').trim(),
    respuesta: String(card.respuesta || '').trim(),
    codigoSolucion: String(card.codigoSolucion || '').trim(),
    porQue: String(card.porQue || '').trim(),
    trampaMoulinette: String(card.trampaMoulinette || '').trim(),
    origen: card.origen || 'personalizada',
    modelUsed: card.modelUsed || null,
    createdAt: card.createdAt || nowIso,
    updatedAt: card.updatedAt || nowIso,
  }
}

export function mergeFlashcardProgress(localMap = {}, cloudMap = {}) {
  const merged = {}
  let changedLocal = false
  let changedCloud = false

  const allIds = new Set([
    ...Object.keys(localMap || {}),
    ...Object.keys(cloudMap || {}),
  ])

  for (const id of allIds) {
    const l = localMap?.[id]
    const c = cloudMap?.[id]
    if (l && c) {
      const lt = l.ultimoRepaso ? new Date(l.ultimoRepaso).getTime() : 0
      const ct = c.ultimoRepaso ? new Date(c.ultimoRepaso).getTime() : 0
      if (ct > lt) {
        merged[id] = c
        changedLocal = true
      } else if (lt > ct) {
        merged[id] = l
        changedCloud = true
      } else if ((c.repeticiones || 0) > (l.repeticiones || 0)) {
        merged[id] = c
        changedLocal = true
      } else {
        merged[id] = l
      }
    } else if (c && !l) {
      merged[id] = c
      changedLocal = true
    } else if (l && !c) {
      merged[id] = l
      changedCloud = true
    }
  }

  return { merged, changedLocal, changedCloud }
}

export function mergeCustomCards(localCards = [], cloudCards = [], deletedIds = []) {
  const deletedSet = new Set(Array.isArray(deletedIds) ? deletedIds : [])
  const byId = new Map()
  const cloudIds = new Set()
  const localIds = new Set()

  for (const raw of Array.isArray(cloudCards) ? cloudCards : []) {
    if (!raw?.id || deletedSet.has(raw.id)) continue
    const card = sanitizeCardForStorage(raw)
    byId.set(card.id, card)
    cloudIds.add(card.id)
  }

  const toPushToCloud = []
  let changedLocal = false

  for (const raw of Array.isArray(localCards) ? localCards : []) {
    if (!raw?.id || deletedSet.has(raw.id)) continue
    const card = sanitizeCardForStorage(raw)
    localIds.add(card.id)
    const existing = byId.get(card.id)
    if (!existing) {
      byId.set(card.id, card)
      toPushToCloud.push(card)
    } else {
      const lt = card.updatedAt ? new Date(card.updatedAt).getTime() : 0
      const ct = existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0
      if (lt > ct) {
        byId.set(card.id, card)
        toPushToCloud.push(card)
      }
    }
  }

  for (const id of cloudIds) {
    if (!localIds.has(id)) {
      changedLocal = true
      break
    }
  }

  const merged = Array.from(byId.values()).sort((a, b) => {
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return tb - ta
  })

  return { merged, toPushToCloud, changedLocal }
}
