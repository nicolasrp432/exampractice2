import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Maximize2,
  Minimize2,
  Code2,
  Loader2,
  Eye,
  Footprints,
  Compass,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Home,
} from 'lucide-react'
import clsx from 'clsx'
import { COCINA_SCENES } from '../dioramas/cocinaScenes'
import {
  SALON_WORLD_MODEL_URL,
  SALON_STATIONS,
  createSalonAnimators,
} from './salonScenes'
import {
  DORMITORIO_WORLD_MODEL_URL,
  DORMITORIO_STATIONS,
  createDormitorioAnimators,
} from './dormitorioScenes'
import {
  GARAJE_WORLD_MODEL_URL,
  GARAJE_STATIONS,
  createGarajeAnimators,
} from './garajeScenes'
import { createStationAuraVfx, createFocusSpotlightRig } from './palaceVfx'

/* ─────────────────────────────────────────────────────────────────────────────
   CasaCompletaWorld3D · Palacio de la Memoria Completo (4 Salas · 56 Loci)

   · Une los 4 escenarios esculpidos en Blender (`cocina_mundo.glb`,
     `salon_mundo.glb`, `dormitorio_mundo.glb`, `garaje_mundo.glb`) alrededor
     de un pasillo central abierto para caminar libremente de una habitación a
     otra sin muros intermedios ni cortes.
   · Carga progresivamente los 56 personajes 3D en sus muebles reales con sus
     animaciones C en vivo a 60fps.
   · 3 modos:
     1. Casa completa (`overview`): vista panorámica 360° de toda la casa.
     2. Caminar libre (`walk`): primera persona (`WASD` / flechas / D-pad)
        recorriendo Cocina, Salón, Dormitorio y Garaje sin barreras.
     3. Enfoque Loci (`focus`): clic en cualquiera de los 56 personajes o
        `← Anterior / Siguiente → / Auto-tour` con HUD de código C.
   ──────────────────────────────────────────────────────────────────────────── */

const glbCache = new Map()
const sharedLoader = new GLTFLoader()

function loadCachedGlb(url) {
  if (!glbCache.has(url)) {
    glbCache.set(
      url,
      new Promise((resolve, reject) => {
        sharedLoader.load(url, resolve, undefined, reject)
      })
    )
  }
  return glbCache.get(url)
}

function findByPrefix(root, prefix) {
  let found = null
  root.traverse((obj) => {
    if (!found && obj.name && obj.name.startsWith(prefix)) found = obj
  })
  return found
}

function isDarkMode() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
}

// Distribución 2×2 con frentes abiertos mirando al pasillo central (z ∈ [-1.8, +1.8])
const HOUSE_ROOMS = [
  {
    id: 'cocina',
    label: 'Cocina · N1',
    short: 'Cocina',
    accent: '#d97706',
    modelUrl: '/models/cocina/cocina_mundo.glb',
    offset: [-7.8, 0, -6.4],
    rotY: 0,
    bounds: { x0: -13.8, x1: -1.8, z0: -11.0, z1: -1.8 },
    walkSpawn: { x: -7.8, z: -1.6, yaw: 0.0 },
    signPos: [-7.8, 3.25, -1.85],
    overviewCam: { tx: -7.8, ty: 1.3, tz: -6.4, dist: 14.2, yaw: 0.18, pitch: 0.52 },
  },
  {
    id: 'salon',
    label: 'Salón · N2',
    short: 'Salón',
    accent: '#059669',
    modelUrl: SALON_WORLD_MODEL_URL,
    offset: [8.2, 0, -7.1],
    rotY: 0,
    bounds: { x0: 1.2, x1: 15.2, z0: -12.4, z1: -1.8 },
    walkSpawn: { x: 8.2, z: -1.6, yaw: 0.0 },
    signPos: [8.2, 3.25, -1.85],
    overviewCam: { tx: 8.2, ty: 1.35, tz: -7.1, dist: 15.6, yaw: 0.14, pitch: 0.52 },
  },
  {
    id: 'dormitorio',
    label: 'Dormitorio · N3',
    short: 'Dormitorio',
    accent: '#4f46e5',
    modelUrl: DORMITORIO_WORLD_MODEL_URL,
    offset: [-7.8, 0, 6.9],
    rotY: Math.PI,
    bounds: { x0: -14.6, x1: -1.0, z0: 1.8, z1: 12.0 },
    walkSpawn: { x: -7.8, z: 1.6, yaw: Math.PI },
    signPos: [-7.8, 3.25, 1.85],
    overviewCam: { tx: -7.8, ty: 1.35, tz: 6.9, dist: 15.2, yaw: Math.PI + 0.18, pitch: 0.52 },
  },
  {
    id: 'garaje',
    label: 'Garaje · N4',
    short: 'Garaje',
    accent: '#dc2626',
    modelUrl: GARAJE_WORLD_MODEL_URL,
    offset: [8.2, 0, 6.6],
    rotY: Math.PI,
    bounds: { x0: 1.8, x1: 14.6, z0: 1.8, z1: 11.4 },
    walkSpawn: { x: 8.2, z: 1.6, yaw: Math.PI },
    signPos: [8.2, 3.25, 1.85],
    overviewCam: { tx: 8.2, ty: 1.3, tz: 6.6, dist: 14.5, yaw: Math.PI + 0.16, pitch: 0.52 },
  },
]

const HOUSE_ROOM_BY_ID = Object.fromEntries(HOUSE_ROOMS.map((r) => [r.id, r]))

const HOUSE_OVERVIEW_CAM = {
  tx: 0.2,
  ty: 1.2,
  tz: -0.2,
  dist: 33.5,
  yaw: 0.24,
  pitch: 0.62,
}

const SWAP_MINI_PHASES = [
  {
    id: 0,
    label: 'tmp = *a',
    code: 'tmp = *a; // guarda 42 (azul)',
    caption: 'El Sapo Mago pasa el agua azul (42) de *a al vaso temporal tmp.',
    duration: 2.8,
    vars: [{ k: '*a', v: '42' }, { k: 'tmp', v: '42', accent: true }, { k: '*b', v: '7' }],
  },
  {
    id: 1,
    label: '*a = *b; *b = tmp',
    code: '*a = *b; *b = tmp; // *a=7, *b=42',
    caption: 'Mueve *b hacia *a y devuelve tmp hacia *b sin perder ningún valor.',
    duration: 3.0,
    vars: [{ k: '*a', v: '7', accent: true }, { k: '*b', v: '42', accent: true }],
  },
]

const COCINA_HOUSE_STATIONS = [
  {
    id: 'ft_strlen', order: 1, locus: 'Nevera', character: 'Alien Elástico', accent: '#34d399',
    modelUrl: '/models/cocina/ft_strlen.glb', anchor: [-4.85, 0.0, -3.45], rotY: 0.25, scale: 0.78,
    markerY: 2.42, hitBox: { w: 2.2, h: 2.4, d: 2.0, y: 1.2 },
    cam: { tx: -4.4, ty: 1.25, tz: -3.2, dist: 3.4, yaw: 0.35, pitch: 0.22 },
    phases: COCINA_SCENES.ft_strlen.phases,
  },
  {
    id: 'ft_swap', order: 2, locus: 'Fregadero', character: 'El Sapo Mago', accent: '#0ea5e9',
    modelUrl: '/models/sapo_mago.glb', anchor: [-3.15, 1.0, -3.55], rotY: 0.5, scale: 0.62,
    markerY: 1.48, hitBox: { w: 2.2, h: 1.6, d: 1.6, y: 0.75 },
    cam: { tx: -2.6, ty: 1.55, tz: -3.45, dist: 3.1, yaw: 0.2, pitch: 0.28 },
    phases: SWAP_MINI_PHASES,
  },
  {
    id: 'ft_putstr', order: 3, locus: 'Ventana · Tele', character: 'La Tele', accent: '#38bdf8',
    modelUrl: '/models/cocina/ft_putstr.glb', anchor: [0.2, 1.0, -3.72], rotY: 0.0, scale: 0.6,
    markerY: 1.55, hitBox: { w: 1.8, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 0.3, ty: 1.65, tz: -3.5, dist: 3.2, yaw: 0.05, pitch: 0.22 },
    phases: COCINA_SCENES.ft_putstr.phases,
  },
  {
    id: 'ft_strcpy', order: 4, locus: 'Alacena', character: 'La Fotocopiadora', accent: '#a78bfa',
    modelUrl: '/models/cocina/ft_strcpy.glb', anchor: [3.15, 1.0, -3.72], rotY: -0.2, scale: 0.58,
    markerY: 1.45, hitBox: { w: 1.9, h: 1.5, d: 1.5, y: 0.68 },
    cam: { tx: 3.1, ty: 1.6, tz: -3.45, dist: 3.2, yaw: -0.22, pitch: 0.26 },
    phases: COCINA_SCENES.ft_strcpy.phases,
  },
  {
    id: 'fizzbuzz', order: 5, locus: 'Microondas', character: 'El Microondas', accent: '#f59e0b',
    modelUrl: '/models/cocina/fizzbuzz.glb', anchor: [5.08, 1.0, -2.05], rotY: -Math.PI / 2, scale: 0.6,
    markerY: 1.42, hitBox: { w: 1.6, h: 1.5, d: 1.6, y: 0.68 },
    cam: { tx: 4.75, ty: 1.6, tz: -2.05, dist: 3.2, yaw: -1.45, pitch: 0.24 },
    phases: COCINA_SCENES.fizzbuzz.phases,
  },
  {
    id: 'first_word', order: 6, locus: 'Tabla de cortar', character: 'El Cuchillo', accent: '#10b981',
    modelUrl: '/models/cocina/first_word.glb', anchor: [-1.18, 1.0, 0.65], rotY: 0.0, scale: 0.56,
    markerY: 1.25, hitBox: { w: 1.8, h: 1.3, d: 1.3, y: 0.55 },
    cam: { tx: -1.1, ty: 1.5, tz: 0.65, dist: 3.0, yaw: 0.15, pitch: 0.32 },
    phases: COCINA_SCENES.first_word.phases,
  },
  {
    id: 'rev_print', order: 7, locus: 'Espejo', character: 'Reverendo Moonwalk', accent: '#fbbf24',
    modelUrl: '/models/cocina/rev_print.glb', anchor: [5.08, 1.0, -0.35], rotY: -Math.PI / 2, scale: 0.55,
    markerY: 1.55, hitBox: { w: 1.5, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 4.65, ty: 1.65, tz: -0.35, dist: 3.2, yaw: -1.48, pitch: 0.22 },
    phases: COCINA_SCENES.rev_print.phases,
  },
  {
    id: 'rotone', order: 8, locus: 'Especiero', character: 'Ratón Portal', accent: '#c084fc',
    modelUrl: '/models/cocina/rotone.glb', anchor: [5.08, 1.0, 1.1], rotY: -Math.PI / 2, scale: 0.54,
    markerY: 1.45, hitBox: { w: 1.5, h: 1.5, d: 1.5, y: 0.68 },
    cam: { tx: 4.65, ty: 1.58, tz: 1.1, dist: 3.2, yaw: -1.45, pitch: 0.24 },
    phases: COCINA_SCENES.rotone.phases,
  },
  {
    id: 'rot_13', order: 9, locus: 'Cajón 13', character: 'Rueda ROT13', accent: '#f43f5e',
    modelUrl: '/models/cocina/rot_13.glb', anchor: [4.18, 0.88, 1.75], rotY: -Math.PI / 2, scale: 0.5,
    markerY: 1.15, hitBox: { w: 1.3, h: 1.2, d: 1.3, y: 0.48 },
    cam: { tx: 4.1, ty: 1.25, tz: 1.75, dist: 2.8, yaw: -1.25, pitch: 0.3 },
    phases: COCINA_SCENES.rot_13.phases,
  },
  {
    id: 'repeat_alpha', order: 10, locus: 'Percha del Loro', character: 'Loro Alfa', accent: '#ef4444',
    modelUrl: '/models/cocina/repeat_alpha.glb', anchor: [-4.75, 0.0, 1.95], rotY: 1.25, scale: 0.72,
    markerY: 2.1, hitBox: { w: 1.8, h: 2.2, d: 1.8, y: 1.05 },
    cam: { tx: -4.55, ty: 1.45, tz: 1.85, dist: 3.2, yaw: 1.2, pitch: 0.22 },
    phases: COCINA_SCENES.repeat_alpha.phases,
  },
  {
    id: 'search_and_replace', order: 11, locus: 'Encimera', character: 'El Ninja', accent: '#e11d48',
    modelUrl: '/models/cocina/search_and_replace.glb', anchor: [1.05, 1.0, 0.65], rotY: 0.0, scale: 0.58,
    markerY: 1.35, hitBox: { w: 1.8, h: 1.4, d: 1.4, y: 0.6 },
    cam: { tx: 1.05, ty: 1.55, tz: 0.65, dist: 3.0, yaw: -0.1, pitch: 0.3 },
    phases: COCINA_SCENES.search_and_replace.phases,
  },
  {
    id: 'ulstr', order: 12, locus: 'Batidora', character: 'Ultrón', accent: '#6366f1',
    modelUrl: '/models/cocina/ulstr.glb', anchor: [-4.95, 1.0, -0.55], rotY: Math.PI / 2, scale: 0.58,
    markerY: 1.45, hitBox: { w: 1.6, h: 1.5, d: 1.6, y: 0.68 },
    cam: { tx: -4.55, ty: 1.58, tz: -0.55, dist: 3.1, yaw: 1.48, pitch: 0.24 },
    phases: COCINA_SCENES.ulstr.phases,
  },
]

function transformLocalPointToWorld(pt, room) {
  const c = Math.cos(room.rotY)
  const s = Math.sin(room.rotY)
  return [
    room.offset[0] + pt[0] * c + pt[2] * s,
    room.offset[1] + pt[1],
    room.offset[2] - pt[0] * s + pt[2] * c,
  ]
}

function buildAllHouseStations() {
  const groups = [
    { roomId: 'cocina', list: COCINA_HOUSE_STATIONS },
    { roomId: 'salon', list: SALON_STATIONS },
    { roomId: 'dormitorio', list: DORMITORIO_STATIONS },
    { roomId: 'garaje', list: GARAJE_STATIONS },
  ]
  const all = []
  let globalIdx = 1
  groups.forEach(({ roomId, list }) => {
    const room = HOUSE_ROOM_BY_ID[roomId]
    list.forEach((st) => {
      const worldAnchor = transformLocalPointToWorld(st.anchor, room)
      const worldCamTarget = transformLocalPointToWorld([st.cam.tx, st.cam.ty, st.cam.tz], room)
      all.push({
        ...st,
        roomId,
        roomLabel: room.label,
        globalOrder: globalIdx,
        worldAnchor,
        worldCam: {
          tx: worldCamTarget[0],
          ty: worldCamTarget[1],
          tz: worldCamTarget[2],
          dist: st.cam.dist,
          yaw: st.cam.yaw + room.rotY,
          pitch: st.cam.pitch,
        },
      })
      globalIdx += 1
    })
  })
  return all
}

const ALL_HOUSE_STATIONS = buildAllHouseStations()
const HOUSE_STATION_BY_ID = Object.fromEntries(ALL_HOUSE_STATIONS.map((s) => [s.id, s]))

function makeRoomSignTexture(title, accentHex) {
  const c = document.createElement('canvas')
  c.width = 420
  c.height = 104
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 420, 104)
  ctx.fillStyle = 'rgba(20, 22, 30, 0.90)'
  ctx.beginPath()
  ctx.roundRect(8, 8, 404, 88, 26)
  ctx.fill()
  ctx.strokeStyle = accentHex
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.fillStyle = '#fffdf8'
  ctx.font = '800 34px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, 210, 54)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function makeMarkerTexture(order, locus, accentHex, active = false) {
  const c = document.createElement('canvas')
  c.width = 300
  c.height = 76
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 300, 76)
  ctx.fillStyle = active ? '#171923' : 'rgba(23, 25, 35, 0.84)'
  ctx.beginPath()
  ctx.roundRect(6, 6, 288, 64, 20)
  ctx.fill()
  ctx.strokeStyle = active ? accentHex : 'rgba(255, 255, 255, 0.22)'
  ctx.lineWidth = active ? 4.5 : 2.5
  ctx.stroke()
  ctx.fillStyle = accentHex
  ctx.beginPath()
  ctx.arc(36, 38, 19, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 20px "JetBrains Mono", ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(order), 36, 39)
  ctx.fillStyle = '#fffdf8'
  ctx.font = '800 20px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'left'
  const text = locus.length > 16 ? `${locus.slice(0, 15)}…` : locus
  ctx.fillText(text, 66, 39)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createStationMarker(st) {
  let active = false
  const tex = makeMarkerTexture(st.order, st.locus, st.accent, false)
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, opacity: 0.9 })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(1.16, 0.3, 1)
  sprite.userData.stationId = st.id
  sprite.renderOrder = 10
  const setActive = (next) => {
    if (next === active) return
    active = next
    const nextTex = makeMarkerTexture(st.order, st.locus, st.accent, active)
    mat.map?.dispose()
    mat.map = nextTex
    mat.needsUpdate = true
    sprite.scale.set(active ? 1.42 : 1.16, active ? 0.36 : 0.3, 1)
  }
  return { sprite, setActive }
}

/** Animador ligero para los 12 personajes de la Cocina dentro de la Casa Completa. */
function createCocinaHouseAnimators() {
  const makeSimpleBob = (extra) => ({
    setup(root) {
      if (!extra) return {}
      return extra(root)
    },
    update(st, phaseIdx, p, t, rig) {
      if (rig.loaded && rig.body) {
        rig.body.position.y = rig.rest.bodyPos.y + Math.sin(t * 2.8) * 0.032
      }
      if (rig.loaded && rig.armR) {
        rig.armR.rotation.z = rig.rest.armRRot.z + Math.sin(t * 3.6) * 0.25
      }
      if (rig.loaded && rig.head) {
        rig.head.rotation.y = rig.rest.headRot.y + Math.sin(t * 2.0) * 0.14
      }
      if (st.vessels) {
        const swap = phaseIdx === 1 ? 1 : 0
        st.vessels[0].material.color.setHex(swap ? 0xf59e0b : 0x0ea5e9)
        st.vessels[2].material.color.setHex(swap ? 0x0ea5e9 : 0xf59e0b)
        st.vessels[1].position.y = 0.22 + Math.sin(t * 3.2) * 0.06
      }
    },
  })

  const swapExtra = (root) => {
    const g = new THREE.Group()
    g.position.set(0.95, 0.06, 0.35)
    root.add(g)
    const colors = [0x0ea5e9, 0x38bdf8, 0xf59e0b]
    const vessels = colors.map((col, i) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.12, 0.34, 16),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.16 })
      )
      m.position.set((i - 1) * 0.42, 0.18, 0)
      g.add(m)
      return m
    })
    return { vessels }
  }

  const map = {}
  COCINA_HOUSE_STATIONS.forEach((s) => {
    map[s.id] = makeSimpleBob(s.id === 'ft_swap' ? swapExtra : null)
  })
  return map
}

function detectCurrentRoom(x, z) {
  for (let i = 0; i < HOUSE_ROOMS.length; i += 1) {
    const r = HOUSE_ROOMS[i]
    if (x >= r.bounds.x0 && x <= r.bounds.x1 && z >= r.bounds.z0 && z <= r.bounds.z1) {
      return r
    }
  }
  return null
}

/** Colisión suave global de toda la casa (28m × 22m) permitiendo caminar libremente por las 4 salas y el pasillo. */
function clampHouseWalkPosition(x, z) {
  let nx = Math.max(-13.4, Math.min(14.0, x))
  let nz = Math.max(-11.0, Math.min(10.8, z))

  // Separación central entre Cocina y Salón (x ∈ [-1.6, +1.0], z < -2.0) y entre Dormitorio y Garaje (x ∈ [-0.8, +1.6], z > +2.0)
  if (nz < -2.1 && nx > -1.7 && nx < 1.1) {
    nx = nx < -0.3 ? -1.7 : 1.1
  }
  if (nz > 2.1 && nx > -0.9 && nx < 1.7) {
    nx = nx < 0.4 ? -0.9 : 1.7
  }
  return [nx, nz]
}

export default function CasaCompletaWorld3D({
  selectedId = 'ft_swap',
  focusNonce = 0,
  onSelectExercise,
  height = 560,
}) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const [mode, setMode] = useState('walk') // Arranca listo para caminar libremente por toda la casa (y 1 clic a Casa completa)
  const [focusedId, setFocusedId] = useState(
    HOUSE_STATION_BY_ID[selectedId] ? selectedId : 'ft_swap'
  )
  const [nearbyId, setNearbyId] = useState(null)
  const [currentRoomLabel, setCurrentRoomLabel] = useState('Pasillo Central')
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [activePhase, setActivePhase] = useState(0)
  const [autoTour, setAutoTour] = useState(false)
  const [roomsLoaded, setRoomsLoaded] = useState(0)
  const [loadedCount, setLoadedCount] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const modeRef = useRef(mode)
  modeRef.current = mode
  const focusedIdRef = useRef(focusedId)
  focusedIdRef.current = focusedId
  const playingRef = useRef(playing)
  playingRef.current = playing
  const speedRef = useRef(speed)
  speedRef.current = speed
  const autoTourRef = useRef(autoTour)
  autoTourRef.current = autoTour
  const onSelectRef = useRef(onSelectExercise)
  onSelectRef.current = onSelectExercise

  const camGoalRef = useRef({ ...HOUSE_OVERVIEW_CAM })
  // Posición inicial en el pasillo central mirando hacia Cocina y Salón
  const walkRef = useRef({ x: 0.0, y: 1.68, z: 0.25, yaw: 0.42, pitch: -0.04 })
  const keysRef = useRef({ f: false, b: false, l: false, r: false })
  const phaseJumpRef = useRef(null)
  const lastExternalIdRef = useRef(selectedId)

  const hudStation = useMemo(() => {
    if (mode === 'focus') return HOUSE_STATION_BY_ID[focusedId] || ALL_HOUSE_STATIONS[0]
    if (mode === 'walk' && nearbyId) return HOUSE_STATION_BY_ID[nearbyId] || null
    return null
  }, [mode, focusedId, nearbyId])

  const hudPhaseMeta = useMemo(() => {
    if (!hudStation) return null
    return hudStation.phases[activePhase] || hudStation.phases[0]
  }, [hudStation, activePhase])

  const focusStation = (id, { notifyParent = true, stopTour = true } = {}) => {
    const st = HOUSE_STATION_BY_ID[id]
    if (!st) return
    if (stopTour) setAutoTour(false)
    setFocusedId(st.id)
    setMode('focus')
    camGoalRef.current = { ...st.worldCam }
    if (notifyParent) {
      lastExternalIdRef.current = st.id
      onSelectRef.current?.(st.id, st.roomId)
    }
  }

  const goOverview = () => {
    setAutoTour(false)
    setMode('overview')
    camGoalRef.current = { ...HOUSE_OVERVIEW_CAM }
  }

  const enterWalkMode = () => {
    setAutoTour(false)
    setMode('walk')
  }

  const jumpToRoom = (roomId) => {
    const r = HOUSE_ROOM_BY_ID[roomId]
    if (!r) return
    setAutoTour(false)
    if (modeRef.current === 'walk') {
      walkRef.current.x = r.walkSpawn.x
      walkRef.current.z = r.walkSpawn.z
      walkRef.current.yaw = r.walkSpawn.yaw
      walkRef.current.pitch = -0.06
      setCurrentRoomLabel(r.label)
    } else {
      setMode('overview')
      camGoalRef.current = { ...r.overviewCam }
    }
  }

  const stepStation = (delta) => {
    const idx = ALL_HOUSE_STATIONS.findIndex((s) => s.id === focusedIdRef.current)
    const nextIdx =
      ((idx < 0 ? 0 : idx) + delta + ALL_HOUSE_STATIONS.length) % ALL_HOUSE_STATIONS.length
    focusStation(ALL_HOUSE_STATIONS[nextIdx].id, { notifyParent: true, stopTour: true })
  }

  const jumpToPhase = (phaseIdx) => {
    const st = hudStation
    if (!st) return
    let acc = 0
    for (let i = 0; i < phaseIdx; i += 1) acc += st.phases[i].duration
    phaseJumpRef.current = acc + 0.05
    setActivePhase(phaseIdx)
  }

  useEffect(() => {
    if (!selectedId || !HOUSE_STATION_BY_ID[selectedId]) return
    if (selectedId === lastExternalIdRef.current && focusNonce === 0) return
    lastExternalIdRef.current = selectedId
    if (focusNonce > 0 || modeRef.current === 'focus') {
      focusStation(selectedId, { notifyParent: false, stopTour: true })
    } else {
      setFocusedId(selectedId)
    }
  }, [selectedId, focusNonce])

  useEffect(() => {
    if (!autoTour) return
    if (modeRef.current !== 'focus') {
      focusStation(focusedIdRef.current || 'ft_strlen', { notifyParent: true, stopTour: false })
    }
    const timer = window.setInterval(() => {
      const idx = ALL_HOUSE_STATIONS.findIndex((s) => s.id === focusedIdRef.current)
      const nextIdx = ((idx < 0 ? 0 : idx) + 1) % ALL_HOUSE_STATIONS.length
      focusStation(ALL_HOUSE_STATIONS[nextIdx].id, { notifyParent: true, stopTour: false })
    }, 6200)
    return () => window.clearInterval(timer)
  }, [autoTour])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === wrapperRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return
    try {
      if (document.fullscreenElement === wrapperRef.current) await document.exitFullscreen()
      else await wrapperRef.current.requestFullscreen()
    } catch {
      setIsFullscreen((v) => !v)
    }
  }

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let disposed = false

    const w = el.clientWidth || 760
    const h = el.clientHeight || height

    const scene = new THREE.Scene()
    const syncThemeBg = () => {
      const dark = isDarkMode()
      scene.background = new THREE.Color(dark ? 0x14161f : 0xefe9dd)
      scene.fog = new THREE.Fog(dark ? 0x14161f : 0xefe9dd, 34, 72)
    }
    syncThemeBg()

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(w, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDarkMode() ? 0.96 : 0.88
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envTarget.texture
    scene.environmentIntensity = 0.42

    const hemi = new THREE.HemisphereLight(0xfff6e6, 0x4b3f35, 0.64)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff2da, 1.38)
    keyLight.position.set(12, 22, 14)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 56
    keyLight.shadow.camera.left = -20
    keyLight.shadow.camera.right = 20
    keyLight.shadow.camera.top = 18
    keyLight.shadow.camera.bottom = -18
    keyLight.shadow.bias = -0.0005
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xb8d7ff, 0.44)
    rimLight.position.set(-14, 12, -14)
    scene.add(rimLight)

    const themeObs = new MutationObserver(() => {
      syncThemeBg()
      renderer.toneMappingExposure = isDarkMode() ? 0.96 : 0.88
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    // ── Pasillo Central Conectado & Plataforma Jardín de la Casa ──
    const terrace = new THREE.Mesh(
      new THREE.BoxGeometry(33.5, 0.24, 27.5),
      new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.86 })
    )
    terrace.position.set(0.2, -0.26, -0.2)
    terrace.receiveShadow = true
    scene.add(terrace)

    const corridor = new THREE.Mesh(
      new THREE.BoxGeometry(30.4, 0.08, 3.9),
      new THREE.MeshStandardMaterial({ color: 0x8b6b4d, roughness: 0.56 })
    )
    corridor.position.set(0.3, -0.035, 0.0)
    corridor.receiveShadow = true
    scene.add(corridor)

    // Alfombra guía del pasillo central + medallón central
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(28.0, 0.02, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xb84a2a, roughness: 0.82 })
    )
    runner.position.set(0.3, 0.012, 0.0)
    runner.receiveShadow = true
    scene.add(runner)

    const compassRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.25, 32),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.7, side: THREE.DoubleSide })
    )
    compassRing.rotation.x = -Math.PI / 2
    compassRing.position.set(0.0, 0.028, 0.0)
    scene.add(compassRing)

    // Grupos por habitación + carteles colgantes en cada umbral abierto
    const roomGroups = {}
    HOUSE_ROOMS.forEach((rm) => {
      const rg = new THREE.Group()
      rg.position.set(...rm.offset)
      rg.rotation.y = rm.rotY
      scene.add(rg)
      roomGroups[rm.id] = rg

      const signTex = makeRoomSignTexture(rm.label, rm.accent)
      const sign = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: true })
      )
      sign.position.set(...rm.signPos)
      sign.scale.set(2.5, 0.62, 1)
      scene.add(sign)
    })

    // Animadores por sala
    const animatorsByRoom = {
      cocina: createCocinaHouseAnimators(),
      salon: createSalonAnimators(),
      dormitorio: createDormitorioAnimators(),
      garaje: createGarajeAnimators(),
    }
    const focusLight = createFocusSpotlightRig(scene)

    const stationRuntimes = []
    const interactiveMeshes = []

    ALL_HOUSE_STATIONS.forEach((st) => {
      const rg = roomGroups[st.roomId]
      const totalCycle = st.phases.reduce((sum, p) => sum + p.duration, 0)

      const stationGroup = new THREE.Group()
      stationGroup.position.set(st.anchor[0], st.anchor[1], st.anchor[2])
      stationGroup.rotation.y = st.rotY
      stationGroup.scale.setScalar(st.scale)
      rg.add(stationGroup)

      const rig = {
        loaded: false,
        root: null,
        body: null,
        head: null,
        armL: null,
        armR: null,
        rest: {
          bodyPos: new THREE.Vector3(),
          bodyRot: new THREE.Euler(),
          headRot: new THREE.Euler(),
          armLRot: new THREE.Euler(),
          armRRot: new THREE.Euler(),
        },
      }

      const anim = animatorsByRoom[st.roomId]?.[st.id]
      const animState = anim ? anim.setup(stationGroup, rig) : {}
      const auraVfx = createStationAuraVfx(stationGroup, st.accent)

      const marker = createStationMarker(st)
      marker.sprite.position.set(
        st.worldAnchor[0],
        st.worldAnchor[1] + st.markerY,
        st.worldAnchor[2]
      )
      scene.add(marker.sprite)
      interactiveMeshes.push(marker.sprite)

      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(st.hitBox.w, st.hitBox.h, st.hitBox.d),
        new THREE.MeshBasicMaterial({ visible: false })
      )
      hitMesh.position.set(st.worldAnchor[0], st.worldAnchor[1] + st.hitBox.y, st.worldAnchor[2])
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
        markerBaseY: st.worldAnchor[1] + st.markerY,
      })
    })

    // 1) Cargar las 4 habitaciones esculpidas en Blender en paralelo
    let rCount = 0
    HOUSE_ROOMS.forEach((rm) => {
      loadCachedGlb(rm.modelUrl)
        .then((gltf) => {
          if (disposed) return
          const clone = gltf.scene.clone(true)
          clone.traverse((obj) => {
            obj.userData.isSharedGltf = true
            if (obj.isMesh) {
              obj.castShadow = true
              obj.receiveShadow = true
            }
          })
          roomGroups[rm.id].add(clone)
          rCount += 1
          setRoomsLoaded(rCount)
        })
        .catch(() => {
          if (!disposed) {
            rCount += 1
            setRoomsLoaded(rCount)
          }
        })
    })

    // 2) Cargar progresivamente los 56 personajes esculpidos en Blender
    let loaded = 0
    stationRuntimes.forEach((rt) => {
      loadCachedGlb(rt.def.modelUrl)
        .then((gltf) => {
          if (disposed) return
          const actorClone = gltf.scene.clone(true)
          actorClone.traverse((obj) => {
            obj.userData.isSharedGltf = true
            if (rt.def.id === 'rot_13' && obj.name?.startsWith('drawer_')) obj.visible = false
            if (obj.isMesh && obj.visible) {
              obj.castShadow = false
              obj.receiveShadow = true
            }
          })
          actorClone.updateMatrixWorld(true)
          const box = new THREE.Box3()
          actorClone.traverse((obj) => {
            if (obj.isMesh && obj.visible) box.expandByObject(obj)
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
          } else {
            rig.body = findByPrefix(actorClone, 'char_body') || actorClone
            rig.head = findByPrefix(actorClone, 'char_head')
            rig.armL = findByPrefix(actorClone, 'char_arm_L')
            rig.armR = findByPrefix(actorClone, 'char_arm_R')
          }
          rig.rest = {
            bodyPos: rig.body ? rig.body.position.clone() : new THREE.Vector3(),
            bodyRot: rig.body ? rig.body.rotation.clone() : new THREE.Euler(),
            headRot: rig.head ? rig.head.rotation.clone() : new THREE.Euler(),
            armLRot: rig.armL ? rig.armL.rotation.clone() : new THREE.Euler(),
            armRRot: rig.armR ? rig.armR.rotation.clone() : new THREE.Euler(),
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
            2.4,
            Math.min(44.0, camGoalRef.current.dist - (dist - lastPinchDist) * 0.04)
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
        camGoalRef.current.pitch = Math.max(0.1, Math.min(1.22, camGoalRef.current.pitch + dy * 0.0058))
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
          if (hitId && HOUSE_STATION_BY_ID[hitId]) {
            const st = HOUSE_STATION_BY_ID[hitId]
            setAutoTour(false)
            setFocusedId(hitId)
            setMode('focus')
            camGoalRef.current = { ...st.worldCam }
            lastExternalIdRef.current = hitId
            onSelectRef.current?.(hitId, st.roomId)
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
        2.4,
        Math.min(44.0, camGoalRef.current.dist + e.deltaY * 0.012)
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
    let lastNearby = null
    let lastRoomLbl = 'Pasillo Central'

    const animate = (now) => {
      if (disposed) return
      raf = requestAnimationFrame(animate)

      const dt = Math.min(0.05, (now - lastNow) / 1000)
      lastNow = now

      if (phaseJumpRef.current !== null) {
        elapsed = phaseJumpRef.current
        phaseJumpRef.current = null
      } else if (playingRef.current) {
        elapsed += dt * speedRef.current
      }

      if (modeRef.current === 'walk') {
        const keys = keysRef.current
        const fwd = (keys.f ? 1 : 0) - (keys.b ? 1 : 0)
        const strafe = (keys.r ? 1 : 0) - (keys.l ? 1 : 0)
        if (fwd !== 0 || strafe !== 0) {
          const moveSpeed = 5.2 * dt
          const sy = Math.sin(walkRef.current.yaw)
          const cy = Math.cos(walkRef.current.yaw)
          const nextX = walkRef.current.x + (-sy * fwd + cy * strafe) * moveSpeed
          const nextZ = walkRef.current.z + (-cy * fwd - sy * strafe) * moveSpeed
          const [cx, cz] = clampHouseWalkPosition(nextX, nextZ)
          walkRef.current.x = cx
          walkRef.current.z = cz
        }
        const bob = keys.f || keys.b || keys.l || keys.r ? Math.sin(now * 0.012) * 0.036 : 0
        camera.position.set(walkRef.current.x, walkRef.current.y + bob, walkRef.current.z)
        const lx = walkRef.current.x - Math.sin(walkRef.current.yaw) * Math.cos(walkRef.current.pitch)
        const ly = walkRef.current.y + Math.sin(walkRef.current.pitch)
        const lz = walkRef.current.z - Math.cos(walkRef.current.yaw) * Math.cos(walkRef.current.pitch)
        camera.lookAt(lx, ly, lz)

        const rm = detectCurrentRoom(walkRef.current.x, walkRef.current.z)
        const nextLbl = rm ? rm.label : 'Pasillo Central'
        if (nextLbl !== lastRoomLbl) {
          lastRoomLbl = nextLbl
          setCurrentRoomLabel(nextLbl)
        }

        let closest = null
        let bestD = 3.2
        for (let i = 0; i < ALL_HOUSE_STATIONS.length; i += 1) {
          const s = ALL_HOUSE_STATIONS[i]
          const d = Math.hypot(
            s.worldAnchor[0] - walkRef.current.x,
            s.worldAnchor[2] - walkRef.current.z
          )
          if (d < bestD) {
            bestD = d
            closest = s.id
          }
        }
        if (closest !== lastNearby) {
          lastNearby = closest
          setNearbyId(closest)
          if (closest) {
            const st = HOUSE_STATION_BY_ID[closest]
            lastExternalIdRef.current = closest
            onSelectRef.current?.(closest, st?.roomId)
          }
        }
      } else {
        const g = camGoalRef.current
        const k = 1 - Math.exp(-dt * 6.5)
        camState.tx += (g.tx - camState.tx) * k
        camState.ty += (g.ty - camState.ty) * k
        camState.tz += (g.tz - camState.tz) * k
        camState.dist += (g.dist - camState.dist) * k
        let dyaw = g.yaw - camState.yaw
        while (dyaw > Math.PI) dyaw -= Math.PI * 2
        while (dyaw < -Math.PI) dyaw += Math.PI * 2
        camState.yaw += dyaw * k
        camState.pitch += (g.pitch - camState.pitch) * k

        const horiz = Math.cos(camState.pitch) * camState.dist
        camera.position.set(
          camState.tx + Math.sin(camState.yaw) * horiz,
          camState.ty + Math.sin(camState.pitch) * camState.dist,
          camState.tz + Math.cos(camState.yaw) * horiz
        )
        camera.lookAt(camState.tx, camState.ty, camState.tz)
      }

      const activeHudId =
        modeRef.current === 'focus'
          ? focusedIdRef.current
          : modeRef.current === 'walk'
          ? lastNearby
          : null

      const camX = camera.position.x
      const camZ = camera.position.z
      const isOverview = modeRef.current === 'overview'

      for (let i = 0; i < stationRuntimes.length; i += 1) {
        const rt = stationRuntimes[i]
        const dist = Math.hypot(rt.def.worldAnchor[0] - camX, rt.def.worldAnchor[2] - camZ)
        const shouldAnimate = isOverview || dist < 24 || rt.def.id === activeHudId
        if (!shouldAnimate) continue

        const cycleT = elapsed % rt.totalCycle
        let acc = 0
        let phaseIdx = 0
        let p = 0
        for (let j = 0; j < rt.def.phases.length; j += 1) {
          const dur = rt.def.phases[j].duration
          if (cycleT < acc + dur || j === rt.def.phases.length - 1) {
            phaseIdx = j
            p = Math.max(0, Math.min(1, (cycleT - acc) / dur))
            break
          }
          acc += dur
        }

        if (rt.anim) {
          rt.anim.update(rt.animState, phaseIdx, p, elapsed + i * 0.29, rt.rig)
        }

        const isHighlighted = rt.def.id === activeHudId || rt.def.id === hoveredStationId
        rt.auraVfx?.update(elapsed + i * 0.29, isHighlighted)
        rt.marker.setActive(isHighlighted)
        rt.marker.sprite.position.y =
          rt.markerBaseY + Math.sin(elapsed * 2.2 + i) * 0.04 + (isHighlighted ? 0.08 : 0)

        if (rt.def.id === activeHudId && (phaseIdx !== lastHudPhase || activeHudId !== lastHudId)) {
          lastHudPhase = phaseIdx
          lastHudId = activeHudId
          setActivePhase(phaseIdx)
        }
      }

      const spotId = activeHudId || hoveredStationId
      const spotSt = spotId ? HOUSE_STATION_BY_ID[spotId] : null
      focusLight.setTarget(spotSt?.worldAnchor, spotSt?.accent, Boolean(spotSt))
      focusLight.update(dt)

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      themeObs.disconnect()
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)

      scene.traverse((obj) => {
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

  const setDpad = (dir, down) => {
    keysRef.current[dir] = down
  }

  const loadingAll = roomsLoaded < HOUSE_ROOMS.length || loadedCount < ALL_HOUSE_STATIONS.length
  const currentIdx = ALL_HOUSE_STATIONS.findIndex((s) => s.id === (hudStation?.id || focusedId))

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : ''
      )}
    >
      {/* Barra superior de la Casa Completa Recorrible */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-3 py-2">
        <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 flex-wrap">
          <button
            type="button"
            onClick={enterWalkMode}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors',
              mode === 'walk'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Footprints size={12} />
            <span>Caminar toda la casa</span>
          </button>
          <button
            type="button"
            onClick={goOverview}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors',
              mode === 'overview'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Eye size={12} />
            <span>Planta 3D (4 salas)</span>
          </button>
          <button
            type="button"
            onClick={() => focusStation(focusedId || 'ft_swap', { notifyParent: true, stopTour: false })}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors',
              mode === 'focus'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:text-ink hover:bg-sunk'
            )}
          >
            <Compass size={12} />
            <span>Enfoque Loci</span>
          </button>
        </div>

        {/* Accesos rápidos a cada sala caminando o mirando */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
            {HOUSE_ROOMS.map((rm) => (
              <button
                key={rm.id}
                type="button"
                onClick={() => jumpToRoom(rm.id)}
                title={`Ir a ${rm.label}`}
                className="rounded-md px-2 py-1 text-[10.5px] font-bold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
              >
                {rm.short}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => stepStation(-1)}
              title="Estación anterior"
              className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="px-1.5 font-mono text-[10.5px] font-bold text-ink">
              #{currentIdx >= 0 ? currentIdx + 1 : 1}/56
            </span>
            <button
              type="button"
              onClick={() => stepStation(1)}
              title="Siguiente estación"
              className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <ChevronRight size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            className={clsx(
              'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors',
              autoTour
                ? 'border-accent bg-accent text-white shadow-2xs'
                : 'border-line bg-surface text-ink-soft hover:text-ink hover:border-line-strong'
            )}
          >
            {autoTour ? <Pause size={12} /> : <Play size={12} />}
            <span className="hidden sm:inline">Tour</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Pantalla completa"
            aria-label="Pantalla completa"
            className="rounded-lg border border-line bg-surface p-1.5 text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Lienzo WebGL 3D único de la Casa Completa */}
      <div
        className={clsx('relative w-full min-h-0', isFullscreen ? 'flex-1' : '')}
        style={isFullscreen ? undefined : { height }}
      >
        <div ref={containerRef} className="h-full w-full" />

        {loadingAll && (
          <div className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-2 rounded-xl border border-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm">
            <Loader2 size={13} className="animate-spin text-accent" />
            <span>
              {roomsLoaded < 4
                ? `Construyendo 4 salas 3D (${roomsLoaded}/4)…`
                : `Cargando personajes (${loadedCount}/56)…`}
            </span>
          </div>
        )}

        {/* Indicador de sala actual al caminar libremente */}
        {mode === 'walk' && !hudStation && (
          <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-xl border border-accent-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-ink shadow-sm">
            <Home size={13} className="text-accent" />
            <span>Estás en: {currentRoomLabel}</span>
          </div>
        )}

        {hudStation && hudPhaseMeta && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
            <div className="pointer-events-auto rounded-xl border border-accent-line/80 bg-surface/95 backdrop-blur-md px-3 py-2 shadow-md max-w-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft border border-accent-line px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-accent-ink shrink-0">
                    <MapPin size={9} />
                    {hudStation.roomLabel} · #{hudStation.order}
                  </span>
                  <span className="text-[11px] font-bold text-ink truncate">
                    {hudStation.character}
                  </span>
                </div>
                {mode === 'focus' ? (
                  <button
                    type="button"
                    onClick={enterWalkMode}
                    className="shrink-0 rounded-md border border-line bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-soft hover:text-ink hover:border-line-strong transition-colors"
                  >
                    Seguir caminando
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => focusStation(hudStation.id, { notifyParent: true, stopTour: true })}
                    className="shrink-0 rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold text-white hover:opacity-95 transition-opacity"
                  >
                    Acercar
                  </button>
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-1.5">
                <Sparkles size={13} className="text-accent shrink-0" />
                <code className="font-mono text-xs sm:text-[13px] font-extrabold text-ink">
                  {hudPhaseMeta.code}
                </code>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                {hudPhaseMeta.caption}
              </p>
            </div>
          </div>
        )}

        {mode === 'walk' && (
          <div className="absolute bottom-3 right-3 z-10 grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface/95 backdrop-blur-md p-1.5 shadow-md">
            <span />
            <button
              type="button"
              aria-label="Avanzar"
              onPointerDown={() => setDpad('f', true)}
              onPointerUp={() => setDpad('f', false)}
              onPointerLeave={() => setDpad('f', false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-accent hover:text-white active:bg-accent active:text-white transition-colors"
            >
              <ArrowUp size={15} />
            </button>
            <span />
            <button
              type="button"
              aria-label="Izquierda"
              onPointerDown={() => setDpad('l', true)}
              onPointerUp={() => setDpad('l', false)}
              onPointerLeave={() => setDpad('l', false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-accent hover:text-white active:bg-accent active:text-white transition-colors"
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              aria-label="Retroceder"
              onPointerDown={() => setDpad('b', true)}
              onPointerUp={() => setDpad('b', false)}
              onPointerLeave={() => setDpad('b', false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-accent hover:text-white active:bg-accent active:text-white transition-colors"
            >
              <ArrowDown size={15} />
            </button>
            <button
              type="button"
              aria-label="Derecha"
              onPointerDown={() => setDpad('r', true)}
              onPointerUp={() => setDpad('r', false)}
              onPointerLeave={() => setDpad('r', false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-accent hover:text-white active:bg-accent active:text-white transition-colors"
            >
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        {!hudStation && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-xl border border-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-medium text-ink-soft shadow-sm">
            {mode === 'walk'
              ? 'WASD / flechas / D-pad para caminar por las 4 salas · Arrastra para mirar · Clic en un personaje para acercarte'
              : 'Planta 3D completa (56 personajes) · Arrastra para orbitar · Clic en cualquier personaje o pulsa Caminar'}
          </div>
        )}
      </div>

      {/* Barra inferior */}
      {hudStation ? (
        <div className="flex flex-col gap-2 border-t border-line bg-paper px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:opacity-95 transition-opacity"
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                <span>{playing ? 'Pausar' : 'Reproducir'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  jumpToPhase(0)
                  setPlaying(true)
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink hover:border-line-strong transition-colors"
              >
                <RotateCcw size={13} />
                <span>Reiniciar</span>
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
              {[0.7, 1, 1.5].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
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

          <div className="flex flex-wrap items-center gap-1.5">
            <Code2 size={13} className="text-ink-faint shrink-0 mr-0.5" />
            {hudStation.phases.map((p) => {
              const on = activePhase === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToPhase(p.id)}
                  className={clsx(
                    'shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all',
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
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper px-3 py-2 text-[11px] text-ink-soft">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-ok animate-pulse" />
            <span className="font-semibold text-ink">Casa Completa 3D · 4 salas · 56 personajes vivos</span>
            <span className="hidden sm:inline">· Recorrido libre conectado</span>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            <span>{playing ? 'Pausar casa' : 'Reanudar casa'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
