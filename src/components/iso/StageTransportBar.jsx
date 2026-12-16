import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Repeat,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import clsx from 'clsx'

const SPEEDS = [0.5, 1, 1.5, 2]

/**
 * Barra de reproducción táctil estilo Launch-Motion para LessonView y TraceScene.
 * Se adapta tanto a pantallas móviles estrechas como a escritorio y pantalla completa.
 */
export default function StageTransportBar({
  player,
  onExpand = null,
  expanded = false,
  compact = false,
  showScrubber = false,
  extraRight = null,
}) {
  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(player.speed)
    const next = SPEEDS[(idx + 1) % SPEEDS.length]
    player.setSpeed(next)
  }

  return (
    <div className="w-full min-w-0 space-y-1.5">
      {/* Barra de progreso animada del paso actual cuando está en Play */}
      <div className="relative h-1 w-full overflow-hidden rounded-full bg-line/80">
        <motion.div
          className="h-full rounded-full bg-accent/45"
          animate={{ width: `${Math.max(4, ((player.index + 1) / Math.max(1, player.total)) * 100)}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        />
        {player.playing && (
          <motion.div
            key={`tick-${player.index}-${player.speed}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: player.stepDelayMs / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-0 bg-accent/70"
          />
        )}
      </div>

      {/* Controles táctiles adaptados a 360px+ sin recortarse jamás */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 min-w-0">
        <div className="flex items-center gap-1 shrink-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={player.prev}
            disabled={player.isFirst && !player.looping}
            title="Paso anterior (←)"
            aria-label="Paso anterior"
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent-line hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={14} />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.93 }}
            type="button"
            onClick={player.toggle}
            title={player.playing ? 'Pausar (Espacio)' : 'Reproducir animación (Espacio)'}
            aria-label={player.playing ? 'Pausar' : 'Reproducir'}
            className={clsx(
              'flex h-9 sm:h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold transition-colors',
              player.playing
                ? 'border-accent bg-accent text-white shadow-sm'
                : 'border-accent-line bg-accent-soft text-accent-ink hover:bg-accent hover:text-white'
            )}
          >
            {player.playing ? <Pause size={13} /> : <Play size={13} className="fill-current" />}
            {!compact && <span>{player.playing ? 'Pausa' : 'Animar'}</span>}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={player.next}
            disabled={player.isLast && !player.looping}
            title="Paso siguiente (→)"
            aria-label="Paso siguiente"
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent-line hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowRight size={14} />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={player.reset}
            disabled={player.isFirst && !player.playing}
            title="Reiniciar (Inicio)"
            aria-label="Reiniciar"
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition-colors hover:bg-sunk disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={13} />
          </motion.button>
        </div>

        {/* Velocidad + Bucle + Contador */}
        <div className="flex flex-wrap items-center gap-1 min-w-0">
          {compact ? (
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={cycleSpeed}
              title="Cambiar velocidad de animación"
              aria-label={`Velocidad ${player.speed}x`}
              className="flex h-9 sm:h-8 min-w-[38px] items-center justify-center rounded-lg border border-line bg-sunk px-2 font-mono text-[11px] font-bold text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
            >
              {player.speed}×
            </motion.button>
          ) : (
            <div
              className="flex items-center rounded-lg border border-line bg-sunk p-0.5"
              role="group"
              aria-label="Velocidad de animación"
            >
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => player.setSpeed(s)}
                  className={clsx(
                    'rounded-md px-1.5 py-1 font-mono text-[10.5px] font-bold transition-colors',
                    player.speed === s
                      ? 'bg-surface text-accent-ink shadow-xs'
                      : 'text-ink-faint hover:text-ink-soft'
                  )}
                >
                  {s}×
                </button>
              ))}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={player.toggleLoop}
            title={player.looping ? 'Bucle activado' : 'Repetir en bucle'}
            aria-label="Repetir en bucle"
            aria-pressed={player.looping}
            className={clsx(
              'flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border transition-colors',
              player.looping
                ? 'border-accent-line bg-accent-soft text-accent-ink'
                : 'border-line bg-surface text-ink-soft hover:bg-sunk'
            )}
          >
            <Repeat size={13} />
          </motion.button>

          {onExpand && !compact && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onExpand}
              title={expanded ? 'Salir de pantalla completa' : 'Ver animación en pantalla grande'}
              aria-label={expanded ? 'Cerrar pantalla completa' : 'Pantalla completa'}
              className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition-colors hover:border-accent-line hover:text-accent-ink"
            >
              {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </motion.button>
          )}

          <span className="ml-0.5 font-mono text-[11px] font-semibold tabular-nums text-ink-soft whitespace-nowrap">
            {player.index + 1}/{player.total}
          </span>
          {extraRight}
        </div>
      </div>

      {showScrubber && player.total > 1 && (
        <input
          type="range"
          min={0}
          max={player.total - 1}
          value={player.index}
          onChange={(e) => player.setIndex(Number(e.target.value))}
          aria-label="Paso de la animación"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
        />
      )}
    </div>
  )
}
