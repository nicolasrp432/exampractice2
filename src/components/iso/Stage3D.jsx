import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { attachRenderPause } from '@/components/three/renderLifecycle'

/* ─────────────────────────────────────────────────────────────────────────────
   Motor 3D interactivo (Three.js) para todas las animaciones de la plataforma.

   Consume EXACTAMENTE el mismo modelo declarativo `items` que `IsometricStage`
   (bloques, arcos curvos, punteros/callouts, ventanas de rango y badges HUD),
   permitiendo alternar al instante entre 2D isométrico y 3D interactivo en los
   56 ejercicios del examen, las 43 funciones de Libft y las trazas reales.

   Estética arquitectónica inspirada en plataformas visuales de algoritmos:
   · Tablero de papel cálido (o pizarra oscura en dark mode) con rejilla fina.
   · Bandeja de memoria biselada bajo cada fila de celdas con etiquetas de pie.
   · Bloques 3D con interpolación suave (posición, altura, elevación y color)
     en 60 fps sin desmontar mallas al cambiar de paso.
   · Arcos parabólicos 3D con partícula viajera y etiqueta flotante nítida.
   · Órbita táctil/ratón con inercia, zoom suave y reencuadre automático.
   ──────────────────────────────────────────────────────────────────────────── */

const CELL_STEP = 1.38
const BLOCK_FOOT = 1.06
const HEIGHT_UNIT = 0.58

const TONE_HEX = {
  light: {
    bg: 0xffffff,
    gridMinor: 0xebeef4,
    gridMajor: 0xd6dce6,
    trayTop: 0xffffff,
    trayRim: 0x181a20,
    edge: 0x262b36,
    base:   { top: 0xffffff, side: 0xe6e9f0, text: '#181a20', pill: '#181a20', pillFg: '#ffffff' },
    ghost:  { top: 0xf4f6fa, side: 0xe4e8f0, text: '#8b93a4', pill: '#e4e8f0', pillFg: '#4b505c' },
    accent: { top: 0x2563eb, side: 0x1d4ed8, text: '#ffffff', pill: '#2563eb', pillFg: '#ffffff' },
    ok:     { top: 0x2fa363, side: 0x217a49, text: '#ffffff', pill: '#2fa363', pillFg: '#ffffff' },
    err:    { top: 0xe05547, side: 0xb03a2e, text: '#ffffff', pill: '#e05547', pillFg: '#ffffff' },
    warn:   { top: 0xe8a027, side: 0xb87812, text: '#ffffff', pill: '#d98a16', pillFg: '#ffffff' },
    info:   { top: 0x3b6ee8, side: 0x2851b8, text: '#ffffff', pill: '#3b6ee8', pillFg: '#ffffff' },
    dim:    { top: 0xf1f3f7, side: 0xe2e6ee, text: '#94a3b8', pill: '#e5e9f0', pillFg: '#64748b' },
  },
  dark: {
    bg: 0x13161c,
    gridMinor: 0x212631,
    gridMajor: 0x2e3545,
    trayTop: 0x1f242f,
    trayRim: 0x0b0e13,
    edge: 0x94a3b8,
    base:   { top: 0x2a303c, side: 0x1f242e, text: '#f1f5f9', pill: '#334155', pillFg: '#f8fafc' },
    ghost:  { top: 0x1e222b, side: 0x171a22, text: '#64748b', pill: '#1e242f', pillFg: '#94a3b8' },
    accent: { top: 0x3b82f6, side: 0x2563eb, text: '#ffffff', pill: '#3b82f6', pillFg: '#ffffff' },
    ok:     { top: 0x39b872, side: 0x26824f, text: '#ffffff', pill: '#2fa363', pillFg: '#ffffff' },
    err:    { top: 0xea6355, side: 0xb84135, text: '#ffffff', pill: '#e05547', pillFg: '#ffffff' },
    warn:   { top: 0xefb042, side: 0xbd831f, text: '#18181b', pill: '#e09a24', pillFg: '#ffffff' },
    info:   { top: 0x5c89f5, side: 0x3861c7, text: '#ffffff', pill: '#4b7bec', pillFg: '#ffffff' },
    dim:    { top: 0x1d2129, side: 0x15181f, text: '#64748b', pill: '#222733', pillFg: '#64748b' },
  },
}

const BADGE_CLASS = {
  base:   'bg-ink text-paper border-paper/40',
  ghost:  'bg-sunk text-ink-soft border-line',
  accent: 'bg-accent text-white border-paper/60',
  ok:     'bg-[#2fa363] text-white border-paper/60',
  err:    'bg-[#e05547] text-white border-paper/60',
  warn:   'bg-[#d98a16] text-white border-paper/60',
  info:   'bg-[#3b6ee8] text-white border-paper/60',
}

function getThemeMode() {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

/** Verifica si WebGL está disponible sin lanzar excepciones. */
export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

/** Genera una textura CanvasTexture nítida para la cara superior o frontal de un bloque. */
function makeFaceTexture(label, bgHex, fgColor, { hatch = false, isGhost = false } = {}) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const bgCss = '#' + bgHex.toString(16).padStart(6, '0')
  ctx.fillStyle = bgCss
  ctx.fillRect(0, 0, size, size)

  // Sutil brillo superior + borde interior biselado
  const grad = ctx.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, 'rgba(255,255,255,0.14)')
  grad.addColorStop(1, 'rgba(0,0,0,0.06)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  if (hatch) {
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 6
    for (let d = -size; d < size * 2; d += 26) {
      ctx.beginPath()
      ctx.moveTo(d, 0)
      ctx.lineTo(d + size, size)
      ctx.stroke()
    }
    ctx.restore()
  }

  ctx.strokeStyle = isGhost ? 'rgba(148,163,184,0.45)' : 'rgba(15,23,42,0.16)'
  ctx.lineWidth = isGhost ? 5 : 4
  if (isGhost) ctx.setLineDash([12, 10])
  ctx.strokeRect(6, 6, size - 12, size - 12)
  ctx.setLineDash([])

  const text = String(label ?? '')
  if (text) {
    const len = text.length
    const fontSize = len <= 1 ? 114 : len === 2 ? 96 : len <= 4 ? 70 : len <= 7 ? 48 : 36
    ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
    ctx.fillStyle = fgColor
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const clipped = len > 11 ? text.slice(0, 10) + '…' : text
    ctx.fillText(clipped, size / 2, size / 2 + 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Genera un sprite tipo pastilla redondeada nítido (para punteros, pies y etiquetas de arco). */
function makePillSprite(text, bgCss, fgCss, { scale = 1, borderCss = 'rgba(255,255,255,0.92)' } = {}) {
  const str = String(text ?? '')
  const fontSize = 36
  const padX = 28
  const height = 74

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
  const textW = Math.ceil(ctx.measureText(str).width)
  const width = Math.max(96, textW + padX * 2)

  canvas.width = width
  canvas.height = height

  // Re-establecer fuente tras redimensionar canvas
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
  const r = 18
  const m = 4
  const w = width - m * 2
  const h = height - m * 2

  ctx.beginPath()
  ctx.moveTo(m + r, m)
  ctx.lineTo(m + w - r, m)
  ctx.quadraticCurveTo(m + w, m, m + w, m + r)
  ctx.lineTo(m + w, m + h - r)
  ctx.quadraticCurveTo(m + w, m + h, m + w - r, m + h)
  ctx.lineTo(m + r, m + h)
  ctx.quadraticCurveTo(m, m + h, m, m + h - r)
  ctx.lineTo(m, m + r)
  ctx.quadraticCurveTo(m, m, m + r, m)
  ctx.closePath()

  ctx.fillStyle = bgCss
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = borderCss
  ctx.stroke()

  ctx.fillStyle = fgCss
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(str, width / 2, height / 2 + 1)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  const aspect = width / height
  const hWorld = 0.42 * scale
  sprite.scale.set(hWorld * aspect, hWorld, 1)
  sprite.renderOrder = 30
  return { sprite, texture: tex, material: mat }
}

/** Genera una textura para el borde frontal oscuro de una bandeja de memoria o pedestal. */
function makeRimTexture(rimLabels, spanWorld, bgHex, accentCss = '#2563eb') {
  const wPx = Math.max(512, Math.min(2048, Math.round(spanWorld * 140)))
  const hPx = 96
  const canvas = document.createElement('canvas')
  canvas.width = wPx
  canvas.height = hPx
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#' + bgHex.toString(16).padStart(6, '0')
  ctx.fillRect(0, 0, wPx, hPx)

  // Sutil línea terracota en el borde superior
  ctx.fillStyle = accentCss
  ctx.fillRect(0, 0, wPx, 5)

  ctx.font = '700 40px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  ctx.fillStyle = '#f8fafc'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (const r of rimLabels) {
    const px = r.u * wPx
    ctx.fillText(String(r.text), px, hPx * 0.56)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Genera una textura para un título único centrado en el pedestal de la pila. */
function makePedestalTitleTexture(title, bgHex) {
  const wPx = 512
  const hPx = 96
  const canvas = document.createElement('canvas')
  canvas.width = wPx
  canvas.height = hPx
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#' + bgHex.toString(16).padStart(6, '0')
  ctx.fillRect(0, 0, wPx, hPx)
  ctx.fillStyle = '#2563eb'
  ctx.fillRect(0, 0, wPx, 6)
  ctx.font = '700 34px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(title || ''), wPx / 2, hPx * 0.56)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Crea un grupo de cuadrícula arquitectónica limpia en el suelo. */
function buildFloorGrid(pal) {
  const group = new THREE.Group()
  const minor = new THREE.GridHelper(64, 64, pal.gridMinor, pal.gridMinor)
  minor.position.y = -0.02
  minor.material.transparent = true
  minor.material.opacity = 0.65
  group.add(minor)

  const major = new THREE.GridHelper(64, 16, pal.gridMajor, pal.gridMajor)
  major.position.y = -0.015
  major.material.transparent = true
  major.material.opacity = 0.72
  group.add(major)

  return group
}

function disposeObject3D(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose()
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material]
      mats.forEach((m) => {
        if (m.map) m.map.dispose()
        m.dispose()
      })
    }
  })
}

function toneOf(pal, tone, dimmed) {
  if (dimmed) return pal.dim
  return pal[tone] || pal.base
}

const Stage3D = forwardRef(function Stage3D(
  {
    items = [],
    focus = null,
    height = 360,
    compact = false,
    reduced = false,
    onWebGLError = null,
  },
  ref
) {
  const containerRef = useRef(null)
  const [theme, setTheme] = useState(getThemeMode)

  // Observar cambios de tema claro/oscuro en <html data-theme="...">
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return
    const obs = new MutationObserver(() => setTheme(getThemeMode()))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])

  const focusSet = useMemo(() => {
    if (!focus) return null
    return focus instanceof Set ? focus : new Set(focus)
  }, [focus])

  const parsed = useMemo(() => {
    const blocks = []
    const stackBases = []
    const edges = []
    const windows = []
    const arcs = []
    const callouts = []
    const badges = []
    items.forEach((it, i) => {
      const _k = it.key ?? `${it.type || 'b'}${i}`
      const copy = { ...it, _k }
      if (it.type === 'badge') badges.push(copy)
      else if (it.type === 'stackBase') stackBases.push(copy)
      else if (it.type === 'edge') edges.push(copy)
      else if (it.type === 'window') windows.push(copy)
      else if (it.type === 'arc') arcs.push(copy)
      else if (it.type === 'callout') callouts.push(copy)
      else blocks.push(copy)
    })
    return { blocks, stackBases, edges, windows, arcs, callouts, badges }
  }, [items])

  // Referencias mutables del motor Three.js
  const engineRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    floorGroup: null,
    trayGroup: null,
    windowGroup: null,
    arcGroup: null,
    blocksMap: new Map(),     // key -> { group, mesh, edges, pipsGroup, subSprite, targetPos, targetH, targetLift, targetScale, sig }
    calloutsMap: new Map(),   // key -> { group, pin, dot, pill, targetPos, sig }
    arcOrbs: [],              // { orb, curve, speed, offset }
    // Cámara esférica con inercia
    azimuth: Math.PI / 4,
    polar: 1.02,              // ~58° desde el cenit: vista 3D isométrica limpia
    distance: 11,
    targetAzimuth: Math.PI / 4,
    targetPolar: 1.02,
    targetDistance: 11,
    baseDistance: 11,
    lookAt: new THREE.Vector3(0, 0.4, 0),
    targetLookAt: new THREE.Vector3(0, 0.4, 0),
    userZoomMul: 1,
    isTopView: false,
    rafId: 0,
    clock: new THREE.Clock(),
  })

  // Controles expuestos para la barra flotante de IsometricStage
  useImperativeHandle(ref, () => ({
    zoomIn() {
      const e = engineRef.current
      e.userZoomMul = Math.max(0.55, e.userZoomMul * 0.84)
      e.targetDistance = e.baseDistance * e.userZoomMul
    },
    zoomOut() {
      const e = engineRef.current
      e.userZoomMul = Math.min(2.1, e.userZoomMul * 1.18)
      e.targetDistance = e.baseDistance * e.userZoomMul
    },
    rotateLeft() {
      const e = engineRef.current
      e.targetAzimuth -= Math.PI / 4
    },
    rotateRight() {
      const e = engineRef.current
      e.targetAzimuth += Math.PI / 4
    },
    toggleTopView() {
      const e = engineRef.current
      e.isTopView = !e.isTopView
      e.targetPolar = e.isTopView ? 0.24 : 1.02
    },
    resetView() {
      const e = engineRef.current
      e.targetAzimuth = Math.PI / 4
      e.targetPolar = 1.02
      e.isTopView = false
      e.userZoomMul = 1
      e.targetDistance = e.baseDistance
    },
  }), [])

  // 1. Inicialización única de la escena WebGL + controles de órbita + bucle 60 fps
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      onWebGLError?.()
      return
    }

    const pal = TONE_HEX[getThemeMode()]
    const width = container.clientWidth || 640
    const hPx = container.clientHeight || height

    renderer.setSize(width, hPx)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04

    container.innerHTML = ''
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.cursor = 'grab'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(pal.bg)
    scene.fog = new THREE.Fog(pal.bg, 26, 60)

    const camera = new THREE.PerspectiveCamera(34, width / hPx, 0.1, 140)

    // Iluminación de estudio limpia (cálida, alto contraste legible en caras 3D)
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8cfc2, 0.92)
    hemi.position.set(0, 18, 0)
    scene.add(hemi)

    const dir = new THREE.DirectionalLight(0xfffcf5, 0.98)
    dir.position.set(10, 18, 12)
    dir.castShadow = true
    dir.shadow.mapSize.width = 1024
    dir.shadow.mapSize.height = 1024
    dir.shadow.camera.near = 2
    dir.shadow.camera.far = 48
    const d = 16
    dir.shadow.camera.left = -d
    dir.shadow.camera.right = d
    dir.shadow.camera.top = d
    dir.shadow.camera.bottom = -d
    dir.shadow.bias = -0.0005
    scene.add(dir)

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.32)
    fill.position.set(-10, 8, -8)
    scene.add(fill)

    // Plano receptor de sombras suaves
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.ShadowMaterial({ opacity: getThemeMode() === 'dark' ? 0.28 : 0.1 })
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -0.005
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    const floorGroup = buildFloorGrid(pal)
    scene.add(floorGroup)

    const stackBaseGroup = new THREE.Group()
    const trayGroup = new THREE.Group()
    const windowGroup = new THREE.Group()
    const edgeGroup = new THREE.Group()
    const arcGroup = new THREE.Group()
    scene.add(stackBaseGroup, trayGroup, windowGroup, edgeGroup, arcGroup)

    const eng = engineRef.current
    eng.scene = scene
    eng.camera = camera
    eng.renderer = renderer
    eng.floorGroup = floorGroup
    eng.stackBaseGroup = stackBaseGroup
    eng.trayGroup = trayGroup
    eng.windowGroup = windowGroup
    eng.edgeGroup = edgeGroup
    eng.arcGroup = arcGroup
    eng.shadowPlane = shadowPlane
    eng.blocksMap = new Map()
    eng.calloutsMap = new Map()
    eng.arcOrbs = []

    // Interacción: arrastrar para orbitar + pinch táctil con 2 dedos + rueda para zoom
    let dragging = false
    let lastX = 0
    let lastY = 0
    const activePtrs = new Map()
    let lastPinchDist = 0
    const canvas = renderer.domElement

    const onPointerDown = (ev) => {
      activePtrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
      if (activePtrs.size === 1) {
        dragging = true
        lastX = ev.clientX
        lastY = ev.clientY
        canvas.style.cursor = 'grabbing'
      } else if (activePtrs.size === 2) {
        dragging = false
        const [a, b] = [...activePtrs.values()]
        lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y)
      }
      canvas.setPointerCapture?.(ev.pointerId)
    }
    const onPointerMove = (ev) => {
      if (activePtrs.has(ev.pointerId)) {
        activePtrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
      }
      if (activePtrs.size === 2) {
        const [a, b] = [...activePtrs.values()]
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (lastPinchDist > 0 && dist > 0) {
          const factor = lastPinchDist / dist
          eng.userZoomMul = Math.max(0.55, Math.min(2.1, eng.userZoomMul * factor))
          eng.targetDistance = eng.baseDistance * eng.userZoomMul
        }
        lastPinchDist = dist
        return
      }
      if (!dragging) return
      const dx = ev.clientX - lastX
      const dy = ev.clientY - lastY
      lastX = ev.clientX
      lastY = ev.clientY
      eng.targetAzimuth -= dx * 0.0075
      eng.targetPolar = Math.max(0.22, Math.min(1.42, eng.targetPolar - dy * 0.006))
      eng.isTopView = eng.targetPolar < 0.35
    }
    const onPointerUp = (ev) => {
      activePtrs.delete(ev.pointerId)
      if (activePtrs.size < 2) lastPinchDist = 0
      if (activePtrs.size === 0) {
        dragging = false
        canvas.style.cursor = 'grab'
      }
      canvas.releasePointerCapture?.(ev.pointerId)
    }
    const onWheel = (ev) => {
      if (!ev.ctrlKey && Math.abs(ev.deltaY) < 4) return
      ev.preventDefault()
      const factor = ev.deltaY > 0 ? 1.07 : 0.93
      eng.userZoomMul = Math.max(0.55, Math.min(2.1, eng.userZoomMul * factor))
      eng.targetDistance = eng.baseDistance * eng.userZoomMul
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('wheel', onWheel, { passive: false })

    // ResizeObserver
    let ro = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect
        if (!rect || rect.width < 10 || rect.height < 10) return
        camera.aspect = rect.width / rect.height
        camera.updateProjectionMatrix()
        renderer.setSize(rect.width, rect.height)
      })
      ro.observe(container)
    }

    // Bucle de animación 60 fps con interpolación suave (pausa automática fuera de vista)
    let disposed = false
    const lifecycle = attachRenderPause(container, {
      onResume: () => {
        if (!disposed) {
          eng.clock.getDelta()
          if (!eng.rafId) eng.rafId = requestAnimationFrame(animate)
        }
      },
    })

    const animate = () => {
      eng.rafId = 0
      if (disposed || !lifecycle.isActive()) return
      eng.rafId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, eng.clock.getDelta())
      const t = eng.clock.elapsedTime
      const lerpFactor = reduced ? 1 : 1 - Math.exp(-10.5 * dt)
      const camLerp = reduced ? 1 : 1 - Math.exp(-7.5 * dt)

      // Cámara esférica suave
      eng.azimuth += (eng.targetAzimuth - eng.azimuth) * camLerp
      eng.polar += (eng.targetPolar - eng.polar) * camLerp
      eng.distance += (eng.targetDistance - eng.distance) * camLerp
      eng.lookAt.lerp(eng.targetLookAt, camLerp)

      const sinP = Math.sin(eng.polar)
      camera.position.set(
        eng.lookAt.x + eng.distance * sinP * Math.sin(eng.azimuth),
        eng.lookAt.y + eng.distance * Math.cos(eng.polar),
        eng.lookAt.z + eng.distance * sinP * Math.cos(eng.azimuth)
      )
      camera.lookAt(eng.lookAt)

      // Bloques: deslizar posición, altura, elevación activa y pulso respiratorio
      for (const entry of eng.blocksMap.values()) {
        const bob = entry.active && !reduced ? Math.sin(t * 2.6 + entry.phase) * 0.045 : 0
        const goalY = entry.targetPos.y + entry.targetLift + bob
        entry.group.position.x += (entry.targetPos.x - entry.group.position.x) * lerpFactor
        entry.group.position.z += (entry.targetPos.z - entry.group.position.z) * lerpFactor
        entry.group.position.y += (goalY - entry.group.position.y) * lerpFactor

        const curSY = entry.group.scale.y
        const nextSY = curSY + (entry.targetScaleY - curSY) * lerpFactor
        entry.group.scale.set(
          entry.group.scale.x + (1 - entry.group.scale.x) * lerpFactor,
          nextSY,
          entry.group.scale.z + (1 - entry.group.scale.z) * lerpFactor
        )
      }

      // Punteros / callouts deslizándose suavemente entre celdas
      for (const c of eng.calloutsMap.values()) {
        const floatY = !reduced ? Math.sin(t * 2.2 + c.phase) * 0.03 : 0
        c.group.position.x += (c.targetPos.x - c.group.position.x) * lerpFactor
        c.group.position.z += (c.targetPos.z - c.group.position.z) * lerpFactor
        c.group.position.y += (c.targetPos.y + floatY - c.group.position.y) * lerpFactor
      }

      // Orbes viajeros a lo largo de los arcos curvos 3D
      if (!reduced) {
        for (const item of eng.arcOrbs) {
          const u = (t * item.speed + item.offset) % 1
          const pos = item.curve.getPoint(u)
          item.orb.position.copy(pos)
        }
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      lifecycle.dispose()
      cancelAnimationFrame(eng.rafId)
      ro?.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      disposeObject3D(scene)
      renderer.dispose()
      eng.blocksMap.clear()
      eng.calloutsMap.clear()
      eng.arcOrbs = []
    }
  }, [height, onWebGLError, reduced])

  // 2. Actualizar tema claro/oscuro en el fondo y rejilla
  useEffect(() => {
    const eng = engineRef.current
    if (!eng.scene) return
    const pal = TONE_HEX[theme]
    eng.scene.background = new THREE.Color(pal.bg)
    eng.scene.fog = new THREE.Fog(pal.bg, 26, 60)
    if (eng.shadowPlane) {
      eng.shadowPlane.material.opacity = theme === 'dark' ? 0.28 : 0.1
    }
    if (eng.floorGroup) {
      eng.scene.remove(eng.floorGroup)
      disposeObject3D(eng.floorGroup)
      eng.floorGroup = buildFloorGrid(pal)
      eng.scene.add(eng.floorGroup)
    }
  }, [theme])

  // 3. Sincronizar los `items` del paso actual con las mallas 3D (con preservación por clave!)
  useEffect(() => {
    const eng = engineRef.current
    if (!eng.scene) return
    const pal = TONE_HEX[theme]
    const isDim = (key) => focusSet !== null && !focusSet.has(key)

    // ── A. Bloques 3D ────────────────────────────────────────────────────────
    const seenBlocks = new Set()
    const rowsByY = new Map()

    parsed.blocks.forEach((it, idx) => {
      seenBlocks.add(it._k)
      const x = (it.x ?? 0) * CELL_STEP
      const z = (it.y ?? 0) * CELL_STEP
      const baseY = (it.z ?? 0) * HEIGHT_UNIT
      const isFlat = Boolean(it.flat)
      const h = isFlat ? 0.05 : Math.max(0.45, (it.h ?? 1) * HEIGHT_UNIT)
      const dimmed = isDim(it._k)
      const tone = it.tone || 'base'
      const isGhost = tone === 'ghost'
      const active = !dimmed && !isFlat && (tone === 'accent' || Boolean(it.hatch))
      const lift = dimmed || isFlat
        ? 0
        : active
        ? 0.28
        : tone === 'err' || tone === 'warn'
        ? 0.16
        : 0

      // Agrupar filas en y (z===0 y !noTray) para dibujar la bandeja de memoria debajo
      if ((it.z ?? 0) === 0 && !it.noTray) {
        const rowKey = Math.round((it.y ?? 0) * 10)
        if (!rowsByY.has(rowKey)) rowsByY.set(rowKey, { y: it.y ?? 0, minX: it.x ?? 0, maxX: it.x ?? 0, count: 0, rims: [] })
        const rowInfo = rowsByY.get(rowKey)
        rowInfo.minX = Math.min(rowInfo.minX, it.x ?? 0)
        rowInfo.maxX = Math.max(rowInfo.maxX, it.x ?? 0)
        rowInfo.count += 1
        if (it.rim !== undefined && it.rim !== null && it.rim !== '') {
          rowInfo.rims.push({ x: it.x ?? 0, text: String(it.rim) })
        }
      }

      const tPal = toneOf(pal, tone, dimmed)
      const sig = `${it.label ?? ''}|${tone}|${dimmed}|${Boolean(it.hatch)}|${isFlat}|${Boolean(it.hideLabel)}|${h.toFixed(2)}|${it.pips || 0}|${it.sub ?? ''}|${theme}`
      let entry = eng.blocksMap.get(it._k)

      if (!entry) {
        const group = new THREE.Group()
        group.position.set(x, baseY, z)
        group.scale.set(0.85, 0.08, 0.85)
        eng.scene.add(group)
        entry = {
          group,
          mesh: null,
          edges: null,
          pipsGroup: null,
          subSprite: null,
          targetPos: new THREE.Vector3(x, baseY, z),
          targetLift: lift,
          targetScaleY: 1,
          active,
          phase: idx * 0.45,
          sig: '',
        }
        eng.blocksMap.set(it._k, entry)
      }

      entry.targetPos.set(x, baseY, z)
      entry.targetLift = lift
      entry.active = active

      if (entry.sig !== sig) {
        entry.sig = sig
        while (entry.group.children.length > 0) {
          const ch = entry.group.children[0]
          entry.group.remove(ch)
          disposeObject3D(ch)
        }

        if (isFlat) {
          // Casilla vacía / bit 0 rebajada sobre la bandeja (estilo referencia)
          const padGeo = new THREE.BoxGeometry(BLOCK_FOOT * 0.9, 0.045, BLOCK_FOOT * 0.9)
          const padMat = new THREE.MeshStandardMaterial({
            color: tone === 'accent' ? pal.accent.top : pal.ghost.top,
            roughness: 0.7,
            transparent: true,
            opacity: tone === 'accent' ? 0.22 : 0.75,
          })
          const pad = new THREE.Mesh(padGeo, padMat)
          pad.position.y = 0.165
          pad.receiveShadow = true
          entry.group.add(pad)

          const rimOutline = new THREE.LineSegments(
            new THREE.EdgesGeometry(padGeo),
            new THREE.LineBasicMaterial({
              color: tone === 'accent' ? pal.accent.top : 0xd9614a,
              transparent: true,
              opacity: dimmed ? 0.25 : 0.55,
            })
          )
          rimOutline.position.copy(pad.position)
          entry.group.add(rimOutline)
        } else {
        const geo = new THREE.BoxGeometry(BLOCK_FOOT, h, BLOCK_FOOT)
        const topTex = makeFaceTexture(it.hideLabel ? '' : it.label, tPal.top, tPal.text, {
          hatch: Boolean(it.hatch) && !dimmed,
          isGhost,
        })
        const sideTex = h >= HEIGHT_UNIT * 1.4 || (it.z ?? 0) > 0
          ? makeFaceTexture(it.hideLabel ? '' : it.label, tPal.side, tPal.text, { isGhost })
          : null

        const sideMat = new THREE.MeshStandardMaterial({
          color: sideTex ? 0xffffff : tPal.side,
          map: sideTex,
          roughness: 0.55,
          metalness: 0.04,
          transparent: isGhost,
          opacity: isGhost ? 0.36 : 1,
        })
        const topMat = new THREE.MeshStandardMaterial({
          map: topTex,
          roughness: 0.42,
          metalness: 0.04,
          transparent: isGhost,
          opacity: isGhost ? 0.45 : 1,
        })
        const bottomMat = new THREE.MeshStandardMaterial({
          color: tPal.side,
          roughness: 0.7,
          transparent: isGhost,
          opacity: isGhost ? 0.3 : 1,
        })

        // Materiales por cara: +x, -x, +y (top), -y (bottom), +z (front), -z
        const mats = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat]
        const mesh = new THREE.Mesh(geo, mats)
        mesh.position.y = h / 2 + 0.14 // descansa sobre la bandeja de memoria
        mesh.castShadow = !isGhost
        mesh.receiveShadow = true
        entry.group.add(mesh)

        // Aristas arquitectónicas sutiles
        const edgeGeo = new THREE.EdgesGeometry(geo)
        const edgeMat = new THREE.LineBasicMaterial({
          color: active ? tPal.top : pal.edge,
          transparent: true,
          opacity: isGhost ? 0.25 : active ? 0.65 : 0.24,
        })
        const edges = new THREE.LineSegments(edgeGeo, edgeMat)
        edges.position.copy(mesh.position)
        entry.group.add(edges)

        // Halo inferior luminoso en la celda activa
        if (active && !isGhost) {
          const ringGeo = new THREE.RingGeometry(BLOCK_FOOT * 0.56, BLOCK_FOOT * 0.68, 4)
          ringGeo.rotateX(-Math.PI / 2)
          ringGeo.rotateY(Math.PI / 4)
          const ringMat = new THREE.MeshBasicMaterial({
            color: tPal.top,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
          })
          const ring = new THREE.Mesh(ringGeo, ringMat)
          ring.position.y = 0.145
          entry.group.add(ring)
        }

        // Pips 3D (cubitos apilados encima cuando `pips > 0`)
        if (it.pips > 0) {
          const pipsGroup = new THREE.Group()
          if (it.pips > 9) {
            const { sprite } = makePillSprite(`×${it.pips}`, tPal.pill, tPal.pillFg, { scale: 0.85 })
            sprite.position.set(0, h + 0.46, 0)
            pipsGroup.add(sprite)
          } else {
            const cols = Math.min(3, it.pips)
            const rows = Math.ceil(it.pips / cols)
            const pipGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2)
            const pipMat = new THREE.MeshStandardMaterial({
              color: dimmed ? pal.dim.top : tPal.top,
              roughness: 0.35,
            })
            let k = 0
            for (let r = 0; r < rows && k < it.pips; r++) {
              for (let c = 0; c < cols && k < it.pips; c++, k++) {
                const pm = new THREE.Mesh(pipGeo, pipMat)
                pm.position.set(
                  (c - (cols - 1) / 2) * 0.26,
                  h + 0.28,
                  (r - (rows - 1) / 2) * 0.26
                )
                pm.castShadow = true
                pipsGroup.add(pm)
              }
            }
          }
          entry.group.add(pipsGroup)
        }
        }

        // Sub-etiqueta en el borde frontal de la celda (ej. índice, dirección o bit)
        if (it.sub !== undefined && it.sub !== null && String(it.sub).trim() !== '') {
          const subBg = theme === 'dark' ? '#1e2430' : '#1e293b'
          const subFg = dimmed ? '#94a3b8' : '#f8fafc'
          const { sprite } = makePillSprite(String(it.sub), subBg, subFg, {
            scale: 0.72,
            borderCss: theme === 'dark' ? 'rgba(148,163,184,0.35)' : 'rgba(255,255,255,0.85)',
          })
          const dx = (it.subCell?.dx ?? 0) * CELL_STEP
          const dz = (it.subCell?.dy ?? 0.72) * CELL_STEP
          sprite.position.set(dx, 0.16, dz)
          entry.group.add(sprite)
        }
      }
    })

    // Eliminar bloques que ya no están en este paso
    for (const [key, entry] of eng.blocksMap.entries()) {
      if (!seenBlocks.has(key)) {
        eng.scene.remove(entry.group)
        disposeObject3D(entry.group)
        eng.blocksMap.delete(key)
      }
    }

    // ── B0. Pedestales de Pila de Llamadas (Recursión / Pilas) ───────────────
    while (eng.stackBaseGroup.children.length > 0) {
      const ch = eng.stackBaseGroup.children[0]
      eng.stackBaseGroup.remove(ch)
      disposeObject3D(ch)
    }
    for (const sb of parsed.stackBases) {
      const wx = (sb.x ?? 0) * CELL_STEP
      const wz = (sb.y ?? 0) * CELL_STEP
      const size = BLOCK_FOOT * 2.25
      const skirtH = 0.26
      const titleTex = makePedestalTitleTexture(sb.title || 'PILA DE LLAMADAS', pal.trayRim)
      const rimPlain = new THREE.MeshStandardMaterial({ color: pal.trayRim, roughness: 0.48 })
      const rimFront = new THREE.MeshStandardMaterial({ map: titleTex, roughness: 0.45 })
      const rimTop = new THREE.MeshStandardMaterial({ color: pal.trayTop, roughness: 0.4 })
      const rimMesh = new THREE.Mesh(
        new THREE.BoxGeometry(size, skirtH, size),
        [rimPlain, rimPlain, rimTop, rimPlain, rimFront, rimPlain]
      )
      rimMesh.position.set(wx, skirtH / 2, wz)
      rimMesh.castShadow = true
      rimMesh.receiveShadow = true
      eng.stackBaseGroup.add(rimMesh)

      const accentBorder = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(size * 0.9, 0.02, size * 0.9)),
        new THREE.LineBasicMaterial({ color: pal.accent.top, transparent: true, opacity: 0.65 })
      )
      accentBorder.position.set(wx, skirtH + 0.01, wz)
      eng.stackBaseGroup.add(accentBorder)

      if (sb.capacity > 0) {
        const cageH = sb.capacity * HEIGHT_UNIT + 0.14
        const cageGeo = new THREE.BoxGeometry(BLOCK_FOOT + 0.18, cageH, BLOCK_FOOT + 0.18)
        const cageLines = new THREE.LineSegments(
          new THREE.EdgesGeometry(cageGeo),
          new THREE.LineBasicMaterial({ color: pal.edge, transparent: true, opacity: 0.45 })
        )
        cageLines.position.set(wx, skirtH + cageH / 2, wz)
        eng.stackBaseGroup.add(cageLines)

        if (sb.capacityLabel) {
          const { sprite } = makePillSprite(sb.capacityLabel, '#1e293b', '#ffffff', { scale: 0.8 })
          sprite.position.set(wx - BLOCK_FOOT * 1.45, skirtH + cageH * 0.9, wz)
          eng.stackBaseGroup.add(sprite)
        }
      }
    }

    // ── B. Bandejas arquitectónicas de memoria bajo cada fila (estilo referencia) ──
    while (eng.trayGroup.children.length > 0) {
      const ch = eng.trayGroup.children[0]
      eng.trayGroup.remove(ch)
      disposeObject3D(ch)
    }

    for (const row of rowsByY.values()) {
      if (row.count < 2 && row.rims.length === 0) continue
      const spanX = (row.maxX - row.minX) * CELL_STEP + BLOCK_FOOT + 0.62
      const centerX = ((row.minX + row.maxX) / 2) * CELL_STEP
      const centerZ = row.y * CELL_STEP
      const depthZ = BLOCK_FOOT + 0.56
      const hasRims = row.rims.length > 0
      const rimH = hasRims ? 0.2 : 0.1

      const rimGeo = new THREE.BoxGeometry(spanX + 0.08, rimH, depthZ + 0.08)
      const rimPlain = new THREE.MeshStandardMaterial({
        color: pal.trayRim,
        roughness: 0.5,
        metalness: 0.1,
      })
      let rimMats = rimPlain
      if (hasRims) {
        const mapped = row.rims.map((rm) => ({
          text: rm.text,
          u: ((rm.x * CELL_STEP - (centerX - (spanX + 0.08) / 2)) / (spanX + 0.08)),
        }))
        const frontTex = makeRimTexture(mapped, spanX + 0.08, pal.trayRim)
        const rimFront = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.45 })
        rimMats = [rimPlain, rimPlain, rimPlain, rimPlain, rimFront, rimPlain]
      }

      const rim = new THREE.Mesh(rimGeo, rimMats)
      rim.position.set(centerX, rimH / 2, centerZ)
      rim.receiveShadow = true
      rim.castShadow = true
      eng.trayGroup.add(rim)

      // Plataforma blanca/marfil superior
      const deckGeo = new THREE.BoxGeometry(spanX, 0.055, depthZ)
      const deckMat = new THREE.MeshStandardMaterial({
        color: pal.trayTop,
        roughness: 0.4,
        metalness: 0.02,
      })
      const deck = new THREE.Mesh(deckGeo, deckMat)
      deck.position.set(centerX, rimH + 0.015, centerZ)
      deck.receiveShadow = true
      eng.trayGroup.add(deck)
    }

    // ── C. Ventanas de rango (rangeWindow) ───────────────────────────────────
    while (eng.windowGroup.children.length > 0) {
      const ch = eng.windowGroup.children[0]
      eng.windowGroup.remove(ch)
      disposeObject3D(ch)
    }

    for (const w of parsed.windows) {
      const dimmed = isDim(w._k)
      const tPal = toneOf(pal, w.tone || 'accent', dimmed)
      const x0 = (w.x0 ?? 0) * CELL_STEP
      const x1 = (w.x1 ?? 0) * CELL_STEP
      const z = (w.y ?? 0) * CELL_STEP
      const span = Math.abs(x1 - x0) + BLOCK_FOOT + 0.34
      const depth = BLOCK_FOOT + 0.34
      const cx = (x0 + x1) / 2

      const plateGeo = new THREE.PlaneGeometry(span, depth)
      plateGeo.rotateX(-Math.PI / 2)
      const plateMat = new THREE.MeshBasicMaterial({
        color: tPal.top,
        transparent: true,
        opacity: dimmed ? 0.06 : 0.18,
        side: THREE.DoubleSide,
      })
      const plate = new THREE.Mesh(plateGeo, plateMat)
      plate.position.set(cx, 0.155, z)
      eng.windowGroup.add(plate)

      const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(span, 0.02, depth))
      const borderMat = new THREE.LineBasicMaterial({
        color: tPal.top,
        transparent: true,
        opacity: dimmed ? 0.25 : 0.85,
      })
      const border = new THREE.LineSegments(borderGeo, borderMat)
      border.position.set(cx, 0.165, z)
      eng.windowGroup.add(border)

      if (w.text) {
        const { sprite } = makePillSprite(w.text, tPal.pill, tPal.pillFg, { scale: 0.78 })
        sprite.position.set(cx, 0.38, z + depth * 0.58)
        eng.windowGroup.add(sprite)
      }
    }

    // ── C5. Aristas rectas dirigidas / ponderadas (grafos, árboles, punteros) ─
    while (eng.edgeGroup.children.length > 0) {
      const ch = eng.edgeGroup.children[0]
      eng.edgeGroup.remove(ch)
      disposeObject3D(ch)
    }

    parsed.edges.forEach((ed) => {
      const dimmed = isDim(ed._k)
      const tone = ed.tone || 'base'
      const tPal = toneOf(pal, tone, dimmed)
      const colorHex = tone === 'base' ? pal.edge : tPal.top
      const p1 = new THREE.Vector3(
        (ed.from?.x ?? 0) * CELL_STEP,
        Math.max(0.45, (ed.from?.z ?? 1) * HEIGHT_UNIT) + 0.16,
        (ed.from?.y ?? 0) * CELL_STEP
      )
      const p2 = new THREE.Vector3(
        (ed.to?.x ?? 0) * CELL_STEP,
        Math.max(0.45, (ed.to?.z ?? 1) * HEIGHT_UNIT) + 0.16,
        (ed.to?.y ?? 0) * CELL_STEP
      )
      const dir = new THREE.Vector3().subVectors(p2, p1)
      const len = dir.length()
      if (len < 0.05) return
      const unit = dir.clone().normalize()
      const inset = Math.min(len * 0.25, 0.62)
      const start = p1.clone().addScaledVector(unit, inset)
      const end = p2.clone().addScaledVector(unit, -inset)
      const segLen = Math.max(0.1, start.distanceTo(end))

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, segLen, 10),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, transparent: dimmed, opacity: dimmed ? 0.35 : 0.95 })
      )
      shaft.position.copy(start).lerp(end, 0.5)
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit)
      eng.edgeGroup.add(shaft)

      const addHead = (pos, vec) => {
        const head = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.26, 12),
          new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
        )
        head.position.copy(pos)
        head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec)
        eng.edgeGroup.add(head)
      }
      addHead(end, unit)
      if (ed.bidi) addHead(start, unit.clone().negate())

      if (ed.text) {
        const pillBg = tone === 'base' ? (theme === 'dark' ? '#1e2430' : '#f1f3f6') : tPal.pill
        const pillFg = tone === 'base' ? (theme === 'dark' ? '#f8fafc' : '#1e293b') : tPal.pillFg
        const { sprite } = makePillSprite(ed.text, pillBg, pillFg, { scale: 0.86 })
        const mid = start.clone().lerp(end, 0.5)
        sprite.position.set(mid.x, mid.y + 0.3, mid.z)
        eng.edgeGroup.add(sprite)
      }
    })

    // ── D. Arcos curvos 3D con partícula viajera ─────────────────────────────
    while (eng.arcGroup.children.length > 0) {
      const ch = eng.arcGroup.children[0]
      eng.arcGroup.remove(ch)
      disposeObject3D(ch)
    }
    eng.arcOrbs = []

    parsed.arcs.forEach((a, idx) => {
      const dimmed = isDim(a._k)
      const tPal = toneOf(pal, a.tone || 'accent', dimmed)
      const fromH = Math.max(0.45, (a.from?.z ?? 1) * HEIGHT_UNIT)
      const toH = Math.max(0.45, (a.to?.z ?? 1) * HEIGHT_UNIT)
      const p1 = new THREE.Vector3((a.from?.x ?? 0) * CELL_STEP, fromH + 0.24, (a.from?.y ?? 0) * CELL_STEP)
      const p2 = new THREE.Vector3((a.to?.x ?? 0) * CELL_STEP, toH + 0.24, (a.to?.y ?? 0) * CELL_STEP)

      const dist = p1.distanceTo(p2)
      const liftH = Math.max(1.1, Math.min(2.6, 0.95 + dist * 0.28))
      const mid = new THREE.Vector3(
        (p1.x + p2.x) / 2,
        Math.max(p1.y, p2.y) + liftH,
        (p1.z + p2.z) / 2
      )
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2)

      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.042, 8, false)
      const tubeMat = new THREE.MeshStandardMaterial({
        color: tPal.top,
        emissive: tPal.top,
        emissiveIntensity: dimmed ? 0.05 : 0.22,
        roughness: 0.3,
        transparent: dimmed,
        opacity: dimmed ? 0.35 : 0.96,
      })
      const tube = new THREE.Mesh(tubeGeo, tubeMat)
      eng.arcGroup.add(tube)

      // Punta de flecha al final
      const addCone = (uPos, dirSign) => {
        const pt = curve.getPoint(uPos)
        const tan = curve.getTangent(uPos).normalize().multiplyScalar(dirSign)
        const coneGeo = new THREE.ConeGeometry(0.11, 0.28, 12)
        const coneMat = new THREE.MeshStandardMaterial({
          color: tPal.top,
          roughness: 0.3,
        })
        const cone = new THREE.Mesh(coneGeo, coneMat)
        cone.position.copy(pt)
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan)
        eng.arcGroup.add(cone)
      }
      addCone(0.98, 1)
      if (a.bidi) addCone(0.02, -1)

      // Esfera luminosa viajando por el arco
      if (!dimmed) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        )
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 14, 14),
          new THREE.MeshBasicMaterial({ color: tPal.top, transparent: true, opacity: 0.45 })
        )
        orb.add(halo)
        orb.position.copy(p1)
        eng.arcGroup.add(orb)
        eng.arcOrbs.push({ orb, curve, speed: 0.55, offset: idx * 0.27 })
      }

      // Etiqueta flotante en la cúspide del arco
      if (a.text) {
        const apex = curve.getPoint(0.5)
        const { sprite } = makePillSprite(a.text, tPal.pill, tPal.pillFg, { scale: 0.88 })
        sprite.position.set(apex.x, apex.y + 0.34, apex.z)
        eng.arcGroup.add(sprite)
      }
    })

    // ── E. Punteros y callouts deslizantes 3D ────────────────────────────────
    const seenCallouts = new Set()
    parsed.callouts.forEach((c, idx) => {
      seenCallouts.add(c._k)
      const dimmed = isDim(c._k)
      const tPal = toneOf(pal, c.tone || 'accent', dimmed)
      const bx = (c.x ?? 0) * CELL_STEP
      const bz = (c.y ?? 0) * CELL_STEP
      const isFront = Boolean(c.isPointer) || (c.dy ?? 0) > 10
      const targetX = bx + (c.dx ? Math.max(-1.4, Math.min(1.4, c.dx / 78)) : 0)
      const targetZ = isFront ? bz + BLOCK_FOOT * 0.96 : bz
      const targetY = isFront ? 0.34 : Math.max(1.25, ((c.z ?? 1) + 1.1) * HEIGHT_UNIT + 0.55)

      const sig = `${c.text}|${c.tone}|${dimmed}|${isFront}|${theme}`
      let entry = eng.calloutsMap.get(c._k)
      if (!entry) {
        const group = new THREE.Group()
        group.position.set(targetX, targetY, targetZ)
        eng.scene.add(group)
        entry = {
          group,
          targetPos: new THREE.Vector3(targetX, targetY, targetZ),
          phase: idx * 0.7,
          sig: '',
        }
        eng.calloutsMap.set(c._k, entry)
      }
      entry.targetPos.set(targetX, targetY, targetZ)

      if (entry.sig !== sig) {
        entry.sig = sig
        while (entry.group.children.length > 0) {
          const ch = entry.group.children[0]
          entry.group.remove(ch)
          disposeObject3D(ch)
        }

        // Tallito conector + esfera ancla
        const stemLen = isFront ? 0.24 : 0.45
        const stemGeo = new THREE.CylinderGeometry(0.024, 0.024, stemLen, 8)
        const stemMat = new THREE.MeshBasicMaterial({ color: tPal.top, transparent: dimmed, opacity: dimmed ? 0.35 : 0.9 })
        const stem = new THREE.Mesh(stemGeo, stemMat)
        stem.position.y = -stemLen / 2
        entry.group.add(stem)

        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.068, 12, 12),
          new THREE.MeshBasicMaterial({ color: tPal.top })
        )
        dot.position.y = -stemLen
        entry.group.add(dot)

        const { sprite } = makePillSprite(c.text, tPal.pill, tPal.pillFg, { scale: 0.92 })
        sprite.position.set(0, 0.12, 0)
        entry.group.add(sprite)
      }
    })

    for (const [key, entry] of eng.calloutsMap.entries()) {
      if (!seenCallouts.has(key)) {
        eng.scene.remove(entry.group)
        disposeObject3D(entry.group)
        eng.calloutsMap.delete(key)
      }
    }

    // ── F. Auto-encuadre suave de cámara según bounding box de la escena ─────
    const box = new THREE.Box3()
    let hasPoints = false
    const includePoint = (x, y, z) => {
      box.expandByPoint(new THREE.Vector3(x, y, z))
      hasPoints = true
    }

    for (const it of parsed.blocks) {
      const wx = (it.x ?? 0) * CELL_STEP
      const wz = (it.y ?? 0) * CELL_STEP
      const wy = (it.z ?? 0) * HEIGHT_UNIT
      const wh = wy + (it.flat ? 0.2 : Math.max(0.45, (it.h ?? 1) * HEIGHT_UNIT) + 0.35)
      includePoint(wx - 0.85, 0, wz - 0.85)
      includePoint(wx + 0.85, wh, wz + 0.85)
    }
    for (const sb of parsed.stackBases) {
      const wx = (sb.x ?? 0) * CELL_STEP
      const wz = (sb.y ?? 0) * CELL_STEP
      includePoint(wx - 1.5, 0, wz - 1.5)
      includePoint(wx + 1.5, Math.max(1, sb.capacity || 3) * HEIGHT_UNIT + 0.6, wz + 1.5)
    }
    for (const c of parsed.callouts) {
      const wx = (c.x ?? 0) * CELL_STEP
      const wz = (c.y ?? 0) * CELL_STEP
      includePoint(wx, 1.4, wz + (c.isPointer ? 1.15 : 0))
    }
    for (const a of parsed.arcs) {
      includePoint((a.from?.x ?? 0) * CELL_STEP, 2.2, (a.from?.y ?? 0) * CELL_STEP)
      includePoint((a.to?.x ?? 0) * CELL_STEP, 2.2, (a.to?.y ?? 0) * CELL_STEP)
    }

    if (hasPoints) {
      const center = new THREE.Vector3()
      const size = new THREE.Vector3()
      box.getCenter(center)
      box.getSize(size)
      eng.targetLookAt.set(center.x, Math.max(0.35, center.y * 0.72), center.z)
      const radius = Math.max(size.x * 0.62, size.z * 0.85, size.y * 1.1, 2.4)
      const fovRad = ((eng.camera?.fov || 34) * Math.PI) / 180
      const aspect = eng.camera?.aspect || 1.4
      const fitH = radius / Math.sin(fovRad / 2)
      const fitW = (size.x * 0.62) / (Math.tan(fovRad / 2) * Math.max(0.62, aspect))
      eng.baseDistance = Math.max(6.2, Math.min(34, Math.max(fitH * 0.68, fitW * 1.22) + 1.8))
      eng.targetDistance = eng.baseDistance * eng.userZoomMul
    }
  }, [parsed, focusSet, theme])

  return (
    <div className="relative w-full min-w-0 max-w-full overflow-hidden" style={{ height: compact ? Math.max(240, height) : Math.max(320, height) }}>
      {/* Lienzo WebGL 3D */}
      <div
        ref={containerRef}
        className="h-full w-full select-none touch-none"
        aria-label="Escenario 3D interactivo (arrastra para rotar)"
      />

      {/* Banda HUD superior izquierda para badges (cero colisiones con la barra superior externa) */}
      {parsed.badges.length > 0 && (
        <div className="pointer-events-none absolute left-2 top-2 z-10 flex max-w-[92%] flex-wrap gap-1">
          {parsed.badges.map((b) => {
            const fullText = b.value !== '' ? `${b.label} ${b.value}` : b.label
            return (
              <span
                key={b._k}
                className={`inline-flex max-w-full truncate items-center rounded-lg border px-2 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-bold shadow-sm ${BADGE_CLASS[b.tone] || BADGE_CLASS.warn}`}
              >
                {fullText}
              </span>
            )
          })}
        </div>
      )}

      {/* Pista discreta de órbita 3D en esquina inferior izquierda */}
      <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 hidden sm:flex items-center gap-1.5 rounded-md bg-surface/80 px-2 py-0.5 text-[10px] font-medium text-ink-soft backdrop-blur-xs border border-line/70">
        <span>Arrastra para rotar 3D</span>
      </div>
    </div>
  )
})

export default Stage3D
