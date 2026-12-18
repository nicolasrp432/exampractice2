import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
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
} from 'lucide-react'
import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   Prototipo de Escena 3D Real Animada · `ft_swap` (El Sapo Mago en el Fregadero)

   Render PBR en tiempo real (Three.js + RoomEnvironment PMREM + MeshPhysicalMaterial):
   · Fregadero cerámico 3D con grifo de cobre curvado, agua reflectante y gota animada.
   · El Sapo Mago articulado (sombrero de mago, ojos con parpadeo, cabeza y brazo
     que siguen el vertido, varita con estrella 3D giratoria y chispas).
   · 3 vasos físicos de vidrio translúcido (`*a`, `tmp`, `*b`) con niveles de
     líquido animados, menisco brillante, inclinación al verter y chorro 3D
     parabólico con partículas viajando en sincronía exacta con las 3 líneas de C.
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
  diorama: { label: 'Diorama', tx: 0.0, ty: 1.55, tz: 0.1, dist: 7.4, yaw: 0.24, pitch: 0.31 },
  frog:    { label: 'Sapo Mago', tx: -1.15, ty: 1.95, tz: -0.1, dist: 4.5, yaw: 0.42, pitch: 0.22 },
  vessels: { label: '3 Vasos', tx: 0.65, ty: 1.48, tz: 0.55, dist: 4.9, yaw: -0.18, pitch: 0.34 },
}

const COLOR_CYAN = new THREE.Color(0x16b8d4)
const COLOR_CYAN_EMISSIVE = new THREE.Color(0x0ea5e9)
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

/** Textura procedural de madera de nogal cálido para la encimera. */
function makeWoodTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#7c5335'
  ctx.fillRect(0, 0, 512, 512)

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 10 + Math.cos(y * 0.018) * 16
    const shade = 105 + Math.sin(y * 0.12 + wave * 0.05) * 14
    ctx.fillStyle = `rgb(${Math.round(shade * 1.15)}, ${Math.round(shade * 0.76)}, ${Math.round(shade * 0.48)})`
    ctx.fillRect(0, y, 512, 2)
  }
  // Juntas suaves de tablones
  ctx.strokeStyle = 'rgba(42, 24, 12, 0.25)'
  ctx.lineWidth = 2
  ;[128, 256, 384].forEach((py) => {
    ctx.beginPath()
    ctx.moveTo(0, py)
    ctx.lineTo(512, py)
    ctx.stroke()
  })

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 1.5)
  return tex
}

/** Textura procedural de azulejos cerámicos cálidos tipo metro para el salpicadero. */
function makeTileTexture(isDark) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = isDark ? '#23202a' : '#e6ddd0'
  ctx.fillRect(0, 0, 512, 512)

  const rows = 8
  const cols = 4
  const rw = 512 / cols
  const rh = 512 / rows

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (rw / 2)
    for (let col = -1; col <= cols; col++) {
      const x = col * rw + offset
      const y = r * rh
      const warmShift = ((r * 7 + col * 13) % 5) * 2
      const base = isDark ? 44 + warmShift : 244 - warmShift
      ctx.fillStyle = isDark
        ? `rgb(${base + 4}, ${base}, ${base + 8})`
        : `rgb(${base}, ${base - 4}, ${base - 11})`
      ctx.beginPath()
      ctx.roundRect(x + 3, y + 3, rw - 6, rh - 6, 5)
      ctx.fill()

      // Brillo superior sutil del azulejo
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.45)'
      ctx.fillRect(x + 6, y + 5, rw - 12, 6)
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2.4, 1.35)
  return tex
}

/** Etiqueta 3D nítida sobre cada posavasos (`*a = 42`, `tmp`, `*b = 7`). */
function makeVesselLabelTexture(title, value, accentHex = '#d9614a') {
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

/** Construye una estrella 3D extruida de 5 puntas para la varita del Sapo Mago. */
function makeStarGeometry(outerR = 0.16, innerR = 0.072, depth = 0.045) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const ang = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(ang) * r
    const y = Math.sin(ang) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}

/** Construye un vaso de cristal físico con líquido interior, menisco brillante y posavasos. */
function createGlassVessel(labelTitle, initialValue, accentHex, x, y, z) {
  const root = new THREE.Group()
  root.position.set(x, y, z)

  // Posavasos de latón cepillado (permanece fijo sobre la encimera aunque el vaso levite)
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.45, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.32, metalness: 0.78 })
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

  // Perfil torneado realista del vaso (LatheGeometry con fondo grueso y labio suavizado)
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

  // Aro metálico dorado fino en el borde superior del vaso
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.368, 0.015, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xd9a45b, roughness: 0.26, metalness: 0.85 })
  )
  rim.rotation.x = Math.PI / 2
  rim.position.y = 1.01
  vesselGroup.add(rim)

  // Volumen de líquido interior vibrante y nítido (opaco brillante visible a través del cristal)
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

  // Etiqueta flotante nítida delante del posavasos (encima de la encimera, siempre visible)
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
    getBasePos: () => new THREE.Vector3(x, y, z),
  }
}

/** Construye al Sapo Mago articulado en 3D con sombrero, capa, ojos que parpadean y varita-estrella. */
function buildWizardFrog() {
  const frogRoot = new THREE.Group()

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x4b9453,
    roughness: 0.56,
    metalness: 0.04,
  })
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xcbe3b5,
    roughness: 0.7,
  })
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xe68a78,
    roughness: 0.65,
  })
  const robeMat = new THREE.MeshStandardMaterial({
    color: 0x5c2d91,
    roughness: 0.62,
    metalness: 0.08,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd9614a,
    roughness: 0.42,
    metalness: 0.25,
  })
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe8b948,
    roughness: 0.26,
    metalness: 0.85,
    emissive: 0xd97706,
    emissiveIntensity: 0.18,
  })

  // Torso orgánico con LatheGeometry (forma de pera rechoncha)
  const torsoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.04),
    new THREE.Vector2(0.56, 0.24),
    new THREE.Vector2(0.52, 0.54),
    new THREE.Vector2(0.41, 0.82),
    new THREE.Vector2(0.28, 0.96),
    new THREE.Vector2(0.0, 0.99),
  ]
  const bodyGroup = new THREE.Group()
  frogRoot.add(bodyGroup)

  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 32), skinMat)
  torso.castShadow = true
  torso.receiveShadow = true
  bodyGroup.add(torso)

  // Barriguita clara cremosa
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.43, 24, 20), bellyMat)
  belly.scale.set(0.88, 0.94, 0.52)
  belly.position.set(0, 0.42, 0.29)
  bodyGroup.add(belly)

  // Patas traseras dobladas y pies palmeados apoyados sobre la encimera
  ;[-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), skinMat)
    thigh.scale.set(0.85, 0.72, 1.18)
    thigh.position.set(side * 0.46, 0.18, 0.08)
    thigh.rotation.y = side * 0.28
    thigh.castShadow = true
    bodyGroup.add(thigh)

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.07, 16), skinMat)
    foot.scale.set(1.0, 1, 1.45)
    foot.position.set(side * 0.52, 0.04, 0.36)
    foot.rotation.y = side * -0.22
    foot.castShadow = true
    bodyGroup.add(foot)
  })

  // Capa / cuello de mago violeta con broche dorado
  const collar = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.44, 28, 1, true), robeMat)
  collar.position.set(0, 0.76, 0)
  collar.castShadow = true
  bodyGroup.add(collar)

  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 10, 32), trimMat)
  collarTrim.rotation.x = Math.PI / 2
  collarTrim.position.set(0, 0.56, 0)
  bodyGroup.add(collarTrim)

  const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat)
  clasp.position.set(0, 0.88, 0.36)
  bodyGroup.add(clasp)

  // Cabeza articulada (sigue los vasos mientras vierte)
  const headGroup = new THREE.Group()
  headGroup.position.set(0, 0.98, 0.05)
  bodyGroup.add(headGroup)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 22), skinMat)
  head.scale.set(1.16, 0.82, 0.98)
  head.position.set(0, 0.16, 0.04)
  head.castShadow = true
  headGroup.add(head)

  // Sonrisa amigable esculpida
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.27, 0.08, 0.38),
    new THREE.Vector3(-0.11, 0.02, 0.46),
    new THREE.Vector3(0.11, 0.02, 0.46),
    new THREE.Vector3(0.27, 0.08, 0.38),
  ])
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 20, 0.016, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x244729, roughness: 0.7 })
  )
  headGroup.add(smile)

  // Mejillas sonrosadas
  ;[-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), cheekMat)
    cheek.scale.set(1.1, 0.7, 0.5)
    cheek.position.set(side * 0.33, 0.09, 0.33)
    headGroup.add(cheek)
  })

  // Ojos saltones con iris ámbar, pupila brillante y párpados articulados para parpadear
  const eyelids = []
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xfffef8, roughness: 0.14, clearcoat: 0.9 })
  const irisMat = new THREE.MeshStandardMaterial({ color: 0xd98a1a, roughness: 0.25 })
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x111318, roughness: 0.06, clearcoat: 1.0 })
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff })

  ;[-1, 1].forEach((side) => {
    const eyeSocket = new THREE.Group()
    eyeSocket.position.set(side * 0.25, 0.42, 0.22)
    headGroup.add(eyeSocket)

    const ridge = new THREE.Mesh(new THREE.SphereGeometry(0.185, 20, 16), skinMat)
    ridge.scale.set(1.02, 1.06, 0.95)
    ridge.castShadow = true
    eyeSocket.add(ridge)

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), scleraMat)
    eyeball.position.set(0, 0.01, 0.075)
    eyeSocket.add(eyeball)

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), irisMat)
    iris.scale.set(1, 1, 0.55)
    iris.position.set(0, 0.01, 0.185)
    eyeSocket.add(iris)

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), pupilMat)
    pupil.scale.set(1, 1, 0.5)
    pupil.position.set(0, 0.01, 0.212)
    eyeSocket.add(pupil)

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), catchlightMat)
    glint.position.set(0.032, 0.042, 0.236)
    eyeSocket.add(glint)

    // Párpado superior semiesférico que rota hacia abajo al parpadear
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.156, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    )
    lid.position.set(0, 0.01, 0.075)
    lid.rotation.x = -0.92
    eyeSocket.add(lid)
    eyelids.push(lid)
  })

  // Sombrero puntiagudo de mago ligeramente ladeado y curvado
  const hatGroup = new THREE.Group()
  hatGroup.position.set(-0.02, 0.48, -0.02)
  hatGroup.rotation.z = 0.09
  hatGroup.rotation.x = -0.08
  headGroup.add(hatGroup)

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.06, 32), robeMat)
  brim.scale.set(1.06, 1, 0.98)
  brim.castShadow = true
  hatGroup.add(brim)

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.14, 28), trimMat)
  band.position.y = 0.08
  hatGroup.add(band)

  const coneLower = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.72, 28), robeMat)
  coneLower.position.set(0, 0.46, 0)
  coneLower.castShadow = true
  hatGroup.add(coneLower)

  const coneTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 22), robeMat)
  coneTip.position.set(-0.12, 0.86, -0.04)
  coneTip.rotation.z = 0.46
  coneTip.castShadow = true
  hatGroup.add(coneTip)

  // Pequeñas estrellas doradas en el sombrero
  const miniStarGeo = makeStarGeometry(0.055, 0.024, 0.015)
  ;[
    [0.2, 0.34, 0.25, 0.2],
    [-0.18, 0.56, 0.18, -0.3],
    [0.05, 0.24, 0.34, 0.1],
  ].forEach(([sx, sy, sz, rot]) => {
    const st = new THREE.Mesh(miniStarGeo, goldMat)
    st.position.set(sx, sy, sz)
    st.rotation.y = rot
    hatGroup.add(st)
  })

  // Brazo izquierdo expresivo
  const leftArmPivot = new THREE.Group()
  leftArmPivot.position.set(-0.43, 0.72, 0.12)
  bodyGroup.add(leftArmPivot)

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.36, 8, 14), skinMat)
  leftArm.position.set(-0.08, -0.18, 0.12)
  leftArm.rotation.z = 0.38
  leftArm.rotation.x = -0.52
  leftArm.castShadow = true
  leftArmPivot.add(leftArm)

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat)
  leftHand.position.set(-0.18, -0.32, 0.28)
  leftArmPivot.add(leftHand)

  // Brazo derecho articulado sosteniendo la VARITA ESTRELLA
  const rightArmPivot = new THREE.Group()
  rightArmPivot.position.set(0.43, 0.74, 0.14)
  bodyGroup.add(rightArmPivot)

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.38, 8, 14), skinMat)
  rightArm.position.set(0.12, -0.08, 0.18)
  rightArm.rotation.z = -0.68
  rightArm.rotation.x = -0.78
  rightArm.castShadow = true
  rightArmPivot.add(rightArm)

  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat)
  rightHand.position.set(0.28, -0.1, 0.36)
  rightArmPivot.add(rightHand)

  // Varita mágica de nogal + estrella 3D dorada giratoria + punto de luz mágica
  const wandGroup = new THREE.Group()
  wandGroup.position.set(0.3, -0.08, 0.4)
  wandGroup.rotation.x = 0.62
  wandGroup.rotation.z = -0.35
  rightArmPivot.add(wandGroup)

  const wandStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.032, 0.92, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.45 })
  )
  wandStick.position.y = 0.42
  wandStick.castShadow = true
  wandGroup.add(wandStick)

  const wandCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 14), goldMat)
  wandCollar.position.y = 0.84
  wandGroup.add(wandCollar)

  const wandStar = new THREE.Mesh(
    makeStarGeometry(0.17, 0.075, 0.045),
    new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0xffa726,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.65,
    })
  )
  wandStar.position.y = 0.96
  wandGroup.add(wandStar)

  const wandLight = new THREE.PointLight(0xffbe55, 1.2, 5.2, 1.8)
  wandLight.position.y = 0.98
  wandGroup.add(wandLight)

  return {
    frogRoot,
    bodyGroup,
    headGroup,
    eyelids,
    leftArmPivot,
    rightArmPivot,
    wandStar,
    wandLight,
  }
}

/** Construye la encimera de nogal, el salpicadero, el fregadero cerámico y el grifo de cobre 3D. */
function buildKitchenSinkStage(isDark) {
  const stage = new THREE.Group()

  const woodTex = makeWoodTexture()
  const tileTex = makeTileTexture(isDark)

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.54, metalness: 0.04 })
  const cabinetMat = new THREE.MeshStandardMaterial({ color: isDark ? 0x262124 : 0x5c3e29, roughness: 0.68 })
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffdf8,
    roughness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  })
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xc9744d,
    roughness: 0.25,
    metalness: 0.86,
  })
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xaab0ba,
    roughness: 0.26,
    metalness: 0.88,
  })

  // Base de muebles de cocina bajo la encimera
  const baseCabinet = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.15, 3.6), cabinetMat)
  baseCabinet.position.set(0, -0.58, -0.1)
  baseCabinet.receiveShadow = true
  stage.add(baseCabinet)

  // Paneles decorativos frontales del mueble + tiradores de cobre
  ;[-2.4, 2.4].forEach((px) => {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.82, 0.06),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x2e282d : 0x6b4830, roughness: 0.62 })
    )
    door.position.set(px, -0.58, 1.71)
    stage.add(door)

    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 12), copperMat)
    pull.rotation.z = Math.PI / 2
    pull.position.set(px, -0.3, 1.78)
    stage.add(pull)
  })

  // Encimera de nogal en 3 piezas alrededor del fregadero central (hueco real para el lavabo)
  const counterTopY = 0.09
  const leftCounter = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 3.72), woodMat)
  leftCounter.position.set(-2.55, counterTopY, -0.05)
  leftCounter.castShadow = true
  leftCounter.receiveShadow = true
  stage.add(leftCounter)

  const rightCounter = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 3.72), woodMat)
  rightCounter.position.set(2.6, counterTopY, -0.05)
  rightCounter.castShadow = true
  rightCounter.receiveShadow = true
  stage.add(rightCounter)

  const backStrip = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 1.28), woodMat)
  backStrip.position.set(0.05, counterTopY, -1.27)
  backStrip.receiveShadow = true
  stage.add(backStrip)

  // Ledge delantera del fregadero para apoyar los 3 vasos cerca de la acción
  const frontLedge = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.18, 1.15), woodMat)
  frontLedge.position.set(0.05, counterTopY, 1.24)
  frontLedge.receiveShadow = true
  stage.add(frontLedge)

  // Fregadero cerámico farmhouse esculpido con cubeta real hundida
  const sinkGroup = new THREE.Group()
  sinkGroup.position.set(0.05, 0.18, -0.04)
  stage.add(sinkGroup)

  const sinkBottom = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 1.48), ceramicMat)
  sinkBottom.position.y = -0.34
  sinkBottom.receiveShadow = true
  sinkGroup.add(sinkBottom)

  // Paredes laterales de la cubeta + borde grueso
  const sinkLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 1.56), ceramicMat)
  sinkLeft.position.set(-1.18, -0.14, 0)
  const sinkRight = sinkLeft.clone()
  sinkRight.position.x = 1.18
  const sinkBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.44, 0.14), ceramicMat)
  sinkBack.position.set(0, -0.14, -0.72)
  const sinkFront = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.44, 0.14), ceramicMat)
  sinkFront.position.set(0, -0.14, 0.72)
  sinkGroup.add(sinkLeft, sinkRight, sinkBack, sinkFront)

  // Desagüe metálico brillante + espejo de agua sutil dentro del fregadero
  const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), steelMat)
  drain.position.set(0, -0.28, -0.05)
  sinkGroup.add(drain)

  const basinWater = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.3),
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.65,
      transparent: true,
      opacity: 0.48,
      ior: 1.33,
    })
  )
  basinWater.rotation.x = -Math.PI / 2
  basinWater.position.set(0, -0.22, 0)
  sinkGroup.add(basinWater)

  // Grifo de cuello de cisne en cobre cepillado (CatmullRomCurve3 + TubeGeometry)
  const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 20), copperMat)
  faucetBase.position.set(0.05, 0.24, -1.02)
  stage.add(faucetBase)

  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.26, -1.02),
    new THREE.Vector3(0.05, 1.18, -1.02),
    new THREE.Vector3(0.05, 1.56, -0.74),
    new THREE.Vector3(0.05, 1.54, -0.34),
    new THREE.Vector3(0.05, 1.24, -0.22),
  ])
  const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 32, 0.055, 16, false), copperMat)
  spout.castShadow = true
  stage.add(spout)

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.08, 16), copperMat)
  nozzle.position.set(0.05, 1.2, -0.22)
  stage.add(nozzle)

  // Mandos de agua fría y caliente
  ;[-0.36, 0.46].forEach((hx, idx) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 16), copperMat)
    stem.position.set(hx, 0.26, -1.02)
    stage.add(stem)
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10), copperMat)
    cross.rotation.z = Math.PI / 2
    cross.position.set(hx, 0.35, -1.02)
    stage.add(cross)
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.03, 14),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xd9614a : 0x38bdf8, roughness: 0.3 })
    )
    cap.position.set(hx, 0.37, -1.02)
    stage.add(cap)
  })

  // Gota de agua animada cayendo del grifo + onda en la cubeta
  const dripMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transmission: 0.85, roughness: 0.05, ior: 1.33 })
  )
  dripMesh.scale.set(0.85, 1.35, 0.85)
  stage.add(dripMesh)

  const dripRippleMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  })
  const dripRipple = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.075, 24), dripRippleMat)
  dripRipple.rotation.x = -Math.PI / 2
  dripRipple.position.set(0.05, -0.03, -0.22)
  stage.add(dripRipple)

  // Pared salpicadero con azulejos cálidos + repisa de nogal con detalles de cocina
  const backsplash = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 3.65, 0.18),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.42 })
  )
  backsplash.position.set(0, 1.92, -1.96)
  backsplash.receiveShadow = true
  stage.add(backsplash)

  // Repisa flotante con olla de cobre y maceta de hierbas
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.48), woodMat)
  shelf.position.set(-1.9, 2.68, -1.66)
  shelf.castShadow = true
  shelf.receiveShadow = true
  stage.add(shelf)

  const copperPot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.32, 24), copperMat)
  copperPot.position.set(-2.5, 2.89, -1.66)
  copperPot.castShadow = true
  stage.add(copperPot)

  const herbPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: 0xd9614a, roughness: 0.72 })
  )
  herbPot.position.set(-1.1, 2.85, -1.66)
  stage.add(herbPot)

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.65 })
  for (let k = 0; k < 5; k++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), foliageMat)
    const ang = (k / 5) * Math.PI * 2
    leaf.position.set(-1.1 + Math.cos(ang) * 0.08, 3.04 + (k % 2) * 0.06, -1.66 + Math.sin(ang) * 0.08)
    stage.add(leaf)
  }

  // Dispensador de jabón cerámico al lado derecho del fregadero
  const soapBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.15, 0.34, 20),
    new THREE.MeshStandardMaterial({ color: 0xf4ece1, roughness: 0.3 })
  )
  soapBottle.position.set(1.78, 0.35, -1.2)
  soapBottle.castShadow = true
  stage.add(soapBottle)

  const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.14, 12), copperMat)
  soapPump.position.set(1.78, 0.56, -1.2)
  stage.add(soapPump)

  // Ventana cálida soleada a la derecha del salpicadero (efecto luminoso de mañana)
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.85, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x704a2e, roughness: 0.58 })
  )
  windowFrame.position.set(2.15, 2.35, -1.86)
  stage.add(windowFrame)

  const windowGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 1.58),
    new THREE.MeshBasicMaterial({ color: isDark ? 0x39324d : 0xfff4d6 })
  )
  windowGlow.position.set(2.15, 2.35, -1.81)
  stage.add(windowGlow)

  // Cruces de la ventana
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.62, 0.05), woodMat)
  mullionV.position.set(2.15, 2.35, -1.8)
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.05), woodMat)
  mullionH.position.set(2.15, 2.35, -1.8)
  stage.add(mullionV, mullionH)

  return { stage, dripMesh, dripRipple, dripRippleMat, woodTex, tileTex }
}

export default function SwapFrogDiorama3D({ height = 470 }) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [activePhase, setActivePhase] = useState(0)
  const [activeCam, setActiveCam] = useState('diorama')
  const [isFullscreen, setIsFullscreen] = useState(false)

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

    const isDark = document.documentElement.dataset.theme === 'dark'
    const bgHex = isDark ? 0x16141a : 0xf5efe6

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgHex)
    scene.fog = new THREE.Fog(bgHex, 13, 28)

    const w = el.clientWidth || 720
    const h = el.clientHeight || height
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 1.06 : 1.04
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    // Entorno PBR de estudio real (reflejos realistas en vidrio, agua y cobre)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    roomEnv.dispose()

    // Iluminación cálida de cocina soleada
    const hemi = new THREE.HemisphereLight(0xfff7e8, isDark ? 0x262133 : 0xccb8a0, isDark ? 0.72 : 0.95)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.55)
    keyLight.position.set(5.5, 8.5, 5.2)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 25
    const s = 5.5
    keyLight.shadow.camera.left = -s
    keyLight.shadow.camera.right = s
    keyLight.shadow.camera.top = s
    keyLight.shadow.camera.bottom = -s
    keyLight.shadow.bias = -0.0005
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.45)
    rimLight.position.set(-6, 4.5, -4)
    scene.add(rimLight)

    // Luz mágica que acompaña al chorro de líquido activo
    const streamLight = new THREE.PointLight(0x38bdf8, 0, 4.5, 1.8)
    scene.add(streamLight)

    // 1. Escenario 3D del fregadero
    const { stage, dripMesh, dripRipple, dripRippleMat, woodTex, tileTex } = buildKitchenSinkStage(isDark)
    scene.add(stage)

    // 2. El Sapo Mago sentado junto al fregadero (izquierda)
    const frog = buildWizardFrog()
    frog.frogRoot.position.set(-1.95, 0.18, 0.05)
    frog.frogRoot.rotation.y = 0.62
    scene.add(frog.frogRoot)

    // 3. Los 3 vasos físicos de cristal (`*a`, `tmp`, `*b`)
    const vesselA = createGlassVessel('*a', '42', '#16b8d4', -0.58, 0.18, 0.96)
    const vesselTmp = createGlassVessel('tmp', '∅', '#8b5cf6', 0.48, 0.18, 0.56)
    const vesselB = createGlassVessel('*b', '7', '#f59e0b', 1.52, 0.18, 0.96)
    scene.add(vesselA.root, vesselTmp.root, vesselB.root)

    // 4. Chorro líquido parabólico 3D reutilizable + 36 gotas/chispas mágicas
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
    const dropletGeo = new THREE.SphereGeometry(0.042, 10, 8)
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

    // Partículas mágicas doradas alrededor de la varita y en celebración
    const SPARK_COUNT = 22
    const sparkGeo = new THREE.OctahedronGeometry(0.036, 0)
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.9 })
    const sparks = Array.from({ length: SPARK_COUNT }, (_, idx) => {
      const m = new THREE.Mesh(sparkGeo, sparkMat)
      m.userData = { seed: idx * 1.37 }
      scene.add(m)
      return m
    })

    // Actualiza el tubo parabólico del chorro de agua entre dos vasos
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
      streamMesh.geometry = new THREE.TubeGeometry(curve, 28, Math.max(0.012, radius), 12, false)
      streamMat.color.copy(color)
      streamMat.emissive.copy(emissiveColor)
      streamMat.opacity = 0.86 * fade
      streamMesh.visible = true

      streamLight.position.copy(mid)
      streamLight.color.copy(emissiveColor)
      streamLight.intensity = 1.65 * fade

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
          camGoalRef.current.dist = Math.max(3.6, Math.min(11.5, camGoalRef.current.dist - (dist - lastPinchDist) * 0.02))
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
      camGoalRef.current.dist = Math.max(3.6, Math.min(11.5, camGoalRef.current.dist + e.deltaY * 0.006))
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

    const animate = (now) => {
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

      // ── Interpolación suave de cámara ──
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

      // ── Gota de agua del grifo cayendo al fregadero ──
      const dripT = (elapsed * 0.55) % 1
      if (dripT < 0.72) {
        const fall = smoothstep(0.12, 0.72, dripT)
        dripMesh.visible = true
        dripMesh.position.set(0.05, 1.16 - fall * fall * 1.18, -0.22)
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
      let frogHeadYaw = 0.15
      let wandWave = 0
      let celebrateBounce = 0

      if (phaseIdx === 0) {
        vesselA.updateLabel('42', '#16b8d4')
        vesselTmp.updateLabel('∅', '#8b5cf6')
        vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(vesselA, vesselTmp, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = Math.sin(elapsed * 1.4) * 0.22
      } else if (phaseIdx === 1) {
        // tmp = *a (azul de *a hacia tmp)
        aLevel = 0.88 * (1 - transferP)
        tmpLevel = 0.88 * transferP
        tmpSplash = Math.sin(transferP * Math.PI)
        aLift = Math.sin(localT * Math.PI) * 0.34
        aTilt = -Math.sin(localT * Math.PI) * 0.22
        vesselA.updateLabel(transferP > 0.75 ? '∅' : '42', '#16b8d4')
        vesselTmp.updateLabel(transferP > 0.2 ? '42' : '∅', '#16b8d4')
        vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(vesselA, vesselTmp, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = 0.08 + transferP * 0.22
        wandWave = Math.sin(localT * Math.PI * 2) * 0.42
      } else if (phaseIdx === 2) {
        // *a = *b (ámbar de *b hacia *a)
        aLevel = 0.88 * transferP
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        aSplash = Math.sin(transferP * Math.PI)
        tmpLevel = 0.88
        bLevel = 0.88 * (1 - transferP)
        bLift = Math.sin(localT * Math.PI) * 0.36
        bTilt = Math.sin(localT * Math.PI) * 0.24
        vesselA.updateLabel(transferP > 0.2 ? '7' : '∅', '#f59e0b')
        vesselTmp.updateLabel('42', '#16b8d4')
        vesselB.updateLabel(transferP > 0.75 ? '∅' : '7', '#f59e0b')
        updatePourStream(vesselB, vesselA, localT, COLOR_AMBER, COLOR_AMBER_EMISSIVE, elapsed)
        frogHeadYaw = 0.36 - transferP * 0.32
        wandWave = -Math.sin(localT * Math.PI * 2) * 0.45
      } else if (phaseIdx === 3) {
        // *b = tmp (azul de tmp hacia *b)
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
        vesselB.updateLabel(transferP > 0.2 ? '42' : '∅', '#16b8d4')
        updatePourStream(vesselTmp, vesselB, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        frogHeadYaw = 0.18 + transferP * 0.26
        wandWave = Math.sin(localT * Math.PI * 2) * 0.42
      } else {
        // Fase 4: Celebración (*a = 7 ámbar, *b = 42 azul, tmp = vacío)
        aLevel = 0.88
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        tmpLevel = 0
        bLevel = 0.88
        bCol = COLOR_CYAN
        bEm = COLOR_CYAN_EMISSIVE
        vesselA.updateLabel('7', '#f59e0b')
        vesselTmp.updateLabel('∅', '#8b5cf6')
        vesselB.updateLabel('42', '#16b8d4')
        updatePourStream(vesselA, vesselB, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE, elapsed)
        celebrateBounce = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.24
        frogHeadYaw = Math.sin(elapsed * 4) * 0.18
        wandWave = Math.sin(elapsed * 8) * 0.55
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

      // ── Animación viva del Sapo Mago ──
      const breath = 1 + Math.sin(elapsed * 2.6) * 0.028
      frog.bodyGroup.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath))
      frog.bodyGroup.position.y = celebrateBounce

      frog.headGroup.rotation.y += (frogHeadYaw - frog.headGroup.rotation.y) * 0.1
      frog.headGroup.rotation.z = Math.sin(elapsed * 1.9) * 0.045

      // Parpadeo natural cada ~3.8 s
      const blinkCycle = elapsed % 3.8
      const blinkAmt = blinkCycle > 3.62 ? Math.sin(((blinkCycle - 3.62) / 0.18) * Math.PI) : 0
      frog.eyelids.forEach((lid) => {
        lid.rotation.x = -0.92 + blinkAmt * 1.25
      })

      // Brazos y varita en movimiento fluido
      frog.rightArmPivot.rotation.x = -0.25 + wandWave * 0.75 + (phaseIdx === 4 ? -0.5 : 0)
      frog.rightArmPivot.rotation.z = Math.cos(elapsed * 3.1) * 0.16 + (phaseIdx === 4 ? 0.35 : 0)
      frog.leftArmPivot.rotation.x = -0.15 - wandWave * 0.45 + (phaseIdx === 4 ? -0.55 : 0)
      frog.wandStar.rotation.z = elapsed * 2.8
      frog.wandStar.rotation.y = elapsed * 1.7
      frog.wandLight.intensity = phaseIdx >= 1 && phaseIdx <= 3 ? 1.85 : 1.15

      // Chispas doradas orbitando la estrella de la varita
      frog.wandStar.getWorldPosition(wandTipWorld)
      sparks.forEach((sp, idx) => {
        const seed = sp.userData.seed
        const radius = phaseIdx === 4 ? 0.45 + ((elapsed * 0.7 + idx * 0.13) % 0.85) : 0.22 + (idx % 4) * 0.07
        const ang = elapsed * (2.2 + (idx % 3) * 0.6) + seed
        sp.position.set(
          wandTipWorld.x + Math.cos(ang) * radius,
          wandTipWorld.y + Math.sin(elapsed * 2.8 + seed) * (phaseIdx === 4 ? 0.55 : 0.24),
          wandTipWorld.z + Math.sin(ang) * radius
        )
        const sc = 0.55 + 0.55 * Math.sin(elapsed * 5 + seed)
        sp.scale.setScalar(sc)
        sp.rotation.y = elapsed * 3
      })

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(animate)

    return () => {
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
      woodTex.dispose()
      tileTex.dispose()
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
      {/* Cabecera del Prototipo 3D Real */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent border border-accent-line">
            <Droplets size={15} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-ink">
                Escena 3D Real · El Sapo Mago
              </span>
              <code className="rounded bg-surface border border-line px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-ink">
                ft_swap
              </code>
              <span className="rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent-ink">
                Prototipo PBR 60fps
              </span>
            </div>
            <p className="text-[11px] text-ink-soft">
              Arrastra 360° · Rueda para acercar · Pulsa un paso para controlar el vertido
            </p>
          </div>
        </div>

        {/* Presets de cámara + Pantalla completa */}
        <div className="flex items-center gap-1 flex-wrap">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5">
            {Object.entries(CAM_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                onClick={() => selectCamPreset(key)}
                className={clsx(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors',
                  activeCam === key
                    ? 'bg-accent text-white shadow-2xs'
                    : 'text-ink-soft hover:text-ink hover:bg-sunk'
                )}
              >
                <Camera size={11} />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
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

      {/* Escenario WebGL PBR */}
      <div
        className={clsx(
          'relative w-full min-h-0',
          isFullscreen ? 'flex-1' : 'h-[360px] sm:h-[460px]'
        )}
      >
        <div ref={containerRef} className="h-full w-full" />

        {/* Indicador en vivo de línea de C sincronizada con el líquido 3D */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="rounded-xl border border-accent-line/80 bg-surface/92 backdrop-blur-md px-3 py-2 shadow-md max-w-md">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-accent shrink-0" />
              <code className="font-mono text-xs sm:text-sm font-extrabold text-ink">
                {phaseMeta.code}
              </code>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-ink-soft">
              {phaseMeta.caption}
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0 whitespace-nowrap rounded-xl border border-line bg-surface/92 backdrop-blur-md px-2.5 py-1.5 font-mono text-[11px] shadow-sm">
            <span className="whitespace-nowrap">
              <span className="text-ink-faint">*a: </span>
              <span className="font-bold text-ink">{phaseMeta.aVal}</span>
            </span>
            <span className="text-line-strong">·</span>
            <span className="whitespace-nowrap">
              <span className="text-accent-ink font-semibold">tmp: </span>
              <span className="font-bold text-accent-ink">{phaseMeta.tmpVal}</span>
            </span>
            <span className="text-line-strong">·</span>
            <span className="whitespace-nowrap">
              <span className="text-ink-faint">*b: </span>
              <span className="font-bold text-ink">{phaseMeta.bVal}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Barra inferior de control paso a paso sincronizado con el código C */}
      <div className="flex flex-col gap-2 border-t border-line bg-paper px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-accent-hover transition-colors"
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

        {/* Pasos clickables del algoritmo ft_swap */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Code2 size={13} className="text-ink-faint shrink-0 mr-0.5" />
          {PHASES.map((p) => {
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
    </div>
  )
}
