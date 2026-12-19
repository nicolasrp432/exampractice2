/**
 * Construye una explicación ampliada y contextual para el paso actual de una lección
 * combinando las líneas C activas, el desglose pedagógico del ejercicio, los datos
 * vivos en memoria y la idea/decisiones clave.
 *
 * Funciona de forma uniforme para los 56 ejercicios de Exam Rank 02 y las 43 de Libft.
 */

function normalizeTokens(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !['int', 'char', 'void', 'const', 'unsigned', 'size_t'].includes(t))
}

function overlapScore(aTokens, bTokens) {
  if (!aTokens.length || !bTokens.length) return 0
  const setB = new Set(bTokens)
  let hits = 0
  for (const t of aTokens) {
    if (setB.has(t)) hits += 1
  }
  return hits
}

/**
 * Extrae las líneas reales de `lesson.code` correspondientes a `step.lines` (1-indexed).
 */
export function extractActiveCodeLines(code, lines = []) {
  if (!code || !Array.isArray(lines) || lines.length === 0) return []
  const all = String(code).split('\n')
  const seen = new Set()
  const out = []
  for (const n of lines) {
    if (!Number.isInteger(n) || n < 1 || n > all.length || seen.has(n)) continue
    seen.add(n)
    const text = all[n - 1].replace(/\t/g, '  ').trim()
    if (text) out.push({ num: n, text })
  }
  return out
}

/**
 * Empareja las líneas del paso actual con las explicaciones de `exercise.desglose.lineas`.
 */
function matchBreakdownLines(activeLines, step, stepIndex, totalSteps, exercise) {
  const desgloseLineas = exercise?.desglose?.lineas
  if (!Array.isArray(desgloseLineas) || desgloseLineas.length === 0) return []

  const stepContextText = [
    ...activeLines.map((l) => l.text),
    step?.tag || '',
    step?.titulo || '',
    step?.cuerpo || '',
  ].join(' ')
  const stepTokens = normalizeTokens(stepContextText)

  const scored = desgloseLineas
    .map((item, idx) => {
      const codeScore = overlapScore(
        normalizeTokens(activeLines.map((l) => l.text).join(' ')),
        normalizeTokens(item.codigo)
      )
      const textScore = overlapScore(stepTokens, normalizeTokens(`${item.codigo} ${item.porque}`))
      // Sesgo suave por posición relativa dentro de la lección cuando hay empates
      const relStep = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0
      const relLine = desgloseLineas.length > 1 ? idx / (desgloseLineas.length - 1) : 0
      const posBonus = 1 - Math.abs(relStep - relLine)
      return { item, score: codeScore * 3 + textScore + posBonus * 0.6 }
    })
    .sort((a, b) => b.score - a.score)

  // Devolver las 1-2 explicaciones más relevantes para este paso
  const best = scored.filter((s) => s.score >= 1.2).slice(0, 2).map((s) => s.item)
  if (best.length > 0) return best

  // Fallback por posición proporcional
  const fallbackIdx = Math.min(
    desgloseLineas.length - 1,
    Math.round(((stepIndex || 0) / Math.max(1, (totalSteps || 1) - 1)) * (desgloseLineas.length - 1))
  )
  return [desgloseLineas[fallbackIdx]].filter(Boolean)
}

/**
 * Selecciona una decisión clave o pregunta relevante para este paso si existe.
 */
function pickKeyDecision(step, stepIndex, totalSteps, exercise) {
  const decisions = exercise?.desglose?.decisionesClave
  if (!Array.isArray(decisions) || decisions.length === 0) return null

  const stepTokens = normalizeTokens(`${step?.tag || ''} ${step?.titulo || ''} ${step?.cuerpo || ''} ${step?.aviso || ''}`)
  let best = null
  let bestScore = 0
  for (const d of decisions) {
    const sc = overlapScore(stepTokens, normalizeTokens(`${d.pregunta} ${d.respuesta}`))
    if (sc > bestScore) {
      bestScore = sc
      best = d
    }
  }
  if (best && bestScore >= 1) return best

  // En el primer o último paso, mostrar la primera decisión clave como refuerzo
  if (stepIndex === 0 || stepIndex === totalSteps - 1) {
    return decisions[stepIndex === 0 ? 0 : decisions.length - 1]
  }
  return null
}

/**
 * Resume qué ocurre en memoria / variables en este instante del paso.
 */
function buildMemorySummary(step) {
  const datos = Array.isArray(step?.datos) ? step.datos : []
  if (!datos.length) return null

  const changed = datos.filter((d) => d.activo)
  const stable = datos.filter((d) => !d.activo)

  if (changed.length > 0) {
    const list = changed.map((d) => `${d.label} = ${d.valor}`).join(' · ')
    return {
      label: changed.length === 1 ? 'Dato que cambia ahora' : 'Datos activos en este paso',
      detail: list,
      extra: stable.length > 0
        ? `Se mantienen: ${stable.slice(0, 3).map((d) => `${d.label} (${d.valor})`).join(', ')}.`
        : null,
    }
  }

  return {
    label: 'Estado en memoria',
    detail: datos.slice(0, 4).map((d) => `${d.label} = ${d.valor}`).join(' · '),
    extra: null,
  }
}

export function buildStepDeepDive({ step, stepIndex = 0, totalSteps = 1, lesson = null, exercise = null }) {
  if (!step) return null

  const activeLines = extractActiveCodeLines(lesson?.code, step.lines)
  const breakdown = matchBreakdownLines(activeLines, step, stepIndex, totalSteps, exercise)
  const memory = buildMemorySummary(step)
  const decision = pickKeyDecision(step, stepIndex, totalSteps, exercise)
  const sceneHint = step.caption && step.caption !== step.cuerpo ? step.caption : null
  const coreIdea = lesson?.idea || exercise?.descripcion || null

  // Si además existe texto extra explícito en el compás (`step.detalle`), se muestra primero
  const customDetail = step.detalle || null

  return {
    activeLines,
    breakdown,
    memory,
    decision,
    sceneHint,
    coreIdea,
    customDetail,
  }
}
