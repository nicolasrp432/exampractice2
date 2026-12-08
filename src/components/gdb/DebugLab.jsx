import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Play, SkipForward, CornerDownRight, LogOut, FastForward, Trash2, Circle, Eye, Terminal, CircleDot } from 'lucide-react'
import clsx from 'clsx'
import { createSession, runCommand, lineOf, varsOf, HELP } from '@/utils/gdbEngine'
import { textoDeValor } from '@/utils/trace/sceneFromTrace'
import { progresoTour } from '@/utils/gdbTour'

/* ─────────────────────────────────────────────────────────────────────────────
   Laboratorio de depuración.

   La idea pedagógica: los botones y la consola hacen EXACTAMENTE lo mismo, y
   cada botón lleva escrito el comando que ejecuta. Se empieza pulsando y se
   acaba escribiendo. Al salir de aquí, `break`, `next` y `print` ya no son
   palabras de un tutorial.
   ──────────────────────────────────────────────────────────────────────────── */

const BOTONES = [
  { cmd: 'run', label: 'Ejecutar', icon: Play, ayuda: 'Arranca el programa y para en el primer breakpoint.' },
  { cmd: 'continue', label: 'Continuar', icon: FastForward, ayuda: 'Sigue hasta el siguiente breakpoint.' },
  { cmd: 'next', label: 'Siguiente', icon: SkipForward, ayuda: 'Una línea, sin meterse dentro de las llamadas.' },
  { cmd: 'step', label: 'Entrar', icon: CornerDownRight, ayuda: 'Una línea, entrando en la función que se llame.' },
  { cmd: 'finish', label: 'Salir', icon: LogOut, ayuda: 'Termina la función actual y vuelve a quien la llamó.' },
]

function Toolbar({ onCmd, running }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {BOTONES.map(({ cmd, label, icon: Icon, ayuda }) => {
        const deshabilitado = cmd !== 'run' && !running
        return (
          <button
            key={cmd}
            onClick={() => onCmd(cmd)}
            disabled={deshabilitado}
            title={`${ayuda}\n\nEn gdb:  ${cmd}`}
            className={clsx(
              'group flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors',
              deshabilitado
                ? 'cursor-not-allowed border-line bg-sunk text-ink-faint'
                : cmd === 'run'
                ? 'border-accent bg-accent text-white hover:bg-accent-hover'
                : 'border-line bg-surface text-ink-soft hover:bg-sunk hover:text-ink'
            )}
          >
            <Icon size={13} />
            {label}
            {/* El comando va a la vista, no escondido en un tooltip: es lo que
                hay que aprender. */}
            <code
              className={clsx(
                'rounded px-1 py-px font-mono text-[10px]',
                cmd === 'run' ? 'bg-white/20 text-white' : 'bg-sunk text-ink-faint'
              )}
            >
              {cmd}
            </code>
          </button>
        )
      })}
    </div>
  )
}

function SourceGutter({ code, currentLine, breakpoints, onToggleLine }) {
  const lines = useMemo(() => String(code || '').split('\n'), [code])
  const bpLines = useMemo(() => new Set(breakpoints.map((b) => b.line)), [breakpoints])
  const ref = useRef(null)

  useEffect(() => {
    if (currentLine == null || !ref.current) return
    const el = ref.current.querySelector(`[data-line="${currentLine}"]`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [currentLine])

  return (
    <div
      ref={ref}
      className="max-h-[420px] overflow-auto rounded-xl border border-line bg-code-bg py-1.5"
      style={{ fontVariantLigatures: 'none' }}
    >
      {lines.map((text, i) => {
        const n = i + 1
        const tieneBp = bpLines.has(n)
        const actual = n === currentLine
        return (
          <div
            key={n}
            data-line={n}
            className={clsx(
              'grid grid-cols-[1.4rem_2.2rem_1fr] items-center gap-1 px-1 text-[12px] leading-[1.6] transition-colors',
              actual && 'bg-accent/15'
            )}
            style={actual ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}
          >
            <button
              onClick={() => onToggleLine(n)}
              title={tieneBp ? `Quitar breakpoint — delete` : `Poner breakpoint — break ${n}`}
              aria-label={tieneBp ? `Quitar breakpoint en la línea ${n}` : `Poner breakpoint en la línea ${n}`}
              className="flex h-4 w-4 items-center justify-center rounded-full text-transparent transition-colors hover:text-code-faint"
            >
              {tieneBp ? (
                <CircleDot size={11} className="text-accent" />
              ) : (
                <Circle size={10} />
              )}
            </button>
            <span className={clsx('select-none text-right font-mono', actual ? 'text-accent' : 'text-code-faint')}>
              {n}
            </span>
            <code className={clsx('whitespace-pre font-mono', actual ? 'text-code-ink' : 'text-code-ink/80')}>
              {text || ' '}
            </code>
          </div>
        )
      })}
    </div>
  )
}

function Panel({ titulo, children, accion = null }) {
  return (
    <section className="rounded-xl border border-line bg-surface">
      <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <h4 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{titulo}</h4>
        {accion}
      </header>
      <div className="p-3">{children}</div>
    </section>
  )
}

function Consola({ log, onSubmit }) {
  const [valor, setValor] = useState('')
  const [historial, setHistorial] = useState([])
  const [cursor, setCursor] = useState(-1)
  const finRef = useRef(null)

  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end' })
  }, [log.length])

  const enviar = (e) => {
    e.preventDefault()
    const texto = valor.trim()
    if (!texto) return
    onSubmit(texto)
    setHistorial((h) => [texto, ...h])
    setCursor(-1)
    setValor('')
  }

  // Flechas arriba/abajo recorren el historial, como en una terminal de verdad.
  const teclas = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const i = Math.min(historial.length - 1, cursor + 1)
      if (i >= 0) { setCursor(i); setValor(historial[i]) }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const i = cursor - 1
      setCursor(i)
      setValor(i >= 0 ? historial[i] : '')
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-code-bg">
      <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
        <Terminal size={12} className="text-code-faint" />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-code-faint">
          Consola gdb
        </span>
        <span className="ml-auto text-[10px] text-code-faint">↑ ↓ historial · help</span>
      </div>

      <div className="max-h-[220px] min-h-[120px] overflow-auto px-3 py-2 text-[12px] leading-relaxed" style={{ fontVariantLigatures: 'none' }}>
        {log.length === 0 && (
          <p className="font-mono text-code-faint">
            Pon un breakpoint en el margen del código y escribe <span className="text-accent">run</span>.
            <br />
            <span className="text-code-faint/70">Escribe `help` para ver todos los comandos.</span>
          </p>
        )}
        {log.map((l, i) => (
          <pre
            key={i}
            className={clsx(
              'whitespace-pre-wrap font-mono',
              l.kind === 'cmd' ? 'text-accent' : l.kind === 'err' ? 'text-err' : l.kind === 'hit' ? 'text-warn' : 'text-code-ink/80'
            )}
          >
            {l.kind === 'cmd' ? `(gdb) ${l.text}` : l.text}
          </pre>
        ))}
        <div ref={finRef} />
      </div>

      <form onSubmit={enviar} className="flex items-center gap-2 border-t border-white/5 px-3 py-2">
        <span className="select-none font-mono text-[12px] text-accent">(gdb)</span>
        <input
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          onKeyDown={teclas}
          spellCheck={false}
          autoComplete="off"
          placeholder="break 18"
          aria-label="Comando de gdb"
          className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-code-ink outline-none placeholder:text-code-faint"
          style={{ fontVariantLigatures: 'none' }}
        />
      </form>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   La primera sesión, guiada.

   La chuleta sola no enseña a depurar: es referencia, sirve cuando ya sabes
   qué buscar, y hasta entonces es texto que leer. Lo que falta no es la lista
   de comandos, es el ORDEN —para el programa, mira dónde estás, pregunta por
   un valor— y eso un listado no lo dice.

   Seis misiones, una por comando, en el orden en que se usan de verdad. Se
   completan igual pulsando los botones que escribiendo: el objetivo no es
   teclear, es saber qué pedirle al depurador y cuándo. Cuando están las seis,
   el panel se retira y deja la chuleta, que para entonces ya se entiende.
   ──────────────────────────────────────────────────────────────────────────── */
function Misiones({ session, onCmd }) {
  const { misiones, hechas, total, actual } = progresoTour(session)

  // Terminado el recorrido, seis líneas tachadas no enseñan nada y ocupan
  // media columna: se recoge en una, y quien quiera repasarlas la abre.
  if (!actual) {
    return (
      <details className="group rounded-xl border border-line bg-surface px-3.5 py-2.5">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-ink-faint outline-none">
          <span>
            Aprende a depurar
            <span className="ml-1 inline-block transition-transform group-open:rotate-90">&rsaquo;</span>
          </span>
          <span className="font-mono text-[10px] normal-case tracking-normal text-accent">
            {hechas}/{total} &#10003;
          </span>
        </summary>
        <ul className="mt-2 space-y-0.5">
          {misiones.map((m) => (
            <li key={m.id} className="flex items-baseline gap-1.5 text-[11px] text-ink-faint">
              <span className="font-mono text-accent" aria-hidden="true">&#10003;</span>
              <span>{m.titulo}</span>
              <code className="ml-auto text-[10px]" style={{ fontVariantLigatures: 'none' }}>{m.comando}</code>
            </li>
          ))}
        </ul>
      </details>
    )
  }

  return (
    <Panel
      titulo="Aprende a depurar"
      accion={
        <span className="font-mono text-[10px] tabular-nums text-ink-faint">
          {hechas}/{total}
        </span>
      }
    >
      <ol className="space-y-1">
        {misiones.map((m) => {
          const activa = m.id === actual?.id
          return (
            <li
              key={m.id}
              className={clsx(
                'rounded-lg px-2 py-1.5 transition-colors duration-200',
                activa && 'bg-accent-soft'
              )}
            >
              <div className="flex items-baseline gap-1.5">
                <span
                  className={clsx(
                    'shrink-0 font-mono text-[11px]',
                    m.hecha ? 'text-accent' : 'text-ink-faint'
                  )}
                  aria-hidden="true"
                >
                  {m.hecha ? '\u2713' : '\u00b7'}
                </span>
                <span
                  className={clsx(
                    'text-[12px] leading-snug',
                    m.hecha ? 'text-ink-faint line-through' : activa ? 'font-semibold text-accent-ink' : 'text-ink-soft'
                  )}
                >
                  {m.titulo}
                </span>
              </div>
              {activa && (
                <div className="mt-1 pl-[18px]">
                  <p className="text-[11px] leading-snug text-accent-ink">{m.porque}</p>
                  {/* El comando se ejecuta al pulsarlo: probar cuesta menos que
                      copiar, y lo que se quiere es que lo vea funcionar. */}
                  <button
                    type="button"
                    onClick={() => onCmd(m.comando)}
                    title={`Ejecutar: ${m.comando}`}
                    className="mt-1 rounded-md border border-accent-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-accent-ink transition-colors hover:bg-accent hover:text-white"
                    style={{ fontVariantLigatures: 'none' }}
                  >
                    {m.comando}
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

export default function DebugLab({ code = '', steps = [], file = 'programa.c', vacio = null }) {
  const [session, setSession] = useState(() => createSession(steps, { file, source: code }))

  // Si llega una traza nueva (el alumno recompiló), empezar de cero pero
  // conservar los breakpoints: perderlos en cada recompilación era molesto.
  useEffect(() => {
    setSession((prev) => ({
      ...createSession(steps, { file, source: code }),
      breakpoints: prev.breakpoints,
      watchpoints: prev.watchpoints,
      nextId: prev.nextId,
    }))
  }, [steps, file, code])

  const cmd = useCallback((texto) => setSession((s) => runCommand(s, texto)), [])

  const toggleLinea = useCallback((n) => {
    setSession((s) => {
      const existe = s.breakpoints.find((b) => b.line === n)
      return runCommand(s, existe ? `delete ${existe.id}` : `break ${n}`)
    })
  }, [])

  const paso = session.steps[session.index] ?? null
  const linea = lineOf(paso)
  const variables = varsOf(paso)

  if (!steps.length) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5 text-center">
        <p className="text-sm font-medium text-ink">Todavía no hay traza que depurar</p>
        <p className="mx-auto mt-1 max-w-md text-[13px] leading-relaxed text-ink-soft">
          {vacio ?? 'Compila el ejercicio con «Paso a paso» y aquí podrás ponerle breakpoints, avanzar línea a línea e inspeccionar variables con los comandos de gdb.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Toolbar onCmd={cmd} running={session.running} />
        <div className="flex items-center gap-2 text-[11px] text-ink-faint">
          {session.running && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent-ink">
              paso {session.index + 1} / {session.steps.length}
            </span>
          )}
          <button
            onClick={() => cmd('quit')}
            className="rounded-lg border border-line px-2 py-1 text-ink-soft transition-colors hover:bg-sunk"
            title="Reiniciar la sesión — quit"
          >
            Reiniciar
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)]">
        <div className="space-y-3">
          <SourceGutter
            code={code}
            currentLine={linea}
            breakpoints={session.breakpoints}
            onToggleLine={toggleLinea}
          />
          <Consola log={session.log} onSubmit={cmd} />
        </div>

        <div className="space-y-3">
          <Panel
            titulo="Variables"
            accion={
              <code className="rounded bg-sunk px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                info locals
              </code>
            }
          >
            {variables.length === 0 ? (
              <p className="text-[12px] text-ink-faint">
                {session.running ? 'Sin variables en este punto.' : 'Ejecuta `run` para ver el estado.'}
              </p>
            ) : (
              <ul className="space-y-0.5">
                {variables.map((v) => (
                  <li
                    key={v.name}
                    className={clsx(
                      'flex items-baseline justify-between gap-2 rounded-md px-2 py-1 transition-colors',
                      v.changed && 'bg-accent-soft'
                    )}
                  >
                    <button
                      onClick={() => cmd(`print ${v.name}`)}
                      title={`print ${v.name}`}
                      className="font-mono text-[12px] text-ink-soft underline-offset-2 hover:text-accent hover:underline"
                    >
                      {v.name}
                    </button>
                    <span className={clsx('truncate font-mono text-[12px] font-semibold', v.changed ? 'text-accent-ink' : 'text-ink')}>
                      {textoDeValor(v)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            titulo="Breakpoints y watchpoints"
            accion={
              session.breakpoints.length + session.watchpoints.length > 0 ? (
                <button
                  onClick={() => cmd('delete')}
                  className="flex items-center gap-1 text-[10px] text-ink-faint hover:text-err"
                  title="delete"
                >
                  <Trash2 size={11} /> borrar todos
                </button>
              ) : null
            }
          >
            {session.breakpoints.length + session.watchpoints.length === 0 ? (
              <p className="text-[12px] leading-relaxed text-ink-faint">
                Pulsa en el margen izquierdo del código para poner uno, o escribe{' '}
                <code className="font-mono text-ink-soft">break 18</code>.
              </p>
            ) : (
              <ul className="space-y-1">
                {session.breakpoints.map((b) => (
                  <li key={`b${b.id}`} className="flex items-center gap-2 text-[12px]">
                    <CircleDot size={11} className="shrink-0 text-accent" />
                    <span className="font-mono text-ink-soft">
                      {b.id} · {file}:{b.line}
                    </span>
                  </li>
                ))}
                {session.watchpoints.map((w) => (
                  <li key={`w${w.id}`} className="flex items-center gap-2 text-[12px]">
                    <Eye size={11} className="shrink-0 text-warn" />
                    <span className="font-mono text-ink-soft">
                      {w.id} · watch {w.expr}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Misiones session={session} onCmd={cmd} />

          {/* La chuleta sigue estando, plegada: es referencia, y la referencia
              se consulta cuando hace falta, no se lee de arriba abajo. */}
          <details className="group rounded-xl border border-line bg-surface px-3.5 py-2.5">
            <summary className="cursor-pointer list-none text-[11px] font-semibold uppercase tracking-wide text-ink-faint outline-none">
              Todos los comandos
              <span className="ml-1 inline-block transition-transform group-open:rotate-90">&rsaquo;</span>
            </summary>
            <pre className="mt-2 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-ink-faint" style={{ fontVariantLigatures: 'none' }}>
              {HELP.split('\n').slice(1).join('\n').trim()}
            </pre>
          </details>
        </div>
      </div>
    </div>
  )
}
