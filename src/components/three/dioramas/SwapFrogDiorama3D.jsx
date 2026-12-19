import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { attachRenderPause } from '../renderLifecycle'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Camera,
  Maximize2,
  Minimize2,
  Droplets,
  Code2,
  Loader2,
  EyeOff,
  FileCode2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   Escena Híbrida 3D Real (Blender GLB + Three.js PBR 60fps) · `ft_swap`

   · Escenario (`public/models/cocina_fregadero.glb`, ~221 KB, texturas 512px WebP)
     y personaje protagonista (`public/models/sapo_mago.glb`, ~384 KB) esculpidos
     en Blender 5.2.2 LTS con pivotes jerárquicos limpios.
   · Animación algorítmica en tiempo real con Three.js PBR:
     - Movimiento vivo del Sapo Mago (respiración, parpadeo, cabeza, brazos y varita).
     - 3 vasos de vidrio (`*a`, `tmp`, `*b`) con líquidos cian/ámbar vibrantes,
       chorros parabólicos 3D con 36 gotas voladoras y etiquetas en vivo.
     - Sincronización 1:1 paso a paso con `tmp = *a; *a = *b; *b = tmp;`.
   ──────────────────────────────────────────────────────────────────────────── */

const PHASES = [
  {
    id: 0,
    label: 'Inicio',
    code: 'void ft_swap(int *a, int *b)',
    caption: 'Estado inicial: *a guarda 42 (azul), *b guarda 7 (ámbar) y tmp está vacío.',
    duration: 2.0,
    aVal: '42',
    tmpVal: '∅',
    bVal: '7',
  },
  {
    id: 1,
    label: '1. tmp = *a',
    code: 'tmp = *a;',
    caption: 'El Sapo Mago levanta el agua azul (42) de *a y la vierte en el vaso temporal tmp.',
    duration: 3.4,
    aVal: '42 → ∅',
    tmpVal: '42',
    bVal: '7',
  },
  {
    id: 2,
    label: '2. *a = *b',
    code: '*a = *b;',
    caption: 'Con *a libre y seguro en tmp, pasa el agua ámbar (7) desde *b hacia *a.',
    duration: 3.4,
    aVal: '7',
    tmpVal: '42',
    bVal: '7 → ∅',
  },
  {
    id: 3,
    label: '3. *b = tmp',
    code: '*b = tmp;',
    caption: 'Finalmente devuelve el agua azul (42) desde tmp hasta *b sin perder ningún valor.',
    duration: 3.4,
    aVal: '7',
    tmpVal: '∅',
    bVal: '42',
  },
  {
    id: 4,
    label: 'Listo',
    code: '// *a == 7, *b == 42',
    caption: '¡Intercambio completado! El Sapo Mago celebra: *a ahora vale 7 y *b vale 42.',
    duration: 2.6,
    aVal: '7',
    tmpVal: '∅',
    bVal: '42',
  },
]

const TOTAL_CYCLE = PHASES.reduce((sum, p) => sum + p.duration, 0)

const PHASE_STARTS = PHASES.reduce((acc, p, idx) => {
  acc.push(idx === 0 ? 0 : acc[idx - 1] + PHASES[idx - 1].duration)
  return acc
}, [])

const CAM_PRESETS = {
  diorama: { label: 'Diorama', tx: 0.0, ty: 1.48, tz: 0.2, dist: 7.3, yaw: 0.22, pitch: 0.29 },
  frog:    { label: 'Sapo Mago', tx: -1.35, ty: 1.72, tz: 0.15, dist: 4.1, yaw: 0.44, pitch: 0.20 },
  vessels: { label: '3 Vasos', tx: 0.45, ty: 1.32, tz: 0.92, dist: 4.7, yaw: -0.14, pitch: 0.34 },
}

const COLOR_CYAN = new THREE.Color(0x0ea5e9)
const COLOR_CYAN_EMISSIVE = new THREE.Color(0x0284c7)
const COLOR_AMBER = new THREE.Color(0xf59e0b)
const COLOR_AMBER_EMISSIVE = new THREE.Color(0xd9614a)

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function getPhaseInfo(cycleTime) {
  const t = ((cycleTime % TOTAL_CYCLE) + TOTAL_CYCLE) % TOTAL_CYCLE
  let acc = 0
  for (let i = 0; i < PHASES.length; i++) {
    const end = acc + PHASES[i].duration
    if (t < end || i === PHASES.length - 1) {
      return { index: i, localT: Math.min(1, Math.max(0, (t - acc) / PHASES[i].duration)) }
    }
    acc = end
  }
  return { index: 0, localT: 0 }
}

/** Etiqueta 3D nítida sobre cada posavasos (`*a = 42`, `tmp`, `*b = 7`). */
function makeVesselLabelTexture(title, value, accentHex = '#2563eb') {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 104
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 256, 104)

  ctx.fillStyle = '#1f2026'
  ctx.beginPath()
  ctx.roundRect(6, 6, 244, 92, 22)
  ctx.fill()

  ctx.strokeStyle = accentHex
  ctx.lineWidth = 4.5
  ctx.stroke()

  ctx.fillStyle = '#a8a6a0'
  ctx.font = '700 26px "JetBrains Mono", ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, 128, 34)

  ctx.fillStyle = '#fffdf8'
  ctx.font = '800 32px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillText(value, 128, 70)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Construye un vaso de cristal físico con líquido interior vibrante, menisco brillante y posavasos. */
function createGlassVessel(labelTitle, initialValue, accentHex, x, y, z) {
  const root = new THREE.Group()
  root.position.set(x, y, z)

  // Posavasos de latón cepillado (fijo sobre la encimera de nogal)
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.45, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.30, metalness: 0.80 })
  )
  coaster.position.y = 0.025
  coaster.receiveShadow = true
  root.add(coaster)

  // Halo luminoso sutil alrededor del posavasos
  const haloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  })
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.54, 36), haloMat)
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.015
  root.add(halo)

  // Grupo móvil del vaso (levita e inclina suavemente al verter)
  const vesselGroup = new THREE.Group()
  vesselGroup.position.y = 0.055
  root.add(vesselGroup)

  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.31, 0.0),
    new THREE.Vector2(0.33, 0.04),
    new THREE.Vector2(0.37, 0.96),
    new THREE.Vector2(0.385, 1.01),
    new THREE.Vector2(0.355, 1.02),
    new THREE.Vector2(0.335, 0.96),
    new THREE.Vector2(0.295, 0.11),
    new THREE.Vector2(0.0, 0.11),
  ]
  const glassGeo = new THREE.LatheGeometry(pts, 40)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff8ff,
    opacity: 0.26,
    transparent: true,
    roughness: 0.06,
    metalness: 0.08,
    ior: 1.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const glassMesh = new THREE.Mesh(glassGeo, glassMat)
  glassMesh.renderOrder = 4
  glassMesh.receiveShadow = true
  vesselGroup.add(glassMesh)

  // Aro dorado fino en el borde superior del vaso
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.368, 0.015, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xd9a45b, roughness: 0.26, metalness: 0.85 })
  )
  rim.rotation.x = Math.PI / 2
  rim.position.y = 1.01
  vesselGroup.add(rim)

  // Volumen de líquido interior vibrante
  const liquidPivot = new THREE.Group()
  liquidPivot.position.y = 0.12
  vesselGroup.add(liquidPivot)

  const liquidMaxH = 0.78
  const liquidGeo = new THREE.CylinderGeometry(0.322, 0.282, liquidMaxH, 32)
  liquidGeo.translate(0, liquidMaxH / 2, 0)
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: COLOR_CYAN.clone(),
    emissive: COLOR_CYAN_EMISSIVE.clone(),
    emissiveIntensity: 0.34,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  })
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat)
  liquidMesh.castShadow = true
  liquidMesh.renderOrder = 2
  liquidPivot.add(liquidMesh)

  // Menisco brillante en la superficie del líquido
  const meniscusMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: COLOR_CYAN_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.08,
    transparent: true,
    opacity: 0.85,
  })
  const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.315, 32), meniscusMat)
  meniscus.rotation.x = -Math.PI / 2
  meniscus.renderOrder = 3
  liquidPivot.add(meniscus)

  // Onda de salpicadura en la superficie al recibir chorro
  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  })
  const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.11, 24), splashMat)
  splashRing.rotation.x = -Math.PI / 2
  splashRing.renderOrder = 3
  liquidPivot.add(splashRing)

  // Etiqueta flotante nítida delante del posavasos
  let lastVal = initialValue
  const labelTex = makeVesselLabelTexture(labelTitle, initialValue, accentHex)
  const labelMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false })
  const labelSprite = new THREE.Sprite(labelMat)
  labelSprite.scale.set(0.84, 0.34, 1)
  labelSprite.position.set(0, 0.24, 0.54)
  labelSprite.renderOrder = 12
  root.add(labelSprite)

  const setLiquid = (level, color, emissiveColor, splashIntensity = 0, time = 0) => {
    const clamped = Math.max(0, Math.min(1, level))
    if (clamped < 0.012) {
      liquidPivot.visible = false
      return
    }
    liquidPivot.visible = true
    liquidMesh.scale.set(1, clamped, 1)
    liquidMat.color.copy(color)
    liquidMat.emissive.copy(emissiveColor)

    const topY = clamped * liquidMaxH
    meniscus.position.y = topY + 0.004 + Math.sin(time * 5.2) * 0.004
    const topRadius = 0.282 + (0.322 - 0.282) * clamped
    const radScale = topRadius / 0.315
    meniscus.scale.setScalar(radScale)
    meniscusMat.emissive.copy(emissiveColor)

    if (splashIntensity > 0.02) {
      const pulse = (time * 3.2) % 1
      splashRing.visible = true
      splashRing.position.y = topY + 0.012
      splashRing.scale.setScalar(0.5 + pulse * 2.1)
      splashMat.opacity = (1 - pulse) * 0.72 * splashIntensity
    } else {
      splashRing.visible = false
    }
  }

  const updateLabel = (nextVal, nextAccent = accentHex) => {
    if (nextVal === lastVal) return
    lastVal = nextVal
    const nextTex = makeVesselLabelTexture(labelTitle, nextVal, nextAccent)
    labelMat.map?.dispose()
    labelMat.map = nextTex
    labelMat.needsUpdate = true
  }

  return {
    root,
    vesselGroup,
    haloMat,
    setLiquid,
    updateLabel,
    getPourPoint: () => new THREE.Vector3(x, y + 1.06 + (vesselGroup.position.y - 0.055), z),
  }
}

export default function SwapFrogDiorama3D({ height = 470 }) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [activePhase, setActivePhase] = useState(0)
  const [activeCam, setActiveCam] = useState('diorama')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [loadingModels, setLoadingModels] = useState(true)
  const [hudOpen, setHudOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )

  const playingRef = useRef(playing)
  const speedRef = useRef(speed)
  const cycleTimeRef = useRef(0)
  const camGoalRef = useRef({ ...CAM_PRESETS.diorama })

  useEffect(() => { playingRef.current = playing }, [playing])
  useEffect(() => { speedRef.current = speed }, [speed])

  const jumpToPhase = (phaseIdx) => {
    cycleTimeRef.current = PHASE_STARTS[phaseIdx] + 0.05
    setActivePhase(phaseIdx)
  }

  const selectCamPreset = (key) => {
    setActiveCam(key)
    camGoalRef.current = { ...CAM_PRESETS[key] }
  }

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let disposed = false
    setLoadingModels(true)

    const isDark = document.documentElement.dataset.theme === 'dark'
    const bgHex = isDark ? 0x16141a : 0xf5efe6

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgHex)
    scene.fog = new THREE.Fog(bgHex, 14, 30)

    const w = el.clientWidth || 720
    const h = el.clientHeight || height
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 0.96 : 0.88
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    // Entorno PBR de estudio controlado (reflejos nítidos sin sobreexponer los colores)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.42
    roomEnv.dispose()

    // Iluminación cálida equilibrada con alto contraste Pixar/editorial
    const hemi = new THREE.HemisphereLight(0xfff5e4, isDark ? 0x1e1928 : 0x8f7760, isDark ? 0.52 : 0.58)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.38)
    keyLight.position.set(5.2, 8.2, 5.4)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 25
    const s = 5.5
    keyLight.shadow.camera.left = -s
    keyLight.shadow.camera.right = s
    keyLight.shadow.camera.top = s
    keyLight.shadow.camera.bottom = -s
    keyLight.shadow.bias = -0.0004
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.42)
    rimLight.position.set(-5.8, 4.5, -3.5)
    scene.add(rimLight)

    // Luz cálida entrando desde la ventana de la cocina (derecha)
    const winLight = new THREE.PointLight(0xffdfb0, 0.72, 9, 1.7)
    winLight.position.set(2.1, 2.3, -1.2)
    scene.add(winLight)

    // Luz mágica que acompaña al chorro de líquido activo
    const streamLight = new THREE.PointLight(0x38bdf8, 0, 4.8, 1.8)
    scene.add(streamLight)

    // Referencias a pivotes del Sapo Mago cargado desde Blender (.glb)
    const frogRig = {
      loaded: false,
      root: null,
      body: null,
      head: null,
      eyelids: [],
      leftArm: null,
      rightArm: null,
      wandStar: null,
      wandLight: null,
      rest: {},
    }

    // Carga paralela de los dos activos esculpidos en Blender 5.2.2 LTS (~605 KB totales, 512px WebP)
    const loader = new GLTFLoader()
    Promise.all([
      loader.loadAsync('/models/cocina_fregadero.glb'),
      loader.loadAsync('/models/sapo_mago.glb'),
    ])
      .then(([sinkGltf, frogGltf]) => {
        if (disposed) return

        // 1. Escenario Cocina & Fregadero (Blender)
        const sinkScene = sinkGltf.scene
        sinkScene.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        scene.add(sinkScene)

        // 2. El Sapo Mago (Blender) situado junto al fregadero
        const frogScene = frogGltf.scene
        frogScene.position.set(-1.95, 0.18, 0.12)
        frogScene.rotation.y = 0.56
        frogScene.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        scene.add(frogScene)

        frogRig.root = frogScene
        frogRig.body = frogScene.getObjectByName('frog_body') || frogScene
        frogRig.head = frogScene.getObjectByName('frog_head')
        frogRig.leftArm = frogScene.getObjectByName('frog_arm_L')
        frogRig.rightArm = frogScene.getObjectByName('frog_arm_R')
        frogRig.wandStar = frogScene.getObjectByName('frog_wand_star')

        const lidL = frogScene.getObjectByName('frog_eyelid_L')
        const lidR = frogScene.getObjectByName('frog_eyelid_R')
        frogRig.eyelids = [lidL, lidR].filter(Boolean)

        frogRig.rest = {
          bodyY: frogRig.body?.position.y ?? 0,
          headY: frogRig.head?.rotation.y ?? 0,
          headZ: frogRig.head?.rotation.z ?? 0,
          lidX: frogRig.eyelids.map((l) => l.rotation.x),
          leftArmX: frogRig.leftArm?.rotation.x ?? 0,
          rightArmX: frogRig.rightArm?.rotation.x ?? 0,
          rightArmZ: frogRig.rightArm?.rotation.z ?? 0,
        }

        if (frogRig.wandStar) {
          const wl = new THREE.PointLight(0xffbe55, 1.35, 5.2, 1.8)
          frogRig.wandStar.add(wl)
          frogRig.wandLight = wl
        }

        frogRig.loaded = true
        setLoadingModels(false)
      })
      .catch(() => {
        if (!disposed) setLoadingModels(false)
      })

    // Gota de agua animada cayendo de la boquilla del grifo de cobre de Blender (0.05, 1.16, -0.26)
    const dripMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.05, clearcoat: 1.0 })
    )
    dripMesh.scale.set(0.85, 1.35, 0.85)
    scene.add(dripMesh)

    const dripRippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    })
    const dripRipple = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.075, 24), dripRippleMat)
    dripRipple.rotation.x = -Math.PI / 2
    dripRipple.position.set(0.05, -0.115, -0.26)
    scene.add(dripRipple)

    // 3. Los 3 vasos físicos de cristal (`*a`, `tmp`, `*b`) apoyados sobre la encimera frontal de nogal
    const vesselA = createGlassVessel('*a', '42', '#0ea5e9', -0.62, 0.18, 1.02)
    const vesselTmp = createGlassVessel('tmp', '∅', '#8b5cf6', 0.45, 0.18, 0.86)
    const vesselB = createGlassVessel('*b', '7', '#f59e0b', 1.52, 0.18, 1.02)
    scene.add(vesselA.root, vesselTmp.root, vesselB.root)

    // 4. Chorro líquido parabólico 3D + 36 gotas brillantes viajando por el arco
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: COLOR_CYAN.clone(),
      emissive: COLOR_CYAN_EMISSIVE.clone(),
      emissiveIntensity: 0.52,
      roughness: 0.08,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1.0,
    })
    const streamMesh = new THREE.Mesh(new THREE.BufferGeometry(), streamMat)
    streamMesh.visible = false
    streamMesh.renderOrder = 5
    scene.add(streamMesh)

    const DROPLET_COUNT = 36
    const dropletGeo = new THREE.SphereGeometry(0.044, 10, 8)
    const dropletMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: COLOR_CYAN_EMISSIVE.clone(),
      emissiveIntensity: 0.9,
      roughness: 0.1,
    })
    const droplets = Array.from({ length: DROPLET_COUNT }, () => {
      const m = new THREE.Mesh(dropletGeo, dropletMat)
      m.visible = false
      scene.add(m)
      return m
    })

    // Chispas doradas orbitando la estrella 3D de la varita de Blender
    const SPARK_COUNT = 22
    const sparkGeo = new THREE.OctahedronGeometry(0.036, 0)
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.9 })
    const sparks = Array.from({ length: SPARK_COUNT }, (_, idx) => {
      const m = new THREE.Mesh(sparkGeo, sparkMat)
      m.visible = false
      m.userData = { seed: idx * 1.37 }
      scene.add(m)
      return m
    })

    const updatePourStream = (fromVessel, toVessel, progress, color, emissiveColor, elapsed) => {
      const active = progress > 0.04 && progress < 0.96
      if (!active) {
        streamMesh.visible = false
        streamLight.intensity *= 0.85
        droplets.forEach((d) => { d.visible = false })
        return
      }

      const start = fromVessel.getPourPoint()
      const end = toVessel.getPourPoint()
      const mid = start.clone().lerp(end, 0.5)
      mid.y = Math.max(start.y, end.y) + 1.05 + Math.sin(elapsed * 4.5) * 0.06
      mid.z += 0.12

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const fade = Math.min(smoothstep(0.04, 0.18, progress), 1 - smoothstep(0.84, 0.96, progress))
      const radius = 0.062 * fade + Math.sin(elapsed * 12) * 0.006

      streamMesh.geometry.dispose()
      streamMesh.geometry = new THREE.TubeGeometry(curve, 28, Math.max(0.014, radius), 12, false)
      streamMat.color.copy(color)
      streamMat.emissive.copy(emissiveColor)
      streamMat.opacity = 0.9 * fade
      streamMesh.visible = true

      streamLight.position.copy(mid)
      streamLight.color.copy(emissiveColor)
      streamLight.intensity = 1.7 * fade

      dropletMat.emissive.copy(emissiveColor)
      droplets.forEach((d, idx) => {
        const u = (elapsed * 1.45 + idx / DROPLET_COUNT) % 1
        const pt = curve.getPoint(u)
        const jitter = Math.sin(elapsed * 8 + idx * 2.1) * 0.055
        d.position.set(pt.x + jitter, pt.y + Math.cos(elapsed * 7 + idx) * 0.04, pt.z + jitter * 0.6)
        const sVal = (0.55 + 0.65 * Math.sin(u * Math.PI)) * fade
        d.scale.setScalar(Math.max(0.01, sVal))
        d.visible = fade > 0.08
      })
    }

    // Órbita táctil y ratón suave 360°
    const camState = { ...camGoalRef.current }
    let dragging = false
    let lastX = 0
    let lastY = 0
    const activePointers = new Map()
    let lastPinchDist = 0

    const onPointerDown = (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (activePointers.size === 2) {
        const [p1, p2] = [...activePointers.values()]
        lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
        dragging = false
        return
      }
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      renderer.domElement.style.cursor = 'grabbing'
    }

    const onPointerMove = (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }
      if (activePointers.size === 2) {
        const [p1, p2] = [...activePointers.values()]
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
        if (lastPinchDist > 0) {
          camGoalRef.current.dist = Math.max(3.4, Math.min(11.5, camGoalRef.current.dist - (dist - lastPinchDist) * 0.02))
        }
        lastPinchDist = dist
        return
      }
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      camGoalRef.current.yaw -= dx * 0.0075
      camGoalRef.current.pitch = Math.max(0.08, Math.min(1.15, camGoalRef.current.pitch + dy * 0.006))
    }

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId)
      if (activePointers.size < 2) lastPinchDist = 0
      dragging = false
      renderer.domElement.style.cursor = 'grab'
    }

    const onWheel = (e) => {
      e.preventDefault()
      camGoalRef.current.dist = Math.max(3.4, Math.min(11.5, camGoalRef.current.dist + e.deltaY * 0.006))
    }

    const dom = renderer.domElement
    dom.style.cursor = 'grab'
    dom.style.touchAction = 'none'
    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth || 720
      const nh = el.clientHeight || height
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    })
    ro.observe(el)

    let raf = 0
    let lastNow = performance.now()
    let elapsed = 0
    let lastReportedPhase = -1
    const wandTipWorld = new THREE.Vector3()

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

      if (playingRef.current) {
        cycleTimeRef.current = (cycleTimeRef.current + dt * speedRef.current) % TOTAL_CYCLE
      }

      const { index: phaseIdx, localT } = getPhaseInfo(cycleTimeRef.current)
      if (phaseIdx !== lastReportedPhase) {
        lastReportedPhase = phaseIdx
        setActivePhase(phaseIdx)
      }

      // ── Cámara suave ──
      const k = 0.085
      camState.tx += (camGoalRef.current.tx - camState.tx) * k
      camState.ty += (camGoalRef.current.ty - camState.ty) * k
      camState.tz += (camGoalRef.current.tz - camState.tz) * k
      camState.dist += (camGoalRef.current.dist - camState.dist) * k
      camState.yaw += (camGoalRef.current.yaw - camState.yaw) * k
      camState.pitch += (camGoalRef.current.pitch - camState.pitch) * k

      const horiz = Math.cos(camState.pitch) * camState.dist
      camera.position.set(
        camState.tx + Math.sin(camState.yaw) * horiz,
        camState.ty + Math.sin(camState.pitch) * camState.dist,
        camState.tz + Math.cos(camState.yaw) * horiz
      )
      camera.lookAt(camState.tx, camState.ty, camState.tz)

      // ── Gota de agua cayendo del grifo de cobre de Blender ──
      const dripT = (elapsed * 0.55) % 1
      if (dripT < 0.72) {
        const fall = smoothstep(0.12, 0.72, dripT)
        dripMesh.visible = true
        dripMesh.position.set(0.05, 1.15 - fall * fall * 1.25, -0.26)
        dripRipple.visible = false
      } else {
        dripMesh.visible = false
        const rip = (dripT - 0.72) / 0.28
        dripRipple.visible = true
        dripRipple.scale.setScalar(0.6 + rip * 4.2)
        dripRippleMat.opacity = (1 - rip) * 0.55
      }

      // ── Coreografía física de los 3 vasos y el chorro mágico ──
      const transferP = smoothstep(0.12, 0.88, localT)
      let aLevel = 0.88, aCol = COLOR_CYAN, aEm = COLOR_CYAN_EMISSIVE, aSplash = 0
      let tmpLevel = 0, tmpCol = COLOR_CYAN, tmpEm = COLOR_CYAN_EMISSIVE, tmpSplash = 0
      let bLevel = 0.88, bCol = COLOR_AMBER, bEm = COLOR_AMBER_EMISSIVE, bSplash = 0

      let aLift = 0, aTilt = 0
      let tmpLift = 0, tmpTilt = 0
      let bLift = 0, bTilt = 0
      let frogHeadYaw = 0.12
      let wandWave = 0
      let celebrateBounce = 0

      if (phaseIdx === 0) {
        vesselA.updateLabel('42', '#0ea5e9')
        vesselTmp.updateLabel('∅', '#8b5cf6')
        vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(vesselA, vesselTmp, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = Math.sin(elapsed * 1.4) * 0.18
      } else if (phaseIdx === 1) {
        aLevel = 0.88 * (1 - transferP)
        tmpLevel = 0.88 * transferP
        tmpSplash = Math.sin(transferP * Math.PI)
        aLift = Math.sin(localT * Math.PI) * 0.34
        aTilt = -Math.sin(localT * Math.PI) * 0.22
        vesselA.updateLabel(transferP > 0.75 ? '∅' : '42', '#0ea5e9')
        vesselTmp.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(vesselA, vesselTmp, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = 0.04 + transferP * 0.20
        wandWave = Math.sin(localT * Math.PI * 2) * 0.38
      } else if (phaseIdx === 2) {
        aLevel = 0.88 * transferP
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        aSplash = Math.sin(transferP * Math.PI)
        tmpLevel = 0.88
        bLevel = 0.88 * (1 - transferP)
        bLift = Math.sin(localT * Math.PI) * 0.36
        bTilt = Math.sin(localT * Math.PI) * 0.24
        vesselA.updateLabel(transferP > 0.2 ? '7' : '∅', '#f59e0b')
        vesselTmp.updateLabel('42', '#0ea5e9')
        vesselB.updateLabel(transferP > 0.75 ? '∅' : '7', '#f59e0b')
        updatePourStream(vesselB, vesselA, localT, COLOR_AMBER, COLOR_AMBER_EMISSIVE, elapsed)
        frogHeadYaw = 0.30 - transferP * 0.28
        wandWave = -Math.sin(localT * Math.PI * 2) * 0.42
      } else if (phaseIdx === 3) {
        aLevel = 0.88
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        tmpLevel = 0.88 * (1 - transferP)
        bLevel = 0.88 * transferP
        bCol = COLOR_CYAN
        bEm = COLOR_CYAN_EMISSIVE
        bSplash = Math.sin(transferP * Math.PI)
        tmpLift = Math.sin(localT * Math.PI) * 0.34
        tmpTilt = -Math.sin(localT * Math.PI) * 0.22
        vesselA.updateLabel('7', '#f59e0b')
        vesselTmp.updateLabel(transferP > 0.75 ? '∅' : '42', '#8b5cf6')
        vesselB.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        updatePourStream(vesselTmp, vesselB, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = 0.14 + transferP * 0.24
        wandWave = Math.sin(localT * Math.PI * 2) * 0.38
      } else {
        aLevel = 0.88
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        tmpLevel = 0
        bLevel = 0.88
        bCol = COLOR_CYAN
        bEm = COLOR_CYAN_EMISSIVE
        vesselA.updateLabel('7', '#f59e0b')
        vesselTmp.updateLabel('∅', '#8b5cf6')
        vesselB.updateLabel('42', '#0ea5e9')
        updatePourStream(vesselA, vesselB, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        celebrateBounce = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.22
        frogHeadYaw = Math.sin(elapsed * 4) * 0.16
        wandWave = Math.sin(elapsed * 8) * 0.48
      }

      vesselA.vesselGroup.position.y = 0.055 + aLift
      vesselA.vesselGroup.rotation.z = aTilt
      vesselTmp.vesselGroup.position.y = 0.055 + tmpLift
      vesselTmp.vesselGroup.rotation.z = tmpTilt
      vesselB.vesselGroup.position.y = 0.055 + bLift
      vesselB.vesselGroup.rotation.z = bTilt

      vesselA.haloMat.opacity = phaseIdx === 1 || phaseIdx === 2 || phaseIdx === 4 ? 0.45 : 0.18
      vesselTmp.haloMat.opacity = phaseIdx === 1 || phaseIdx === 3 ? 0.52 : 0.18
      vesselB.haloMat.opacity = phaseIdx === 2 || phaseIdx === 3 || phaseIdx === 4 ? 0.45 : 0.18

      vesselA.setLiquid(aLevel, aCol, aEm, aSplash, elapsed)
      vesselTmp.setLiquid(tmpLevel, tmpCol, tmpEm, tmpSplash, elapsed)
      vesselB.setLiquid(bLevel, bCol, bEm, bSplash, elapsed)

      // ── Animación viva de los pivotes de Blender del Sapo Mago ──
      if (frogRig.loaded) {
        const breath = 1 + Math.sin(elapsed * 2.6) * 0.025
        if (frogRig.body) {
          frogRig.body.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath))
          frogRig.body.position.y = frogRig.rest.bodyY + celebrateBounce
        }

        if (frogRig.head) {
          const targetY = frogRig.rest.headY + frogHeadYaw
          frogRig.head.rotation.y += (targetY - frogRig.head.rotation.y) * 0.1
          frogRig.head.rotation.z = frogRig.rest.headZ + Math.sin(elapsed * 1.9) * 0.04
        }

        // Parpadeo natural cada ~3.8s
        const blinkCycle = elapsed % 3.8
        const blinkAmt = blinkCycle > 3.62 ? Math.sin(((blinkCycle - 3.62) / 0.18) * Math.PI) : 0
        frogRig.eyelids.forEach((lid, i) => {
          lid.rotation.x = (frogRig.rest.lidX[i] ?? -0.82) + blinkAmt * 1.18
        })

        if (frogRig.rightArm) {
          frogRig.rightArm.rotation.x = frogRig.rest.rightArmX - 0.12 + wandWave * 0.65 + (phaseIdx === 4 ? -0.45 : 0)
          frogRig.rightArm.rotation.z = frogRig.rest.rightArmZ + Math.cos(elapsed * 3.0) * 0.14 + (phaseIdx === 4 ? 0.25 : 0)
        }
        if (frogRig.leftArm) {
          frogRig.leftArm.rotation.x = frogRig.rest.leftArmX - 0.08 - wandWave * 0.35 + (phaseIdx === 4 ? -0.45 : 0)
        }

        if (frogRig.wandStar) {
          frogRig.wandStar.rotation.y = elapsed * 2.4
          if (frogRig.wandLight) {
            frogRig.wandLight.intensity = phaseIdx >= 1 && phaseIdx <= 3 ? 1.9 : 1.15
          }
          frogRig.wandStar.getWorldPosition(wandTipWorld)
          sparks.forEach((sp, idx) => {
            sp.visible = true
            const seed = sp.userData.seed
            const radius = phaseIdx === 4 ? 0.42 + ((elapsed * 0.7 + idx * 0.13) % 0.8) : 0.20 + (idx % 4) * 0.065
            const ang = elapsed * (2.2 + (idx % 3) * 0.6) + seed
            sp.position.set(
              wandTipWorld.x + Math.cos(ang) * radius,
              wandTipWorld.y + Math.sin(elapsed * 2.8 + seed) * (phaseIdx === 4 ? 0.5 : 0.22),
              wandTipWorld.z + Math.sin(ang) * radius
            )
            const sc = 0.52 + 0.52 * Math.sin(elapsed * 5 + seed)
            sp.scale.setScalar(sc)
            sp.rotation.y = elapsed * 3
          })
        }
      }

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
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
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

  const phaseMeta = useMemo(() => PHASES[activePhase] || PHASES[0], [activePhase])

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : ''
      )}
    >
      {/* Cabecera del Prototipo Híbrido Blender + Three.js PBR */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-2.5 sm:px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent border border-accent-line">
            <Droplets size={15} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-ink truncate">
                El Sapo Mago
              </span>
              <code className="rounded bg-surface border border-line px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">
                ft_swap
              </code>
              <span className="hidden sm:inline-flex rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent-ink">
                Blender GLB + Three.js PBR
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-ink-soft">
              Arrastra 360° · Rueda para acercar · Pulsa un paso para controlar el vertido
            </p>
          </div>
        </div>

        {/* Presets de cámara + Pantalla completa */}
        <div className="flex items-center gap-1 min-w-0 max-w-full">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 overflow-x-auto scrollbar-none">
            {Object.entries(CAM_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                onClick={() => selectCamPreset(key)}
                className={clsx(
                  'shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors',
                  activeCam === key
                    ? 'bg-accent text-white shadow-2xs'
                    : 'text-ink-soft hover:text-ink hover:bg-sunk'
                )}
              >
                <Camera size={11} className="hidden sm:inline" />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Pantalla completa"
            aria-label="Pantalla completa"
            className="shrink-0 rounded-lg border border-line bg-surface p-1.5 text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Escenario WebGL PBR con modelos Blender GLB */}
      <div
        className={clsx(
          'relative w-full min-h-0',
          isFullscreen ? 'flex-1' : 'h-[360px] sm:h-[460px]'
        )}
      >
        <div ref={containerRef} className="h-full w-full" />

        {loadingModels && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-paper/65 backdrop-blur-xs z-10">
            <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink shadow-md">
              <Loader2 size={14} className="animate-spin text-accent" />
              <span>Cargando escena esculpida en Blender…</span>
            </div>
          </div>
        )}

        {/* HUD plegable en vivo: en móvil arranca recogido para no obstruir el 3D */}
        {!hudOpen ? (
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center">
            <button
              type="button"
              onClick={() => setHudOpen(true)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-accent-line/90 bg-surface/95 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-accent-ink shadow-md hover:opacity-95 transition-opacity"
            >
              <FileCode2 size={12} />
              <span>Ver texto</span>
              <ChevronDown size={12} />
            </button>
          </div>
        ) : (
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-start justify-between gap-2">
            <div className="pointer-events-auto rounded-xl border border-accent-line/85 bg-surface/95 backdrop-blur-md px-3 py-2 shadow-md w-full max-w-md">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles size={13} className="text-accent shrink-0" />
                  <code className="font-mono text-xs sm:text-sm font-extrabold text-ink break-words">
                    {phaseMeta.code}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => setHudOpen(false)}
                  title="Ocultar texto para ver mejor el 3D"
                  aria-label="Ocultar texto"
                  className="shrink-0 inline-flex items-center gap-0.5 rounded-md border border-line bg-paper px-1.5 py-0.5 text-[10px] font-bold text-ink-soft hover:text-ink transition-colors"
                >
                  <EyeOff size={10} />
                  <span className="hidden sm:inline">Ocultar</span>
                  <ChevronUp size={10} />
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-ink-soft">
                {phaseMeta.caption}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-line/70 pt-1.5 font-mono text-[10.5px]">
                <span>
                  <span className="text-ink-faint">*a: </span>
                  <span className="font-bold text-ink">{phaseMeta.aVal}</span>
                </span>
                <span>
                  <span className="text-accent-ink font-semibold">tmp: </span>
                  <span className="font-bold text-accent-ink">{phaseMeta.tmpVal}</span>
                </span>
                <span>
                  <span className="text-ink-faint">*b: </span>
                  <span className="font-bold text-ink">{phaseMeta.bVal}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Barra inferior de control paso a paso sincronizado con el código C */}
      <div className="flex flex-col gap-1.5 border-t border-line bg-paper px-2.5 sm:px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 sm:px-3 py-1.5 text-xs font-bold text-white hover:bg-accent-hover transition-colors"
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
              aria-label="Reiniciar animación"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink hover:border-line-strong transition-colors"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          </div>
          <div className="hidden sm:inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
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

        {/* Pasos clickables del algoritmo ft_swap */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none snap-x">
          <Code2 size={13} className="text-ink-faint shrink-0 mr-0.5" />
          {PHASES.map((p) => {
            const on = activePhase === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => jumpToPhase(p.id)}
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
    </div>
  )
}
