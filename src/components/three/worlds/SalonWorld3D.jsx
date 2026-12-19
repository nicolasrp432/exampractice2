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
} from 'lucide-react'
import clsx from 'clsx'
import {
  SALON_WORLD_MODEL_URL,
  SALON_OVERVIEW_CAM,
  SALON_STATIONS,
  SALON_STATION_BY_ID,
  createSalonAnimators,
} from './salonScenes'
import { createStationAuraVfx, createFocusSpotlightRig } from './palaceVfx'

/* ─────────────────────────────────────────────────────────────────────────────
   SalonWorld3D · Mundo 3D Completo y Recorrible · Nivel 2: El Salón

   · Escenario arquitectónico único esculpido en Blender (`salon_mundo.glb`,
     14m × 10.6m) con los 19 personajes esculpidos y sus 19 algoritmos en C
     animándose simultáneamente a 60fps en sus muebles reales.
   · 3 modos fluidos dentro del mismo salón:
     1. Salón completo (`overview`): vista panorámica 360° de las 19 escenas.
     2. Enfoque / Recorrido Loci (`focus`): clic en cualquier personaje en 3D o
        navegación `← Anterior / Siguiente → / Auto-tour` con HUD de código C.
     3. Caminar libre (`walk`): primera persona (WASD / flechas / D-pad táctil
        + arrastrar para mirar) con colisión suave alrededor de los muebles
        centrales y detección automática de la estación más cercana.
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
    if (!found && obj.name && obj.name.startsWith(prefix)) {
      found = obj
    }
  })
  return found
}

function isDarkMode() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
}

function makeMarkerTexture(order, locus, accentHex, active = false) {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 84
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 320, 84)

  ctx.fillStyle = active ? '#171923' : 'rgba(23, 25, 35, 0.86)'
  ctx.beginPath()
  ctx.roundRect(6, 6, 308, 72, 22)
  ctx.fill()

  ctx.strokeStyle = active ? accentHex : 'rgba(255, 255, 255, 0.24)'
  ctx.lineWidth = active ? 5 : 3
  ctx.stroke()

  ctx.fillStyle = accentHex
  ctx.beginPath()
  ctx.arc(40, 42, 21, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 22px "JetBrains Mono", ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(order), 40, 43)

  ctx.fillStyle = '#fffdf8'
  ctx.font = '800 22px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'left'
  const text = locus.length > 17 ? `${locus.slice(0, 16)}…` : locus
  ctx.fillText(text, 74, 43)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createStationMarker(st) {
  let active = false
  const tex = makeMarkerTexture(st.order, st.locus, st.accent, false)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    opacity: 0.92,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(1.22, 0.32, 1)
  sprite.userData.stationId = st.id
  sprite.renderOrder = 10

  const setActive = (next) => {
    if (next === active) return
    active = next
    const nextTex = makeMarkerTexture(st.order, st.locus, st.accent, active)
    mat.map?.dispose()
    mat.map = nextTex
    mat.needsUpdate = true
    sprite.scale.set(active ? 1.42 : 1.22, active ? 0.37 : 0.32, 1)
  }

  return { sprite, setActive }
}

/** Colisión suave del modo Caminar dentro del Salón (14m × 10.6m) respetando muebles centrales. */
function clampSalonWalkPosition(x, z) {
  let nx = Math.max(-5.8, Math.min(5.6, x))
  let nz = Math.max(-3.6, Math.min(4.4, z))

  // Evitar atravesar la mesita central (x ∈ [-1.15, 0.85], z ∈ [0.35, 1.75])
  if (nx > -1.15 && nx < 0.85 && nz > 0.35 && nz < 1.75) {
    const dxL = Math.abs(nx - -1.15)
    const dxR = Math.abs(nx - 0.85)
    const dzF = Math.abs(nz - 1.75)
    const dzB = Math.abs(nz - 0.35)
    const m = Math.min(dxL, dxR, dzF, dzB)
    if (m === dxL) nx = -1.15
    else if (m === dxR) nx = 0.85
    else if (m === dzF) nz = 1.75
    else nz = 0.35
  }

  // Evitar atravesar el sofá esmeralda (x ∈ [-3.25, -0.55], z ∈ [-1.45, 0.12])
  if (nx > -3.25 && nx < -0.55 && nz > -1.45 && nz < 0.12) {
    const dxL = Math.abs(nx - -3.25)
    const dxR = Math.abs(nx - -0.55)
    const dzF = Math.abs(nz - 0.12)
    const dzB = Math.abs(nz - -1.45)
    const m = Math.min(dxL, dxR, dzF, dzB)
    if (m === dxL) nx = -3.25
    else if (m === dxR) nx = -0.55
    else if (m === dzF) nz = 0.12
    else nz = -1.45
  }

  return [nx, nz]
}

export default function SalonWorld3D({
  selectedId = 'alpha_mirror',
  focusNonce = 0,
  onSelectExercise,
  height = 540,
}) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const [mode, setMode] = useState('overview') // 'overview' | 'focus' | 'walk'
  const [focusedId, setFocusedId] = useState(
    SALON_STATION_BY_ID[selectedId] ? selectedId : 'alpha_mirror'
  )
  const [nearbyId, setNearbyId] = useState(null)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [activePhase, setActivePhase] = useState(0)
  const [autoTour, setAutoTour] = useState(false)
  const [worldReady, setWorldReady] = useState(false)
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

  const camGoalRef = useRef({ ...SALON_OVERVIEW_CAM })
  const walkRef = useRef({ x: 0.0, y: 1.58, z: 3.85, yaw: 0.0, pitch: -0.04 })
  const keysRef = useRef({ f: false, b: false, l: false, r: false })
  const phaseJumpRef = useRef(null)
  const lastExternalIdRef = useRef(selectedId)

  const hudStation = useMemo(() => {
    if (mode === 'focus') return SALON_STATION_BY_ID[focusedId] || SALON_STATIONS[0]
    if (mode === 'walk' && nearbyId) return SALON_STATION_BY_ID[nearbyId] || null
    return null
  }, [mode, focusedId, nearbyId])

  const hudPhaseMeta = useMemo(() => {
    if (!hudStation) return null
    return hudStation.phases[activePhase] || hudStation.phases[0]
  }, [hudStation, activePhase])

  const focusStation = (id, { notifyParent = true, stopTour = true } = {}) => {
    const st = SALON_STATION_BY_ID[id]
    if (!st) return
    if (stopTour) setAutoTour(false)
    setFocusedId(st.id)
    setMode('focus')
    camGoalRef.current = { ...st.cam }
    if (notifyParent) {
      lastExternalIdRef.current = st.id
      onSelectRef.current?.(st.id)
    }
  }

  const goOverview = () => {
    setAutoTour(false)
    setMode('overview')
    camGoalRef.current = { ...SALON_OVERVIEW_CAM }
  }

  const enterWalkMode = () => {
    setAutoTour(false)
    setMode('walk')
  }

  const stepStation = (delta) => {
    const idx = SALON_STATIONS.findIndex((s) => s.id === focusedIdRef.current)
    const nextIdx = ((idx < 0 ? 0 : idx) + delta + SALON_STATIONS.length) % SALON_STATIONS.length
    focusStation(SALON_STATIONS[nextIdx].id, { notifyParent: true, stopTour: true })
  }

  const jumpToPhase = (phaseIdx) => {
    const st = hudStation
    if (!st) return
    let acc = 0
    for (let i = 0; i < phaseIdx; i += 1) acc += st.phases[i].duration
    phaseJumpRef.current = acc + 0.05
    setActivePhase(phaseIdx)
  }

  // Sincronización con el carrusel Loci externo
  useEffect(() => {
    if (!selectedId || !SALON_STATION_BY_ID[selectedId]) return
    if (selectedId === lastExternalIdRef.current && focusNonce === 0) return
    lastExternalIdRef.current = selectedId
    if (focusNonce > 0 || modeRef.current === 'focus') {
      focusStation(selectedId, { notifyParent: false, stopTour: true })
    } else {
      setFocusedId(selectedId)
    }
  }, [selectedId, focusNonce])

  // Auto-tour fluido por los 19 loci del Salón
  useEffect(() => {
    if (!autoTour) return
    if (modeRef.current !== 'focus') {
      focusStation(focusedIdRef.current || 'alpha_mirror', { notifyParent: true, stopTour: false })
    }
    const timer = window.setInterval(() => {
      const idx = SALON_STATIONS.findIndex((s) => s.id === focusedIdRef.current)
      const nextIdx = ((idx < 0 ? 0 : idx) + 1) % SALON_STATIONS.length
      focusStation(SALON_STATIONS[nextIdx].id, { notifyParent: true, stopTour: false })
    }, 6800)
    return () => window.clearInterval(timer)
  }, [autoTour])

  // Pantalla completa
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
      scene.background = new THREE.Color(dark ? 0x16141a : 0xf2e9dc)
      scene.fog = new THREE.Fog(dark ? 0x16141a : 0xf2e9dc, 20, 40)
    }
    syncThemeBg()

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 80)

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

    // Iluminación equilibrada para colores intensos y sombras cálidas en el Salón
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x5d4431, 0.58)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.38)
    keyLight.position.set(5.5, 11.2, 7.8)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 30
    keyLight.shadow.camera.left = -9
    keyLight.shadow.camera.right = 9
    keyLight.shadow.camera.top = 9
    keyLight.shadow.camera.bottom = -9
    keyLight.shadow.bias = -0.0004
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xbad7ff, 0.42)
    rimLight.position.set(-7.5, 6.2, -6.5)
    scene.add(rimLight)

    // Luz suave cálida sobre la lámpara de pie y la pecera
    const lampLight = new THREE.PointLight(0xffd27a, 0.85, 7.5, 1.6)
    lampLight.position.set(-5.6, 2.2, -4.1)
    scene.add(lampLight)

    const aquaLight = new THREE.PointLight(0x22d3ee, 0.75, 5.5, 1.8)
    aquaLight.position.set(0.25, 1.65, -4.2)
    scene.add(aquaLight)

    const themeObs = new MutationObserver(() => {
      syncThemeBg()
      renderer.toneMappingExposure = isDarkMode() ? 0.96 : 0.88
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const animators = createSalonAnimators()
    const focusLight = createFocusSpotlightRig(scene)
    const stationRuntimes = []
    const interactiveMeshes = []

    SALON_STATIONS.forEach((st) => {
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
        rest: {
          bodyPos: new THREE.Vector3(),
          bodyRot: new THREE.Euler(),
          headRot: new THREE.Euler(),
          armLRot: new THREE.Euler(),
          armRRot: new THREE.Euler(),
        },
      }

      const anim = animators[st.id]
      const animState = anim ? anim.setup(stationGroup, rig) : {}
      const auraVfx = createStationAuraVfx(stationGroup, st.accent)

      const marker = createStationMarker(st)
      marker.sprite.position.set(st.anchor[0], st.anchor[1] + st.markerY, st.anchor[2])
      scene.add(marker.sprite)
      interactiveMeshes.push(marker.sprite)

      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(st.hitBox.w, st.hitBox.h, st.hitBox.d),
        new THREE.MeshBasicMaterial({ visible: false })
      )
      hitMesh.position.set(st.anchor[0], st.anchor[1] + st.hitBox.y, st.anchor[2])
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

    // 1) Cargar la arquitectura completa del Salón (`salon_mundo.glb`)
    loadCachedGlb(SALON_WORLD_MODEL_URL)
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

    // 2) Cargar en paralelo los 19 personajes esculpidos en Blender
    let loaded = 0
    stationRuntimes.forEach((rt) => {
      loadCachedGlb(rt.def.modelUrl)
        .then((gltf) => {
          if (disposed) return
          const actorClone = gltf.scene.clone(true)
          actorClone.traverse((obj) => {
            obj.userData.isSharedGltf = true
            if (obj.isMesh) {
              obj.castShadow = true
              obj.receiveShadow = true
            }
          })

          // Apoyar 100% al ras (y = 0) y centrar horizontalmente con Box3
          actorClone.updateMatrixWorld(true)
          const box = new THREE.Box3().setFromObject(actorClone)
          if (!box.isEmpty()) {
            const center = box.getCenter(new THREE.Vector3())
            actorClone.position.set(-center.x, -box.min.y, -center.z)
          }

          rt.group.add(actorClone)
          actorClone.updateMatrixWorld(true)

          const rig = rt.rig
          rig.root = actorClone
          rig.body = findByPrefix(actorClone, 'char_body') || actorClone
          rig.head = findByPrefix(actorClone, 'char_head')
          rig.armL = findByPrefix(actorClone, 'char_arm_L')
          rig.armR = findByPrefix(actorClone, 'char_arm_R')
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
            Math.min(18.5, camGoalRef.current.dist - (dist - lastPinchDist) * 0.025)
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
          if (hitId && SALON_STATION_BY_ID[hitId]) {
            setAutoTour(false)
            setFocusedId(hitId)
            setMode('focus')
            camGoalRef.current = { ...SALON_STATION_BY_ID[hitId].cam }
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
        Math.min(18.5, camGoalRef.current.dist + e.deltaY * 0.0075)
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

      // Actualizar cámara (modo Caminar o transición suave en Vista general / Enfoque)
      if (modeRef.current === 'walk') {
        const keys = keysRef.current
        const fwd = (keys.f ? 1 : 0) - (keys.b ? 1 : 0)
        const strafe = (keys.r ? 1 : 0) - (keys.l ? 1 : 0)
        if (fwd !== 0 || strafe !== 0) {
          const moveSpeed = 3.6 * dt
          const sy = Math.sin(walkRef.current.yaw)
          const cy = Math.cos(walkRef.current.yaw)
          const nextX = walkRef.current.x + (-sy * fwd + cy * strafe) * moveSpeed
          const nextZ = walkRef.current.z + (-cy * fwd - sy * strafe) * moveSpeed
          const [cx, cz] = clampSalonWalkPosition(nextX, nextZ)
          walkRef.current.x = cx
          walkRef.current.z = cz
        }
        const bob =
          keys.f || keys.b || keys.l || keys.r ? Math.sin(now * 0.011) * 0.032 : 0
        camera.position.set(walkRef.current.x, walkRef.current.y + bob, walkRef.current.z)
        const lx = walkRef.current.x - Math.sin(walkRef.current.yaw) * Math.cos(walkRef.current.pitch)
        const ly = walkRef.current.y + Math.sin(walkRef.current.pitch)
        const lz = walkRef.current.z - Math.cos(walkRef.current.yaw) * Math.cos(walkRef.current.pitch)
        camera.lookAt(lx, ly, lz)

        // Detectar la estación más cercana al caminar
        let closest = null
        let bestD = 3.2
        for (let i = 0; i < SALON_STATIONS.length; i += 1) {
          const s = SALON_STATIONS[i]
          const d = Math.hypot(s.anchor[0] - walkRef.current.x, s.anchor[2] - walkRef.current.z)
          if (d < bestD) {
            bestD = d
            closest = s.id
          }
        }
        if (closest !== lastNearby) {
          lastNearby = closest
          setNearbyId(closest)
          if (closest) {
            lastExternalIdRef.current = closest
            onSelectRef.current?.(closest)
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

      // Animar las 19 estaciones simultáneamente a 60fps
      const activeHudId =
        modeRef.current === 'focus'
          ? focusedIdRef.current
          : modeRef.current === 'walk'
          ? lastNearby
          : null

      for (let i = 0; i < stationRuntimes.length; i += 1) {
        const rt = stationRuntimes[i]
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
          rt.anim.update(rt.animState, phaseIdx, p, elapsed + i * 0.37, rt.rig)
        }

        const isHighlighted = rt.def.id === activeHudId || rt.def.id === hoveredStationId
        rt.auraVfx?.update(elapsed + i * 0.37, isHighlighted)
        rt.marker.setActive(isHighlighted)
        rt.marker.sprite.position.y =
          rt.markerBaseY + Math.sin(elapsed * 2.4 + i) * 0.045 + (isHighlighted ? 0.08 : 0)

        if (rt.def.id === activeHudId && (phaseIdx !== lastHudPhase || activeHudId !== lastHudId)) {
          lastHudPhase = phaseIdx
          lastHudId = activeHudId
          setActivePhase(phaseIdx)
        }
      }

      const spotId = activeHudId || hoveredStationId
      const spotSt = spotId ? SALON_STATION_BY_ID[spotId] : null
      focusLight.setTarget(spotSt?.anchor, spotSt?.accent, Boolean(spotSt))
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

  const loadingAll = !worldReady || loadedCount < SALON_STATIONS.length
  const currentIdx = SALON_STATIONS.findIndex((s) => s.id === (hudStation?.id || focusedId))

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : ''
      )}
    >
      {/* Barra superior del Mundo 3D Unificado · Nivel 2: El Salón */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-3 py-2">
        <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 flex-wrap">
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
            <span>Salón completo</span>
          </button>
          <button
            type="button"
            onClick={() => focusStation(focusedId || 'alpha_mirror', { notifyParent: true, stopTour: false })}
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
            <span>Caminar</span>
          </button>
        </div>

        {/* Navegación Loci (← Anterior / #n/19 / Siguiente → / Auto-tour) + Pantalla completa */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => stepStation(-1)}
              title="Estación anterior"
              className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <ChevronLeft size={13} />
              <span className="hidden sm:inline">Anterior</span>
            </button>
            <span className="px-2 font-mono text-[10.5px] font-bold text-ink">
              #{currentIdx >= 0 ? currentIdx + 1 : 1}/{SALON_STATIONS.length}
            </span>
            <button
              type="button"
              onClick={() => stepStation(1)}
              title="Siguiente estación"
              className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            className={clsx(
              'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors',
              autoTour
                ? 'border-accent bg-accent text-white shadow-2xs'
                : 'border-line bg-surface text-ink-soft hover:text-ink hover:border-line-strong'
            )}
          >
            {autoTour ? <Pause size={12} /> : <Play size={12} />}
            <span>Auto-tour</span>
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

      {/* Lienzo WebGL 3D único del Salón Completo */}
      <div
        className={clsx('relative w-full min-h-0', isFullscreen ? 'flex-1' : '')}
        style={isFullscreen ? undefined : { height }}
      >
        <div ref={containerRef} className="h-full w-full" />

        {loadingAll && (
          <div className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-2 rounded-xl border border-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm">
            <Loader2 size={13} className="animate-spin text-accent" />
            <span>
              {worldReady
                ? `Cargando personajes 3D (${loadedCount}/${SALON_STATIONS.length})…`
                : 'Cargando Salón 3D esculpido…'}
            </span>
          </div>
        )}

        {hudStation && hudPhaseMeta && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
            <div className="pointer-events-auto rounded-xl border border-accent-line/80 bg-surface/95 backdrop-blur-md px-3 py-2 shadow-md max-w-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft border border-accent-line px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-accent-ink shrink-0">
                    <MapPin size={9} />
                    #{hudStation.order} · {hudStation.locus}
                  </span>
                  <span className="text-[11px] font-bold text-ink truncate">
                    {hudStation.character}
                  </span>
                </div>
                {mode === 'focus' ? (
                  <button
                    type="button"
                    onClick={goOverview}
                    className="shrink-0 rounded-md border border-line bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-soft hover:text-ink hover:border-line-strong transition-colors"
                  >
                    Vista general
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

            {hudPhaseMeta.vars?.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 shrink-0 whitespace-nowrap rounded-xl border border-line bg-surface/95 backdrop-blur-md px-2.5 py-1.5 font-mono text-[11px] shadow-sm">
                {hudPhaseMeta.vars.map((item, idx) => (
                  <span key={`${item.k}-${idx}`} className="inline-flex items-center gap-1 whitespace-nowrap">
                    {idx > 0 && <span className="text-line-strong mr-0.5">·</span>}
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
            Haz clic en cualquier personaje para acercarte · Arrastra para{' '}
            {mode === 'walk' ? 'mirar' : 'orbitar'} · WASD para caminar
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
            <span className="font-semibold text-ink">19 personajes esculpidos vivos a la vez</span>
            <span className="hidden sm:inline">· Salón 3D completo (14m × 10.6m)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition-colors"
            >
              {playing ? <Pause size={12} /> : <Play size={12} />}
              <span>{playing ? 'Pausar mundo' : 'Reanudar mundo'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
