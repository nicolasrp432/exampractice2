import { useEffect, useRef, useState } from 'react'
import {
  Sparkles,
  MapPin,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RotateCcw,
  Code2,
  RotateCw,
  RotateCcw as TurnLeftIcon,
  EyeOff,
  FileCode2,
} from 'lucide-react'
import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   MobileWalkControls.jsx · Controles táctiles 360° + HUD plegable no intrusivo

   · `TouchWalkJoystick`: joystick analógico táctil 360° con pointer capture
     (permite caminar en cualquier dirección + diagonales con el pulgar
     izquierdo mientras giras la vista arrastrando en cualquier zona del 3D).
   · `CollapsibleLociHud`: panel plegable del código C y explicación que en
     móvil arranca recogido en una píldora mínima para NO tapar el 3D, con
     botón claro para desplegarlo y ocultarlo al instante.
   · `WorldStepBar`: barra inferior limpia de reproducción y pasos en carrusel
     horizontal sin solapamientos en móvil.
   ──────────────────────────────────────────────────────────────────────────── */

/** Joystick virtual analógico 360° para caminar con fluidez en móvil y táctil. */
export function TouchWalkJoystick({ onVector, onTurn }) {
  const padRef = useRef(null)
  const activePointerRef = useRef(null)
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false })
  const maxR = 34

  const emitFromPoint = (clientX, clientY) => {
    const pad = padRef.current
    if (!pad) return
    const rect = pad.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > maxR) {
      dx = (dx / dist) * maxR
      dy = (dy / dist) * maxR
    }
    setKnob({ x: dx, y: dy, active: true })
    // Arriba (-dy) = avanzar (+fwd), derecha (+dx) = strafe derecho (+strafe)
    const fwd = -dy / maxR
    const strafe = dx / maxR
    onVector?.(Math.abs(fwd) < 0.08 ? 0 : fwd, Math.abs(strafe) < 0.08 ? 0 : strafe)
  }

  const reset = () => {
    activePointerRef.current = null
    setKnob({ x: 0, y: 0, active: false })
    onVector?.(0, 0)
  }

  const handleDown = (e) => {
    e.stopPropagation()
    e.preventDefault()
    activePointerRef.current = e.pointerId
    e.currentTarget.setPointerCapture?.(e.pointerId)
    emitFromPoint(e.clientX, e.clientY)
  }

  const handleMove = (e) => {
    if (activePointerRef.current !== e.pointerId) return
    e.stopPropagation()
    emitFromPoint(e.clientX, e.clientY)
  }

  const handleUp = (e) => {
    if (activePointerRef.current !== e.pointerId) return
    e.stopPropagation()
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    reset()
  }

  return (
    <>
      {/* Joystick analógico inferior izquierdo */}
      <div
        ref={padRef}
        role="application"
        aria-label="Joystick para caminar"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className="absolute bottom-3 left-3 z-20 flex h-[104px] w-[104px] select-none touch-none items-center justify-center rounded-full border-2 border-line-strong bg-surface/85 backdrop-blur-md shadow-lg"
      >
        {/* Guías direccionales sutiles */}
        <span className="pointer-events-none absolute top-1.5 text-[10px] font-bold text-ink-faint">▲</span>
        <span className="pointer-events-none absolute bottom-1.5 text-[10px] font-bold text-ink-faint">▼</span>
        <span className="pointer-events-none absolute left-2 text-[10px] font-bold text-ink-faint">◀</span>
        <span className="pointer-events-none absolute right-2 text-[10px] font-bold text-ink-faint">▶</span>

        {/* Anillo interior */}
        <div className="pointer-events-none h-11 w-11 rounded-full border border-dashed border-line-strong/80" />

        {/* Pulgar móvil */}
        <div
          className={clsx(
            'pointer-events-none absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-white shadow-md transition-transform duration-75',
            knob.active ? 'bg-accent scale-105' : 'bg-accent/90'
          )}
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-white/90" />
        </div>
      </div>

      {/* Botones rápidos de giro 1-mano (elevados en móvil para no chocar con botones flotantes de la esquina) */}
      {onTurn && (
        <div className="absolute bottom-20 sm:bottom-3 right-3 z-20 flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Girar izquierda"
            onPointerDown={(e) => {
              e.stopPropagation()
              onTurn(1)
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              onTurn(0)
            }}
            onPointerLeave={() => onTurn(0)}
            onPointerCancel={() => onTurn(0)}
            className="flex h-10 w-10 select-none touch-none items-center justify-center rounded-full border border-line bg-surface/90 text-ink shadow-md backdrop-blur-md active:bg-accent active:text-white transition-colors"
          >
            <TurnLeftIcon size={16} />
          </button>
          <button
            type="button"
            aria-label="Girar derecha"
            onPointerDown={(e) => {
              e.stopPropagation()
              onTurn(-1)
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              onTurn(0)
            }}
            onPointerLeave={() => onTurn(0)}
            onPointerCancel={() => onTurn(0)}
            className="flex h-10 w-10 select-none touch-none items-center justify-center rounded-full border border-line bg-surface/90 text-ink shadow-md backdrop-blur-md active:bg-accent active:text-white transition-colors"
          >
            <RotateCw size={16} />
          </button>
        </div>
      )}
    </>
  )
}

/**
 * HUD plegable sobre el lienzo 3D:
 * - En móvil (<640px) inicia plegado para dejar el 3D 100% libre.
 * - Un solo toque en "Ver código" / "Ocultar" lo abre o recoge en cualquier dispositivo.
 */
export function CollapsibleLociHud({
  station,
  phaseMeta,
  mode,
  roomBadge,
  onPrimaryAction,
  primaryActionLabel,
}) {
  const [expanded, setExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )

  // Si cambia a viewport estrecho al redimensionar, no bloquear la vista
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 640) setExpanded(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!station || !phaseMeta) return null

  const badgeText = roomBadge
    ? `${roomBadge} · #${station.order}`
    : `#${station.order} · ${station.locus}`

  // Modo recogido: píldora compacta que deja >94% del canvas 3D completamente libre
  if (!expanded) {
    return (
      <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1.5">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 max-w-full rounded-full border border-accent-line/90 bg-surface/95 backdrop-blur-md pl-2.5 pr-1.5 py-1 shadow-md">
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-extrabold text-accent-ink truncate max-w-[140px] sm:max-w-[220px]">
            <MapPin size={10} className="shrink-0" />
            <span className="truncate">{badgeText}</span>
          </span>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 rounded-full bg-accent-soft border border-accent-line px-2 py-0.5 text-[10.5px] font-bold text-accent-ink hover:opacity-90 transition-opacity shrink-0"
          >
            <FileCode2 size={11} />
            <span>Ver texto</span>
            <ChevronDown size={11} />
          </button>

          {onPrimaryAction && primaryActionLabel && (
            <button
              type="button"
              onClick={onPrimaryAction}
              className={clsx(
                'shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold transition-opacity',
                mode === 'focus'
                  ? 'border border-line bg-paper text-ink-soft hover:text-ink'
                  : 'bg-accent text-white hover:opacity-95'
              )}
            >
              {primaryActionLabel}
            </button>
          )}
        </div>
      </div>
    )
  }

  // Modo desplegado: tarjeta limpia con botón visible de Ocultar y variables sin recorte
  return (
    <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-start justify-between gap-2">
      <div className="pointer-events-auto rounded-xl border border-accent-line/85 bg-surface/95 backdrop-blur-md px-3 py-2 shadow-md w-full max-w-md">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft border border-accent-line px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-accent-ink shrink-0">
              <MapPin size={9} />
              {badgeText}
            </span>
            <span className="text-[11px] font-bold text-ink truncate">
              {station.character}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onPrimaryAction && primaryActionLabel && (
              <button
                type="button"
                onClick={onPrimaryAction}
                className={clsx(
                  'rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors',
                  mode === 'focus'
                    ? 'border border-line bg-paper text-ink-soft hover:text-ink'
                    : 'bg-accent text-white hover:opacity-95'
                )}
              >
                {primaryActionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded(false)}
              title="Ocultar texto para ver mejor el 3D"
              aria-label="Ocultar texto"
              className="inline-flex items-center gap-0.5 rounded-md border border-line bg-paper px-1.5 py-0.5 text-[10px] font-bold text-ink-soft hover:text-ink transition-colors"
            >
              <EyeOff size={10} />
              <span className="hidden sm:inline">Ocultar</span>
              <ChevronUp size={10} />
            </button>
          </div>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5">
          <Sparkles size={12} className="text-accent shrink-0" />
          <code className="font-mono text-[11.5px] sm:text-[12.5px] font-extrabold text-ink break-words">
            {phaseMeta.code}
          </code>
        </div>
        <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
          {phaseMeta.caption}
        </p>

        {phaseMeta.vars?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-line/70 pt-1.5 font-mono text-[10.5px]">
            {phaseMeta.vars.map((item, idx) => (
              <span key={`${item.k}-${idx}`} className="inline-flex items-center gap-1">
                <span className={item.accent ? 'text-accent-ink font-semibold' : 'text-ink-faint'}>
                  {item.k}:
                </span>
                <span className={item.accent ? 'font-extrabold text-accent-ink' : 'font-bold text-ink'}>
                  {item.v}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** Barra inferior de controles de pasos compacta y sin solapamientos en móvil. */
export function WorldStepBar({
  phases,
  activePhase,
  playing,
  speed,
  onTogglePlay,
  onRestart,
  onSpeed,
  onJumpPhase,
}) {
  return (
    <div className="flex flex-col gap-1.5 border-t border-line bg-paper px-2.5 sm:px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-[11.5px] font-bold text-white hover:opacity-95 transition-opacity"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            <span>{playing ? 'Pausar' : 'Reproducir'}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            aria-label="Reiniciar animación"
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-[11.5px] font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
        </div>

        {/* Selector de velocidad solo visible en pantallas medianas+ para evitar ruido en móvil */}
        <div className="hidden sm:inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
          {[0.7, 1, 1.5].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => onSpeed(sp)}
              className={clsx(
                'rounded-md px-2 py-1 font-mono text-[10.5px] font-bold transition-colors',
                speed === sp ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
              )}
            >
              {sp}x
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none snap-x">
        <Code2 size={12} className="text-ink-faint shrink-0" />
        {phases.map((p) => {
          const on = activePhase === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onJumpPhase(p.id)}
              className={clsx(
                'shrink-0 snap-start rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all',
                on
                  ? 'border-accent bg-accent-soft text-accent-ink shadow-2xs'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
              )}
            >
              {p.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
