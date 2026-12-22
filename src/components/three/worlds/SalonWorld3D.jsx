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
import {
  SALON_WORLD_MODEL_URL,
  SALON_OVERVIEW_CAM,
  SALON_STATIONS,
  SALON_STATION_BY_ID,
  createSalonAnimators,
} from './salonScenes'
import { createStationAuraVfx, createFocusSpotlightRig } from './palaceVfx'
import { TouchWalkJoystick, CollapsibleLociHud, WorldStepBar } from './MobileWalkControls'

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
  return (
    typeof document !== 'undefined' &&
    (document.documentElement.dataset.theme === 'dark' ||
      document.documentElement.classList.contains('dark'))
  )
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
  const joyRef = useRef({ fwd: 0, strafe: 0, turn: 0 })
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
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })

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
          bodyScale: new THREE.Vector3(1, 1, 1),
          headPos: new THREE.Vector3(),
          headRot: new THREE.Euler(),
          armLPos: new THREE.Vector3(),
          armLRot: new THREE.Euler(),
          armRPos: new THREE.Vector3(),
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
    loadCachedGlb(SALON_WORLD_MODEL_URL, { priority: true })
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
            bodyScale: rig.body ? rig.body.scale.clone() : new THREE.Vector3(1, 1, 1),
            headPos: rig.head ? rig.head.position.clone() : new THREE.Vector3(),
            headRot: rig.head ? rig.head.rotation.clone() : new THREE.Euler(),
            armLPos: rig.armL ? rig.armL.position.clone() : new THREE.Vector3(),
            armLRot: rig.armL ? rig.armL.rotation.clone() : new THREE.Euler(),
            armRPos: rig.armR ? rig.armR.position.clone() : new THREE.Vector3(),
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

      if (phaseJumpRef.current !== null) {
        elapsed = phaseJumpRef.current
        phaseJumpRef.current = null
      } else if (playingRef.current) {
        elapsed += dt * speedRef.current
      }

      // Actualizar cámara (modo Caminar o transición suave en Vista general / Enfoque)
      if (modeRef.current === 'walk') {
        const keys = keysRef.current
        const joy = joyRef.current
        if (joy.turn !== 0) walkRef.current.yaw += joy.turn * 2.1 * dt
        const fwd = Math.max(-1, Math.min(1, (keys.f ? 1 : 0) - (keys.b ? 1 : 0) + joy.fwd))
        const strafe = Math.max(-1, Math.min(1, (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.strafe))
        if (Math.abs(fwd) > 0.01 || Math.abs(strafe) > 0.01) {
          const moveSpeed = 3.8 * dt
          const sy = Math.sin(walkRef.current.yaw)
          const cy = Math.cos(walkRef.current.yaw)
          const nextX = walkRef.current.x + (-sy * fwd + cy * strafe) * moveSpeed
          const nextZ = walkRef.current.z + (-cy * fwd - sy * strafe) * moveSpeed
          const [cx, cz] = clampSalonWalkPosition(nextX, nextZ)
          walkRef.current.x = cx
          walkRef.current.z = cz
        }
        const moving = Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05
        const bob = moving ? Math.sin(now * 0.011) * 0.032 : 0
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
      lifecycle.dispose()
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

  const handleJoyVector = (fwd, strafe) => {
    joyRef.current.fwd = fwd
    joyRef.current.strafe = strafe
  }
  const handleJoyTurn = (dir) => {
    joyRef.current.turn = dir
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
            <span className="hidden sm:inline">Salón completo</span>
            <span className="sm:hidden">Vista</span>
          </button>
          <button
            type="button"
            onClick={() => focusStation(focusedId || 'alpha_mirror', { notifyParent: true, stopTour: false })}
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
              {currentIdx >= 0 ? currentIdx + 1 : 1}/{SALON_STATIONS.length}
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

      {/* Lienzo WebGL 3D único del Salón Completo */}
      <div
        className={clsx('relative w-full min-h-0', isFullscreen ? 'flex-1' : 'h-[410px] sm:h-[540px]')}
      >
        <div ref={containerRef} className="h-full w-full" />

        {loadingAll && (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/95 backdrop-blur-md px-2.5 py-1 text-[10.5px] font-semibold text-ink shadow-sm">
            <Loader2 size={12} className="animate-spin text-accent" />
            <span>{worldReady ? `${loadedCount}/${SALON_STATIONS.length}` : 'Cargando 3D…'}</span>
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
            <span className="font-semibold text-ink truncate">Salón 3D · 19 escenas vivas</span>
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
