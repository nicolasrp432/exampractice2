import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Copy,
  Check,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Cpu,
  GitBranch,
  Binary,
  Link2,
  Compass,
  Columns2,
} from 'lucide-react'
import clsx from 'clsx'
import { resaltarC } from '@/utils/resaltarC'

const TOKEN_COLOR = {
  reservada:  'text-[var(--code-reservada)] font-medium',
  cadena:     'text-[var(--code-cadena)]',
  numero:     'text-[var(--code-numero)]',
  comentario: 'text-[var(--code-comentario)] italic',
  preproc:    'text-[var(--code-preproc)]',
  constante:  'text-[var(--code-constante)] font-medium',
  llano:      'text-code-ink',
}

/**
 * Bloque de código C resaltado con los tokens de la app y botón de copiar.
 */
export function CodeSnippet({ code = '', lang = 'c', compact = false }) {
  const [copied, setCopied] = useState(false)
  const clean = String(code || '').replace(/\n$/, '')
  const lines = useMemo(() => resaltarC(clean), [clean])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(clean)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard no disponible
    }
  }

  return (
    <div className="group relative my-1.5 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line-strong/60 bg-code-bg text-code-ink shadow-2xs">
      <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1 text-[9.5px] font-mono uppercase tracking-wider text-code-faint">
        <span>{lang || 'c'}</span>
        <button
          type="button"
          onClick={handleCopy}
          title={copied ? 'Copiado' : 'Copiar código'}
          aria-label="Copiar código"
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-sans normal-case text-code-ink/80 transition-colors hover:bg-white/10 hover:text-code-ink"
        >
          {copied ? <Check size={10} className="text-ok" /> : <Copy size={10} />}
          <span className="hidden sm:inline">{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>
      <pre
        className={clsx(
          'max-w-full overflow-x-auto font-mono leading-relaxed',
          compact ? 'px-2.5 py-2 text-[10.5px]' : 'px-3 py-2.5 text-[11px]'
        )}
      >
        <code>
          {lines.map((trozos, idx) => (
            <div key={idx} className="min-h-[1.35em] whitespace-pre">
              {trozos.length === 0 ? (
                ' '
              ) : (
                trozos.map((t, j) => (
                  <span key={j} className={TOKEN_COLOR[t.clase] || 'text-code-ink'}>
                    {t.t}
                  </span>
                ))
              )}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function FrameControls({ frameIdx, total, playing, onTogglePlay, onPrev, onNext, onSelect }) {
  if (total <= 1) return null
  return (
    <div className="flex items-center justify-between gap-2 border-t border-line bg-sunk/60 px-3 py-1.5">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex h-6 items-center gap-1 rounded-md border border-line bg-surface px-2 text-[10.5px] font-semibold text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
          title={playing ? 'Pausar animación' : 'Reproducir animación'}
        >
          {playing ? <Pause size={10} /> : <Play size={10} />}
          <span>{playing ? 'Pausa' : 'Animar'}</span>
        </button>
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface text-ink-soft transition-colors hover:text-ink"
          title="Paso anterior"
          aria-label="Paso anterior"
        >
          <ChevronLeft size={12} />
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface text-ink-soft transition-colors hover:text-ink"
          title="Paso siguiente"
          aria-label="Paso siguiente"
        >
          <ChevronRight size={12} />
        </button>
      </div>

      <div className="flex items-center gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Paso ${i + 1}`}
            className={clsx(
              'h-1.5 rounded-full transition-all',
              i === frameIdx ? 'w-4 bg-accent' : 'w-1.5 bg-line-strong hover:bg-ink-faint'
            )}
          />
        ))}
        <span className="ml-1.5 font-mono text-[10px] tabular-nums text-ink-faint">
          {frameIdx + 1}/{total}
        </span>
      </div>
    </div>
  )
}

function useAutoFrames(total, intervalMs = 2100) {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(total > 1)

  useEffect(() => {
    if (!playing || total <= 1) return undefined
    const id = setInterval(() => {
      setIdx((prev) => (prev + 1) % total)
    }, intervalMs)
    return () => clearInterval(id)
  }, [playing, total, intervalMs])

  const prev = () => {
    setPlaying(false)
    setIdx((p) => (p - 1 + total) % total)
  }
  const next = () => {
    setPlaying(false)
    setIdx((p) => (p + 1) % total)
  }
  const select = (n) => {
    setPlaying(false)
    setIdx(n)
  }
  const toggle = () => setPlaying((p) => !p)

  return { idx, playing, prev, next, select, toggle }
}

/**
 * 1. Visualizador animado de Memoria / Strings / Arrays
 */
function MemoryStripVisual({ data }) {
  const frames = data.frames || []
  const { idx, playing, prev, next, select, toggle } = useAutoFrames(frames.length, 2100)
  const frame = frames[idx] || frames[0] || { pointers: [], active: [], done: [], note: '' }

  const baseNum = data.baseAddr ? parseInt(data.baseAddr, 16) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/50 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Cpu size={13} className="shrink-0 text-accent" />
          <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-semibold text-accent-ink">
          MEMORIA
        </span>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="flex items-end gap-1.5 overflow-x-auto pb-1 pt-6">
          {data.cells.map((cell, cIdx) => {
            const isActive = frame.active?.includes(cIdx)
            const isDone = frame.done?.includes(cIdx)
            const isNull = cell === '\\0' || cell === 'NULL'
            const ptrsHere = (frame.pointers || []).filter((p) => p.index === cIdx)

            const cellTone = isActive
              ? frame.state === 'ok'
                ? 'border-ok bg-ok-soft text-ok shadow-sm'
                : frame.state === 'err'
                  ? 'border-err bg-err-soft text-err shadow-sm'
                  : 'border-accent bg-accent-soft text-accent-ink shadow-sm'
              : isDone
                ? 'border-ok/40 bg-ok-soft/45 text-ink'
                : isNull
                  ? 'border-dashed border-line-strong bg-sunk text-ink-faint'
                  : 'border-line bg-paper text-ink'

            return (
              <div key={cIdx} className="relative flex flex-col items-center shrink-0">
                {/* Punteros animados sobre esta celda */}
                <AnimatePresence mode="popLayout">
                  {ptrsHere.length > 0 && (
                    <motion.div
                      key={`${idx}-${ptrsHere.map((p) => p.name).join(',')}`}
                      initial={{ opacity: 0, y: -5, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="absolute -top-6 flex items-center gap-0.5"
                    >
                      {ptrsHere.map((p, pi) => (
                        <span
                          key={pi}
                          className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white shadow-xs whitespace-nowrap"
                        >
                          {p.name}
                        </span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div
                  animate={{
                    scale: isActive ? 1.05 : 1,
                    y: isActive ? -2 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className={clsx(
                    'flex min-w-[2.5rem] flex-col items-center justify-center rounded-lg border px-2 py-1.5 font-mono text-xs font-bold transition-colors',
                    cellTone
                  )}
                >
                  <span>{cell}</span>
                </motion.div>
                <span className="mt-1 font-mono text-[9.5px] text-ink-faint">
                  {Number.isFinite(baseNum) ? `0x${(baseNum + cIdx).toString(16)}` : `[${cIdx}]`}
                </span>
              </div>
            )
          })}
        </div>

        {frame.note && (
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ opacity: 0, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -4 }}
              transition={{ duration: 0.16 }}
              className="rounded-lg border border-line bg-sunk/70 px-2.5 py-1.5 text-[11.5px] leading-snug text-ink-soft"
            >
              {frame.note}
            </motion.p>
          </AnimatePresence>
        )}
      </div>

      <FrameControls
        frameIdx={idx}
        total={frames.length}
        playing={playing}
        onTogglePlay={toggle}
        onPrev={prev}
        onNext={next}
        onSelect={select}
      />
    </motion.div>
  )
}

/**
 * 2. Visualizador animado de Flujo Algorítmico paso a paso
 */
function FlowStepperVisual({ data }) {
  const steps = data.steps || []
  const { idx, playing, prev, next, select, toggle } = useAutoFrames(steps.length, 2400)

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/50 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <GitBranch size={13} className="shrink-0 text-accent" />
          <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-semibold text-accent-ink">
          PASO A PASO
        </span>
      </div>

      <div className="p-2.5 space-y-1.5">
        {steps.map((step, sIdx) => {
          const isCurrent = sIdx === idx
          const isPast = sIdx < idx
          const badgeTone =
            step.tone === 'warn'
              ? 'bg-warn-soft text-warn'
              : step.tone === 'err'
                ? 'bg-err-soft text-err'
                : step.tone === 'ok'
                  ? 'bg-ok-soft text-ok'
                  : 'bg-accent-soft text-accent-ink'

          return (
            <button
              key={sIdx}
              type="button"
              onClick={() => select(sIdx)}
              className={clsx(
                'w-full flex items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-all',
                isCurrent
                  ? 'border-accent-line bg-accent-soft/45 shadow-xs'
                  : 'border-transparent bg-paper/60 hover:bg-sunk/70'
              )}
            >
              <span
                className={clsx(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold transition-colors',
                  isCurrent
                    ? 'bg-accent text-white'
                    : isPast
                      ? 'bg-ok-soft text-ok'
                      : 'bg-sunk text-ink-faint'
                )}
              >
                {sIdx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={clsx('text-[11.5px] font-semibold', isCurrent ? 'text-ink' : 'text-ink-soft')}>
                    {step.label}
                  </span>
                  {step.state && (
                    <span className={clsx('rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold', badgeTone)}>
                      {step.state}
                    </span>
                  )}
                </div>
                {step.detail && (
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{step.detail}</p>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <FrameControls
        frameIdx={idx}
        total={steps.length}
        playing={playing}
        onTogglePlay={toggle}
        onPrev={prev}
        onNext={next}
        onSelect={select}
      />
    </motion.div>
  )
}

/**
 * 3. Visualizador interactivo y animado de 8 bits (unsigned char)
 */
function BitwiseVisual({ data }) {
  const frames = data.frames || [{ value: 65, highlight: [], op: '', note: '' }]
  const { idx, playing, prev, next, select, toggle } = useAutoFrames(frames.length, 2300)
  const frame = frames[idx] || frames[0]

  const [manualValue, setManualValue] = useState(null)
  const activeVal = manualValue !== null ? manualValue : frame.value

  useEffect(() => {
    setManualValue(null)
  }, [idx])

  const toggleBit = (bitPos) => {
    if (!data.interactive) return
    const nextVal = activeVal ^ (1 << bitPos)
    setManualValue(nextVal)
  }

  const asciiLabel =
    activeVal >= 32 && activeVal <= 126
      ? `'${String.fromCharCode(activeVal)}'`
      : activeVal === 0
        ? "'\\0'"
        : activeVal === 10
          ? "'\\n'"
          : 'ctrl'

  const hexLabel = `0x${activeVal.toString(16).toUpperCase().padStart(2, '0')}`

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/50 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Binary size={13} className="shrink-0 text-accent" />
          <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {manualValue !== null && (
            <button
              type="button"
              onClick={() => setManualValue(null)}
              className="inline-flex items-center gap-0.5 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] text-ink-soft hover:text-ink"
              title="Restaurar valor"
            >
              <RotateCcw size={9} />
            </button>
          )}
          <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-semibold text-accent-ink">
            8 BITS
          </span>
        </div>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="grid grid-cols-8 gap-1">
          {[7, 6, 5, 4, 3, 2, 1, 0].map((bitPos) => {
            const on = ((activeVal >> bitPos) & 1) === 1
            const isHighlighted = manualValue === null && frame.highlight?.includes(bitPos)
            return (
              <motion.button
                key={bitPos}
                type="button"
                whileTap={data.interactive ? { scale: 0.92 } : undefined}
                onClick={() => toggleBit(bitPos)}
                className={clsx(
                  'flex flex-col items-center rounded-lg border py-1.5 font-mono transition-all',
                  on
                    ? 'border-accent bg-accent text-white shadow-xs'
                    : 'border-line bg-paper text-ink-faint',
                  isHighlighted && 'ring-2 ring-warn ring-offset-1 ring-offset-surface',
                  data.interactive && 'cursor-pointer hover:border-accent-line'
                )}
              >
                <span className="text-xs font-bold leading-none">{on ? '1' : '0'}</span>
                <span className={clsx('mt-1 text-[8.5px]', on ? 'text-white/80' : 'text-ink-faint')}>
                  {1 << bitPos}
                </span>
              </motion.button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-line bg-sunk/60 px-2 py-1.5 font-mono text-[10px]">
          <div className="flex items-center gap-2 text-ink">
            <span>DEC <strong>{activeVal}</strong></span>
            <span className="text-ink-faint">·</span>
            <span>HEX <strong>{hexLabel}</strong></span>
            <span className="text-ink-faint">·</span>
            <span>ASCII <strong>{asciiLabel}</strong></span>
          </div>
          {manualValue === null && frame.op && (
            <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-ink">
              {frame.op}
            </span>
          )}
        </div>

        {frame.note && (
          <p className="break-words text-[11px] leading-snug text-ink-soft">
            {manualValue !== null
              ? 'Modo libre: estás modificando el byte en vivo. Haz clic en los bits para ver el cambio.'
              : frame.note}
          </p>
        )}
      </div>

      <FrameControls
        frameIdx={idx}
        total={frames.length}
        playing={playing}
        onTogglePlay={toggle}
        onPrev={prev}
        onNext={next}
        onSelect={select}
      />
    </motion.div>
  )
}

/**
 * 4. Visualizador animado de Lista Enlazada (t_list)
 */
function LinkedListVisual({ data }) {
  const frames = data.frames || []
  const { idx, playing, prev, next, select, toggle } = useAutoFrames(frames.length, 2100)
  const frame = frames[idx] || frames[0] || { pointers: [], active: 0, note: '' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/50 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Link2 size={13} className="shrink-0 text-accent" />
          <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-semibold text-accent-ink">
          t_list
        </span>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-6">
          {data.nodes.map((node, nIdx) => {
            const isActive = frame.active === nIdx
            const ptrsHere = (frame.pointers || []).filter((p) => p.index === nIdx)
            return (
              <div key={nIdx} className="flex items-center gap-1.5 shrink-0">
                <div className="relative flex flex-col items-center">
                  <AnimatePresence mode="popLayout">
                    {ptrsHere.length > 0 && (
                      <motion.div
                        key={`${idx}-n-${nIdx}`}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="absolute -top-6 flex gap-0.5"
                      >
                        {ptrsHere.map((p, pi) => (
                          <span
                            key={pi}
                            className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white"
                          >
                            {p.name}
                          </span>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.div
                    animate={{ scale: isActive ? 1.05 : 1 }}
                    className={clsx(
                      'flex items-stretch overflow-hidden rounded-lg border font-mono text-[11px] transition-colors',
                      isActive ? 'border-accent bg-accent-soft text-accent-ink shadow-xs' : 'border-line bg-paper text-ink'
                    )}
                  >
                    <span className="px-2.5 py-1.5 font-bold">{node}</span>
                    <span className="border-l border-line bg-sunk/70 px-1.5 py-1.5 text-[9.5px] text-ink-faint">
                      next
                    </span>
                  </motion.div>
                </div>
                <ArrowRight size={13} className="shrink-0 text-ink-faint" />
              </div>
            )
          })}

          {/* NULL final */}
          <div className="relative flex flex-col items-center shrink-0">
            <AnimatePresence mode="popLayout">
              {(frame.pointers || []).filter((p) => p.index >= data.nodes.length).length > 0 && (
                <motion.div
                  key={`${idx}-null`}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute -top-6 flex gap-0.5"
                >
                  {(frame.pointers || [])
                    .filter((p) => p.index >= data.nodes.length)
                    .map((p, pi) => (
                      <span
                        key={pi}
                        className="rounded-md bg-ok px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white"
                      >
                        {p.name}
                      </span>
                    ))}
                </motion.div>
              )}
            </AnimatePresence>
            <div
              className={clsx(
                'rounded-lg border border-dashed px-2 py-1.5 font-mono text-[11px] font-semibold',
                frame.active === -1
                  ? 'border-ok bg-ok-soft text-ok'
                  : 'border-line-strong bg-sunk text-ink-faint'
              )}
            >
              NULL
            </div>
          </div>
        </div>

        {frame.note && (
          <p className="rounded-lg border border-line bg-sunk/70 px-2.5 py-1.5 text-[11.5px] leading-snug text-ink-soft">
            {frame.note}
          </p>
        )}
      </div>

      <FrameControls
        frameIdx={idx}
        total={frames.length}
        playing={playing}
        onTogglePlay={toggle}
        onPrev={prev}
        onNext={next}
        onSelect={select}
      />
    </motion.div>
  )
}

/**
 * 5. Comparativa visual (Error vs Correcto o Concepto A vs B)
 */
function CompareVisual({ data }) {
  const renderSide = (side) => {
    const isErr = side.tone === 'err'
    const isOk = side.tone === 'ok'
    const headerCls = isErr
      ? 'bg-err-soft text-err border-err/25'
      : isOk
        ? 'bg-ok-soft text-ok border-ok/25'
        : 'bg-accent-soft text-accent-ink border-accent-line'

    return (
      <div className="flex flex-col rounded-lg border border-line bg-paper/70 overflow-hidden min-w-0">
        <div className={clsx('flex items-center gap-1.5 border-b px-2.5 py-1.5 text-[11px] font-semibold', headerCls)}>
          {isErr ? <AlertCircle size={12} /> : <CheckCircle2 size={12} />}
          <span className="truncate">{side.label}</span>
        </div>
        <div className="p-2 flex-1 flex flex-col justify-between">
          {side.code && <CodeSnippet code={side.code} compact />}
          {side.note && (
            <p className="mt-1 text-[11px] leading-snug text-ink-soft">{side.note}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/50 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Columns2 size={13} className="shrink-0 text-accent" />
          <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
        </div>
        <span className="shrink-0 rounded-full bg-sunk px-2 py-0.5 font-mono text-[9.5px] font-semibold text-ink-soft">
          COMPARATIVA
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2 p-2">
        {renderSide(data.left)}
        {renderSide(data.right)}
      </div>
    </motion.div>
  )
}

/**
 * 6. Accesos directos clicables a la plataforma
 */
function PlatformNavVisual({ data, onNavigate }) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="my-2 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-2xs"
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-sunk/50 px-3 py-2">
        <Compass size={13} className="shrink-0 text-accent" />
        <span className="truncate text-[11.5px] font-semibold text-ink">{data.title}</span>
      </div>
      <div className="grid grid-cols-1 gap-1.5 p-2">
        {data.items.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              navigate(item.to)
              if (onNavigate) onNavigate(item.to)
            }}
            className="group flex items-center justify-between gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-left transition-all hover:border-accent-line hover:bg-accent-soft/35"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-semibold text-ink group-hover:text-accent-ink">
                  {item.label}
                </span>
                {item.badge && (
                  <span className="shrink-0 rounded-md bg-sunk px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-ink-soft">
                    {item.badge}
                  </span>
                )}
              </div>
              {item.desc && (
                <p className="mt-0.5 truncate text-[11px] text-ink-faint">{item.desc}</p>
              )}
            </div>
            <ArrowRight size={14} className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </button>
        ))}
      </div>
    </motion.div>
  )
}

/**
 * Dispatcher de bloques visuales animados dentro del chat.
 */
export default function VisualBlockRenderer({ data, onNavigate }) {
  if (!data || !data.type) return null

  switch (data.type) {
    case 'memory':
      return <MemoryStripVisual data={data} />
    case 'flow':
      return <FlowStepperVisual data={data} />
    case 'bits':
      return <BitwiseVisual data={data} />
    case 'list':
      return <LinkedListVisual data={data} />
    case 'compare':
      return <CompareVisual data={data} />
    case 'nav':
      return <PlatformNavVisual data={data} onNavigate={onNavigate} />
    default:
      return null
  }
}
