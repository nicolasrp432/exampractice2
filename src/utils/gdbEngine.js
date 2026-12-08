/* ─────────────────────────────────────────────────────────────────────────────
   Motor de depuración sobre una traza.

   QUÉ PROBLEMA RESUELVE
   --------------------
   Antes había dos cosas separadas: un reproductor que pasaba pasos ya
   calculados, y un texto que explicaba gdb. El alumno veía una película y
   leía un tutorial, pero nunca ponía un breakpoint ni escribía `print`.

   Aquí los comandos de gdb son de verdad: `break 18`, `next`, `continue`,
   `print i`, `info locals`, `watch c`, `finish`, `backtrace`. Se ejecutan
   contra la traza real del código del alumno. Y como la interfaz y la consola
   hacen lo mismo, pulsar un botón enseña el comando que lo haría.

   No es gdb: no hay proceso vivo, así que no se puede modificar una variable
   ni llamar a una función. Pero el modelo mental —parar, mirar, avanzar— es
   el mismo, y los comandos que se aprenden aquí funcionan tal cual en gdb.
   ──────────────────────────────────────────────────────────────────────────── */

import { textoDeValor } from './trace/sceneFromTrace.js'

/** Línea de un paso de traza, con los dos nombres que usan los parsers. */
export function lineOf(step) {
  return step?.lineNumber ?? step?.line ?? null
}

export function varsOf(step) {
  return step?.variables ?? []
}

export function findVar(step, name) {
  return varsOf(step).find((v) => v.name === name) ?? null
}

/**
 * Estado inicial del depurador.
 *
 * `source` no es decorativo: gdb, al avanzar, imprime el numero de linea Y el
 * codigo de esa linea. Sin el fuente aqui, `next` respondia `15` y nada mas,
 * que es justo la mitad de la informacion que hace util el comando. El alumno
 * que aprende aqui y luego abre gdb de verdad tiene que ver lo mismo.
 */
export function createSession(steps = [], { file = 'programa.c', source = '' } = {}) {
  return {
    steps,
    file,
    lineas: String(source || '').split('\n'),
    index: 0,
    running: false,      // ¿ha empezado la ejecución? (antes de `run` no)
    breakpoints: [],     // [{ id, line, enabled }]
    watchpoints: [],     // [{ id, expr, enabled, last }]
    nextId: 1,
    log: [],             // [{ kind: 'cmd'|'out'|'err'|'hit', text }]
    finished: false,
  }
}

const out = (s, text) => ({ ...s, log: [...s.log, { kind: 'out', text }] })
const err = (s, text) => ({ ...s, log: [...s.log, { kind: 'err', text }] })
const hit = (s, text) => ({ ...s, log: [...s.log, { kind: 'hit', text }] })

function atLine(session, i) {
  return lineOf(session.steps[i])
}

function breakpointAt(session, line) {
  return session.breakpoints.find((b) => b.enabled && b.line === line) ?? null
}

/** ¿Alguna expresión vigilada cambió entre los pasos `from` y `to`? */
function watchTriggered(session, from, to) {
  for (const w of session.watchpoints) {
    if (!w.enabled) continue
    const before = findVar(session.steps[from], w.expr)?.value
    const after = findVar(session.steps[to], w.expr)?.value
    if (before !== after) return { w, before, after }
  }
  return null
}

/**
 * Avanza desde el paso actual hasta que se cumple `stop`, o hasta chocar con
 * un breakpoint o un watchpoint. Es el núcleo de `continue`, `next` y `finish`.
 */
function advance(session, stop) {
  const n = session.steps.length
  if (n === 0) return err(session, 'No hay traza. Ejecuta el código primero.')

  let i = session.index
  let s = session
  while (i < n - 1) {
    const prev = i
    i += 1

    const w = watchTriggered(s, prev, i)
    if (w) {
      s = { ...s, index: i }
      s = hit(s, `Hardware watchpoint: ${w.w.expr}\n  Antes: ${w.before}\n  Ahora: ${w.after}`)
      return s
    }

    const bp = breakpointAt(s, atLine(s, i))
    if (bp) {
      s = { ...s, index: i }
      const fn = s.steps[i]?.functionName ?? 'main'
      return hit(s, `Breakpoint ${bp.id}, ${fn} () at ${s.file}:${bp.line}`)
    }

    if (stop(s.steps[i], i, s.steps[prev])) {
      return { ...s, index: i }
    }
  }
  s = { ...s, index: n - 1, finished: true }
  return out(s, '[El programa terminó normalmente]' + porQueNoParo(s))
}

/**
 * Por qué llegó al final teniendo breakpoints puestos.
 *
 * La traza solo guarda las líneas en las que pasó algo, así que un breakpoint
 * en una línea que nunca se ejecutó —o que no quedó registrada— no salta nunca.
 * Sin esta explicación el alumno ve «terminó normalmente», no entiende por qué
 * su breakpoint no paró el programa y concluye que el depurador está roto.
 */
function porQueNoParo(session) {
  const activos = session.breakpoints.filter((b) => b.enabled)
  if (!activos.length) return ''
  const recorridas = new Set(session.steps.map((_, i) => atLine(session, i)))
  const huerfanos = activos.filter((b) => !recorridas.has(b.line))
  if (!huerfanos.length) return ''

  const cuales = huerfanos.map((b) => b.line).join(', ')
  const sugeridas = [...recorridas].filter(Number.isInteger).sort((a, b) => a - b)
  const ejemplo = sugeridas.length ? `\nLíneas que sí se ejecutaron: ${sugeridas.join(', ')}.` : ''
  return (
    `\n\nNingún breakpoint paró el programa: la línea ${cuales} no llegó a ejecutarse` +
    ` en esta traza.${ejemplo}`
  )
}

/* ── Comandos ───────────────────────────────────────────────────────────────*/

const ALIASES = {
  b: 'break', br: 'break', tb: 'break',
  r: 'run',
  c: 'continue', cont: 'continue',
  n: 'next',
  s: 'step',
  f: 'finish', fin: 'finish',
  p: 'print', inspect: 'print',
  bt: 'backtrace', where: 'backtrace',
  l: 'list',
  d: 'delete', del: 'delete',
  wa: 'watch',
  i: 'info',
  q: 'quit',
  h: 'help',
}

/**
 * Ejecuta un comando y devuelve la sesión nueva. Nunca lanza: un comando
 * inválido responde como respondería gdb, que es parte de lo que se aprende.
 *
 * @param {object} session
 * @param {string} input
 * @returns {object} sesión nueva
 */
export function runCommand(session, input) {
  const raw = String(input ?? '').trim()
  if (!raw) return session

  let s = { ...session, log: [...session.log, { kind: 'cmd', text: raw }] }

  const [head, ...rest] = raw.split(/\s+/)
  const cmd = ALIASES[head.toLowerCase()] ?? head.toLowerCase()
  const arg = rest.join(' ')

  switch (cmd) {
    case 'help':
      return out(s, HELP)

    case 'break': {
      if (!arg) return err(s, 'Falta el sitio. Prueba: break 18   o   break main')
      const line = resolveLocation(s, arg)
      if (line === null) {
        return err(s, `No se encuentra "${arg}" en ${s.file}.`)
      }
      if (s.breakpoints.some((b) => b.line === line)) {
        return out(s, `Nota: ya hay un breakpoint en ${s.file}:${line}.`)
      }
      const bp = { id: s.nextId, line, enabled: true }
      s = { ...s, breakpoints: [...s.breakpoints, bp], nextId: s.nextId + 1 }
      return out(s, `Breakpoint ${bp.id} at ${s.file}:${line}`)
    }

    case 'delete': {
      if (!arg) {
        s = { ...s, breakpoints: [], watchpoints: [] }
        return out(s, 'Borrados todos los breakpoints y watchpoints.')
      }
      const id = Number(arg)
      s = {
        ...s,
        breakpoints: s.breakpoints.filter((b) => b.id !== id),
        watchpoints: s.watchpoints.filter((w) => w.id !== id),
      }
      return out(s, `Borrado el punto ${id}.`)
    }

    case 'watch': {
      if (!arg) return err(s, 'Falta la expresión. Prueba: watch i')
      // `print i` decia «No symbol "i"» y `watch i` lo aceptaba igual. Las dos
      // respuestas no pueden ser verdad, y una herramienta para aprender gdb
      // que contradice a gdb es peor que no tenerla: se aprende mal.
      //
      // El alcance es el que mira gdb: con el programa parado, lo que hay en
      // ESTE marco —`i` es local de otra funcion y desde `main` no se ve—; sin
      // arrancar todavia, cualquier nombre que la traza llegue a conocer.
      const nombre = arg.match(/^[A-Za-z_]\w*/)?.[0]
      if (nombre) {
        const visible = s.running
          ? Boolean(findVar(s.steps[s.index], nombre))
          : s.steps.some((st) => findVar(st, nombre))
        if (!visible) return err(s, `No symbol "${nombre}" in current context.`)
      }
      const wp = { id: s.nextId, expr: arg, enabled: true }
      s = { ...s, watchpoints: [...s.watchpoints, wp], nextId: s.nextId + 1 }
      return out(s, `Hardware watchpoint ${wp.id}: ${arg}`)
    }

    case 'run': {
      s = { ...s, index: 0, running: true, finished: false }
      const first = s.steps[0]
      if (!first) return err(s, 'No hay traza que ejecutar.')
      // `run` para en el primer breakpoint; si no hay, llega al final.
      const bp0 = breakpointAt(s, atLine(s, 0))
      if (bp0) return hit(s, `Breakpoint ${bp0.id}, ${first.functionName ?? 'main'} () at ${s.file}:${bp0.line}`)
      if (s.breakpoints.length === 0 && s.watchpoints.length === 0) {
        return out(
          { ...s, index: s.steps.length - 1, finished: true },
          '[El programa terminó normalmente]\n\nNo había ningún breakpoint, así que corrió entero. Pon uno con `break <línea>` y vuelve a `run`.'
        )
      }
      return advance(s, () => false)
    }

    case 'continue':
      if (!s.running) return err(s, 'El programa no se está ejecutando. Escribe `run` primero.')
      return advance(s, () => false)

    case 'next':
    case 'step': {
      if (!s.running) return err(s, 'El programa no se está ejecutando. Escribe `run` primero.')
      // `next` no entra en las llamadas; `step` sí. Con una traza plana la
      // diferencia es si se permite cambiar de función.
      const fnNow = s.steps[s.index]?.functionName
      const stop = cmd === 'step'
        ? () => true
        : (st) => (st.functionName ?? 'main') === (fnNow ?? 'main')
      const after = advance(s, stop)
      return describeStop(after)
    }

    case 'finish': {
      if (!s.running) return err(s, 'El programa no se está ejecutando. Escribe `run` primero.')
      const fnNow = s.steps[s.index]?.functionName
      const after = advance(s, (st) => (st.functionName ?? 'main') !== (fnNow ?? 'main'))
      return describeStop(after)
    }

    case 'print': {
      if (!arg) return err(s, 'Falta la expresión. Prueba: print i')
      return out(s, evalExpr(s, arg))
    }

    case 'info': {
      const what = arg.toLowerCase()
      if (what.startsWith('local')) {
        const vs = varsOf(s.steps[s.index])
        if (!vs.length) return out(s, 'No locals.')
        return out(s, vs.map((v) => `${v.name} = ${textoDeValor(v)}`).join('\n'))
      }
      if (what.startsWith('break')) {
        if (!s.breakpoints.length && !s.watchpoints.length) return out(s, 'No breakpoints or watchpoints.')
        const rows = [
          ...s.breakpoints.map((b) => `${b.id}\tbreakpoint\tkeep y\t${s.file}:${b.line}`),
          ...s.watchpoints.map((w) => `${w.id}\thw watchpoint\tkeep y\t${w.expr}`),
        ]
        return out(s, `Num\tType\t\tDisp Enb\tWhat\n${rows.join('\n')}`)
      }
      if (what.startsWith('args')) {
        const vs = varsOf(s.steps[s.index]).filter((v) => /^arg|^av$|^ac$/.test(v.name))
        return out(s, vs.length ? vs.map((v) => `${v.name} = ${v.value}`).join('\n') : 'No arguments.')
      }
      return err(s, `"info ${arg}" no está soportado aquí. Prueba: info locals, info breakpoints`)
    }

    case 'backtrace': {
      const st = s.steps[s.index]
      if (!st) return err(s, 'Sin traza.')
      const frames = st.frames?.length
        ? st.frames
        : [{ functionName: st.functionName ?? 'main', line: lineOf(st) }]
      return out(
        s,
        frames
          .map((f, i) => `#${i}  ${f.functionName ?? f.nombre ?? 'main'} () at ${s.file}:${f.line ?? lineOf(st)}`)
          .join('\n')
      )
    }

    case 'list': {
      // gdb ensena diez lineas alrededor de la actual, con `=>` en ella. Decir
      // solo "el codigo esta a la izquierda" no ensenaba que hace `list`.
      const st = s.steps[s.index]
      const line = lineOf(st) ?? 1
      const total = s.lineas?.length ?? 0
      if (!total) return out(s, `Línea actual: ${s.file}:${line}`)
      const desde = Math.max(1, line - 4)
      const hasta = Math.min(total, desde + 9)
      const cuerpo = []
      for (let n = desde; n <= hasta; n++) {
        const txt = lineaFuente(s, n).replace(/\s+$/, '')
        cuerpo.push(`${n === line ? '=>' : '  '} ${String(n).padStart(2)}\t${txt}`)
      }
      return out(s, cuerpo.join('\n'))
    }

    case 'quit':
      return out({ ...s, running: false, index: 0, finished: false }, 'Sesión reiniciada.')

    default:
      return err(s, `Comando desconocido "${head}". Escribe \`help\` para ver los disponibles.`)
  }
}

/** Texto que gdb imprime al pararse: función, línea y código. */
/** El texto de una linea del fuente, 1-indexada como la cuenta gdb. */
export function lineaFuente(session, n) {
  if (!Number.isInteger(n) || n < 1) return ''
  return session.lineas?.[n - 1] ?? ''
}

function describeStop(s) {
  const st = s.steps[s.index]
  if (!st) return s
  const line = lineOf(st)
  // El paso puede traer su propia linea de fuente (trazas del alumno); si no,
  // se saca del codigo que se esta mostrando, que es el mismo que se depura.
  const src = (st.sourceLine ?? lineaFuente(s, line)).replace(/\s+$/, '')
  return out(s, src ? `${line}\t${src}` : `${line}`)
}

/** `break 18` → 18 · `break main` → línea donde empieza esa función. */
function resolveLocation(session, arg) {
  const asNumber = Number(arg.replace(/^.*:/, ''))
  if (Number.isFinite(asNumber) && asNumber > 0) return asNumber
  const fn = arg.trim()
  const step = session.steps.find((st) => (st.functionName ?? 'main') === fn)
  return step ? lineOf(step) : null
}

/**
 * Evalúa una expresión sencilla contra las variables del paso actual.
 * Soporta `x`, `*p`, `p[i]` y `x + 1` con enteros — lo justo para que
 * `print` sea útil sin fingir un intérprete de C completo.
 */
export function evalExpr(session, expr) {
  const step = session.steps[session.index]
  if (!step) return 'Sin contexto: el programa no se está ejecutando.'
  const e = expr.trim()

  const direct = findVar(step, e)
  // Una lista se dice `3 -> 5 -> NULL`, no con el byte separador en crudo.
  if (direct) return `$ = ${textoDeValor(direct)}${direct.type ? `   (${direct.type})` : ''}`

  const deref = e.match(/^\*\s*([A-Za-z_]\w*)$/)
  if (deref) {
    const v = findVar(step, deref[1])
    if (!v) return `No symbol "${deref[1]}" in current context.`
    if (isAddress(v.value)) return noSeLeeMemoria(deref[1], v.value)
    const s = String(v.value)
    return `$ = ${s.length ? `'${s[0]}'` : "'\\0'"}   (primer byte de ${deref[1]})`
  }

  const indexed = e.match(/^([A-Za-z_]\w*)\s*\[\s*([A-Za-z_]\w*|\d+)\s*\]$/)
  if (indexed) {
    const v = findVar(step, indexed[1])
    if (!v) return `No symbol "${indexed[1]}" in current context.`
    // Si lo que tenemos es una dirección y no el contenido, decirlo. Indexar el
    // TEXTO de la dirección daría una respuesta con toda la pinta de ser buena
    // y completamente falsa — el peor error posible en una herramienta así.
    if (isAddress(v.value)) return noSeLeeMemoria(indexed[1], v.value)
    const idxVar = /^\d+$/.test(indexed[2]) ? Number(indexed[2]) : Number(findVar(step, indexed[2])?.value)
    if (!Number.isFinite(idxVar)) return `No symbol "${indexed[2]}" in current context.`
    const s = String(v.value)
    if (idxVar < 0 || idxVar > s.length) return `$ = <fuera de rango>   (¡esto en gdb de verdad sería memoria ajena!)`
    return `$ = ${idxVar === s.length ? "'\\0'" : `'${s[idxVar]}'`}`
  }

  const arith = e.match(/^([A-Za-z_]\w*)\s*([-+])\s*(\d+)$/)
  if (arith) {
    const v = findVar(step, arith[1])
    if (!v) return `No symbol "${arith[1]}" in current context.`
    const base = Number(v.value)
    if (!Number.isFinite(base)) return `$ = <no es numérico: ${v.value}>`
    return `$ = ${arith[2] === '+' ? base + Number(arith[3]) : base - Number(arith[3])}`
  }

  return `No symbol "${e}" in current context.`
}

/** ¿El valor es una dirección cruda (0x…) en vez de un contenido? */
function isAddress(value) {
  return /^0x[0-9a-f]+$/i.test(String(value).trim())
}

function noSeLeeMemoria(nombre, valor) {
  return (
    `${nombre} = ${valor}\n` +
    `La traza guarda la DIRECCIÓN, no lo que hay en ella: desde aquí no se puede\n` +
    `leer esa memoria. En gdb de verdad, con el proceso vivo, sí funcionaría.`
  )
}

export const HELP = `Comandos disponibles (los mismos que en gdb):

  break <línea|función>   b    poner un breakpoint
  info breakpoints             listarlos
  delete [n]               d   borrar uno, o todos sin número
  watch <variable>        wa   parar cuando esa variable cambie

  run                      r   empezar la ejecución
  continue                 c   seguir hasta el siguiente breakpoint
  next                     n   una línea, sin entrar en las llamadas
  step                     s   una línea, entrando en las llamadas
  finish                   f   salir de la función actual

  print <expr>             p   ver un valor:  print i · print *s · print s[i]
  info locals                  todas las variables locales
  backtrace               bt   pila de llamadas
  list                     l   dónde estoy

  quit                     q   reiniciar la sesión`
