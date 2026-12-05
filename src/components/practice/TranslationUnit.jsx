import { useMemo, useState } from 'react'
import { ChevronDown, Copy, Check } from 'lucide-react'
import clsx from 'clsx'
import { assembleUnit } from '@/utils/testHarnesses'
import { toShellArgString } from '@/utils/shellArgs'

/**
 * Lo que de verdad le llega a gcc.
 *
 * En los ejercicios de tipo `funcion` el archivo que se compila NO es el del
 * editor: la plataforma pega una cabecera delante y un main detrás. Cuando gcc
 * dice "error en la línea 23", esa 23 es de este archivo. Tenerlo escondido en
 * una pestaña convierte cualquier error de compilación en un misterio.
 */

const TONO = {
  prelude: { fondo: 'bg-sunk', texto: 'text-ink-faint', etiqueta: 'text-ink-faint' },
  header: { fondo: 'bg-sunk', texto: 'text-ink-faint', etiqueta: 'text-ink-faint' },
  user: { fondo: 'bg-accent-soft', texto: 'text-ink', etiqueta: 'text-accent-ink' },
  main: { fondo: 'bg-sunk', texto: 'text-ink-faint', etiqueta: 'text-ink-faint' },
}

const MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }

function Comando({ texto }) {
  const [copiado, setCopiado] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(texto)
        setCopiado(true)
        setTimeout(() => setCopiado(false), 1400)
      }}
      title="Copiar"
      className="group flex w-full items-center gap-2 rounded-lg bg-code-bg px-2.5 py-1.5 text-left transition-colors hover:bg-code-bg/90"
      style={MONO}
    >
      <span className="shrink-0 select-none text-[11px] text-code-faint">$</span>
      <code className="flex-1 truncate text-[11px] leading-relaxed text-code-ink">{texto}</code>
      {copiado ? (
        <Check size={12} className="shrink-0 text-ok" />
      ) : (
        <Copy size={12} className="shrink-0 text-code-faint opacity-0 transition-opacity group-hover:opacity-100" />
      )}
    </button>
  )
}

function Tramo({ tramo, lineas }) {
  const tono = TONO[tramo.kind] ?? TONO.user
  const propio = tramo.kind === 'user'
  return (
    <div className={clsx('border-t border-line first:border-t-0', tono.fondo)}>
      <div className="flex items-baseline gap-2 px-3 pt-1.5">
        <span className={clsx('text-[10px] font-semibold uppercase tracking-wider', tono.etiqueta)}>
          {tramo.titulo}
        </span>
        <span className="text-[10px] tabular-nums text-ink-faint" style={MONO}>
          {tramo.desde}–{tramo.hasta}
        </span>
        {propio && <span className="text-[10px] text-accent-ink">editable arriba</span>}
      </div>
      <pre className={clsx('overflow-x-auto px-3 pb-1.5 text-[11px] leading-[1.5]', tono.texto)} style={MONO}>
        {lineas.map((l, i) => (
          <div key={i} className="flex">
            <span className="w-8 shrink-0 select-none text-right tabular-nums text-ink-faint/60">
              {tramo.desde + i}
            </span>
            <span className="pl-3 whitespace-pre">{l || ' '}</span>
          </div>
        ))}
      </pre>
    </div>
  )
}

export default function TranslationUnit({ exercise, code, args = [], defaultOpen = false }) {
  const [abierto, setAbierto] = useState(defaultOpen)
  const [copiado, setCopiado] = useState(false)

  const { tramos, unidad, esFuncion, delante, detras } = useMemo(() => {
    if (!exercise) return { tramos: [], unidad: '', esFuncion: false, delante: 0, detras: 0 }
    const { tramos, code: unidad } = assembleUnit(exercise.id, exercise.tipoEntrega, code || '')
    const propio = tramos.find((t) => t.kind === 'user')
    const total = tramos.length ? tramos[tramos.length - 1].hasta : 0
    return {
      tramos,
      unidad,
      esFuncion: exercise.tipoEntrega === 'funcion',
      delante: propio ? propio.desde - 1 : 0,
      detras: propio ? total - propio.hasta : 0,
    }
  }, [exercise, code])

  if (!exercise) return null

  const id = exercise.id
  const archivo = esFuncion ? `${id}_unidad.c` : `${id}.c`
  const compilar = `gcc -Wall -Wextra -Werror ${archivo} -o ${id}`
  const ejecutar = `./${id}${args?.length ? ' ' + toShellArgString(args) : ''}`

  return (
    <div className="shrink-0 border-t border-line bg-surface">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-ink transition-colors hover:text-accent-ink"
        >
          <ChevronDown size={13} className={clsx('transition-transform', !abierto && '-rotate-90')} />
          Lo que compila gcc
        </button>

        {/* Lo único que el alumno necesita de un vistazo: si los números de
            línea de gcc son los suyos o no. Decir "tu archivo entero" cuando
            hay un main pegado detrás sería mentirle. */}
        {delante > 0 ? (
          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-ink">
            tu línea 1 = línea {delante + 1}
          </span>
        ) : detras > 0 ? (
          <span className="shrink-0 rounded-full bg-sunk px-2 py-0.5 text-[10px] text-ink-soft">
            tus líneas cuadran · +{detras} detrás
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-sunk px-2 py-0.5 text-[10px] text-ink-faint">
            tu archivo entero
          </span>
        )}

        <div className="ml-auto flex min-w-0 flex-1 justify-end gap-2">
          <div className="min-w-0 max-w-[34rem] flex-1 space-y-1">
            <Comando texto={compilar} />
            <Comando texto={ejecutar} />
          </div>
        </div>
      </div>

      {abierto && (
        <div className="max-h-[42vh] overflow-y-auto border-t border-line">
          <div className="flex items-center justify-between gap-3 bg-sunk px-3 py-1.5">
            <p className="text-[11px] leading-snug text-ink-soft">
              {esFuncion
                ? 'Tú escribes la función; la plataforma pega la cabecera y el main. Esto es el archivo entero.'
                : 'Tu código es el archivo entero: nada se pega ni se quita.'}
            </p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(unidad)
                setCopiado(true)
                setTimeout(() => setCopiado(false), 1400)
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
            >
              {copiado ? <Check size={11} className="text-ok" /> : <Copy size={11} />}
              {copiado ? 'Copiado' : `Copiar ${archivo}`}
            </button>
          </div>
          <div className="space-y-1 border-t border-line bg-surface px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
              En tu máquina
            </p>
            <Comando texto={`gcc -g3 -O0 ${archivo} -o ${id} && gdb ./${id}`} />
            <Comando texto={`gcc -fsanitize=address -g3 ${archivo} -o ${id} && ./${id}`} />
            <Comando texto={`valgrind --leak-check=full ./${id}`} />
          </div>
          {tramos.map((t) => (
            <Tramo key={`${t.kind}-${t.desde}`} tramo={t} lineas={t.texto.replace(/\n$/, '').split('\n')} />
          ))}
        </div>
      )}
    </div>
  )
}
