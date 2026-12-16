import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RotateCcw, ZoomIn, ZoomOut, Compass, Sparkles, Maximize2, Minimize2 } from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { getMnemonicImageSrc, personaDe } from '@/data/exercisePersonas'
import { PALACE_ROOMS } from '@/components/palace/RoomIcon'

/* ─────────────────────────────────────────────────────────────────────────────
   Palacio de la Memoria 3D Real (Three.js WebGL).

   Construye una casa arquitectónica abierta de 4 habitaciones surrealistas
   (Cocina · Salón · Dormitorio · Garaje) donde viven los 56 ejercicios del
   Exam Rank 02 como tótems 3D levitantes con sus ilustraciones mnemotécnicas
   ("imágenes locas") mapeadas en textura 3D real.

   · Órbita táctil y ratón con inercia + zoom suave + vuelo animado entre salas.
   · Raycasting para resaltar y seleccionar cualquier tótem 3D al instante.
   · Estética coherente con el papel cálido y acento terracota de la plataforma.
   ──────────────────────────────────────────────────────────────────────────── */

const ROOM_LAYOUT = {
  cocina:     { nivel: 1, cx: -9.8, cz: -8.6, w: 14.4, d: 12.6, accent: 0x7c3aed, floorLight: 0xf4eef8, floorDark: 0x221d2d, wallLight: 0xe6dcef, wallDark: 0x2f2840, cam: { tx: -9.8, ty: 1.4, tz: -8.6, dist: 15.8, yaw: 0.62, pitch: 0.62 } },
  salon:      { nivel: 2, cx:  9.8, cz: -8.6, w: 15.6, d: 13.4, accent: 0x2f7d4f, floorLight: 0xebf3ed, floorDark: 0x1b2720, wallLight: 0xd9e7dc, wallDark: 0x25382c, cam: { tx:  9.8, ty: 1.4, tz: -8.6, dist: 17.2, yaw: -0.62, pitch: 0.60 } },
  dormitorio: { nivel: 3, cx: -9.8, cz:  8.6, w: 15.0, d: 13.0, accent: 0xc97b18, floorLight: 0xf7f0e2, floorDark: 0x2a2319, wallLight: 0xebdcb8, wallDark: 0x3b3020, cam: { tx: -9.8, ty: 1.4, tz:  8.6, dist: 16.6, yaw: 0.58, pitch: 0.60 } },
  garaje:     { nivel: 4, cx:  9.8, cz:  8.6, w: 14.4, d: 12.6, accent: 0xc0392b, floorLight: 0xf5ebe9, floorDark: 0x2a1d1c, wallLight: 0xe7d3cf, wallDark: 0x3d2826, cam: { tx:  9.8, ty: 1.4, tz:  8.6, dist: 15.8, yaw: -0.58, pitch: 0.62 } },
}

const ALL_CAM = { tx: 0, ty: 0.6, tz: 0.4, dist: 34.5, yaw: 0.56, pitch: 0.70 }

const LEVEL_TO_ROOM_ID = { 1: 'cocina', 2: 'salon', 3: 'dormitorio', 4: 'garaje' }

/** Genera coordenadas ordenadas en galería alrededor de la escultura central de cada sala. */
function computeTotemSlots(count, w, d) {
  const halfW = w / 2 - 1.55
  const halfD = d / 2 - 1.55
  const slots = []
  // Anillo perimetral limpio (bordes superior, derecho, inferior e izquierdo)
  const perimeter = []
  const topN = Math.min(6, Math.ceil(count * 0.34))
  const botN = Math.min(6, Math.ceil(count * 0.32))
  const rem = Math.max(0, count - topN - botN)
  const leftN = Math.ceil(rem / 2)
  const rightN = rem - leftN

  for (let i = 0; i < topN; i++) {
    const t = topN === 1 ? 0.5 : i / (topN - 1)
    perimeter.push({ lx: -halfW + t * halfW * 2, lz: -halfD })
  }
  for (let i = 0; i < rightN; i++) {
    const t = (i + 1) / (rightN + 1)
    perimeter.push({ lx: halfW, lz: -halfD + t * halfD * 2 })
  }
  for (let i = 0; i < botN; i++) {
    const t = botN === 1 ? 0.5 : i / (botN - 1)
    perimeter.push({ lx: halfW - t * halfW * 2, lz: halfD })
  }
  for (let i = 0; i < leftN; i++) {
    const t = (i + 1) / (leftN + 1)
    perimeter.push({ lx: -halfW, lz: halfD - t * halfD * 2 })
  }

  for (let i = 0; i < count; i++) {
    slots.push(perimeter[i] || { lx: 0, lz: 0 })
  }
  return slots
}

/** Dibuja un cartel nítido (placa de sala o nombre de ejercicio) en CanvasTexture. */
function makePillTexture(text, { bg = '#2a2b2f', fg = '#fffdf8', border = '#d9614a', fontSize = 30, w = 360, h = 84 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const r = 20

  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(6, 6, w - 12, h - 12, r)
  ctx.fill()

  ctx.strokeStyle = border
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.fillStyle = fg
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const label = String(text).length > 20 ? String(text).slice(0, 19) + '…' : String(text)
  ctx.fillText(label, w / 2, h / 2 + 1)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Dibuja un tablero 3D con la imagen loca real (WebP o SVG) o fallback inmediato. */
function createArtworkTexture(ex, roomAccentHex) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const drawFallback = () => {
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(0, 0, size, size)
    // Marco interior cálido
    ctx.fillStyle = `${roomAccentHex}18`
    ctx.fillRect(10, 10, size - 20, size - 20)
    ctx.strokeStyle = roomAccentHex
    ctx.lineWidth = 6
    ctx.strokeRect(10, 10, size - 20, size - 20)
    // Emoji protagonista mientras llega la ilustración
    ctx.font = '96px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ex.emoji || '✨', size / 2, size / 2 - 14)
    ctx.fillStyle = '#2a2b2f'
    ctx.font = '700 22px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(ex.nombre.slice(0, 16), size / 2, size - 36)
  }

  drawFallback()
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true

  const src = getMnemonicImageSrc(ex.id)
  if (src) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        ctx.fillStyle = '#fffdf8'
        ctx.fillRect(0, 0, size, size)
        // Recorte cover cuadrado con pequeño borde arquitectónico
        const pad = 8
        const inner = size - pad * 2
        const iw = img.naturalWidth || inner
        const ih = img.naturalHeight || inner
        const scale = Math.max(inner / iw, inner / ih)
        const sw = inner / scale
        const sh = inner / scale
        const sx = (iw - sw) / 2
        const sy = (ih - sh) / 2
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(pad, pad, inner, inner, 16)
        ctx.clip()
        ctx.drawImage(img, sx, sy, sw, sh, pad, pad, inner, inner)
        ctx.restore()
        ctx.strokeStyle = roomAccentHex
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.roundRect(pad, pad, inner, inner, 16)
        ctx.stroke()
        tex.needsUpdate = true
      } catch {
        /* mantiene el fallback limpio */
      }
    }
    img.src = src
  }

  return tex
}

/** Construye las esculturas surrealistas centrales de cada habitación en 3D. */
function buildSurrealRoomCenterpiece(roomId, accentHex, animList) {
  const group = new THREE.Group()

  if (roomId === 'cocina') {
    // Isla de cocina flotante + fogón terracota + olla inclinada levitante + aros de vapor
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.15, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.55 })
    )
    island.position.y = 0.62
    island.castShadow = true
    island.receiveShadow = true
    group.add(island)

    const topMat = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.4 })
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 2.4), topMat)
    counterTop.position.y = 1.24
    group.add(counterTop)

    // Dos fogones luminosos
    const burnerMat = new THREE.MeshStandardMaterial({ color: 0xd9614a, emissive: 0xd9614a, emissiveIntensity: 0.55 })
    ;[-0.85, 0.85].forEach((bx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 24), burnerMat)
      b.position.set(bx, 1.35, 0)
      group.add(b)
    })

    // Olla de cobre surrealista levitando e inclinada
    const potGroup = new THREE.Group()
    potGroup.position.set(0, 2.5, 0)
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.72, 0.95, 24),
      new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.25 })
    )
    pot.castShadow = true
    potGroup.add(pot)
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, roughness: 0.3, metalness: 0.35 })
    )
    lid.position.y = 0.72
    lid.rotation.z = 0.22
    potGroup.add(lid)
    group.add(potGroup)
    animList.push((t) => {
      potGroup.position.y = 2.45 + Math.sin(t * 1.9) * 0.22
      potGroup.rotation.y = t * 0.55
      potGroup.rotation.z = Math.sin(t * 1.3) * 0.14
    })

    // Aros de vapor espiralados flotando
    for (let k = 0; k < 3; k++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.65 + k * 0.3, 0.06, 12, 32),
        new THREE.MeshStandardMaterial({ color: k % 2 === 0 ? 0xd9614a : accentHex, roughness: 0.4 })
      )
      ring.position.y = 3.6 + k * 0.55
      ring.rotation.x = Math.PI / 2
      group.add(ring)
      animList.push((t) => {
        ring.rotation.z = t * (0.6 + k * 0.25)
        ring.rotation.x = Math.PI / 2 + Math.sin(t * 1.2 + k) * 0.28
        ring.position.y = 3.6 + k * 0.55 + Math.sin(t * 1.6 + k) * 0.14
      })
    }
  } else if (roomId === 'salon') {
    // Alfombra + sofá esculpido + TV portal flotante con anillos binarios + lámpara
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.08, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xd4e6d8, roughness: 0.9 })
    )
    rug.position.y = 0.05
    group.add(rug)

    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4f, roughness: 0.65 })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 1.3), sofaMat)
    seat.position.set(0, 0.42, 0.85)
    seat.castShadow = true
    group.add(seat)
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.36), sofaMat)
    back.position.set(0, 0.88, 1.35)
    back.castShadow = true
    group.add(back)

    // TV retro surrealista levitando con anillos orbitales de bits
    const tvGroup = new THREE.Group()
    tvGroup.position.set(0, 2.35, -0.75)
    const tvBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.45, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.45 })
    )
    tvBox.castShadow = true
    tvGroup.add(tvBox)
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, emissive: 0xd9614a, emissiveIntensity: 0.65 })
    )
    screen.position.z = 0.56
    tvGroup.add(screen)
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.06, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0x2f7d4f, emissive: 0x2f7d4f, emissiveIntensity: 0.25 })
    )
    tvGroup.add(orbitRing)
    group.add(tvGroup)
    animList.push((t) => {
      tvGroup.position.y = 2.35 + Math.sin(t * 1.5) * 0.2
      orbitRing.rotation.x = t * 0.7
      orbitRing.rotation.y = t * 0.9
    })

    // Lámpara cálida de pie
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 2.7, 12),
      new THREE.MeshStandardMaterial({ color: 0x2a2b2f })
    )
    pole.position.set(2.15, 1.4, 0.6)
    group.add(pole)
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.72, 20),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, emissive: 0xd9614a, emissiveIntensity: 0.35 })
    )
    shade.position.set(2.15, 2.85, 0.6)
    group.add(shade)
  } else if (roomId === 'dormitorio') {
    // Cama arquitectónica + luna flotante luminosa + nubes de sueño + estrellas en órbita
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.55, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x9b6b2f, roughness: 0.7 })
    )
    bedFrame.position.y = 0.32
    bedFrame.castShadow = true
    group.add(bedFrame)

    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.32, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, roughness: 0.75 })
    )
    duvet.position.set(0.35, 0.72, 0)
    group.add(duvet)

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.26, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.85 })
    )
    pillow.position.set(-1.1, 0.74, 0)
    group.add(pillow)

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.5, 2.45),
      new THREE.MeshStandardMaterial({ color: 0x7a511e, roughness: 0.6 })
    )
    head.position.set(-1.55, 0.85, 0)
    group.add(head)

    // Luna surrealista y planetas flotando sobre la cama
    const moonSystem = new THREE.Group()
    moonSystem.position.set(0, 3.1, 0)
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.28, 16, 36, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({ color: 0xe59a24, emissive: 0xe59a24, emissiveIntensity: 0.45, roughness: 0.35 })
    )
    moon.rotation.z = 0.4
    moonSystem.add(moon)

    const starColors = [0xd9614a, 0xfffdf8, 0xe59a24]
    const stars = starColors.map((col, idx) => {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 })
      )
      st.position.set(Math.cos(idx * 2.1) * 1.65, Math.sin(idx * 2.1) * 0.4, Math.sin(idx * 2.1) * 1.65)
      moonSystem.add(st)
      return st
    })
    group.add(moonSystem)
    animList.push((t) => {
      moonSystem.rotation.y = t * 0.45
      moonSystem.position.y = 3.1 + Math.sin(t * 1.4) * 0.24
      stars.forEach((st, i) => {
        st.rotation.x = t * (1.1 + i * 0.3)
        st.rotation.y = t * 1.2
      })
    })
  } else {
    // Garaje: banco industrial + dos engranajes gigantes giratorios + pórtico
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.05, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.5, metalness: 0.2 })
    )
    bench.position.y = 0.58
    bench.castShadow = true
    group.add(bench)

    const topPlate = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.14, 2.0),
      new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.4 })
    )
    topPlate.position.y = 1.16
    group.add(topPlate)

    // Engranajes surrealistas girando en el aire
    const makeGear = (radius, color) => {
      const g = new THREE.Group()
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 })
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.2, 12, 28), mat)
      g.add(rim)
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.26), mat)
        tooth.position.set(Math.cos(ang) * (radius + 0.24), Math.sin(ang) * (radius + 0.24), 0)
        tooth.rotation.z = ang
        g.add(tooth)
      }
      return g
    }

    const gearA = makeGear(1.05, 0xd9614a)
    gearA.position.set(-0.7, 2.85, 0)
    const gearB = makeGear(0.75, 0x2a2b2f)
    gearB.position.set(1.15, 3.35, 0.15)
    group.add(gearA, gearB)
    animList.push((t) => {
      gearA.rotation.z = t * 0.85
      gearB.rotation.z = -t * 1.15
      gearA.position.y = 2.85 + Math.sin(t * 1.5) * 0.14
      gearB.position.y = 3.35 + Math.cos(t * 1.5) * 0.14
    })
  }

  return group
}

export default function Palace3DScene({
  activeRoom = 'all', // 'all' | 'cocina' | 'salon' | 'dormitorio' | 'garaje'
  selectedId = null,
  ejercicios = {},
  onSelectExercise = () => {},
  onSelectRoom = () => {},
  height = 500,
}) {
  const containerRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [autoOrbit, setAutoOrbit] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const wrapperRef = useRef(null)

  const cameraGoalRef = useRef({ ...ALL_CAM })
  const autoOrbitRef = useRef(false)
  const selectedIdRef = useRef(selectedId)
  const onSelectExerciseRef = useRef(onSelectExercise)
  const onSelectRoomRef = useRef(onSelectRoom)
  const ejerciciosRef = useRef(ejercicios)
  const totemPositionsRef = useRef({})

  useEffect(() => { autoOrbitRef.current = autoOrbit }, [autoOrbit])
  useEffect(() => { selectedIdRef.current = selectedId }, [selectedId])
  useEffect(() => { onSelectExerciseRef.current = onSelectExercise }, [onSelectExercise])
  useEffect(() => { onSelectRoomRef.current = onSelectRoom }, [onSelectRoom])
  useEffect(() => { ejerciciosRef.current = ejercicios }, [ejercicios])

  // Agrupa los 56 ejercicios por habitación
  const grouped = useMemo(() => {
    const map = { cocina: [], salon: [], dormitorio: [], garaje: [] }
    catalogo.forEach((ex) => {
      const rid = LEVEL_TO_ROOM_ID[ex.nivel] || 'cocina'
      map[rid].push(ex)
    })
    return map
  }, [])

  // Vuelo suave de cámara al cambiar de sala
  useEffect(() => {
    if (activeRoom === 'all') {
      cameraGoalRef.current = { ...ALL_CAM }
    } else if (ROOM_LAYOUT[activeRoom]) {
      cameraGoalRef.current = { ...ROOM_LAYOUT[activeRoom].cam }
    }
  }, [activeRoom])

  // Si se selecciona un ejercicio concreto desde fuera y estamos dentro de una sala, enfocar suave
  useEffect(() => {
    if (!selectedId) return
    const pos = totemPositionsRef.current[selectedId]
    if (!pos) return
    const base = activeRoom !== 'all' && ROOM_LAYOUT[activeRoom] ? ROOM_LAYOUT[activeRoom].cam : ALL_CAM
    // Solo desplazamos el target ligeramente hacia el tótem sin perder el contexto de la sala
    cameraGoalRef.current = {
      ...base,
      tx: base.tx * 0.55 + pos.x * 0.45,
      tz: base.tz * 0.55 + pos.z * 0.45,
      dist: activeRoom === 'all' ? Math.min(base.dist, 24) : Math.min(base.dist, 13.5),
    }
  }, [selectedId, activeRoom])

  // Montaje de la escena Three.js
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const isDark = document.documentElement.dataset.theme === 'dark'
    const bgColor = isDark ? 0x16161a : 0xffffff

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgColor)
    scene.fog = new THREE.Fog(bgColor, 44, 88)

    const width = el.clientWidth || 720
    const h = el.clientHeight || height
    const camera = new THREE.PerspectiveCamera(42, width / h, 0.2, 160)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    // Iluminación limpia de alto contraste
    const hemi = new THREE.HemisphereLight(0xffffff, isDark ? 0x1f2028 : 0xdce1ea, 1.1)
    scene.add(hemi)
    const dir = new THREE.DirectionalLight(0xfffaf0, 1.15)
    dir.position.set(16, 28, 18)
    dir.castShadow = true
    dir.shadow.mapSize.set(1024, 1024)
    dir.shadow.camera.near = 2
    dir.shadow.camera.far = 75
    const s = 26
    dir.shadow.camera.left = -s
    dir.shadow.camera.right = s
    dir.shadow.camera.top = s
    dir.shadow.camera.bottom = -s
    scene.add(dir)
    const fill = new THREE.DirectionalLight(0xd9614a, 0.22)
    fill.position.set(-18, 12, -16)
    scene.add(fill)

    // Suelo de rejilla arquitectónica infinita sutil
    const grid = new THREE.GridHelper(64, 48, isDark ? 0x353742 : 0xd5dbe6, isDark ? 0x252630 : 0xebeef5)
    grid.position.y = -0.32
    scene.add(grid)

    const animCallbacks = []
    const pickables = []
    const totemMap = new Map()
    const disposables = { geos: [], mats: [], texs: [] }

    // Construye las 4 habitaciones + sus 56 tótems 3D
    const roomMetaById = Object.fromEntries(PALACE_ROOMS.map((r) => [r.id, r]))

    Object.entries(ROOM_LAYOUT).forEach(([roomId, cfg]) => {
      const roomGroup = new THREE.Group()
      roomGroup.position.set(cfg.cx, 0, cfg.cz)
      scene.add(roomGroup)

      // Losa arquitectónica de la habitación con borde oscuro
      const slabGeo = new THREE.BoxGeometry(cfg.w, 0.46, cfg.d)
      const slabMat = new THREE.MeshStandardMaterial({
        color: isDark ? cfg.floorDark : cfg.floorLight,
        roughness: 0.85,
      })
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.65 })
      const slab = new THREE.Mesh(slabGeo, [rimMat, rimMat, slabMat, rimMat, rimMat, rimMat])
      slab.position.y = -0.22
      slab.receiveShadow = true
      roomGroup.add(slab)
      disposables.geos.push(slabGeo)
      disposables.mats.push(slabMat, rimMat)

      // Muros de corte en L (esquina exterior para no obstruir la cámara)
      const wallMat = new THREE.MeshStandardMaterial({
        color: isDark ? cfg.wallDark : cfg.wallLight,
        roughness: 0.88,
      })
      disposables.mats.push(wallMat)
      const wallH = 3.1
      const backZ = cfg.cz < 0 ? -cfg.d / 2 + 0.12 : cfg.d / 2 - 0.12
      const sideX = cfg.cx < 0 ? -cfg.w / 2 + 0.12 : cfg.w / 2 - 0.12

      const backWallGeo = new THREE.BoxGeometry(cfg.w, wallH, 0.24)
      const backWall = new THREE.Mesh(backWallGeo, wallMat)
      backWall.position.set(0, wallH / 2, backZ)
      backWall.receiveShadow = true
      roomGroup.add(backWall)

      const sideWallGeo = new THREE.BoxGeometry(0.24, wallH, cfg.d)
      const sideWall = new THREE.Mesh(sideWallGeo, wallMat)
      sideWall.position.set(sideX, wallH / 2, 0)
      sideWall.receiveShadow = true
      roomGroup.add(sideWall)
      disposables.geos.push(backWallGeo, sideWallGeo)

      // Placa arquitectónica con nombre de la sala
      const meta = roomMetaById[roomId]
      const plaqueTex = makePillTexture(`0${cfg.nivel} · ${meta.nombre.toUpperCase()} (${grouped[roomId].length})`, {
        bg: '#2a2b2f',
        fg: '#fffdf8',
        border: meta.accentHex,
        fontSize: 26,
        w: 440,
        h: 76,
      })
      disposables.texs.push(plaqueTex)
      const plaqueMat = new THREE.SpriteMaterial({ map: plaqueTex, transparent: true })
      disposables.mats.push(plaqueMat)
      const plaque = new THREE.Sprite(plaqueMat)
      plaque.scale.set(4.8, 0.84, 1)
      plaque.position.set(0, 3.85, backZ * 0.92)
      roomGroup.add(plaque)

      // Escultura surrealista central
      const centerpiece = buildSurrealRoomCenterpiece(roomId, cfg.accent, animCallbacks)
      roomGroup.add(centerpiece)

      // Tótems 3D de todos los ejercicios de esta habitación
      const list = grouped[roomId] || []
      const slots = computeTotemSlots(list.length, cfg.w, cfg.d)

      const pedGeo = new THREE.CylinderGeometry(0.68, 0.78, 0.36, 20)
      const ringGeo = new THREE.TorusGeometry(0.76, 0.06, 10, 28)
      const cardGeo = new THREE.BoxGeometry(1.56, 1.56, 0.14)
      const beamGeo = new THREE.CylinderGeometry(0.55, 0.72, 2.4, 20, 1, true)
      disposables.geos.push(pedGeo, ringGeo, cardGeo, beamGeo)

      list.forEach((ex, idx) => {
        const slot = slots[idx]
        const totem = new THREE.Group()
        totem.position.set(slot.lx, 0, slot.lz)
        roomGroup.add(totem)

        const worldX = cfg.cx + slot.lx
        const worldZ = cfg.cz + slot.lz
        totemPositionsRef.current[ex.id] = { x: worldX, z: worldZ, roomId }

        const estado = ejerciciosRef.current[ex.id]?.estado || 'no_iniciado'
        const statusColor =
          estado === 'dominado' ? 0x2f7d4f : estado === 'practicando' ? 0xd97706 : cfg.accent

        // Pedestal arquitectónico
        const pedMat = new THREE.MeshStandardMaterial({ color: isDark ? 0x2d2f3a : 0xfffdf8, roughness: 0.55 })
        const ped = new THREE.Mesh(pedGeo, pedMat)
        ped.position.y = 0.18
        ped.castShadow = true
        ped.receiveShadow = true
        totem.add(ped)

        // Anillo luminoso de estado
        const ringMat = new THREE.MeshStandardMaterial({
          color: statusColor,
          emissive: statusColor,
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
        const ring = new THREE.Mesh(ringGeo, ringMat)
        ring.rotation.x = Math.PI / 2
        ring.position.y = 0.38
        totem.add(ring)

        // Haz vertical sutil (visible solo al seleccionar o hacer hover)
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xd9614a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
        const beam = new THREE.Mesh(beamGeo, beamMat)
        beam.position.y = 1.4
        totem.add(beam)

        // Bloque 3D flotante con la imagen loca mapeada en sus dos caras
        const artTex = createArtworkTexture(ex, meta.accentHex)
        const faceMat = new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45 })
        const edgeMat = new THREE.MeshStandardMaterial({ color: statusColor, roughness: 0.35, metalness: 0.2 })
        const card = new THREE.Mesh(cardGeo, [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat])
        card.position.y = 1.48
        card.castShadow = true
        card.userData = { exercise: ex, roomId }
        totem.add(card)
        pickables.push(card)

        // Placa flotante con nombre del ejercicio
        const lblTex = makePillTexture(ex.nombre, {
          bg: isDark ? '#23242c' : '#fffdf8',
          fg: isDark ? '#f4f0e8' : '#2a2b2f',
          border: estado === 'dominado' ? '#2f7d4f' : meta.accentHex,
          fontSize: 28,
          w: 320,
          h: 64,
        })
        const lblMat = new THREE.SpriteMaterial({ map: lblTex, transparent: true })
        const lbl = new THREE.Sprite(lblMat)
        lbl.scale.set(1.9, 0.38, 1)
        lbl.position.y = 2.66
        totem.add(lbl)

        disposables.texs.push(artTex, lblTex)
        disposables.mats.push(pedMat, ringMat, beamMat, faceMat, edgeMat, lblMat)

        totemMap.set(ex.id, {
          card,
          ring,
          ringMat,
          beamMat,
          edgeMat,
          lbl,
          phase: idx * 0.72 + cfg.nivel * 1.3,
        })
      })
    })

    // Estado de órbita esférica suave
    const camState = { ...cameraGoalRef.current }
    let isDragging = false
    let movedDist = 0
    let lastX = 0
    let lastY = 0
    let hoveredId = null

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2(-99, -99)

    const updatePointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (e) => {
      isDragging = true
      movedDist = 0
      lastX = e.clientX
      lastY = e.clientY
      updatePointer(e.clientX, e.clientY)
    }

    const onPointerMove = (e) => {
      updatePointer(e.clientX, e.clientY)
      if (!isDragging) {
        raycaster.setFromCamera(pointerNdc, camera)
        const hits = raycaster.intersectObjects(pickables, false)
        if (hits.length > 0) {
          const ex = hits[0].object.userData.exercise
          if (hoveredId !== ex.id) {
            hoveredId = ex.id
            setHovered(ex)
          }
          renderer.domElement.style.cursor = 'pointer'
        } else {
          if (hoveredId !== null) {
            hoveredId = null
            setHovered(null)
          }
          renderer.domElement.style.cursor = 'grab'
        }
        return
      }
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      movedDist += Math.hypot(dx, dy)
      lastX = e.clientX
      lastY = e.clientY
      renderer.domElement.style.cursor = 'grabbing'
      cameraGoalRef.current.yaw -= dx * 0.0065
      cameraGoalRef.current.pitch = Math.max(0.24, Math.min(1.26, cameraGoalRef.current.pitch + dy * 0.0055))
    }

    const onPointerUp = (e) => {
      const wasClick = isDragging && movedDist < 7
      isDragging = false
      renderer.domElement.style.cursor = 'grab'
      if (wasClick) {
        updatePointer(e.clientX, e.clientY)
        raycaster.setFromCamera(pointerNdc, camera)
        const hits = raycaster.intersectObjects(pickables, false)
        if (hits.length > 0) {
          const { exercise, roomId } = hits[0].object.userData
          onSelectExerciseRef.current(exercise.id, roomId)
        }
      }
    }

    const onWheel = (e) => {
      e.preventDefault()
      cameraGoalRef.current.dist = Math.max(8.5, Math.min(50, cameraGoalRef.current.dist + e.deltaY * 0.02))
    }

    const dom = renderer.domElement
    dom.style.cursor = 'grab'
    dom.style.touchAction = 'none'
    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    const ro = new ResizeObserver(() => {
      const w2 = el.clientWidth || 720
      const h2 = el.clientHeight || height
      camera.aspect = w2 / h2
      camera.updateProjectionMatrix()
      renderer.setSize(w2, h2)
    })
    ro.observe(el)

    let raf = 0
    const clock = new THREE.Clock()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      if (autoOrbitRef.current && !isDragging) {
        cameraGoalRef.current.yaw += 0.0032
      }

      // Interpolación suave hacia el objetivo de cámara
      const k = 0.09
      camState.tx += (cameraGoalRef.current.tx - camState.tx) * k
      camState.ty += (cameraGoalRef.current.ty - camState.ty) * k
      camState.tz += (cameraGoalRef.current.tz - camState.tz) * k
      camState.dist += (cameraGoalRef.current.dist - camState.dist) * k
      camState.yaw += (cameraGoalRef.current.yaw - camState.yaw) * k
      camState.pitch += (cameraGoalRef.current.pitch - camState.pitch) * k

      const horiz = Math.cos(camState.pitch) * camState.dist
      camera.position.set(
        camState.tx + Math.sin(camState.yaw) * horiz,
        camState.ty + Math.sin(camState.pitch) * camState.dist,
        camState.tz + Math.cos(camState.yaw) * horiz
      )
      camera.lookAt(camState.tx, camState.ty, camState.tz)

      // Esculturas surrealistas animadas
      for (const fn of animCallbacks) fn(t)

      // Levitación y resaltado vivo de los 56 tótems
      const curSel = selectedIdRef.current
      totemMap.forEach((tm, id) => {
        const isSel = id === curSel
        const isHov = id === hoveredId
        const targetY = isSel ? 1.92 : isHov ? 1.78 : 1.46 + Math.sin(t * 1.7 + tm.phase) * 0.09
        const targetScale = isSel ? 1.24 : isHov ? 1.15 : 1.0
        tm.card.position.y += (targetY - tm.card.position.y) * 0.14
        const sNow = tm.card.scale.x + (targetScale - tm.card.scale.x) * 0.14
        tm.card.scale.setScalar(sNow)
        // Orientación suave hacia la cámara (billboard en eje Y para que la ilustración siempre se lea genial)
        tm.card.rotation.y = camState.yaw + Math.sin(t * 0.9 + tm.phase) * 0.08
        tm.lbl.position.y = tm.card.position.y + 1.15 * sNow

        const targetBeam = isSel ? 0.24 : isHov ? 0.14 : 0
        tm.beamMat.opacity += (targetBeam - tm.beamMat.opacity) * 0.14
        tm.ringMat.emissiveIntensity = isSel ? 0.85 : isHov ? 0.6 : 0.3
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      disposables.geos.forEach((g) => g.dispose())
      disposables.mats.forEach((m) => m.dispose())
      disposables.texs.forEach((tx) => tx.dispose())
      renderer.dispose()
    }
  }, [grouped, height])

  const resetCamera = () => {
    cameraGoalRef.current = activeRoom !== 'all' && ROOM_LAYOUT[activeRoom]
      ? { ...ROOM_LAYOUT[activeRoom].cam }
      : { ...ALL_CAM }
  }

  const zoom = (delta) => {
    cameraGoalRef.current.dist = Math.max(8.5, Math.min(50, cameraGoalRef.current.dist + delta))
  }

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  const hoveredPersona = hovered ? personaDe(hovered.id) : null

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'relative w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-line bg-paper select-none flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : 'h-[350px] sm:h-[500px]'
      )}
    >
      {/* Barra superior dedicada (cero solapes en móvil entre pista y controles) */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-sunk/70 px-2.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-medium text-ink-soft">
          <Sparkles size={12} className="text-accent shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">Arrastra y pulsa un tótem</span>
            <span className="hidden sm:inline">Arrastra para orbitar · Rueda zoom · Clic en una imagen loca</span>
          </span>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => zoom(-4)}
            title="Acercar"
            aria-label="Acercar cámara"
            className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={() => zoom(4)}
            title="Alejar"
            aria-label="Alejar cámara"
            className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            title="Reencuadrar sala"
            aria-label="Reencuadrar cámara"
            className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            title="Auto-órbita"
            aria-label="Alternar auto-órbita"
            className={clsx(
              'rounded-md p-1.5 transition-colors',
              autoOrbit ? 'bg-accent text-white' : 'text-ink-soft hover:bg-sunk hover:text-ink'
            )}
          >
            <Compass size={14} />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Pantalla completa"
            aria-label="Pantalla completa"
            className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 w-full">
        <div ref={containerRef} className="w-full h-full" />

        {/* Tooltip vivo al pasar el cursor sobre cualquier tótem 3D */}
        {hovered && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto z-10 sm:max-w-xs rounded-xl border border-accent-line bg-surface/95 px-3 py-2 shadow-lg backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-extrabold text-accent-ink truncate">{hovered.nombre}</span>
              <span className="text-[11px] text-ink-faint shrink-0">· N{hovered.nivel}</span>
            </div>
            <p className="text-xs font-bold text-ink truncate">{hovered.personaje}</p>
            {hoveredPersona?.regla && (
              <p className="mt-0.5 font-mono text-[10.5px] text-ink-soft truncate">{hoveredPersona.regla}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
