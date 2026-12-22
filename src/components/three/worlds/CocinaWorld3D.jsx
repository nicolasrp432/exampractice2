import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadCachedGlb } from '../glbCache'
import { attachRenderPause } from '../renderLifecycle'
import {
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Loader2,
  Eye,
  Footprints,
  Compass,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import clsx from 'clsx'
import { COCINA_SCENES } from '../dioramas/cocinaScenes'
import { SWAP_PHASES, createCocinaStationAnimators } from './cocinaAnimators'
import { createStationAuraVfx, createFocusSpotlightRig } from './palaceVfx'
import { TouchWalkJoystick, CollapsibleLociHud, WorldStepBar } from './MobileWalkControls'

/* ─────────────────────────────────────────────────────────────────────────────
   CocinaWorld3D · Mundo 3D Completo y Recorrible · Nivel 1: La Cocina

   · Un único escenario arquitectónico esculpido en Blender (`cocina_mundo.glb`,
     12m × 9.2m) con los 12 personajes esculpidos y sus 12 algoritmos en C
     animándose simultáneamente a 60fps en sus ubicaciones reales.
   · 3 modos fluidos dentro de la misma cocina:
     1. Cocina completa (`overview`): vista panorámica 360° de las 12 escenas.
     2. Enfoque / Recorrido Loci (`focus`): clic en cualquier personaje en 3D o
        navegación `← Anterior / Siguiente → / Auto-tour` con HUD de código C.
     3. Caminar libre (`walk`): primera persona (WASD / flechas / D-pad táctil
        + arrastrar para mirar) con colisión suave alrededor de la isla central
        y detección automática de la estación más cercana.
   ──────────────────────────────────────────────────────────────────────────── */

const WORLD_MODEL_URL = '/models/cocina/cocina_mundo.glb'

const OVERVIEW_CAM = {
  tx: 0.1,
  ty: 1.25,
  tz: -0.2,
  dist: 13.8,
  yaw: 0.22,
  pitch: 0.50,
}

const STATIONS = [
  {
    id: 'ft_strlen',
    order: 1,
    locus: 'Nevera',
    character: 'El Alien Elástico',
    accent: '#34d399',
    modelUrl: '/models/cocina/ft_strlen.glb',
    anchor: [-4.85, 0.0, -3.45],
    rotY: 0.25,
    scale: 0.78,
    markerY: 2.42,
    hitBox: { w: 2.3, h: 2.5, d: 2.0, y: 1.2 },
    cam: { tx: -4.4, ty: 1.25, tz: -3.2, dist: 3.4, yaw: 0.35, pitch: 0.22 },
    phases: COCINA_SCENES.ft_strlen.phases,
  },
  {
    id: 'ft_swap',
    order: 2,
    locus: 'Fregadero',
    character: 'El Sapo Mago',
    accent: '#0ea5e9',
    modelUrl: '/models/sapo_mago.glb',
    anchor: [-3.42, 1.0, -3.55],
    rotY: 0.62,
    scale: 0.62,
    markerY: 1.48,
    hitBox: { w: 2.5, h: 1.6, d: 1.6, y: 0.75, worldCenter: [-2.55, 1.55, -3.35] },
    cam: { tx: -2.35, ty: 1.55, tz: -3.45, dist: 3.1, yaw: 0.16, pitch: 0.28 },
    phases: SWAP_PHASES,
  },
  {
    id: 'ft_putstr',
    order: 3,
    locus: 'Ventana · Tele',
    character: 'La Tele que grita letras',
    accent: '#38bdf8',
    modelUrl: '/models/cocina/ft_putstr.glb',
    anchor: [0.2, 1.0, -3.72],
    rotY: 0.0,
    scale: 0.6,
    markerY: 1.55,
    hitBox: { w: 1.9, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 0.35, ty: 1.65, tz: -3.5, dist: 3.2, yaw: 0.05, pitch: 0.22 },
    phases: COCINA_SCENES.ft_putstr.phases,
  },
  {
    id: 'ft_strcpy',
    order: 4,
    locus: 'Alacena',
    character: 'La Fotocopiadora',
    accent: '#a78bfa',
    modelUrl: '/models/cocina/ft_strcpy.glb',
    anchor: [3.15, 1.0, -3.72],
    rotY: -0.2,
    scale: 0.58,
    markerY: 1.45,
    hitBox: { w: 2.0, h: 1.5, d: 1.6, y: 0.68 },
    cam: { tx: 3.1, ty: 1.6, tz: -3.45, dist: 3.2, yaw: -0.22, pitch: 0.26 },
    phases: COCINA_SCENES.ft_strcpy.phases,
  },
  {
    id: 'fizzbuzz',
    order: 5,
    locus: 'Microondas',
    character: 'El Microondas',
    accent: '#f59e0b',
    modelUrl: '/models/cocina/fizzbuzz.glb',
    anchor: [5.08, 1.0, -2.05],
    rotY: -Math.PI / 2,
    scale: 0.6,
    markerY: 1.42,
    hitBox: { w: 1.6, h: 1.5, d: 1.6, y: 0.68 },
    cam: { tx: 4.75, ty: 1.6, tz: -2.05, dist: 3.2, yaw: -1.45, pitch: 0.24 },
    phases: COCINA_SCENES.fizzbuzz.phases,
  },
  {
    id: 'first_word',
    order: 6,
    locus: 'Tabla de cortar',
    character: 'El Cuchillo',
    accent: '#10b981',
    modelUrl: '/models/cocina/first_word.glb',
    anchor: [-1.18, 1.0, 0.65],
    rotY: 0.0,
    scale: 0.56,
    markerY: 1.25,
    hitBox: { w: 1.9, h: 1.3, d: 1.3, y: 0.55 },
    cam: { tx: -1.1, ty: 1.5, tz: 0.65, dist: 3.0, yaw: 0.15, pitch: 0.32 },
    phases: COCINA_SCENES.first_word.phases,
  },
  {
    id: 'rev_print',
    order: 7,
    locus: 'Espejo',
    character: 'El Reverendo Moonwalk',
    accent: '#fbbf24',
    modelUrl: '/models/cocina/rev_print.glb',
    anchor: [5.08, 1.0, -0.35],
    rotY: -Math.PI / 2,
    scale: 0.55,
    markerY: 1.55,
    hitBox: { w: 1.5, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 4.65, ty: 1.65, tz: -0.35, dist: 3.2, yaw: -1.48, pitch: 0.22 },
    phases: COCINA_SCENES.rev_print.phases,
  },
  {
    id: 'rotone',
    order: 8,
    locus: 'Especiero',
    character: 'El Ratón Portal',
    accent: '#c084fc',
    modelUrl: '/models/cocina/rotone.glb',
    anchor: [5.08, 1.0, 1.1],
    rotY: -Math.PI / 2,
    scale: 0.54,
    markerY: 1.45,
    hitBox: { w: 1.5, h: 1.5, d: 1.5, y: 0.68 },
    cam: { tx: 4.65, ty: 1.58, tz: 1.1, dist: 3.2, yaw: -1.45, pitch: 0.24 },
    phases: COCINA_SCENES.rotone.phases,
  },
  {
    id: 'rot_13',
    order: 9,
    locus: 'Cajón 13',
    character: 'Rueda ROT13',
    accent: '#f43f5e',
    modelUrl: '/models/cocina/rot_13.glb',
    anchor: [4.18, 0.88, 1.75],
    rotY: -Math.PI / 2,
    scale: 0.5,
    markerY: 1.15,
    hitBox: { w: 1.3, h: 1.2, d: 1.3, y: 0.48 },
    cam: { tx: 4.1, ty: 1.25, tz: 1.75, dist: 2.8, yaw: -1.25, pitch: 0.3 },
    phases: COCINA_SCENES.rot_13.phases,
  },
  {
    id: 'repeat_alpha',
    order: 10,
    locus: 'Percha del Loro',
    character: 'El Loro Alfa',
    accent: '#f43f5e',
    modelUrl: '/models/cocina/repeat_alpha.glb',
    anchor: [-4.75, 0.0, 0.85],
    rotY: Math.PI / 2,
    scale: 0.96,
    markerY: 2.15,
    hitBox: { w: 1.9, h: 2.2, d: 1.9, y: 1.05 },
    cam: { tx: -4.25, ty: 1.35, tz: 0.85, dist: 3.4, yaw: 1.45, pitch: 0.22 },
    phases: COCINA_SCENES.repeat_alpha.phases,
  },
  {
    id: 'search_and_replace',
    order: 11,
    locus: 'Encimera · Isla',
    character: 'El Ninja',
    accent: '#f43f5e',
    modelUrl: '/models/cocina/search_and_replace.glb',
    anchor: [0.95, 1.0, 0.65],
    rotY: 0.0,
    scale: 0.56,
    markerY: 1.28,
    hitBox: { w: 1.9, h: 1.35, d: 1.3, y: 0.58 },
    cam: { tx: 0.95, ty: 1.5, tz: 0.65, dist: 3.0, yaw: -0.15, pitch: 0.32 },
    phases: COCINA_SCENES.search_and_replace.phases,
  },
  {
    id: 'ulstr',
    order: 12,
    locus: 'Batidora',
    character: 'Ultrón',
    accent: '#38bdf8',
    modelUrl: '/models/cocina/ulstr.glb',
    anchor: [5.08, 1.0, 2.65],
    rotY: -Math.PI / 2,
    scale: 0.58,
    markerY: 1.55,
    hitBox: { w: 1.6, h: 1.6, d: 1.5, y: 0.74 },
    cam: { tx: 4.65, ty: 1.65, tz: 2.65, dist: 3.2, yaw: -1.35, pitch: 0.24 },
    phases: COCINA_SCENES.ulstr.phases,
  },
]

const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]))

function shortestAngleDiff(from, to) {
  const diff = to - from
  return Math.atan2(Math.sin(diff), Math.cos(diff))
}

function findByPrefix(root, prefix) {
  let found = null
  root.traverse((obj) => {
    if (found) return
    if (obj.name === prefix || obj.name?.startsWith(`${prefix}.`)) {
      found = obj
    }
  })
  return found
}

function getPhaseInfo(phases, totalCycle, cycleTime) {
  const t = ((cycleTime % totalCycle) + totalCycle) % totalCycle
  let acc = 0
  for (let i = 0; i < phases.length; i++) {
    const end = acc + phases[i].duration
    if (t < end || i === phases.length - 1) {
      return { index: i, localT: Math.min(1, Math.max(0, (t - acc) / phases[i].duration)) }
    }
    acc = end
  }
  return { index: 0, localT: 0 }
}

/** Píldora flotante minimalista sobre cada estación (`#2 · ft_swap`). */
function makeStationMarkerTexture(order, id, accent, active = false) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 96
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 384, 96)

  ctx.fillStyle = active ? 'rgba(15, 23, 42, 0.96)' : 'rgba(20, 20, 28, 0.84)'
  ctx.beginPath()
  ctx.roundRect(10, 12, 364, 72, 36)
  ctx.fill()

  ctx.strokeStyle = active ? accent : 'rgba(255, 255, 255, 0.24)'
  ctx.lineWidth = active ? 5.5 : 3
  ctx.stroke()

  // Círculo numerado de Loci
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(48, 48, 22, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#0f172a'
  ctx.font = '800 24px "JetBrains Mono", ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(order), 48, 49)

  // Nombre del ejercicio
  ctx.fillStyle = active ? '#ffffff' : '#f1f5f9'
  const fontSize = id.length > 14 ? 22 : id.length > 10 ? 25 : 28
  ctx.font = `800 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'left'
  ctx.fillText(id, 84, 49)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createStationMarker(station) {
  const texIdle = makeStationMarkerTexture(station.order, station.id, station.accent, false)
  const texActive = makeStationMarkerTexture(station.order, station.id, station.accent, true)
  const mat = new THREE.SpriteMaterial({
    map: texIdle,
    transparent: true,
    opacity: 0.86,
    depthTest: true,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(1.36, 0.34, 1)
  sprite.renderOrder = 10
  sprite.userData.stationId = station.id
  sprite.userData.extraTextures = [texIdle, texActive]

  let isActive = false
  const setActive = (next) => {
    if (next === isActive) return
    isActive = next
    mat.map = next ? texActive : texIdle
    mat.opacity = next ? 1.0 : 0.84
    mat.needsUpdate = true
  }

  return { sprite, setActive }
}

/* ── Colisión limpia del caminante dentro de la cocina (evita paredes y la isla) ── */
function clampWalkPosition(pos) {
  pos.x = Math.max(-4.6, Math.min(4.0, pos.x))
  pos.z = Math.max(-2.4, Math.min(3.8, pos.z))

  // Caja de colisión suave alrededor de la isla central de mármol
  const minX = -2.48
  const maxX = 2.28
  const minZ = -0.82
  const maxZ = 2.12
  if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
    const dL = pos.x - minX
    const dR = maxX - pos.x
    const dF = maxZ - pos.z
    const dB = pos.z - minZ
    const m = Math.min(dL, dR, dF, dB)
    if (m === dL) pos.x = minX
    else if (m === dR) pos.x = maxX
    else if (m === dF) pos.z = maxZ
    else pos.z = minZ
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENTE REACT · CocinaWorld3D
   ──────────────────────────────────────────────────────────────────────────── */

export default function CocinaWorld3D({
  selectedId = null,
  focusNonce = 0,
  onSelectExercise,
  height = 540,
}) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const [mode, setMode] = useState('overview') // 'overview' | 'focus' | 'walk'
  const [focusedId, setFocusedId] = useState(
    selectedId && STATION_BY_ID[selectedId] ? selectedId : 'ft_swap'
  )
  const [nearbyId, setNearbyId] = useState(null)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [activePhase, setActivePhase] = useState(0)
  const [autoTour, setAutoTour] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [loadedCount, setLoadedCount] = useState(0)
  const [worldReady, setWorldReady] = useState(false)

  const modeRef = useRef(mode)
  const focusedIdRef = useRef(focusedId)
  const playingRef = useRef(playing)
  const speedRef = useRef(speed)
  const autoTourRef = useRef(autoTour)
  const onSelectRef = useRef(onSelectExercise)
  const lastExternalIdRef = useRef(selectedId)
  const lastFocusNonceRef = useRef(focusNonce)

  const camGoalRef = useRef({ ...OVERVIEW_CAM })
  const walkRef = useRef({ x: 0.0, z: 3.15, yaw: 0.0, pitch: -0.05 })
  const keysRef = useRef({ f: false, b: false, l: false, r: false })
  const joyRef = useRef({ fwd: 0, strafe: 0, turn: 0 })
  const stationCyclesRef = useRef(
    Object.fromEntries(STATIONS.map((s, idx) => [s.id, idx * 1.15]))
  )

  useEffect(() => {
    modeRef.current = mode
  }, [mode])
  useEffect(() => {
    focusedIdRef.current = focusedId
  }, [focusedId])
  useEffect(() => {
    playingRef.current = playing
  }, [playing])
  useEffect(() => {
    speedRef.current = speed
  }, [speed])
  useEffect(() => {
    autoTourRef.current = autoTour
  }, [autoTour])
  useEffect(() => {
    onSelectRef.current = onSelectExercise
  }, [onSelectExercise])

  // Sincronización bidireccional: cuando el padre cambia `selectedId` o pulsa en la barra Loci inferior,
  // vuela la cámara suavemente hasta ese personaje dentro de la cocina 3D.
  useEffect(() => {
    const idChanged =
      selectedId && STATION_BY_ID[selectedId] && selectedId !== lastExternalIdRef.current
    const nonceChanged =
      selectedId && STATION_BY_ID[selectedId] && focusNonce !== lastFocusNonceRef.current
    if (idChanged || nonceChanged) {
      lastExternalIdRef.current = selectedId
      lastFocusNonceRef.current = focusNonce
      setAutoTour(false)
      setFocusedId(selectedId)
      setMode('focus')
      camGoalRef.current = { ...STATION_BY_ID[selectedId].cam }
    }
  }, [selectedId, focusNonce])

  const hudStationId = mode === 'focus' ? focusedId : mode === 'walk' ? nearbyId : null
  const hudStation = hudStationId ? STATION_BY_ID[hudStationId] : null

  const hudPhaseMeta = useMemo(() => {
    if (!hudStation) return null
    return hudStation.phases[activePhase] || hudStation.phases[0]
  }, [hudStation, activePhase])

  const focusStation = (id, { notifyParent = true, stopTour = false } = {}) => {
    const st = STATION_BY_ID[id]
    if (!st) return
    if (stopTour) setAutoTour(false)
    setFocusedId(id)
    setMode('focus')
    camGoalRef.current = { ...st.cam }
    if (notifyParent) {
      lastExternalIdRef.current = id
      onSelectRef.current?.(id)
    }
  }

  const goOverview = () => {
    setAutoTour(false)
    setMode('overview')
    camGoalRef.current = { ...OVERVIEW_CAM }
  }

  const enterWalkMode = () => {
    setAutoTour(false)
    // Si veníamos enfocados en una estación, situamos al caminante mirando hacia ella desde el suelo
    if (modeRef.current === 'focus') {
      const st = STATION_BY_ID[focusedIdRef.current]
      if (st) {
        const horiz = Math.cos(st.cam.pitch) * Math.min(2.6, st.cam.dist)
        const wx = st.cam.tx + Math.sin(st.cam.yaw) * horiz
        const wz = st.cam.tz + Math.cos(st.cam.yaw) * horiz
        const pos = { x: wx, z: wz }
        clampWalkPosition(pos)
        walkRef.current = {
          x: pos.x,
          z: pos.z,
          yaw: Math.atan2(pos.x - st.anchor[0], pos.z - st.anchor[2]),
          pitch: -0.06,
        }
      }
    }
    setMode('walk')
  }

  const stepStation = (delta) => {
    const idx = STATIONS.findIndex((s) => s.id === focusedIdRef.current)
    const nextIdx = ((idx < 0 ? 0 : idx) + delta + STATIONS.length) % STATIONS.length
    focusStation(STATIONS[nextIdx].id, { notifyParent: true, stopTour: true })
  }

  const jumpToPhase = (phaseIdx) => {
    if (!hudStation) return
    let start = 0
    for (let i = 0; i < phaseIdx; i++) start += hudStation.phases[i].duration
    stationCyclesRef.current[hudStation.id] = start + 0.04
    setActivePhase(phaseIdx)
  }

  // Auto-tour fluido por las 12 estaciones Loci en orden
  useEffect(() => {
    if (!autoTour) return
    if (modeRef.current !== 'focus') {
      focusStation(focusedIdRef.current || STATIONS[0].id, { notifyParent: true, stopTour: false })
    }
    const timer = window.setInterval(() => {
      if (!autoTourRef.current) return
      const idx = STATIONS.findIndex((s) => s.id === focusedIdRef.current)
      const nextIdx = ((idx < 0 ? 0 : idx) + 1) % STATIONS.length
      focusStation(STATIONS[nextIdx].id, { notifyParent: true, stopTour: false })
    }, 7600)
    return () => window.clearInterval(timer)
  }, [autoTour])

  // Pantalla completa
  const toggleFullscreen = () => {
    if (!wrapperRef.current) return
    if (!document.fullscreenElement) {
      wrapperRef.current
        .requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(() => {})
    } else {
      document
        .exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(() => {})
    }
  }

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Escena Three.js unificada con cocina_mundo.glb + 12 personajes vivos
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let disposed = false
    setLoadedCount(0)
    setWorldReady(false)

    const isDark = document.documentElement.dataset.theme === 'dark'
    const bgHex = isDark ? 0x16141a : 0xf4ede2

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgHex)
    scene.fog = new THREE.Fog(bgHex, 18, 42)

    const w = el.clientWidth || 760
    const h = el.clientHeight || height
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.12, 90)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 0.94 : 0.88
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    // Entorno PBR de estudio calibrado (idéntico al de SwapFrogDiorama3D)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.42
    roomEnv.dispose()

    // Iluminación cálida editorial para toda la cocina (12m × 9.2m)
    const hemi = new THREE.HemisphereLight(
      0xfff5e4,
      isDark ? 0x1f1928 : 0x8f7760,
      isDark ? 0.56 : 0.62
    )
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.35)
    keyLight.position.set(6.5, 11.5, 7.2)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 32
    keyLight.shadow.camera.left = -8.5
    keyLight.shadow.camera.right = 8.5
    keyLight.shadow.camera.top = 7.5
    keyLight.shadow.camera.bottom = -7.5
    keyLight.shadow.bias = -0.0005
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.36)
    rimLight.position.set(-7.5, 5.5, -5.0)
    scene.add(rimLight)

    // Luz soleada entrando por la ventana trasera (x=0.25, y=2.68, z=-4.42)
    const windowLight = new THREE.PointLight(0xffdfb0, 1.15, 13, 1.5)
    windowLight.position.set(0.25, 2.75, -2.6)
    scene.add(windowLight)

    // Luz cálida sobre la isla central
    const islandLight = new THREE.PointLight(0xffe7c2, 0.78, 10, 1.6)
    islandLight.position.set(-0.1, 3.2, 0.65)
    scene.add(islandLight)

    // Resplandor cálido dentro del cajón abierto (rot_13)
    const drawerLight = new THREE.PointLight(0xfbbf24, 0.65, 3.4, 1.8)
    drawerLight.position.set(4.15, 1.05, 1.75)
    scene.add(drawerLight)

    // Construir las 12 estaciones (grupos anclados + utilería 3D + marcadores + volúmenes clicables)
    const animators = createCocinaStationAnimators(scene)
    const focusLight = createFocusSpotlightRig(scene)
    const stationRuntimes = []
    const interactiveMeshes = []
    const clonedMaterials = []

    STATIONS.forEach((st) => {
      const totalCycle = st.phases.reduce((sum, p) => sum + p.duration, 0)

      const stationGroup = new THREE.Group()
      stationGroup.position.set(st.anchor[0], st.anchor[1], st.anchor[2])
      stationGroup.rotation.y = st.rotY
      stationGroup.scale.setScalar(st.scale)
      scene.add(stationGroup)

      const rig = {
        loaded: false,
        root: null,
        body: null,
        head: null,
        armL: null,
        armR: null,
        eyelids: [],
        wandStar: null,
        wandLight: null,
        extra: {},
        rest: {
          bodyPos: new THREE.Vector3(),
          bodyRot: new THREE.Euler(),
          bodyScale: new THREE.Vector3(1, 1, 1),
          headRot: new THREE.Euler(),
          armLRot: new THREE.Euler(),
          armRRot: new THREE.Euler(),
          lidX: [],
        },
      }

      const anim = animators[st.id]
      const animState = anim ? anim.setup(stationGroup, rig) : {}
      const auraVfx = createStationAuraVfx(stationGroup, st.accent)

      // Marcador flotante sutil encima de la estación (en coordenadas mundo para escala uniforme)
      const marker = createStationMarker(st)
      const markerX = st.id === 'ft_swap' ? -2.45 : st.anchor[0]
      const markerZ = st.id === 'ft_swap' ? -3.35 : st.anchor[2]
      marker.sprite.position.set(markerX, st.anchor[1] + st.markerY, markerZ)
      scene.add(marker.sprite)
      interactiveMeshes.push(marker.sprite)

      // Volumen invisible para detectar clics/hover fácilmente en toda la estación
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(st.hitBox.w, st.hitBox.h, st.hitBox.d),
        new THREE.MeshBasicMaterial({ visible: false })
      )
      if (st.hitBox.worldCenter) {
        hitMesh.position.set(...st.hitBox.worldCenter)
      } else {
        hitMesh.position.set(st.anchor[0], st.anchor[1] + st.hitBox.y, st.anchor[2])
      }
      hitMesh.userData.stationId = st.id
      scene.add(hitMesh)
      interactiveMeshes.push(hitMesh)

      stationRuntimes.push({
        def: st,
        totalCycle,
        group: stationGroup,
        rig,
        anim,
        animState,
        auraVfx,
        marker,
        markerBaseY: st.anchor[1] + st.markerY,
      })
    })

    // 1) Cargar la arquitectura completa de la cocina (`cocina_mundo.glb`)
    loadCachedGlb(WORLD_MODEL_URL, { priority: true })
      .then((worldGltf) => {
        if (disposed) return
        const worldClone = worldGltf.scene.clone(true)
        worldClone.traverse((obj) => {
          obj.userData.isSharedGltf = true
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        scene.add(worldClone)
        setWorldReady(true)
      })
      .catch(() => {
        if (!disposed) setWorldReady(true)
      })

    // 2) Cargar en paralelo los 12 personajes esculpidos en Blender
    let loaded = 0
    stationRuntimes.forEach((rt) => {
      loadCachedGlb(rt.def.modelUrl)
        .then((gltf) => {
          if (disposed) return
          const actorClone = gltf.scene.clone(true)
          actorClone.traverse((obj) => {
            obj.userData.isSharedGltf = true
            // Ocultar el cajón duplicado de `rot_13.glb` porque `cocina_mundo.glb` ya tiene el cajón real abierto
            if (rt.def.id === 'rot_13' && obj.name?.startsWith('drawer_')) {
              obj.visible = false
            }
            if (obj.isMesh && obj.visible) {
              obj.castShadow = true
              obj.receiveShadow = true
              if (obj.name?.startsWith('mw_glow_glass') && obj.material) {
                obj.material = obj.material.clone()
                clonedMaterials.push(obj.material)
              }
            }
          })

          // Centrar horizontalmente y apoyar 100% al ras (y = 0) usando Box3 solo de mallas visibles
          actorClone.updateMatrixWorld(true)
          const box = new THREE.Box3()
          actorClone.traverse((obj) => {
            if (obj.isMesh && obj.visible) {
              box.expandByObject(obj)
            }
          })
          if (!box.isEmpty()) {
            const center = box.getCenter(new THREE.Vector3())
            actorClone.position.set(-center.x, -box.min.y, -center.z)
          }

          rt.group.add(actorClone)
          actorClone.updateMatrixWorld(true)

          const rig = rt.rig
          rig.root = actorClone

          if (rt.def.id === 'ft_swap') {
            rig.body = findByPrefix(actorClone, 'frog_body') || actorClone
            rig.head = findByPrefix(actorClone, 'frog_head')
            rig.armL = findByPrefix(actorClone, 'frog_arm_L')
            rig.armR = findByPrefix(actorClone, 'frog_arm_R')
            rig.wandStar = findByPrefix(actorClone, 'frog_wand_star')
            const lidL = findByPrefix(actorClone, 'frog_eyelid_L')
            const lidR = findByPrefix(actorClone, 'frog_eyelid_R')
            rig.eyelids = [lidL, lidR].filter(Boolean)
            if (rig.wandStar) {
              const wl = new THREE.PointLight(0xffbe55, 1.0, 3.8, 1.8)
              rig.wandStar.add(wl)
              rig.wandLight = wl
            }
          } else {
            rig.body = findByPrefix(actorClone, 'char_body') || actorClone
            rig.head = findByPrefix(actorClone, 'char_head')
            rig.armL = findByPrefix(actorClone, 'char_arm_L')
            rig.armR = findByPrefix(actorClone, 'char_arm_R')
            rig.extra = {
              mwGlass: findByPrefix(actorClone, 'mw_glow_glass'),
              mwDial: findByPrefix(actorClone, 'mw_dial_top'),
              portalRing: findByPrefix(actorClone, 'portal_ring'),
              cutBoard: findByPrefix(actorClone, 'cut_board'),
              srBoard: findByPrefix(actorClone, 'sr_board'),
            }
          }

          rig.rest = {
            bodyPos: rig.body ? rig.body.position.clone() : new THREE.Vector3(),
            bodyRot: rig.body ? rig.body.rotation.clone() : new THREE.Euler(),
            bodyScale: rig.body ? rig.body.scale.clone() : new THREE.Vector3(1, 1, 1),
            headRot: rig.head ? rig.head.rotation.clone() : new THREE.Euler(),
            armLRot: rig.armL ? rig.armL.rotation.clone() : new THREE.Euler(),
            armRRot: rig.armR ? rig.armR.rotation.clone() : new THREE.Euler(),
            lidX: rig.eyelids.map((l) => l.rotation.x),
          }
          rig.loaded = true

          loaded += 1
          setLoadedCount(loaded)
        })
        .catch(() => {
          if (!disposed) {
            loaded += 1
            setLoadedCount(loaded)
          }
        })
    })

    // ── Interacción: órbita 360°, pinch zoom, Raycaster clic/hover, WASD walk ──
    const camState = { ...camGoalRef.current }
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let hoveredStationId = null

    let dragging = false
    let pointerDownX = 0
    let pointerDownY = 0
    let lastX = 0
    let lastY = 0
    const activePointers = new Map()
    let lastPinchDist = 0

    const dom = renderer.domElement
    dom.style.cursor = 'grab'
    dom.style.touchAction = 'none'

    const pickStationAt = (clientX, clientY) => {
      const rect = dom.getBoundingClientRect()
      if (!rect.width || !rect.height) return null
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      return hits[0]?.object?.userData?.stationId || null
    }

    const onPointerDown = (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (activePointers.size === 2) {
        const [p1, p2] = [...activePointers.values()]
        lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
        dragging = false
        return
      }
      dragging = true
      pointerDownX = e.clientX
      pointerDownY = e.clientY
      lastX = e.clientX
      lastY = e.clientY
      dom.style.cursor = 'grabbing'
    }

    const onPointerMove = (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }
      if (activePointers.size === 2) {
        const [p1, p2] = [...activePointers.values()]
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
        if (lastPinchDist > 0 && modeRef.current !== 'walk') {
          camGoalRef.current.dist = Math.max(
            2.2,
            Math.min(16.5, camGoalRef.current.dist - (dist - lastPinchDist) * 0.025)
          )
        }
        lastPinchDist = dist
        return
      }
      if (!dragging) {
        const hit = pickStationAt(e.clientX, e.clientY)
        hoveredStationId = hit
        dom.style.cursor = hit ? 'pointer' : 'grab'
        return
      }

      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY

      if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6 && autoTourRef.current) {
        setAutoTour(false)
      }

      if (modeRef.current === 'walk') {
        walkRef.current.yaw -= dx * 0.0055
        walkRef.current.pitch = Math.max(-0.55, Math.min(0.45, walkRef.current.pitch - dy * 0.0045))
      } else {
        camGoalRef.current.yaw -= dx * 0.0072
        camGoalRef.current.pitch = Math.max(0.08, Math.min(1.18, camGoalRef.current.pitch + dy * 0.0058))
      }
    }

    const onPointerUp = (e) => {
      const wasSingle = activePointers.size === 1
      activePointers.delete(e.pointerId)
      if (activePointers.size < 2) lastPinchDist = 0

      if (dragging && wasSingle) {
        const moveDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY)
        if (moveDist < 7) {
          const hitId = pickStationAt(e.clientX, e.clientY)
          if (hitId && STATION_BY_ID[hitId]) {
            setAutoTour(false)
            setFocusedId(hitId)
            setMode('focus')
            camGoalRef.current = { ...STATION_BY_ID[hitId].cam }
            lastExternalIdRef.current = hitId
            onSelectRef.current?.(hitId)
          }
        }
      }

      dragging = false
      dom.style.cursor = hoveredStationId ? 'pointer' : 'grab'
    }

    const onWheel = (e) => {
      if (modeRef.current === 'walk') return
      e.preventDefault()
      camGoalRef.current.dist = Math.max(
        2.2,
        Math.min(16.5, camGoalRef.current.dist + e.deltaY * 0.0075)
      )
    }

    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const k = e.key.toLowerCase()
      const isMoveKey =
        k === 'w' || k === 'a' || k === 's' || k === 'd' ||
        e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight'
      if (!isMoveKey) return

      // Si el usuario pulsa WASD estando en overview/focus, entra fluidamente en modo Caminar
      if (modeRef.current !== 'walk' && (k === 'w' || k === 'a' || k === 's' || k === 'd')) {
        setAutoTour(false)
        setMode('walk')
      }
      if (modeRef.current === 'walk' || k === 'w' || k === 'a' || k === 's' || k === 'd') {
        if (e.key.startsWith('Arrow')) e.preventDefault()
        if (k === 'w' || e.key === 'ArrowUp') keysRef.current.f = true
        if (k === 's' || e.key === 'ArrowDown') keysRef.current.b = true
        if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.l = true
        if (k === 'd' || e.key === 'ArrowRight') keysRef.current.r = true
      }
    }

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase()
      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.f = false
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.b = false
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.l = false
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.r = false
    }

    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth || 760
      const nh = el.clientHeight || height
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    })
    ro.observe(el)

    let raf = 0
    let lastNow = performance.now()
    let elapsed = 0
    let lastHudPhase = -1
    let lastHudId = null
    let lastNearbyReported = null
    const lookTarget = new THREE.Vector3()

    const lifecycle = attachRenderPause(el, {
      onResume: () => {
        if (!disposed) {
          lastNow = performance.now()
          if (!raf) raf = requestAnimationFrame(animate)
        }
      },
    })

    const animate = (now) => {
      raf = 0
      if (disposed || !lifecycle.isActive()) return
      raf = requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - lastNow) / 1000)
      lastNow = now
      elapsed += dt

      const curMode = modeRef.current
      const curFocusId = focusedIdRef.current

      // ── 1. Actualizar cámara (Órbita/Enfoque suave ó Caminar libre WASD) ──
      if (curMode === 'walk') {
        const wk = walkRef.current
        const joy = joyRef.current
        if (joy.turn !== 0) wk.yaw += joy.turn * 2.1 * dt
        const moveSpeed = 3.6 * dt
        const fwdX = -Math.sin(wk.yaw)
        const fwdZ = -Math.cos(wk.yaw)
        const rightX = Math.cos(wk.yaw)
        const rightZ = -Math.sin(wk.yaw)

        const ks = keysRef.current
        const fwdAmt = Math.max(-1, Math.min(1, (ks.f ? 1 : 0) - (ks.b ? 1 : 0) + joy.fwd))
        const strAmt = Math.max(-1, Math.min(1, (ks.r ? 1 : 0) - (ks.l ? 1 : 0) + joy.strafe))
        const mx = fwdX * fwdAmt + rightX * strAmt
        const mz = fwdZ * fwdAmt + rightZ * strAmt
        const len = Math.hypot(mx, mz)
        if (len > 0.01) {
          const clampLen = Math.min(1, len)
          wk.x += (mx / len) * clampLen * moveSpeed
          wk.z += (mz / len) * clampLen * moveSpeed
          clampWalkPosition(wk)
        }

        const bob = len > 0.001 ? Math.sin(elapsed * 9.5) * 0.032 : 0
        camera.position.lerp(lookTarget.set(wk.x, 1.68 + bob, wk.z), 0.18)
        const lookDist = 2.4
        const cosP = Math.cos(wk.pitch)
        camera.lookAt(
          camera.position.x + fwdX * cosP * lookDist,
          camera.position.y + Math.sin(wk.pitch) * lookDist,
          camera.position.z + fwdZ * cosP * lookDist
        )

        // Detectar estación más cercana al caminar
        let closestId = null
        let closestDist = 2.85
        for (let i = 0; i < STATIONS.length; i++) {
          const s = STATIONS[i]
          const d = Math.hypot(wk.x - s.anchor[0], wk.z - s.anchor[2])
          if (d < closestDist) {
            closestDist = d
            closestId = s.id
          }
        }
        if (closestId !== lastNearbyReported) {
          lastNearbyReported = closestId
          setNearbyId(closestId)
        }
      } else {
        if (lastNearbyReported !== null) {
          lastNearbyReported = null
          setNearbyId(null)
        }
        const k = 0.085
        const goal = camGoalRef.current
        camState.tx += (goal.tx - camState.tx) * k
        camState.ty += (goal.ty - camState.ty) * k
        camState.tz += (goal.tz - camState.tz) * k
        camState.dist += (goal.dist - camState.dist) * k
        camState.yaw += shortestAngleDiff(camState.yaw, goal.yaw) * k
        camState.pitch += (goal.pitch - camState.pitch) * k

        const horiz = Math.cos(camState.pitch) * camState.dist
        camera.position.set(
          camState.tx + Math.sin(camState.yaw) * horiz,
          camState.ty + Math.sin(camState.pitch) * camState.dist,
          camState.tz + Math.cos(camState.yaw) * horiz
        )
        camera.lookAt(camState.tx, camState.ty, camState.tz)
      }

      // ── 2. Animar simultáneamente las 12 estaciones en la cocina ──
      const activeHudTarget = curMode === 'focus' ? curFocusId : curMode === 'walk' ? lastNearbyReported : null
      for (let i = 0; i < stationRuntimes.length; i++) {
        const rt = stationRuntimes[i]
        const id = rt.def.id
        const isHudTarget = id === activeHudTarget
        const shouldAdvance = playingRef.current || (!isHudTarget && curMode !== 'overview')

        if (shouldAdvance) {
          const mult = isHudTarget ? speedRef.current : 1
          stationCyclesRef.current[id] =
            (stationCyclesRef.current[id] + dt * mult) % rt.totalCycle
        }

        const { index: phaseIdx, localT } = getPhaseInfo(
          rt.def.phases,
          rt.totalCycle,
          stationCyclesRef.current[id]
        )

        if (isHudTarget && (phaseIdx !== lastHudPhase || id !== lastHudId)) {
          lastHudPhase = phaseIdx
          lastHudId = id
          setActivePhase(phaseIdx)
        }

        rt.anim?.update(rt.animState, phaseIdx, localT, elapsed + i * 0.43, rt.rig, rt.group)

        // Actualizar píldora flotante sutil (resalta al hacer hover o foco)
        const highlighted = id === hoveredStationId || isHudTarget
        rt.auraVfx?.update(elapsed + i * 0.43, highlighted)
        rt.marker.setActive(highlighted)
        const targetScale = highlighted ? 1.14 : curMode === 'overview' ? 1.0 : 0.88
        rt.marker.sprite.scale.set(1.36 * targetScale, 0.34 * targetScale, 1)
        rt.marker.sprite.position.y =
          rt.markerBaseY + Math.sin(elapsed * 2.1 + i * 0.9) * 0.045
      }

      const spotId = hoveredStationId || (curMode === 'focus' ? focusedIdRef.current : null)
      const spotSt = spotId ? STATION_BY_ID[spotId] : null
      focusLight.setTarget(spotSt?.anchor, spotSt?.accent, Boolean(spotSt))
      focusLight.update(dt)

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      disposed = true
      lifecycle.dispose()
      cancelAnimationFrame(raf)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)

      clonedMaterials.forEach((m) => m.dispose())
      scene.traverse((obj) => {
        if (obj.userData?.extraTextures) {
          obj.userData.extraTextures.forEach((t) => t.dispose())
        }
        if (obj.userData?.isSharedGltf) return
        if (obj.geometry && !obj.userData?.isSharedGeo) obj.geometry.dispose()
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach((m) => {
            m.map?.dispose()
            m.dispose()
          })
        }
      })
      envTarget.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [height])

  const handleJoyVector = (fwd, strafe) => {
    joyRef.current.fwd = fwd
    joyRef.current.strafe = strafe
  }
  const handleJoyTurn = (dir) => {
    joyRef.current.turn = dir
  }

  const loadingAll = !worldReady || loadedCount < STATIONS.length
  const currentIdx = STATIONS.findIndex((s) => s.id === (hudStation?.id || focusedId))

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : ''
      )}
    >
      {/* Barra superior compacta y adaptable a móvil */}
      <div className="flex items-center justify-between gap-1 border-b border-line bg-sunk/70 px-1.5 sm:px-3 py-1.5 sm:py-2">
        <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 shrink-0">
          <button
            type="button"
            onClick={goOverview}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-1.5 sm:px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap',
              mode === 'overview'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Eye size={12} className="hidden sm:inline" />
            <span className="hidden sm:inline">Cocina completa</span>
            <span className="sm:hidden">Vista</span>
          </button>
          <button
            type="button"
            onClick={() => focusStation(focusedId || 'ft_swap', { notifyParent: true, stopTour: false })}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-1.5 sm:px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap',
              mode === 'focus'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Compass size={12} className="hidden sm:inline" />
            <span>Enfoque</span>
          </button>
          <button
            type="button"
            onClick={enterWalkMode}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-1.5 sm:px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap',
              mode === 'walk'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Footprints size={12} className="hidden sm:inline" />
            <span>Caminar</span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => stepStation(-1)}
              aria-label="Estación anterior"
              className="inline-flex items-center rounded-md px-1 sm:px-1.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="px-1 sm:px-1.5 font-mono text-[10px] sm:text-[10.5px] font-bold text-ink whitespace-nowrap">
              {currentIdx >= 0 ? currentIdx + 1 : 1}/12
            </span>
            <button
              type="button"
              onClick={() => stepStation(1)}
              aria-label="Siguiente estación"
              className="inline-flex items-center rounded-md px-1 sm:px-1.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <ChevronRight size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            className={clsx(
              'hidden sm:inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors',
              autoTour
                ? 'border-accent bg-accent text-white shadow-2xs'
                : 'border-line bg-surface text-ink-soft hover:text-ink hover:border-line-strong'
            )}
          >
            {autoTour ? <Pause size={12} /> : <Play size={12} />}
            <span>Tour</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Pantalla completa"
            aria-label="Pantalla completa"
            className="rounded-lg border border-line bg-surface p-1.5 text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* Lienzo WebGL 3D único de la Cocina Completa */}
      <div
        className={clsx('relative w-full min-h-0', isFullscreen ? 'flex-1' : 'h-[410px] sm:h-[540px]')}
      >
        <div ref={containerRef} className="h-full w-full" />

        {loadingAll && (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/95 backdrop-blur-md px-2.5 py-1 text-[10.5px] font-semibold text-ink shadow-sm">
            <Loader2 size={12} className="animate-spin text-accent" />
            <span>{worldReady ? `${loadedCount}/${STATIONS.length}` : 'Cargando 3D…'}</span>
          </div>
        )}

        <CollapsibleLociHud
          station={hudStation}
          phaseMeta={hudPhaseMeta}
          mode={mode}
          onPrimaryAction={
            mode === 'focus'
              ? goOverview
              : hudStation
              ? () => focusStation(hudStation.id, { notifyParent: true, stopTour: true })
              : undefined
          }
          primaryActionLabel={mode === 'focus' ? 'Vista' : 'Acercar'}
        />

        {mode === 'walk' && (
          <TouchWalkJoystick onVector={handleJoyVector} onTurn={handleJoyTurn} />
        )}

        {!hudStation && mode !== 'walk' && (
          <div className="pointer-events-none hidden sm:block absolute bottom-3 left-3 z-10 rounded-xl border border-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-medium text-ink-soft shadow-sm">
            Haz clic en cualquier personaje para acercarte · Arrastra para orbitar · WASD para caminar
          </div>
        )}
      </div>

      {hudStation ? (
        <WorldStepBar
          phases={hudStation.phases}
          activePhase={activePhase}
          playing={playing}
          speed={speed}
          onTogglePlay={() => setPlaying((v) => !v)}
          onRestart={() => {
            jumpToPhase(0)
            setPlaying(true)
          }}
          onSpeed={setSpeed}
          onJumpPhase={jumpToPhase}
        />
      ) : (
        <div className="flex items-center justify-between gap-2 border-t border-line bg-paper px-3 py-2 text-[11px] text-ink-soft">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex h-2 w-2 rounded-full bg-ok animate-pulse shrink-0" />
            <span className="font-semibold text-ink truncate">Cocina 3D · 12 escenas vivas</span>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            <span>{playing ? 'Pausar' : 'Reanudar'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
