import { lazy, Suspense, useCallback, useId, useMemo, useRef, useEffect, useLayoutEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  LocateFixed,
  Box,
  Square,
  Maximize2,
  Minimize2,
  Compass,
} from 'lucide-react'
import clsx from 'clsx'
import { useSettingsStore } from '@/store/settingsStore'

const Stage3D = lazy(() => import('./Stage3D'))

let _webglCache = null
function canUseWebGL() {
  if (_webglCache !== null) return _webglCache
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    _webglCache = Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))
    )
  } catch {
    _webglCache = false
  }
  return _webglCache
}

/* ─────────────────────────────────────────────────────────────────────────────
   Escenario isométrico en SVG con motor Launch-Motion.

   Principios de movimiento:
   · Nada se mueve de forma lineal: física de muelle con ligero overshoot.
   · Las losas activas se elevan suavemente y emiten un halo vivo (nada muere).
   · Los punteros se deslizan entre posiciones en vez de teletransportarse.
   · Los arcos curvos (`type: 'arc'`) muestran de un vistazo la transformación
     (entrada → operación → salida) sin necesidad de leer un párrafo.
   · Adaptación real a móvil y panel estrecho: nunca aplasta el texto a 5 px;
     si una escena ancha no cabe en móvil, permite deslizar horizontalmente y
     centra automáticamente la celda activa.
   ──────────────────────────────────────────────────────────────────────────── */

/** Mitad del ancho de una celda en pantalla. */
export const TILE_W = 44
/** Mitad del alto de una celda en pantalla (ángulo isométrico 2:1). */
export const TILE_H = 24
/** Altura de un nivel en el eje vertical. */
export const LIFT = 26

const DEFAULT_PHYSICS = { stiffness: 340, damping: 17, mass: 0.72, lift: 6, drift: 1.5, stagger: 0.022 }

const TONE_PALETTE = {
  base:   { top: 'var(--iso-face-top)',  left: 'var(--iso-face-left)',  right: 'var(--iso-face-right)', text: 'var(--ink)',       sub: 'var(--ink-soft)',  pillBg: 'var(--ink)',       pillFg: '#fff' },
  ghost:  { top: 'var(--iso-face-top)',  left: 'var(--iso-face-left)',  right: 'var(--iso-face-right)', text: 'var(--ink-faint)', sub: 'var(--ink-faint)', pillBg: 'var(--surface-sunk)', pillFg: 'var(--ink-soft)' },
  accent: { top: 'var(--accent)',        left: 'var(--accent-hover)',   right: 'var(--accent-ink)',     text: '#fff',             sub: 'var(--accent-ink)',pillBg: 'var(--accent)',    pillFg: '#fff' },
  ok:     { top: 'var(--iso-ok-top)',    left: 'var(--iso-ok-left)',    right: 'var(--iso-ok-right)',   text: '#fff',             sub: 'var(--ok)',        pillBg: 'var(--iso-ok-top)',pillFg: '#fff' },
  err:    { top: 'var(--iso-err-top)',   left: 'var(--iso-err-left)',   right: 'var(--iso-err-right)',  text: '#fff',             sub: 'var(--err)',       pillBg: 'var(--iso-err-top)',pillFg: '#fff' },
  warn:   { top: 'var(--iso-warn-top)',  left: 'var(--iso-warn-left)',  right: 'var(--iso-warn-right)', text: '#fff',             sub: 'var(--warn)',      pillBg: 'var(--iso-warn-top)',pillFg: '#fff' },
  info:   { top: 'var(--iso-info-top)',  left: 'var(--iso-info-left)',  right: 'var(--iso-info-right)', text: '#fff',             sub: 'var(--iso-info-left)', pillBg: 'var(--iso-info-top)', pillFg: '#fff' },
}

const isColoredTone = (tone) => tone === 'accent' || tone === 'ok' || tone === 'err' || tone === 'warn' || tone === 'info'

/**
 * Proyecta coordenadas de rejilla (x hacia la derecha-abajo, y hacia la
 * izquierda-abajo, z hacia arriba) a coordenadas de pantalla.
 */
export function project(x, y, z = 0) {
  return {
    sx: (x - y) * TILE_W,
    sy: (x + y) * TILE_H - z * LIFT,
  }
}

/** Las tres caras visibles de un prisma en la celda (x, y, z) de altura `h`. */
function facesOf(x, y, z, h) {
  const top = project(x, y, z + h)
  const w = TILE_W
  const d = TILE_H
  const height = h * LIFT

  const topFace = [
    [top.sx, top.sy - d],
    [top.sx + w, top.sy],
    [top.sx, top.sy + d],
    [top.sx - w, top.sy],
  ]
  const leftFace = [
    [top.sx - w, top.sy],
    [top.sx, top.sy + d],
    [top.sx, top.sy + d + height],
    [top.sx - w, top.sy + height],
  ]
  const rightFace = [
    [top.sx, top.sy + d],
    [top.sx + w, top.sy],
    [top.sx + w, top.sy + height],
    [top.sx, top.sy + d + height],
  ]
  return { topFace, leftFace, rightFace, center: top }
}

const toPoints = (pts) => pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')

function activeLiftOf(item, dimmed, physics) {
  if (dimmed) return 0
  if (item.tone === 'accent' || item.hatch) return -(physics.lift ?? 6)
  if (item.tone === 'err') return -Math.round((physics.lift ?? 6) * 0.7)
  if (item.tone === 'warn') return -Math.round((physics.lift ?? 6) * 0.6)
  return 0
}

/* ── Un bloque ──────────────────────────────────────────────────────────────*/

function Pips({ n, center, dimmed, maxPips = 9, tone = 'base' }) {
  if (!n || n < 1) return null
  const fill = dimmed ? 'var(--iso-dim-top)' : 'var(--iso-face-top)'
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : 'var(--iso-stroke)'
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.accent

  if (n > maxPips) {
    return (
      <g>
        <rect x={center.sx - 17} y={center.sy - 22} width="34" height="19" rx="6"
          fill={dimmed ? 'var(--iso-dim-top)' : pal.pillBg} stroke={stroke} strokeWidth="1.2" />
        <text x={center.sx} y={center.sy - 12} textAnchor="middle" dominantBaseline="middle"
          fontSize="11" fontWeight="700" fill={dimmed ? 'var(--ink-faint)' : '#fff'}
          style={{ pointerEvents: 'none' }}>×{n}</text>
      </g>
    )
  }

  const cols = Math.min(3, n)
  const rows = Math.ceil(n / cols)
  const cw = TILE_W / 3.8
  const ch = TILE_H / 3.8
  const lift = LIFT / 2.6
  const rise = TILE_H * 0.62
  const out = []
  let k = 0
  for (let r = 0; r < rows && k < n; r++) {
    for (let c = 0; c < cols && k < n; c++, k++) {
      const ox = (c - (cols - 1) / 2)
      const oy = (r - (rows - 1) / 2)
      const sx = center.sx + (ox - oy) * cw * 1.25
      const sy = center.sy + (ox + oy) * ch * 1.25 - lift - rise
      out.push(
        <g key={k}>
          <polygon points={`${sx - cw},${sy} ${sx},${sy + ch} ${sx},${sy + ch + lift} ${sx - cw},${sy + lift}`}
            fill={dimmed ? 'var(--iso-dim-left)' : 'var(--iso-face-left)'} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <polygon points={`${sx},${sy + ch} ${sx + cw},${sy} ${sx + cw},${sy + lift} ${sx},${sy + ch + lift}`}
            fill={dimmed ? 'var(--iso-dim-right)' : 'var(--iso-face-right)'} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <polygon points={`${sx},${sy - ch} ${sx + cw},${sy} ${sx},${sy + ch} ${sx - cw},${sy}`}
            fill={fill} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
        </g>
      )
    }
  }
  return <g>{out}</g>
}

/**
 * Cuerpo del prisma con elevación de muelle y halo vivo en el bloque activo.
 */
function BlockBody({ item, dimmed, hatchId, physics, index, reduced }) {
  const { x = 0, y = 0, z = 0, h = 1, tone = 'base', hatch = false, flat = false } = item
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.base
  const ghost = tone === 'ghost'

  if (flat) {
    const c = project(x, y, z)
    const w = TILE_W * 0.84
    const d = TILE_H * 0.84
    const padPts = `${c.sx.toFixed(1)},${(c.sy - d).toFixed(1)} ${(c.sx + w).toFixed(1)},${c.sy.toFixed(1)} ${c.sx.toFixed(1)},${(c.sy + d).toFixed(1)} ${(c.sx - w).toFixed(1)},${c.sy.toFixed(1)}`
    const strokeCol = dimmed
      ? 'var(--iso-dim-stroke)'
      : tone === 'accent' || tone === 'err' || tone === 'ok' || tone === 'warn' || tone === 'info'
      ? pal.top
      : 'var(--accent-line)'
    const fillCol = dimmed
      ? 'var(--iso-dim-top)'
      : tone === 'accent'
      ? 'var(--accent-soft)'
      : 'var(--surface-sunk)'
    return (
      <motion.g
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: dimmed ? 0.45 : 0.92 }}
        transition={{ duration: 0.22 }}
      >
        <polygon
          points={padPts}
          fill={fillCol}
          stroke={strokeCol}
          strokeWidth="1.4"
          strokeLinejoin="round"
          strokeDasharray={ghost ? '4 3' : undefined}
        />
      </motion.g>
    )
  }

  const { topFace, leftFace, rightFace } = facesOf(x, y, z, h)
  const isAccent = !dimmed && (tone === 'accent' || hatch)

  const fillTop = dimmed ? 'var(--iso-dim-top)' : pal.top
  const fillLeft = dimmed ? 'var(--iso-dim-left)' : pal.left
  const fillRight = dimmed ? 'var(--iso-dim-right)' : pal.right
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : 'var(--iso-stroke)'
  const liftY = activeLiftOf(item, dimmed, physics)

  const spring = reduced
    ? { duration: 0.01 }
    : { type: 'spring', stiffness: physics.stiffness, damping: physics.damping, mass: physics.mass }

  return (
    <motion.g
      initial={reduced ? false : { opacity: 0, y: liftY - 12 }}
      animate={{ opacity: ghost ? 0.34 : 1, y: liftY }}
      transition={{
        y: spring,
        opacity: { duration: 0.24, delay: reduced ? 0 : Math.min(index * (physics.stagger ?? 0.02), 0.18) },
      }}
    >
      {/* Sombra sutil en el suelo cuando la losa se eleva */}
      {liftY < 0 && !ghost && (
        <polygon
          points={toPoints(topFace)}
          transform={`translate(0, ${h * LIFT - liftY + 2})`}
          fill="var(--ink)"
          opacity="0.09"
          stroke="none"
        />
      )}
      <polygon
        points={toPoints(leftFace)}
        fill={fillLeft}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ transition: 'fill 260ms ease, stroke 260ms ease' }}
      />
      <polygon
        points={toPoints(rightFace)}
        fill={fillRight}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ transition: 'fill 260ms ease, stroke 260ms ease' }}
      />
      {hatch && !dimmed && (
        <polygon points={toPoints(rightFace)} fill={`url(#${hatchId})`} stroke="none" />
      )}
      <polygon
        points={toPoints(topFace)}
        fill={fillTop}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeDasharray={ghost ? '4 3' : undefined}
        style={{ transition: 'fill 260ms ease, stroke 260ms ease' }}
      />
      {/* Halo respiratorio en la losa activa: regla de oro de Launch Motion (nada se congela) */}
      {isAccent && !reduced && (
        <motion.polygon
          points={toPoints(topFace)}
          fill="none"
          stroke={pal.top}
          strokeWidth="2.2"
          strokeLinejoin="round"
          initial={{ opacity: 0.55 }}
          animate={{ opacity: [0.18, 0.72, 0.18] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </motion.g>
  )
}

function subCellOf(item) {
  const { x = 0, y = 0, subCell } = item
  return { x: x + (subCell?.dx ?? 0), y: y + (subCell?.dy ?? 1) }
}

const CUERPO_MIN = 9
const ANCHO_CARA = 72

export function cuerpoDeLetra(label) {
  const n = String(label).length
  if (n <= 2) return 15
  return Math.max(CUERPO_MIN, Math.min(12, Math.floor(ANCHO_CARA / 0.6 / n)))
}

export function recortado(label) {
  const t = String(label)
  const caben = Math.floor(ANCHO_CARA / (0.6 * CUERPO_MIN))
  return t.length <= caben ? t : t.slice(0, caben - 1) + '…'
}

function BlockDecor({ item, dimmed, physics, reduced }) {
  const { x = 0, y = 0, z = 0, h = 1, label, sub, tone = 'base', pips = 0, flat = false, hideLabel = false } = item
  const pie = subCellOf(item)
  const center = flat ? project(x, y, z) : facesOf(x, y, z, h).center
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.base
  const ghost = tone === 'ghost'

  const textFill = dimmed ? 'var(--ink-faint)' : flat ? 'var(--ink-faint)' : pal.text
  const subFill = dimmed ? 'var(--ink-faint)' : pal.sub
  const hasLabel = !hideLabel && label !== undefined && label !== null && label !== ''
  const liftY = flat ? 0 : activeLiftOf(item, dimmed, physics)

  const spring = reduced
    ? { duration: 0.01 }
    : { type: 'spring', stiffness: physics.stiffness, damping: physics.damping, mass: physics.mass }

  return (
    <g>
      <motion.g
        initial={false}
        animate={{ opacity: ghost ? 0.5 : 1, y: liftY }}
        transition={{ y: spring, opacity: { duration: 0.22 } }}
      >
        {pips > 0 && <Pips n={pips} center={center} dimmed={dimmed} tone={tone} />}

        {hasLabel && (
          <text
            x={center.sx}
            y={center.sy + (pips > 0 ? TILE_H * 0.42 : 1)}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={cuerpoDeLetra(label)}
            fontWeight="700"
            fill={textFill}
            style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none', transition: 'fill 220ms ease' }}
          >
            {recortado(label)}
          </text>
        )}
      </motion.g>

      {/* El pie se queda anclado al papel debajo del bloque */}
      {sub !== undefined && sub !== null && sub !== '' && (
        <text
          x={project(pie.x, pie.y).sx}
          y={project(pie.x, pie.y).sy + TILE_H * 0.7}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={subFill}
          style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none', transition: 'fill 220ms ease' }}
        >
          {sub}
        </text>
      )}
    </g>
  )
}

/* ── Arco animado curvo (transformación entrada → salida / swap) ───────────*/

function arcGeometry(item) {
  const fromY = item.from.y ?? 0
  const toY = item.to.y ?? 0
  const p1 = project(item.from.x ?? 0, fromY, item.from.z ?? 1)
  const p2 = project(item.to.x ?? 0, toY, item.to.z ?? 1)
  const crossLane = Math.abs(toY - fromY) >= 2
  const lift = item.lift ?? 46

  let cx, cy, pillYOffset
  if (crossLane) {
    // Entre dos carriles (y=0 → y=3), el pasillo vacío está justo en el punto
    // medio entre filas: arquear suavemente hacia el pasillo evita pisar losas.
    cx = (p1.sx + p2.sx) / 2 + 16
    cy = (p1.sy + p2.sy) / 2 + 16
    pillYOffset = 0
  } else {
    // En un mismo carril (swaps, saltos), el arco sube limpio al cielo por encima.
    cx = (p1.sx + p2.sx) / 2
    cy = Math.min(p1.sy, p2.sy) - Math.max(lift, 68)
    pillYOffset = -12
  }

  // Punto medio real de la curva de Bézier cuadrática (t = 0.5)
  const midX = 0.25 * p1.sx + 0.5 * cx + 0.25 * p2.sx
  const midY = 0.25 * p1.sy + 0.5 * cy + 0.25 * p2.sy
  const pillY = midY + pillYOffset
  const d = `M ${p1.sx.toFixed(1)} ${p1.sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.sx.toFixed(1)} ${p2.sy.toFixed(1)}`
  const pillW = item.text ? Math.max(32, String(item.text).length * 7.2 + 18) : 0
  return { p1, p2, cx, cy, midX, midY, pillY, d, pillW }
}

function ArcConnector({ item, dimmed, physics, reduced, markerPrefix }) {
  const { tone = 'accent', text = '', bidi = false, dashed = false } = item
  const { p1, p2, midX, pillY, d, pillW } = arcGeometry(item)
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.accent
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : pal.pillBg
  const markerEnd = `url(#${markerPrefix}-${tone})`
  const markerStart = bidi ? `url(#${markerPrefix}-start-${tone})` : undefined

  return (
    <motion.g
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: dimmed ? 0.35 : 1 }}
      transition={{ duration: 0.26 }}
    >
      {/* Sombra de trazo suave */}
      <path d={d} fill="none" stroke="var(--paper)" strokeWidth="5.5" strokeLinecap="round" opacity="0.7" />
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd={markerEnd}
        markerStart={markerStart}
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Partícula viajando a lo largo del arco */}
      {!reduced && !dimmed && (
        <circle r="3.2" fill={stroke} opacity="0.9">
          <animateMotion dur="1.65s" repeatCount="indefinite" path={d} />
        </circle>
      )}
      <circle cx={p1.sx} cy={p1.sy} r="3.2" fill={stroke} />
      {!bidi && <circle cx={p2.sx} cy={p2.sy} r="2.2" fill={stroke} opacity="0.5" />}

      {text && (
        <motion.g
          initial={reduced ? false : { scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            reduced
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: physics.stiffness, damping: Math.max(12, physics.damping - 2), delay: 0.1 }
          }
          style={{ transformOrigin: `${midX}px ${pillY}px` }}
        >
          <rect
            x={midX - pillW / 2}
            y={pillY - 11}
            width={pillW}
            height="22"
            rx="11"
            fill={stroke}
            stroke="var(--paper)"
            strokeWidth="2"
          />
          <text
            x={midX}
            y={pillY + 0.5}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="11"
            fontWeight="700"
            fill="#fff"
            style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
          >
            {text}
          </text>
        </motion.g>
      )}
    </motion.g>
  )
}

/* ── Tarjeta HUD flotante (flags, contadores, signo, acumulador) ──────────*/

function badgeSize(item) {
  const fullText = item.value !== '' ? `${item.label} ${item.value}` : item.label
  const w = Math.max(54, fullText.length * 7.4 + 24)
  return { w, h: 26, fullText }
}

function HudBadge({ item, cx, cy, dimmed, physics, reduced }) {
  const { tone = 'warn' } = item
  const { w, h, fullText } = badgeSize(item)
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.warn
  const bg = dimmed ? 'var(--surface-sunk)' : pal.pillBg
  const fg = dimmed ? 'var(--ink-faint)' : '#fff'

  return (
    <motion.g
      initial={reduced ? false : { opacity: 0, scale: 0.84 }}
      animate={{ opacity: dimmed ? 0.45 : 1, scale: 1 }}
      transition={
        reduced
          ? { duration: 0.01 }
          : { type: 'spring', stiffness: physics.stiffness, damping: physics.damping }
      }
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      <rect
        x={cx - w / 2}
        y={cy - h / 2}
        width={w}
        height={h}
        rx="8"
        fill={bg}
        stroke="var(--paper)"
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy + 0.5}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11.5"
        fontWeight="700"
        fill={fg}
        style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
      >
        {fullText}
      </text>
    </motion.g>
  )
}

/* ── Una llamada / puntero deslizante (pastilla + línea guía) ──────────────*/

function Callout({ item, dimmed, physics, reduced }) {
  const { x = 0, y = 0, z = 0, text, dx = 90, dy = -52, tone = 'base' } = item
  const anchor = project(x, y, z)
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.base

  const bg = dimmed ? 'var(--surface-sunk)' : isColoredTone(tone) ? pal.pillBg : 'var(--ink)'
  const fg = dimmed ? 'var(--ink-faint)' : '#fff'
  const w = Math.max(36, String(text).length * 7.6 + 20)

  const spring = reduced
    ? { duration: 0.01 }
    : { type: 'spring', stiffness: physics.stiffness, damping: physics.damping, mass: physics.mass }

  // Conectar la línea guía al borde más cercano de la pastilla
  const lineTargetX = dx > 12 ? dx - w / 2 : dx < -12 ? dx + w / 2 : dx
  const lineTargetY = dy > 12 ? dy - 12 : dy < -12 ? dy + 12 : dy

  return (
    <motion.g
      initial={reduced ? false : { x: anchor.sx, y: anchor.sy, opacity: 0 }}
      animate={{ x: anchor.sx, y: anchor.sy, opacity: dimmed ? 0.45 : 1 }}
      transition={{ x: spring, y: spring, opacity: { duration: 0.2 } }}
    >
      <line x1={0} y1={0} x2={lineTargetX} y2={lineTargetY} stroke={bg} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={0} cy={0} r="3.6" fill={bg} stroke="var(--paper)" strokeWidth="1.2" />
      <rect x={dx - w / 2} y={dy - 12} width={w} height="24" rx="7" fill={bg} stroke="var(--paper)" strokeWidth="1.2" />
      <text
        x={dx} y={dy + 0.5}
        textAnchor="middle" dominantBaseline="middle"
        fontSize="11.5" fontWeight="700" fill={fg}
        style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
      >
        {text}
      </text>
    </motion.g>
  )
}

/* ── Ventana de rango sobre el suelo (estilo Byte-Sized Algorithms) ────────*/

function windowGeometry(item) {
  const { x0 = 0, x1 = 0, y = 0, z = 0, text = '' } = item
  const pad = 0.48
  const corners = [
    project(x0 - pad, y - pad, z),
    project(x1 + pad, y - pad, z),
    project(x1 + pad, y + pad, z),
    project(x0 - pad, y + pad, z),
  ]
  const pts = corners.map((c) => `${c.sx.toFixed(1)},${c.sy.toFixed(1)}`).join(' ')
  const mid = project((x0 + x1) / 2, y + pad + 0.16, z)
  const pillW = text ? Math.max(40, String(text).length * 6.8 + 16) : 0
  return { corners, pts, labelX: mid.sx, labelY: mid.sy + 12, pillW }
}

function RangeWindow({ item, dimmed, hatchId, reduced }) {
  const { tone = 'accent', text = '' } = item
  const { pts, labelX, labelY, pillW } = windowGeometry(item)
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.accent
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : pal.pillBg
  const fill = dimmed ? 'var(--iso-dim-top)' : pal.top

  return (
    <motion.g
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: dimmed ? 0.3 : 1 }}
      transition={{ duration: 0.24 }}
      style={{ pointerEvents: 'none' }}
    >
      <polygon points={pts} fill={fill} opacity="0.14" stroke="none" />
      <polygon points={pts} fill={`url(#${hatchId})`} opacity="0.35" stroke="none" />
      <polygon
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeDasharray="5 3"
      />
      {text && (
        <g>
          <rect
            x={labelX - pillW / 2}
            y={labelY - 10}
            width={pillW}
            height="20"
            rx="6"
            fill={stroke}
            stroke="var(--paper)"
            strokeWidth="1.5"
          />
          <text
            x={labelX}
            y={labelY + 0.5}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#fff"
            style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
          >
            {text}
          </text>
        </g>
      )}
    </motion.g>
  )
}

/* ── Rejilla de fondo ───────────────────────────────────────────────────────*/

function Grid({ cols, rows }) {
  const lines = []
  for (let i = 0; i <= cols; i++) {
    const a = project(i, 0), b = project(i, rows)
    lines.push(<line key={`c${i}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} />)
  }
  for (let j = 0; j <= rows; j++) {
    const a = project(0, j), b = project(cols, j)
    lines.push(<line key={`r${j}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} />)
  }
  return <g stroke="var(--iso-grid)" strokeWidth="1" opacity="0.9">{lines}</g>
}

/* ── Arista recta dirigida / ponderada (grafos, árboles, punteros) ────────*/

function edgeGeometry(item) {
  const p1 = project(item.from.x ?? 0, item.from.y ?? 0, item.from.z ?? 1)
  const p2 = project(item.to.x ?? 0, item.to.y ?? 0, item.to.z ?? 1)
  const dx = p2.sx - p1.sx
  const dy = p2.sy - p1.sy
  const len = Math.hypot(dx, dy) || 1
  const inset = Math.min(len * 0.24, 24)
  const x1 = p1.sx + (dx / len) * inset
  const y1 = p1.sy + (dy / len) * inset
  const x2 = p2.sx - (dx / len) * inset
  const y2 = p2.sy - (dy / len) * inset
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  const pillW = item.text ? Math.max(28, String(item.text).length * 7.4 + 16) : 0
  return { x1, y1, x2, y2, midX, midY, pillW }
}

function EdgeConnector({ item, dimmed, reduced, markerPrefix }) {
  const { tone = 'base', text = '', bidi = false, dashed = false } = item
  const { x1, y1, x2, y2, midX, midY, pillW } = edgeGeometry(item)
  const pal = TONE_PALETTE[tone] || TONE_PALETTE.base
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : tone === 'base' ? 'var(--ink)' : pal.pillBg
  const markerEnd = `url(#${markerPrefix}-${tone})`
  const markerStart = bidi ? `url(#${markerPrefix}-start-${tone})` : undefined
  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`

  return (
    <motion.g
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: dimmed ? 0.35 : 1 }}
      transition={{ duration: 0.22 }}
    >
      <path d={d} fill="none" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd={markerEnd}
        markerStart={markerStart}
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      {text && (
        <g>
          <rect
            x={midX - pillW / 2}
            y={midY - 11}
            width={pillW}
            height="22"
            rx="7"
            fill={tone === 'base' ? 'var(--surface-sunk)' : stroke}
            stroke={tone === 'base' ? 'var(--line-strong)' : 'var(--paper)'}
            strokeWidth="1.5"
          />
          <text
            x={midX}
            y={midY + 0.5}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="11"
            fontWeight="700"
            fill={tone === 'base' ? 'var(--ink)' : '#fff'}
            style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
          >
            {text}
          </text>
        </g>
      )}
    </motion.g>
  )
}

/* ── Pedestal de Pila de Llamadas + jaula de capacidad (Recursión / Pilas) ─*/

function stackBaseBounds(item) {
  const { x = 0, y = 0, capacity = 0, capacityLabel = '' } = item
  const pad = 1.15
  const c0 = project(x - pad, y - pad, 0)
  const c1 = project(x + pad, y - pad, 0)
  const c2 = project(x + pad, y + pad, 0)
  const c3 = project(x - pad, y + pad, 0)
  const topH = Math.max(1, capacity)
  const t0 = project(x, y, topH)
  const pts = [c0, c1, c2, c3, { sx: c2.sx, sy: c2.sy + 26 }, { sx: t0.sx, sy: t0.sy - TILE_H - 18 }]
  if (capacityLabel) {
    const lw = Math.max(88, capacityLabel.length * 7 + 20)
    pts.push({ sx: t0.sx - TILE_W - lw - 24, sy: t0.sy - 20 })
  }
  return pts
}

function StackBase2D({ item, hatchAccentId }) {
  const { x = 0, y = 0, title = 'PILA DE LLAMADAS', capacity = 0, capacityLabel = '' } = item
  const pad = 1.12
  const c0 = project(x - pad, y - pad, 0)
  const c1 = project(x + pad, y - pad, 0)
  const c2 = project(x + pad, y + pad, 0)
  const c3 = project(x - pad, y + pad, 0)
  const skirtH = 22

  const deckPts = `${c0.sx.toFixed(1)},${c0.sy.toFixed(1)} ${c1.sx.toFixed(1)},${c1.sy.toFixed(1)} ${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c3.sx.toFixed(1)},${c3.sy.toFixed(1)}`
  const leftSkirt = `${c3.sx.toFixed(1)},${c3.sy.toFixed(1)} ${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c2.sx.toFixed(1)},${(c2.sy + skirtH).toFixed(1)} ${c3.sx.toFixed(1)},${(c3.sy + skirtH).toFixed(1)}`
  const rightSkirt = `${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c1.sx.toFixed(1)},${c1.sy.toFixed(1)} ${c1.sx.toFixed(1)},${(c1.sy + skirtH).toFixed(1)} ${c2.sx.toFixed(1)},${(c2.sy + skirtH).toFixed(1)}`

  // Etiqueta del frente izquierdo inclinada a lo largo del borde isométrico
  const titleX = (c3.sx + c2.sx) / 2
  const titleY = (c3.sy + c2.sy) / 2 + skirtH * 0.56
  const angle = Math.atan2(c2.sy - c3.sy, c2.sx - c3.sx) * (180 / Math.PI)

  // Jaula punteada de capacidad de llamadas
  let cage = null
  if (capacity > 0) {
    const bot = project(x, y, 0)
    const top = project(x, y, capacity)
    const w = TILE_W * 1.06
    const d = TILE_H * 1.06
    const topCage = `${top.sx},${top.sy - d} ${top.sx + w},${top.sy} ${top.sx},${top.sy + d} ${top.sx - w},${top.sy}`
    const capW = capacityLabel ? Math.max(84, capacityLabel.length * 6.8 + 18) : 0
    const capX = top.sx - w - capW / 2 - 26
    const capY = top.sy - 6
    cage = (
      <g style={{ pointerEvents: 'none' }}>
        <polygon points={topCage} fill="none" stroke="var(--ink)" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.55" />
        <line x1={top.sx - w} y1={top.sy} x2={bot.sx - w} y2={bot.sy} stroke="var(--ink)" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.45" />
        <line x1={top.sx + w} y1={top.sy} x2={bot.sx + w} y2={bot.sy} stroke="var(--ink)" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.45" />
        <line x1={top.sx} y1={top.sy - d} x2={bot.sx} y2={bot.sy - d} stroke="var(--ink)" strokeWidth="1.1" strokeDasharray="4 3" opacity="0.3" />
        {capacityLabel && (
          <g>
            <line x1={top.sx - w} y1={top.sy} x2={capX + capW / 2} y2={capY} stroke="var(--ink)" strokeWidth="1.2" opacity="0.65" />
            <rect x={capX - capW / 2} y={capY - 12} width={capW} height="24" rx="7" fill="var(--ink)" />
            <text
              x={capX}
              y={capY + 0.5}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#fff"
              style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
            >
              {capacityLabel}
            </text>
          </g>
        )}
      </g>
    )
  }

  return (
    <g style={{ pointerEvents: 'none' }}>
      <polygon points={leftSkirt} fill="var(--ink)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points={rightSkirt} fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points={rightSkirt} fill={`url(#${hatchAccentId})`} opacity="0.6" />
      <polygon points={deckPts} fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={deckPts} fill={`url(#${hatchAccentId})`} opacity="0.22" />
      {title && (
        <text
          x={titleX}
          y={titleY}
          textAnchor="middle"
          dominantBaseline="middle"
          transform={`rotate(${angle.toFixed(1)}, ${titleX.toFixed(1)}, ${titleY.toFixed(1)})`}
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.8"
          fill="#fff"
          style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
        >
          {title}
        </text>
      )}
      {cage}
    </g>
  )
}

/* ── Bandejas arquitectónicas de memoria en 2D (espejo visual del modo 3D) ──*/

function MemoryTrays2D({ blocks, hatchAccentId }) {
  const rows = useMemo(() => {
    const map = new Map()
    for (const b of blocks) {
      if ((b.z ?? 0) !== 0 || b.noTray) continue
      const y = b.y ?? 0
      const rk = Math.round(y * 10)
      if (!map.has(rk)) map.set(rk, { y, minX: b.x ?? 0, maxX: b.x ?? 0, count: 0, rims: [] })
      const r = map.get(rk)
      r.minX = Math.min(r.minX, b.x ?? 0)
      r.maxX = Math.max(r.maxX, b.x ?? 0)
      r.count += 1
      if (b.rim !== undefined && b.rim !== null && b.rim !== '') {
        r.rims.push({ x: b.x ?? 0, text: String(b.rim) })
      }
    }
    return [...map.values()].filter((r) => r.count >= 2 || r.rims.length > 0)
  }, [blocks])

  if (!rows.length) return null

  return (
    <g style={{ pointerEvents: 'none' }}>
      {rows.map((r, idx) => {
        const padX = 0.62
        const padY = 0.56
        const c0 = project(r.minX - padX, r.y - padY, 0)
        const c1 = project(r.maxX + padX, r.y - padY, 0)
        const c2 = project(r.maxX + padX, r.y + padY, 0)
        const c3 = project(r.minX - padX, r.y + padY, 0)
        const deckPts = `${c0.sx.toFixed(1)},${c0.sy.toFixed(1)} ${c1.sx.toFixed(1)},${c1.sy.toFixed(1)} ${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c3.sx.toFixed(1)},${c3.sy.toFixed(1)}`
        const skirtH = r.rims.length > 0 ? 17 : 9
        const leftSkirt = `${c3.sx.toFixed(1)},${c3.sy.toFixed(1)} ${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c2.sx.toFixed(1)},${(c2.sy + skirtH).toFixed(1)} ${c3.sx.toFixed(1)},${(c3.sy + skirtH).toFixed(1)}`
        const rightSkirt = `${c2.sx.toFixed(1)},${c2.sy.toFixed(1)} ${c1.sx.toFixed(1)},${c1.sy.toFixed(1)} ${c1.sx.toFixed(1)},${(c1.sy + skirtH).toFixed(1)} ${c2.sx.toFixed(1)},${(c2.sy + skirtH).toFixed(1)}`
        const angle = Math.atan2(c2.sy - c3.sy, c2.sx - c3.sx) * (180 / Math.PI)
        return (
          <g key={`tray-${idx}`}>
            <polygon points={leftSkirt} fill="var(--ink)" opacity="0.88" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round" />
            <polygon points={rightSkirt} fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round" />
            <polygon points={rightSkirt} fill={`url(#${hatchAccentId})`} opacity="0.55" />
            <polygon
              points={deckPts}
              fill="var(--surface)"
              stroke="var(--ink)"
              strokeWidth="1.25"
              strokeLinejoin="round"
              opacity="0.95"
            />
            {r.rims.map((rm, ri) => {
              const p = project(rm.x, r.y + padY, 0)
              return (
                <text
                  key={ri}
                  x={p.sx}
                  y={p.sy + skirtH * 0.56}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${angle.toFixed(1)}, ${p.sx.toFixed(1)}, ${(p.sy + skirtH * 0.56).toFixed(1)})`}
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#fff"
                  style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
                >
                  {rm.text}
                </text>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/* ── Escenario ──────────────────────────────────────────────────────────────*/

export default function IsometricStage({
  items = [],
  focus = null,
  caption = null,
  grid = true,
  gridCols = 0,
  gridRows = 0,
  floorGrid = false,
  className = '',
  height = 380,
  title = 'Diagrama del algoritmo',
  motionProfile = null,
  compact = false,
  onSwipeNext = null,
  onSwipePrev = null,
  allow3D = true,
  toolbar = true,
  onExpand = null,
  expanded = false,
}) {
  const uid = useId().replace(/:/g, '')
  const hatchId = `hatch-${uid}`
  const hatchAccentId = `hatch-acc-${uid}`
  const floorId = `floor-${uid}`
  const markerPrefix = `arr-${uid}`
  const reduced = useReducedMotion()
  const physics = useMemo(() => ({ ...DEFAULT_PHYSICS, ...(motionProfile || {}) }), [motionProfile])

  const storedMode = useSettingsStore((s) => s.stageViewMode)
  const setStoredMode = useSettingsStore((s) => s.setStageViewMode)
  const [webglFailed, setWebglFailed] = useState(false)
  const webglOk = allow3D && !webglFailed && canUseWebGL()
  const is3D = webglOk && storedMode === '3d'

  const stage3DRef = useRef(null)
  const [zoom2D, setZoom2D] = useState(1)

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true)
  }, [])

  const svgRef = useRef(null)
  const camBoxRef = useRef(null)
  const camRafRef = useRef(0)
  const scrollerRef = useRef(null)
  const touchStartRef = useRef(null)
  const [containerW, setContainerW] = useState(0)

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width || 0
      if (w > 0) setContainerW(Math.round(w))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const focusSet = useMemo(() => {
    if (!focus) return null
    return focus instanceof Set ? focus : new Set(focus)
  }, [focus])

  const blocks = useMemo(
    () =>
      items
        .filter((it) => !it.type)
        .map((it, i) => ({ ...it, _k: it.key ?? `b${i}` }))
        .sort((a, b) => (a.x + a.y + (a.z || 0)) - (b.x + b.y + (b.z || 0))),
    [items]
  )
  const stackBases = useMemo(
    () => items.filter((it) => it.type === 'stackBase').map((it, i) => ({ ...it, _k: it.key ?? `sb${i}` })),
    [items]
  )
  const edges = useMemo(
    () => items.filter((it) => it.type === 'edge').map((it, i) => ({ ...it, _k: it.key ?? `e${i}` })),
    [items]
  )
  const windows = useMemo(
    () => items.filter((it) => it.type === 'window').map((it, i) => ({ ...it, _k: it.key ?? `w${i}` })),
    [items]
  )
  const callouts = useMemo(
    () => items.filter((it) => it.type === 'callout').map((it, i) => ({ ...it, _k: it.key ?? `c${i}` })),
    [items]
  )
  const arcs = useMemo(
    () => items.filter((it) => it.type === 'arc').map((it, i) => ({ ...it, _k: it.key ?? `a${i}` })),
    [items]
  )
  const badges = useMemo(
    () => items.filter((it) => it.type === 'badge').map((it, i) => ({ ...it, _k: it.key ?? `g${i}` })),
    [items]
  )

  // Encuadre automático preciso (incluye elevación activa, ventanas, arcos y banda HUD superior sin solapes).
  const { viewBox, badgeLayout } = useMemo(() => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    const touch = (sx, sy) => {
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy
    }
    const maxLift = physics.lift ?? 6
    for (const it of items) {
      if (it.type === 'badge') continue
      if (it.type === 'stackBase') {
        for (const p of stackBaseBounds(it)) touch(p.sx, p.sy)
        continue
      }
      if (it.type === 'edge') {
        const g = edgeGeometry(it)
        touch(g.x1, g.y1)
        touch(g.x2, g.y2)
        if (it.text) {
          touch(g.midX - g.pillW / 2 - 4, g.midY - 14)
          touch(g.midX + g.pillW / 2 + 4, g.midY + 14)
        }
        continue
      }
      if (it.type === 'window') {
        const wg = windowGeometry(it)
        for (const c of wg.corners) touch(c.sx, c.sy)
        if (it.text) {
          touch(wg.labelX - wg.pillW / 2 - 2, wg.labelY - 12)
          touch(wg.labelX + wg.pillW / 2 + 2, wg.labelY + 12)
        }
        continue
      }
      if (it.type === 'arc') {
        const g = arcGeometry(it)
        touch(g.p1.sx, g.p1.sy)
        touch(g.p2.sx, g.p2.sy)
        touch(g.midX - g.pillW / 2 - 4, g.pillY - 14)
        touch(g.midX + g.pillW / 2 + 4, g.pillY + 14)
        continue
      }
      if (it.type === 'callout') {
        const p = project(it.x ?? 0, it.y ?? 0, it.z ?? 0)
        const w = Math.max(36, String(it.text).length * 7.6 + 20)
        touch(p.sx, p.sy)
        touch(p.sx + (it.dx ?? 90) - w / 2 - 2, p.sy + (it.dy ?? -52) - 14)
        touch(p.sx + (it.dx ?? 90) + w / 2 + 2, p.sy + (it.dy ?? -52) + 14)
        continue
      }
      const h = it.h ?? 1
      const { topFace, leftFace, rightFace } = facesOf(it.x ?? 0, it.y ?? 0, it.z ?? 0, h)
      for (const face of [topFace, leftFace, rightFace]) {
        for (const [a, b] of face) {
          touch(a, b)
          touch(a, b - maxLift)
        }
      }
      if (it.sub) {
        const c = subCellOf(it)
        const f = project(c.x, c.y)
        const w = Math.max(68, String(it.sub).length * 7.2 + 14)
        touch(f.sx - w / 2, f.sy + TILE_H + 8)
        touch(f.sx + w / 2, f.sy + TILE_H + 8)
      }
      if (it.pips) {
        const p = project(it.x ?? 0, it.y ?? 0, it.z ?? 0)
        touch(p.sx - 20, p.sy - h * LIFT - TILE_H - 18 - maxLift)
        touch(p.sx + 20, p.sy - h * LIFT - TILE_H - 18 - maxLift)
      }
    }

    // Colocar las tarjetas HUD (`badge`) en una banda superior limpia por encima
    // de todos los bloques, arcos y callouts → CERO solapes garantizados.
    const layout = []
    if (badges.length > 0) {
      const centerX = Number.isFinite(minX) ? (minX + maxX) / 2 : 0
      const bandY = (Number.isFinite(minY) ? minY : 0) - 24
      const gap = 10
      const sizes = badges.map((b) => badgeSize(b))
      const totalW = sizes.reduce((acc, s) => acc + s.w, 0) + gap * (sizes.length - 1)
      let curX = centerX - totalW / 2
      badges.forEach((b, i) => {
        const s = sizes[i]
        const cx = curX + s.w / 2
        layout.push({ item: b, cx, cy: bandY })
        touch(cx - s.w / 2 - 4, bandY - s.h / 2 - 4)
        touch(cx + s.w / 2 + 4, bandY + s.h / 2 + 4)
        curX += s.w + gap
      })
    }

    if (!Number.isFinite(minX)) {
      return {
        viewBox: { caja: '-200 -140 400 280', ancho: 400, alto: 280, minX: -200, minY: -140 },
        badgeLayout: layout,
      }
    }
    const pad = 26
    const ancho = maxX - minX + pad * 2
    const alto = maxY - minY + pad * 2
    return {
      viewBox: {
        caja: `${minX - pad} ${minY - pad} ${ancho} ${alto}`,
        ancho,
        alto,
        minX: minX - pad,
        minY: minY - pad,
      },
      badgeLayout: layout,
    }
  }, [items, badges, physics.lift])

  // Por defecto el diagrama se ajusta 100 % al ancho del contenedor (cero scroll
  // horizontal no deseado en móvil). Solo se habilita desplazamiento horizontal
  // cuando el usuario hace zoom manual (> 1.05×).
  const isZoomedPan = !is3D && zoom2D > 1.05
  const minSvgWidth = containerW > 0 ? Math.round(containerW * zoom2D) : Math.round(viewBox.ancho * zoom2D)
  const needsPan = isZoomedPan && containerW > 0 && minSvgWidth > containerW + 16

  // Cámara SVG interpolada suavemente entre pasos (con soporte de zoom 2D).
  const initialCajaRef = useRef(viewBox.caja)
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || is3D) return
    const zScale = 1 / Math.max(0.6, Math.min(1.8, zoom2D))
    const cx = viewBox.minX + viewBox.ancho / 2
    const cy = viewBox.minY + viewBox.alto / 2
    const zw = viewBox.ancho * zScale
    const zh = viewBox.alto * zScale
    const target = { x: cx - zw / 2, y: cy - zh / 2, w: zw, h: zh }
    const targetCaja = `${target.x.toFixed(2)} ${target.y.toFixed(2)} ${target.w.toFixed(2)} ${target.h.toFixed(2)}`

    if (camRafRef.current) {
      cancelAnimationFrame(camRafRef.current)
      camRafRef.current = 0
    }

    if (!camBoxRef.current || reduced || needsPan) {
      camBoxRef.current = target
      svg.setAttribute('viewBox', targetCaja)
      return
    }

    const start = { ...camBoxRef.current }
    const same =
      Math.abs(start.x - target.x) < 0.5 &&
      Math.abs(start.y - target.y) < 0.5 &&
      Math.abs(start.w - target.w) < 0.5 &&
      Math.abs(start.h - target.h) < 0.5
    if (same) {
      svg.setAttribute('viewBox', targetCaja)
      return
    }

    svg.setAttribute('viewBox', `${start.x.toFixed(2)} ${start.y.toFixed(2)} ${start.w.toFixed(2)} ${start.h.toFixed(2)}`)
    const dur = 360
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur)
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const cur = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      }
      camBoxRef.current = cur
      svg.setAttribute('viewBox', `${cur.x.toFixed(2)} ${cur.y.toFixed(2)} ${cur.w.toFixed(2)} ${cur.h.toFixed(2)}`)
      if (p < 1) {
        camRafRef.current = requestAnimationFrame(tick)
      } else {
        camRafRef.current = 0
      }
    }
    camRafRef.current = requestAnimationFrame(tick)
    return () => {
      if (camRafRef.current) {
        cancelAnimationFrame(camRafRef.current)
        camRafRef.current = 0
      }
    }
  }, [viewBox.caja, viewBox.minX, viewBox.minY, viewBox.ancho, viewBox.alto, reduced, needsPan, zoom2D, is3D])

  // Auto-centrado suave en la celda activa cuando hay desplazamiento horizontal.
  useEffect(() => {
    if (!needsPan || !scrollerRef.current) return
    const active =
      blocks.find((b) => b.tone === 'accent' || b.hatch) ||
      blocks.find((b) => b.tone === 'ok' || b.tone === 'warn') ||
      callouts.find((c) => c.isPointer)
    if (!active) return
    const pt = project(active.x ?? 0, active.y ?? 0, active.z ?? 0)
    const ratio = (pt.sx - viewBox.minX) / Math.max(1, viewBox.ancho)
    const targetLeft = ratio * minSvgWidth - containerW / 2
    scrollerRef.current.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [needsPan, blocks, callouts, viewBox.minX, viewBox.ancho, minSvgWidth, containerW, reduced])

  const handleTouchStart = (e) => {
    if (needsPan || (!onSwipeNext && !onSwipePrev)) return
    const t = e.touches?.[0]
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
  }
  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const t = e.changedTouches?.[0]
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) onSwipeNext?.()
      else onSwipePrev?.()
    }
  }

  const anchoMax = Math.min(viewBox.ancho * 1.5, 980)
  const isDim = (key) => focusSet !== null && !focusSet.has(key)

  const arrowTones = ['accent', 'ok', 'err', 'warn', 'info', 'base']

  const handleZoomOut = () => {
    if (is3D) stage3DRef.current?.zoomOut()
    else setZoom2D((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))
  }
  const handleZoomIn = () => {
    if (is3D) stage3DRef.current?.zoomIn()
    else setZoom2D((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))
  }
  const handleReset = () => {
    if (is3D) stage3DRef.current?.resetView()
    else setZoom2D(1)
  }

  return (
    <figure className={`relative m-0 w-full min-w-0 max-w-full overflow-hidden ${className}`}>
      {/* ── Barra superior dedicada de cámara + conmutador 2D / 3D (cero solapes con el canvas ni badges HUD) ── */}
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line/70 bg-sunk/60 px-2 py-1.5">
          <span className="hidden xs:inline-flex items-center gap-1.5 text-[10.5px] font-medium text-ink-faint pl-1 truncate">
            {is3D ? '3D · Arrastra para rotar' : '2D isométrico'}
          </span>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
            <div className="flex items-center rounded-lg border border-line bg-surface p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={handleZoomOut}
                title="Alejar zoom"
                aria-label="Alejar zoom"
                className="flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
              >
                <Minus size={13} />
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                title="Acercar zoom"
                aria-label="Acercar zoom"
                className="flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
              >
                <Plus size={13} />
              </button>
              {is3D && (
                <>
                  <span className="mx-0.5 hidden sm:inline-block h-4 w-px bg-line" />
                  <button
                    type="button"
                    onClick={() => stage3DRef.current?.rotateLeft()}
                    title="Rotar escena 3D a la izquierda"
                    aria-label="Rotar a la izquierda"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                  >
                    <RotateCcw size={12.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stage3DRef.current?.rotateRight()}
                    title="Rotar escena 3D a la derecha"
                    aria-label="Rotar a la derecha"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                  >
                    <RotateCw size={12.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stage3DRef.current?.toggleTopView()}
                    title="Alternar vista aérea / isométrica"
                    aria-label="Vista aérea o isométrica"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                  >
                    <Compass size={13} />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleReset}
                title="Centrar y restablecer vista"
                aria-label="Centrar vista"
                className="flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
              >
                <LocateFixed size={13} />
              </button>
            </div>

            {/* Selector 2D | 3D */}
            {webglOk && (
              <div
                role="group"
                aria-label="Modo de renderizado del escenario"
                className="flex items-center rounded-lg border border-line bg-surface p-0.5 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setStoredMode('2d')}
                  aria-pressed={!is3D}
                  title="Vista 2D isométrica clásica"
                  className={clsx(
                    'flex h-7 items-center gap-1 rounded-md px-2 font-mono text-[11px] font-bold transition-all',
                    !is3D
                      ? 'bg-ink text-paper shadow-2xs'
                      : 'text-ink-soft hover:bg-sunk hover:text-ink'
                  )}
                >
                  <Square size={11.5} />
                  <span>2D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStoredMode('3d')}
                  aria-pressed={is3D}
                  title="Vista 3D interactiva (arrastra para rotar)"
                  className={clsx(
                    'flex h-7 items-center gap-1 rounded-md px-2 font-mono text-[11px] font-bold transition-all',
                    is3D
                      ? 'bg-accent text-white shadow-2xs'
                      : 'text-ink-soft hover:bg-sunk hover:text-ink'
                  )}
                >
                  <Box size={12} />
                  <span>3D</span>
                </button>
              </div>
            )}

            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                title={expanded ? 'Salir de pantalla completa' : 'Ampliar escenario'}
                aria-label={expanded ? 'Salir de pantalla completa' : 'Ampliar escenario'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft shadow-2xs transition-colors hover:border-accent-line hover:text-accent-ink"
              >
                {expanded ? <Minimize2 size={13.5} /> : <Maximize2 size={13.5} />}
              </button>
            )}
          </div>
        </div>
      )}

      {is3D ? (
        <Suspense
          fallback={
            <div
              className="flex w-full items-center justify-center rounded-lg bg-paper text-xs font-medium text-ink-faint"
              style={{ height: compact ? Math.max(250, height) : Math.max(320, height) }}
            >
              Iniciando lienzo 3D…
            </div>
          }
        >
          <Stage3D
            ref={stage3DRef}
            items={items}
            focus={focus}
            height={height}
            compact={compact}
            reduced={reduced}
            onWebGLError={handleWebGLError}
          />
        </Suspense>
      ) : (
      <div
        ref={scrollerRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={needsPan ? 'relative w-full max-w-full overflow-x-auto pb-1 touch-pan-x scrollbar-none' : 'relative w-full max-w-full overflow-hidden'}
      >
        <svg
          ref={svgRef}
          viewBox={initialCajaRef.current}
          role="img"
          aria-label={caption || title}
          style={{
            width: needsPan ? `${minSvgWidth}px` : '100%',
            maxWidth: needsPan ? 'none' : '100%',
            height: 'auto',
            maxHeight: needsPan ? Math.max(height, 260) : height,
            margin: '0 auto',
            display: 'block',
          }}
        >
          <defs>
            <pattern id={hatchId} width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="7" stroke="#fff" strokeWidth="2.4" opacity="0.35" />
            </pattern>
            <pattern id={hatchAccentId} width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--accent)" strokeWidth="2" opacity="0.7" />
            </pattern>
            <pattern id={floorId} width={TILE_W * 2} height={TILE_H * 2} patternUnits="userSpaceOnUse">
              <path
                d={`M 0 ${TILE_H} L ${TILE_W} 0 L ${TILE_W * 2} ${TILE_H} L ${TILE_W} ${TILE_H * 2} Z`}
                fill="none"
                stroke="var(--iso-grid)"
                strokeWidth="1"
              />
            </pattern>
            {arrowTones.map((t) => {
              const fill = TONE_PALETTE[t]?.pillBg || 'var(--accent)'
              return (
                <g key={t}>
                  <marker
                    id={`${markerPrefix}-${t}`}
                    viewBox="0 0 10 10"
                    refX="7.5"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={fill} />
                  </marker>
                  <marker
                    id={`${markerPrefix}-start-${t}`}
                    viewBox="0 0 10 10"
                    refX="2.5"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto"
                  >
                    <path d="M 9 1.5 L 1.5 5 L 9 8.5 z" fill={fill} />
                  </marker>
                </g>
              )
            })}
          </defs>

          {floorGrid && gridCols === 0 && (
            <rect
              x="-3000"
              y="-2200"
              width="6800"
              height="5000"
              fill={`url(#${floorId})`}
              opacity="0.52"
              style={{ pointerEvents: 'none' }}
            />
          )}
          {grid && gridCols > 0 && gridRows > 0 && <Grid cols={gridCols} rows={gridRows} />}

          {/* 0.2 · pedestales de pila de llamadas */}
          {stackBases.map((it) => (
            <StackBase2D key={`sb-${it._k}`} item={it} hatchAccentId={hatchAccentId} />
          ))}

          {/* 0.25 · bandejas arquitectónicas bajo filas de celdas */}
          <MemoryTrays2D blocks={blocks} hatchAccentId={hatchAccentId} />

          {/* 0.5 · ventanas de rango sobre el suelo */}
          {windows.map((it) => (
            <RangeWindow
              key={`win-${it._k}`}
              item={it}
              dimmed={isDim(it._k)}
              hatchId={hatchId}
              reduced={reduced}
            />
          ))}

          {/* 1 · cuerpos, de atrás hacia delante */}
          {blocks.map((it, i) => (
            <BlockBody
              key={`body-${it._k}`}
              item={it}
              dimmed={isDim(it._k)}
              hatchId={hatchId}
              physics={physics}
              index={i}
              reduced={reduced}
            />
          ))}
          {/* 2 · etiquetas y cubitos, por encima de todos los cuerpos */}
          {blocks.map((it) => (
            <BlockDecor
              key={`decor-${it._k}`}
              item={it}
              dimmed={isDim(it._k)}
              physics={physics}
              reduced={reduced}
            />
          ))}
          {/* 2.5 · aristas rectas dirigidas / ponderadas (grafos, árboles, punteros) */}
          {edges.map((it) => (
            <EdgeConnector
              key={`edge-${it._k}`}
              item={it}
              dimmed={isDim(it._k)}
              reduced={reduced}
              markerPrefix={markerPrefix}
            />
          ))}
          {/* 3 · arcos animados de transformación */}
          {arcs.map((it) => (
            <ArcConnector
              key={`arc-${it._k}`}
              item={it}
              dimmed={isDim(it._k)}
              physics={physics}
              reduced={reduced}
              markerPrefix={markerPrefix}
            />
          ))}
          {/* 4 · llamadas / punteros deslizantes */}
          {callouts.map((it) => (
            <Callout
              key={it._k}
              item={it}
              dimmed={isDim(it._k)}
              physics={physics}
              reduced={reduced}
            />
          ))}
          {/* 5 · tarjetas HUD flotantes (banda superior sin colisiones) */}
          {badgeLayout.map(({ item: it, cx, cy }) => (
            <HudBadge
              key={`badge-${it._k}`}
              item={it}
              cx={cx}
              cy={cy}
              dimmed={isDim(it._k)}
              physics={physics}
              reduced={reduced}
            />
          ))}
        </svg>
      </div>
      )}

      {!is3D && needsPan && (
        <p className="mt-0.5 text-center text-[10px] font-medium text-ink-faint">
          ↔ Desliza el diagrama ampliado · Pulsa ⌖ para ajustar
        </p>
      )}
      {caption && (
        <figcaption className="px-2 pb-1.5 pt-1 text-center text-[11px] text-ink-faint">{caption}</figcaption>
      )}
    </figure>
  )
}
