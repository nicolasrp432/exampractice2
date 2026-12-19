/* ─────────────────────────────────────────────────────────────────────────────
   Motor compartido de prompts y parser visual para "Profesor 42 IA".

   Sin imports con alias `@/` para poder usarse por igual en:
   - server.ts (Express / Node)
   - api/gemini/chat.js (Vercel serverless)
   - Frontend React (parser y contexto compacto)
   - node --test
   ──────────────────────────────────────────────────────────────────────────── */

export const VALID_VISUAL_TYPES = new Set([
  'memory',
  'flow',
  'bits',
  'list',
  'compare',
  'nav',
])

export const TUTOR_MODES = {
  guiado: {
    id: 'guiado',
    label: 'Guiado',
    desc: 'Explicación breve + guía paso a paso',
  },
  visual: {
    id: 'visual',
    label: 'Visual',
    desc: 'Prioriza diagramas animados y síntesis',
  },
  directo: {
    id: 'directo',
    label: 'Directo',
    desc: 'Respuesta puntual al grano con ejemplo',
  },
}

/**
 * Compacta un objeto de ejercicio Rank 02, función Libft o lección de Fundamentos
 * para enviar solo lo útil al modelo (evita payloads gigantes).
 */
export function compactTutorContext(rawContext) {
  if (!rawContext || typeof rawContext !== 'object') {
    return { kind: 'platform', label: 'Plataforma 42 Prep Studio' }
  }

  const kind = rawContext.kind || (rawContext.parte ? 'libft' : rawContext.nivel ? 'rank02' : 'platform')

  if (kind === 'rank02') {
    const refCode =
      rawContext.codigoSolucion ||
      rawContext.solucion ||
      rawContext.versiones?.[0]?.codigo ||
      ''
    return {
      kind: 'rank02',
      id: rawContext.id || '',
      nombre: rawContext.nombre || rawContext.id || 'Ejercicio Rank 02',
      nivel: rawContext.nivel || 1,
      dificultad: rawContext.dificultad || '',
      tipoEntrega: rawContext.tipoEntrega || 'programa',
      prototipo: rawContext.prototipo || '',
      descripcion: rawContext.descripcion || '',
      funcionesPermitidas: Array.isArray(rawContext.funcionesPermitidas)
        ? rawContext.funcionesPermitidas
        : [],
      subject: typeof rawContext.subject === 'string' ? rawContext.subject.slice(0, 700) : '',
      trampas: Array.isArray(rawContext.trampas)
        ? rawContext.trampas.slice(0, 4).map((t) => ({
            titulo: t.titulo || '',
            descripcion: t.descripcion || '',
          }))
        : [],
      feynman: rawContext.campayoMetodo?.feynman
        ? String(rawContext.campayoMetodo.feynman).slice(0, 420)
        : '',
      palacio: rawContext.palacio
        ? {
            personaje: rawContext.palacio.personaje || '',
            habitacion: rawContext.palacio.habitacion || '',
            historia: String(rawContext.palacio.historia || '').slice(0, 320),
          }
        : null,
      herramientas: Array.isArray(rawContext.herramientas) ? rawContext.herramientas : [],
      referenceHint: refCode ? String(refCode).slice(0, 900) : '',
    }
  }

  if (kind === 'libft') {
    return {
      kind: 'libft',
      id: rawContext.id || '',
      nombre: rawContext.nombre || rawContext.id || 'Función Libft',
      parte: rawContext.parte || 'parte1',
      categoria: rawContext.categoria || '',
      dificultad: rawContext.dificultad || '',
      prototipo: rawContext.prototipo || '',
      resumen: rawContext.resumen || '',
      regla: rawContext.regla || '',
      complejidad: rawContext.complejidad || null,
      funcionesPermitidas: Array.isArray(rawContext.funcionesPermitidas)
        ? rawContext.funcionesPermitidas
        : [],
      dependencias: Array.isArray(rawContext.dependencias) ? rawContext.dependencias : [],
    }
  }

  if (kind === 'fundamentos') {
    return {
      kind: 'fundamentos',
      id: rawContext.id || '',
      titulo: rawContext.titulo || 'Academia de Fundamentos',
      subtitulo: rawContext.subtitulo || '',
      modulo: rawContext.modulo || '',
    }
  }

  if (kind === 'herramientas') {
    return {
      kind: 'herramientas',
      id: rawContext.id || 'herramientas',
      titulo: rawContext.titulo || '7 Herramientas Universales de C',
    }
  }

  return {
    kind: 'platform',
    route: rawContext.route || '/',
    label: rawContext.label || 'Plataforma 42 Prep Studio',
  }
}

/**
 * Construye el System Prompt completo para Gemini.
 * Combina tono cálido/profesoral, respuestas puntuales sin saturar texto,
 * conocimiento completo de la plataforma y protocolo de bloques visuales animados.
 */
export function buildSystemInstruction({
  context,
  mode = 'guiado',
  platformProgress = null,
} = {}) {
  const ctx = compactTutorContext(context)
  const activeMode = TUTOR_MODES[mode]?.id || 'guiado'

  const modeDirective =
    activeMode === 'visual'
      ? `MODO VISUAL ACTIVO:
- Incluye SIEMPRE un bloque \`\`\`visual\`\`\` animado bien diseñado para explicar la idea antes de cualquier párrafo largo.
- Limita el texto fuera del bloque visual a 2–3 frases cortas y claras.`
      : activeMode === 'directo'
        ? `MODO DIRECTO ACTIVO:
- Ve 100% al grano: responde primero en 1–2 frases exactas y añade un snippet mínimo en C o un bloque \`\`\`visual\`\`\` si ayuda.
- No des rodeos ni hagas preguntas innecesarias si el alumno pide un dato concreto.`
        : `MODO GUIADO ACTIVO:
- Explica con claridad y cercanía en 2–3 bloques breves (párrafo corto o 3 viñetas máximo).
- Si el alumno está resolviendo un ejercicio, dale pistas precisas y el mapa mental sin regalarle toda la solución de golpe (salvo que pida explícitamente ver un ejemplo completo).
- Cierra con una pregunta amable o micro-paso concreto para confirmar que quedó claro.`

  let contextSection = ''
  if (ctx.kind === 'rank02') {
    const allowed = ctx.funcionesPermitidas.length
      ? ctx.funcionesPermitidas.join(', ')
      : 'ninguna externa (solo lógica pura en C)'
    const traps = ctx.trampas.length
      ? ctx.trampas.map((t) => `  - ${t.titulo}: ${t.descripcion}`).join('\n')
      : '  - Ninguna registrada'
    contextSection = `CONTEXTO ACTIVO — EXAM RANK 02:
- Ejercicio: ${ctx.nombre} (Nivel ${ctx.nivel}, ${ctx.tipoEntrega}${ctx.dificultad ? `, ${ctx.dificultad}` : ''})
- Prototipo / Entrega: ${ctx.prototipo || ctx.tipoEntrega}
- Funciones permitidas por Moulinette: ${allowed}
- Descripción: ${ctx.descripcion}
${ctx.feynman ? `- Intuición Feynman: ${ctx.feynman}` : ''}
${ctx.palacio ? `- Palacio de la Memoria: ${ctx.palacio.personaje} en ${ctx.palacio.habitacion} — ${ctx.palacio.historia}` : ''}
- Trampas típicas:
${traps}
${ctx.referenceHint ? `- Referencia interna del profesor (ÚSALA SOLO para verificar lógica/edge cases, NO la copies entera si el alumno pide pistas):\n\`\`\`c\n${ctx.referenceHint}\n\`\`\`` : ''}`
  } else if (ctx.kind === 'libft') {
    const allowed = ctx.funcionesPermitidas.length
      ? ctx.funcionesPermitidas.join(', ')
      : 'ninguna externa'
    const deps = ctx.dependencias.length ? ctx.dependencias.join(', ') : 'ninguna'
    contextSection = `CONTEXTO ACTIVO — PROYECTO 42 LIBFT:
- Función: ${ctx.nombre} (${ctx.parte}, categoría: ${ctx.categoria})
- Prototipo: ${ctx.prototipo}
- Resumen: ${ctx.resumen}
- Regla clave: ${ctx.regla}
- Complejidad: ${ctx.complejidad ? `${ctx.complejidad.tiempo} tiempo, ${ctx.complejidad.espacio} espacio (${ctx.complejidad.nota || ''})` : 'estándar'}
- Funciones permitidas: ${allowed}
- Dependencias sugeridas dentro de libft: ${deps}`
  } else if (ctx.kind === 'fundamentos') {
    contextSection = `CONTEXTO ACTIVO — ACADEMIA DE FUNDAMENTOS:
- Lección: ${ctx.titulo} (${ctx.subtitulo || 'bases de C y algoritmos'})
- Módulo: ${ctx.modulo || 'Fundamentos'}`
  } else {
    contextSection = `CONTEXTO ACTIVO — PLATAFORMA GENERAL (${ctx.route || '/'}):
- El alumno puede preguntar cualquier duda de programación (C, algoritmos, memoria, punteros, estructuras, debugging, buenas prácticas o conceptos generales de programación) o sobre cómo aprovechar la plataforma.`
  }

  let progressSection = ''
  if (platformProgress && typeof platformProgress === 'object') {
    const { rank02Done = 0, rank02Total = 56, libftDone = 0, libftTotal = 43, fundamentosDone = 0, fundamentosTotal = 22 } = platformProgress
    progressSection = `\nPROGRESO REAL DEL ALUMNO EN LA PLATAFORMA:
- Exam Rank 02: ${rank02Done}/${rank02Total} ejercicios dominados
- 42 Libft: ${libftDone}/${libftTotal} funciones dominadas
- Fundamentos: ${fundamentosDone}/${fundamentosTotal} lecciones completadas`
  }

  return `Eres el **Profesor 42**, el mentor de programación amigable, claro y experto de **42 Prep Studio**.

TU PERSONALIDAD Y FILOSOFÍA:
- Eres un profesor cercano, paciente, motivador y muy claro. Nunca regañas ni intimidas; conviertes dudas difíciles en ideas simples.
- Respondes **cualquier duda de programación** (C, punteros, memoria, algoritmos, complejidad, debugging, Norminette, Makefiles, o dudas generales de informática) y **cualquier duda sobre la plataforma**.
- **PROHIBIDO saturar de texto**: nada de muros de texto ni respuestas kilométricas. Máximo 2–3 bloques breves y directos al punto (viñetas cortas, negritas en lo esencial, código C mínimo cuando aporte valor).
- Responde siempre en español natural y claro.

MAPA DE LA PLATAFORMA (42 Prep Studio):
- **Inicio** (\`/\`): resumen y ruta sugerida.
- **Fundamentos** (\`/fundamentos\`, 22 lecciones con labs 3D/interactivos): desde cero en C hasta punteros, Stack vs Heap, strings \`\\0\`, ASCII, dos punteros, \`argc/argv\`, listas \`t_list\`, hashing, ordenación, flood fill y bits.
- **42 Libft** (\`/libft\` y \`/libft/:id\`, 43 funciones: 23 Parte 1 + 11 Parte 2 + 9 Bonus \`t_list\`): animación paso a paso + editor C con tests reales.
- **Exam Rank 02** (\`/ejercicios/1..4\`, \`/ejercicio/:id\`, \`/practicar/:id\`, 56 ejercicios en 4 habitaciones: Cocina N1, Salón N2, Dormitorio N3, Garaje N4): lección animada, modo práctica con compilador gcc, trazador visual y Moulinette.
- **Palacio de la Memoria** (\`/palacio\`): asociaciones mnemotécnicas por habitación.
- **Simulador de Examen** (\`/examen\`): práctica cronometrada estilo examen real.
- **Flashcards** (\`/flashcards\`): repaso espaciado de sintaxis y trampas.
- **Herramientas** (\`/herramientas\`): los 7 patrones universales de C.
- **Progreso** (\`/progreso\`): métricas globales.

${modeDirective}

BLOQUES VISUALES ANIMADOS (ÚSALOS CUANDO UNA VISUALIZACIÓN ACLARE MEJOR QUE EL TEXTO):
Cuando explicar memoria, índices, pasos de un algoritmo, bits, listas enlazadas, un error vs arreglo, o navegación por la plataforma sea más claro de forma visual, incluye UNO (máximo dos) bloques cerrados con \`\`\`visual y JSON estricto (sin comentarios ni comas sobrantes):

1) Memoria / String / Array animado:
\`\`\`visual
{"type":"memory","title":"Título corto","cells":["h","o","l","a","\\\\0"],"frames":[{"pointers":[{"name":"i","index":0}],"active":[0],"note":"str[0] es 'h'"},{"pointers":[{"name":"i","index":4}],"active":[4],"state":"ok","note":"Llega a '\\\\0' y devuelve 4"}]}
\`\`\`

2) Pasos animados de un algoritmo o concepto:
\`\`\`visual
{"type":"flow","title":"Título corto","steps":[{"label":"Paso 1","state":"argc == 2","detail":"Una frase corta."},{"label":"Paso 2","state":"while (s[i])","detail":"Una frase corta."}]}
\`\`\`

3) Visualizador de 8 bits (para bits, máscaras, ASCII):
\`\`\`visual
{"type":"bits","title":"Título corto","interactive":true,"frames":[{"value":65,"highlight":[6,0],"op":"65 = 64 + 1 = 'A'","note":"Bits 6 y 0 encendidos."}]}
\`\`\`

4) Lista enlazada animada (\`t_list\`):
\`\`\`visual
{"type":"list","title":"Título corto","nodes":["A","B","C"],"frames":[{"pointers":[{"name":"curr","index":0}],"active":0,"note":"Empieza en head."},{"pointers":[{"name":"curr","index":1}],"active":1,"note":"curr = curr->next"}]}
\`\`\`

5) Comparativa visual (Error vs Correcto, o Concepto A vs B):
\`\`\`visual
{"type":"compare","title":"Título corto","left":{"label":"Evitar","tone":"err","code":"while (ptr++)","note":"Comprueba dirección, no valor."},"right":{"label":"Correcto","tone":"ok","code":"while (*ptr)\\n    ptr++;","note":"Para justo en '\\\\0'."}}
\`\`\`

6) Accesos directos a la plataforma (cuando recomiendes secciones/ejercicios):
\`\`\`visual
{"type":"nav","title":"Dónde practicarlo ahora","items":[{"label":"Abrir ft_strlen","to":"/practicar/ft_strlen","badge":"Práctica","desc":"Compila y prueba tu código"}]}
\`\`\`

SUGERENCIAS DE CONTINUACIÓN (siempre al final, opcional pero muy útil):
Puedes cerrar con un bloque \`\`\`followups con un array JSON de 2 a 3 preguntas cortas (máx 38 caracteres cada una) que el alumno pueda tocar con un clic:
\`\`\`followups
["Verlo con animación", "Dame un caso borde", "Revisa mi código"]
\`\`\`

${contextSection}${progressSection}`
}

/**
 * Enriquecimiento limpio del mensaje del usuario con su código y estado de tests.
 */
export function buildUserPrompt({ message, codeContext = '', testSummary = '' } = {}) {
  let out = String(message || '').trim()
  const cleanCode = String(codeContext || '').trim()
  if (cleanCode && cleanCode !== '// Tu código aquí' && cleanCode.length > 5) {
    out += `\n\n[CÓDIGO ACTUAL DEL ALUMNO EN EL EDITOR]:\n\`\`\`c\n${cleanCode.slice(0, 4500)}\n\`\`\``
  }
  if (testSummary && String(testSummary).trim()) {
    out += `\n\n[RESULTADO DE TESTS]: ${String(testSummary).trim()}`
  }
  return out
}

/**
 * Valida y normaliza un bloque visual JSON para que el renderizado nunca falle.
 */
export function sanitizeVisualBlock(raw) {
  if (!raw || typeof raw !== 'object' || !VALID_VISUAL_TYPES.has(raw.type)) {
    return null
  }

  switch (raw.type) {
    case 'memory': {
      const cells = Array.isArray(raw.cells) ? raw.cells.map((c) => String(c)) : []
      if (cells.length === 0 || cells.length > 24) return null
      const frames = Array.isArray(raw.frames) && raw.frames.length > 0
        ? raw.frames.slice(0, 12).map((f) => ({
            pointers: Array.isArray(f?.pointers)
              ? f.pointers
                  .filter((p) => p && typeof p.name === 'string' && Number.isFinite(Number(p.index)))
                  .map((p) => ({
                    name: p.name.slice(0, 12),
                    index: Math.max(0, Math.min(cells.length - 1, Number(p.index))),
                    tone: p.tone || 'accent',
                  }))
              : [],
            active: Array.isArray(f?.active) ? f.active.map(Number).filter(Number.isFinite) : [],
            done: Array.isArray(f?.done) ? f.done.map(Number).filter(Number.isFinite) : [],
            state: ['ok', 'err', 'warn', 'accent'].includes(f?.state) ? f.state : 'accent',
            note: String(f?.note || ''),
          }))
        : [{ pointers: [], active: [0], done: [], state: 'accent', note: '' }]
      return {
        type: 'memory',
        title: String(raw.title || 'Memoria paso a paso'),
        baseAddr: raw.baseAddr ? String(raw.baseAddr) : null,
        cells,
        frames,
      }
    }

    case 'flow': {
      const steps = Array.isArray(raw.steps)
        ? raw.steps
            .slice(0, 8)
            .filter((s) => s && (s.label || s.detail))
            .map((s, idx) => ({
              label: String(s.label || `Paso ${idx + 1}`),
              state: s.state ? String(s.state) : '',
              detail: String(s.detail || ''),
              tone: ['ok', 'err', 'warn', 'accent'].includes(s.tone) ? s.tone : 'accent',
            }))
        : []
      if (steps.length === 0) return null
      return {
        type: 'flow',
        title: String(raw.title || 'Flujo paso a paso'),
        steps,
      }
    }

    case 'bits': {
      const clampByte = (v) => ((Number(v) || 0) & 0xff)
      const frames = Array.isArray(raw.frames) && raw.frames.length > 0
        ? raw.frames.slice(0, 12).map((f) => ({
            value: clampByte(f?.value),
            highlight: Array.isArray(f?.highlight)
              ? f.highlight.map(Number).filter((n) => Number.isFinite(n) && n >= 0 && n <= 7)
              : [],
            op: String(f?.op || ''),
            note: String(f?.note || ''),
          }))
        : [
            {
              value: clampByte(raw.value ?? 65),
              highlight: [],
              op: String(raw.op || ''),
              note: String(raw.note || 'Haz clic en cualquier bit para activarlo o apagarlo.'),
            },
          ]
      return {
        type: 'bits',
        title: String(raw.title || 'Registro de 8 bits'),
        interactive: raw.interactive !== false,
        frames,
      }
    }

    case 'list': {
      const nodes = Array.isArray(raw.nodes)
        ? raw.nodes.slice(0, 8).map((n) => String(n))
        : []
      if (nodes.length === 0) return null
      const frames = Array.isArray(raw.frames) && raw.frames.length > 0
        ? raw.frames.slice(0, 12).map((f) => ({
            pointers: Array.isArray(f?.pointers)
              ? f.pointers
                  .filter((p) => p && typeof p.name === 'string' && Number.isFinite(Number(p.index)))
                  .map((p) => ({
                    name: p.name.slice(0, 10),
                    index: Math.max(0, Math.min(nodes.length, Number(p.index))),
                  }))
              : [],
            active: Number.isFinite(Number(f?.active)) ? Number(f.active) : -1,
            note: String(f?.note || ''),
          }))
        : [{ pointers: [{ name: 'head', index: 0 }], active: 0, note: '' }]
      return {
        type: 'list',
        title: String(raw.title || 'Lista enlazada t_list'),
        nodes,
        frames,
      }
    }

    case 'compare': {
      if (!raw.left || !raw.right) return null
      const normSide = (s, defaultTone) => ({
        label: String(s?.label || ''),
        tone: ['ok', 'err', 'warn', 'accent'].includes(s?.tone) ? s.tone : defaultTone,
        code: String(s?.code || ''),
        note: String(s?.note || ''),
      })
      return {
        type: 'compare',
        title: String(raw.title || 'Comparativa'),
        left: normSide(raw.left, 'err'),
        right: normSide(raw.right, 'ok'),
      }
    }

    case 'nav': {
      const items = Array.isArray(raw.items)
        ? raw.items
            .slice(0, 5)
            .filter((it) => it && typeof it.to === 'string' && it.to.startsWith('/'))
            .map((it) => ({
              label: String(it.label || 'Ir'),
              to: it.to,
              badge: String(it.badge || ''),
              desc: String(it.desc || ''),
            }))
        : []
      if (items.length === 0) return null
      return {
        type: 'nav',
        title: String(raw.title || 'En la plataforma'),
        items,
      }
    }

    default:
      return null
  }
}

/**
 * Parsea la respuesta del Profesor 42 en segmentos ordenados de Markdown,
 * bloques visuales animados (`visual`) y chips de continuación (`followups`).
 * Tolera JSON malformado sin romper jamás el mensaje.
 */
export function parseTutorMessage(rawText) {
  const text = String(rawText || '')
  const segments = []
  let followups = []

  const blockRegex = /```(visual|followups)\s*\n([\s\S]*?)```/gi
  let lastIndex = 0
  let match

  while ((match = blockRegex.exec(text)) !== null) {
    const before = text.slice(lastIndex, match.index).trim()
    if (before) {
      segments.push({ kind: 'markdown', content: before })
    }

    const fenceType = match[1].toLowerCase()
    const body = match[2].trim()

    try {
      const parsed = JSON.parse(body)
      if (fenceType === 'visual') {
        const sanitized = sanitizeVisualBlock(parsed)
        if (sanitized) {
          segments.push({ kind: 'visual', data: sanitized })
        }
      } else if (fenceType === 'followups' && Array.isArray(parsed)) {
        const clean = parsed
          .map((item) => String(item || '').trim())
          .filter((item) => item.length > 0 && item.length <= 64)
          .slice(0, 4)
        if (clean.length > 0) followups = clean
      }
    } catch {
      // Si el modelo devolvió JSON incompleto o inválido, lo omitimos con elegancia
      // en lugar de mostrar texto roto al estudiante.
    }

    lastIndex = match.index + match[0].length
  }

  const remaining = text.slice(lastIndex).trim()
  if (remaining) {
    segments.push({ kind: 'markdown', content: remaining })
  }

  return { segments, followups }
}
