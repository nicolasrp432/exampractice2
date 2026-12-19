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
import { COCINA_SCENES, createCharTile, smoothstep } from '../dioramas/cocinaScenes'
import { createStationAuraVfx, createFocusSpotlightRig } from './palaceVfx'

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

const SWAP_PHASES = [
  {
    id: 0,
    label: 'Inicio',
    code: 'void ft_swap(int *a, int *b)',
    caption: 'Estado inicial: *a guarda 42 (azul), *b guarda 7 (ámbar) y tmp está vacío.',
    duration: 2.0,
    vars: [
      { k: '*a', v: '42' },
      { k: 'tmp', v: '∅', accent: true },
      { k: '*b', v: '7' },
    ],
  },
  {
    id: 1,
    label: '1. tmp = *a',
    code: 'tmp = *a;',
    caption: 'El Sapo Mago levanta el agua azul (42) de *a y la vierte en el vaso temporal tmp.',
    duration: 3.4,
    vars: [
      { k: '*a', v: '42 → ∅' },
      { k: 'tmp', v: '42', accent: true },
      { k: '*b', v: '7' },
    ],
  },
  {
    id: 2,
    label: '2. *a = *b',
    code: '*a = *b;',
    caption: 'Con *a libre y seguro en tmp, pasa el agua ámbar (7) desde *b hacia *a.',
    duration: 3.4,
    vars: [
      { k: '*a', v: '7', accent: true },
      { k: 'tmp', v: '42' },
      { k: '*b', v: '7 → ∅' },
    ],
  },
  {
    id: 3,
    label: '3. *b = tmp',
    code: '*b = tmp;',
    caption: 'Devuelve el agua azul (42) desde tmp hasta *b sin perder ningún valor.',
    duration: 3.4,
    vars: [
      { k: '*a', v: '7' },
      { k: 'tmp', v: '∅' },
      { k: '*b', v: '42', accent: true },
    ],
  },
  {
    id: 4,
    label: 'Listo',
    code: '// *a == 7, *b == 42',
    caption: '¡Intercambio completado! El Sapo Mago celebra: *a ahora vale 7 y *b vale 42.',
    duration: 2.6,
    vars: [
      { k: '*a', v: '7', accent: true },
      { k: 'tmp', v: '∅' },
      { k: '*b', v: '42', accent: true },
    ],
  },
]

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

const COLOR_CYAN = new THREE.Color(0x0ea5e9)
const COLOR_CYAN_EMISSIVE = new THREE.Color(0x0284c7)
const COLOR_AMBER = new THREE.Color(0xf59e0b)
const COLOR_AMBER_EMISSIVE = new THREE.Color(0xd9614a)

/* ── Caché compartida de modelos GLB (evita recargas al alternar vistas) ── */
const sharedLoader = new GLTFLoader()
const glbCache = new Map()

function loadCachedGlb(url) {
  if (!glbCache.has(url)) {
    const p = sharedLoader.loadAsync(url).catch((err) => {
      glbCache.delete(url)
      throw err
    })
    glbCache.set(url, p)
  }
  return glbCache.get(url)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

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

/** Etiqueta 3D para los vasos de `ft_swap`. */
function makeVesselLabelTexture(title, value, accentHex = '#0ea5e9') {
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

/** Vaso físico de vidrio PBR (idéntico al de `SwapFrogDiorama3D`, escalable al fregadero real). */
function createGlassVessel(labelTitle, initialValue, accentHex, x, y, z, vesselScale = 0.54) {
  const root = new THREE.Group()
  root.position.set(x, y, z)
  root.scale.setScalar(vesselScale)

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.45, 0.05, 28),
    new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.3, metalness: 0.8 })
  )
  coaster.position.y = 0.025
  coaster.receiveShadow = true
  root.add(coaster)

  const haloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
  })
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.54, 30), haloMat)
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.015
  root.add(halo)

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
  const glassMesh = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xeff8ff,
      opacity: 0.28,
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
  )
  glassMesh.renderOrder = 4
  vesselGroup.add(glassMesh)

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.368, 0.016, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xd9a45b, roughness: 0.26, metalness: 0.85 })
  )
  rim.rotation.x = Math.PI / 2
  rim.position.y = 1.01
  vesselGroup.add(rim)

  const liquidPivot = new THREE.Group()
  liquidPivot.position.y = 0.12
  vesselGroup.add(liquidPivot)

  const liquidMaxH = 0.78
  const liquidGeo = new THREE.CylinderGeometry(0.322, 0.282, liquidMaxH, 28)
  liquidGeo.translate(0, liquidMaxH / 2, 0)
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: COLOR_CYAN.clone(),
    emissive: COLOR_CYAN_EMISSIVE.clone(),
    emissiveIntensity: 0.36,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  })
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat)
  liquidMesh.castShadow = true
  liquidMesh.renderOrder = 2
  liquidPivot.add(liquidMesh)

  const meniscusMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: COLOR_CYAN_EMISSIVE.clone(),
    emissiveIntensity: 0.74,
    roughness: 0.08,
    transparent: true,
    opacity: 0.86,
  })
  const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.315, 28), meniscusMat)
  meniscus.rotation.x = -Math.PI / 2
  meniscus.renderOrder = 3
  liquidPivot.add(meniscus)

  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  })
  const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.11, 20), splashMat)
  splashRing.rotation.x = -Math.PI / 2
  splashRing.renderOrder = 3
  liquidPivot.add(splashRing)

  let lastVal = initialValue
  const labelTex = makeVesselLabelTexture(labelTitle, initialValue, accentHex)
  const labelMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: true })
  const labelSprite = new THREE.Sprite(labelMat)
  labelSprite.scale.set(0.86, 0.35, 1)
  labelSprite.position.set(0, 0.26, 0.56)
  labelSprite.renderOrder = 11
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
    meniscus.scale.setScalar(topRadius / 0.315)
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
    getPourPoint: () =>
      new THREE.Vector3(x, y + (1.06 + (vesselGroup.position.y - 0.055)) * vesselScale, z),
  }
}

/** Rayo de energía cilíndrico en el espacio local de una estación. */
function createEnergyBeam(colorHex = 0x38bdf8, radius = 0.032) {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, 10, 1, false)
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.visible = false
  const up = new THREE.Vector3(0, 1, 0)
  const dir = new THREE.Vector3()
  const mid = new THREE.Vector3()

  const setEndpoints = (a, b, opacity = 0.85, color) => {
    dir.subVectors(b, a)
    const len = dir.length()
    if (len < 0.02 || opacity <= 0.02) {
      mesh.visible = false
      return
    }
    mesh.visible = true
    mid.addVectors(a, b).multiplyScalar(0.5)
    mesh.position.copy(mid)
    mesh.scale.set(1, len, 1)
    dir.normalize()
    mesh.quaternion.setFromUnitVectors(up, dir)
    mat.opacity = opacity
    if (color !== undefined) mat.color.set(color)
  }

  return { mesh, mat, setEndpoints }
}

function createSparkPool(parent, count, colorHex = 0xfbbf24, size = 0.04) {
  const geo = new THREE.OctahedronGeometry(size, 0)
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.92,
  })
  const meshes = Array.from({ length: count }, (_, idx) => {
    const m = new THREE.Mesh(geo, mat)
    m.visible = false
    m.userData = { seed: idx * 1.618, idx }
    parent.add(m)
    return m
  })
  return { meshes, mat }
}

function applyBreathing(rig, elapsed, { amp = 0.022, speed = 2.6, yOffset = 0, xOffset = 0, zOffset = 0 } = {}) {
  if (!rig.loaded || !rig.body) return
  const b = 1 + Math.sin(elapsed * speed) * amp
  rig.body.scale.set(
    rig.rest.bodyScale.x / Math.sqrt(b),
    rig.rest.bodyScale.y * b,
    rig.rest.bodyScale.z / Math.sqrt(b)
  )
  rig.body.position.set(
    rig.rest.bodyPos.x + xOffset,
    rig.rest.bodyPos.y + yOffset,
    rig.rest.bodyPos.z + zOffset
  )
}

/** Calcula la caja envolvente local de un descendiente respecto a un grupo ancestro. */
function getLocalBoundsInGroup(targetObj, ancestorGroup) {
  ancestorGroup.updateMatrixWorld(true)
  const invParent = new THREE.Matrix4().copy(ancestorGroup.matrixWorld).invert()
  const box = new THREE.Box3()
  const meshBox = new THREE.Box3()
  const mat = new THREE.Matrix4()
  targetObj.traverse((child) => {
    if (child.isMesh && child.visible && child.geometry) {
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox()
      meshBox.copy(child.geometry.boundingBox)
      mat.multiplyMatrices(invParent, child.matrixWorld)
      meshBox.applyMatrix4(mat)
      box.union(meshBox)
    }
  })
  return box
}

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTRUCTORES DE LAS 12 ANIMACIONES 3D SIMULTÁNEAS EN `cocina_mundo.glb`
   ──────────────────────────────────────────────────────────────────────────── */

function createStationAnimators(worldScene) {
  const animators = {}

  /* ── 1. ft_strlen · Alien Elástico frente a la Nevera ── */
  animators.ft_strlen = {
    setup(group) {
      const chars = ['H', 'o', 'l', 'a', '\\0']
      const tiles = chars.map((ch, idx) => {
        const isNull = idx === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#0f2937',
          border: isNull ? '#ef4444' : '#34d399',
          fg: isNull ? '#fecaca' : '#ecfdf5',
          scale: 0.72,
          halo: true,
          subtext: `[${idx}]`,
        })
        t.group.position.set(-0.78 + idx * 0.39, 0.35, 0.96)
        group.add(t.group)
        return t
      })

      const beam = createEnergyBeam(0x34d399, 0.032)
      group.add(beam.mesh)

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
      )
      orb.visible = false
      group.add(orb)

      const sparks = createSparkPool(group, 10, 0x34d399, 0.038)
      return {
        tiles,
        beam,
        orb,
        sparks,
        armLocal: new THREE.Vector3(),
        targetLocal: new THREE.Vector3(),
      }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      let activeIdx = 0
      let beamActive = false
      let celebrate = 0
      if (phaseIdx === 1) {
        activeIdx = localT < 0.5 ? 0 : 1
        beamActive = true
      } else if (phaseIdx === 2) {
        activeIdx = localT < 0.5 ? 2 : 3
        beamActive = true
      } else if (phaseIdx === 3) {
        activeIdx = 4
        beamActive = true
      } else if (phaseIdx === 4) {
        activeIdx = 4
        celebrate = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.22
      }

      st.tiles.forEach((t, idx) => {
        const isCurrent = idx === activeIdx && phaseIdx < 4
        const isCounted =
          (phaseIdx === 1 && idx <= activeIdx) ||
          (phaseIdx === 2 && idx <= activeIdx) ||
          (phaseIdx >= 3 && idx < 4)
        const lift = isCurrent
          ? 0.16 + Math.sin(elapsed * 7) * 0.04
          : phaseIdx === 4 && idx < 4
          ? 0.08 + Math.sin(elapsed * 5 + idx * 0.7) * 0.04
          : Math.sin(elapsed * 2 + idx * 0.6) * 0.025
        t.tileGroup.position.y = t.baseTileY + lift
        t.setGlow(isCurrent ? 0.75 : isCounted ? 0.36 : 0.14)
        t.setHalo(isCurrent ? 0.68 : isCounted ? 0.34 : 0.14)
      })

      const targetTile = st.tiles[Math.min(activeIdx, 4)]

      if (rig.loaded) {
        const bounce = beamActive ? Math.abs(Math.sin(localT * Math.PI * 2)) * 0.09 : 0
        applyBreathing(rig, elapsed, { yOffset: bounce + celebrate })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (activeIdx - 2) * 0.1
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 2.4) * 0.05
        }
        if (rig.armR) {
          rig.armR.rotation.z = rig.rest.armRRot.z + (beamActive ? 0.65 : celebrate > 0 ? 0.9 : 0.12)
          rig.armR.rotation.x = rig.rest.armRRot.x - (beamActive ? 0.35 : 0)
          rig.armR.getWorldPosition(st.armLocal)
          group.worldToLocal(st.armLocal)
        } else {
          st.armLocal.set(0.35, 0.82, 0.28)
        }
        if (rig.armL) {
          rig.armL.rotation.z = rig.rest.armLRot.z - (celebrate > 0 ? 0.85 : 0.08 * Math.sin(elapsed * 2.2))
        }
      } else {
        st.armLocal.set(0.35, 0.82, 0.28)
      }

      if (beamActive) {
        st.targetLocal.set(
          targetTile.group.position.x,
          targetTile.group.position.y + targetTile.tileGroup.position.y,
          targetTile.group.position.z
        )
        const beamCol = activeIdx === 4 ? 0xef4444 : 0x34d399
        st.beam.setEndpoints(st.armLocal, st.targetLocal, 0.88, beamCol)
        st.orb.visible = true
        st.orb.position.copy(st.targetLocal)
        st.orb.material.color.setHex(beamCol)
        st.orb.scale.setScalar(0.85 + Math.sin(elapsed * 12) * 0.25)
      } else {
        st.beam.setEndpoints(st.armLocal, st.armLocal, 0)
        st.orb.visible = false
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx === 4 || (phaseIdx === 3 && i < 5)
        if (!sp.visible) return
        const ang = elapsed * 2.8 + sp.userData.seed
        const rad = phaseIdx === 4 ? 0.42 + (i % 3) * 0.18 : 0.28
        sp.position.set(
          targetTile.group.position.x + Math.cos(ang) * rad,
          0.65 + Math.sin(elapsed * 4 + i) * 0.25,
          0.96 + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 3
      })
    },
  }

  /* ── 2. ft_swap · Sapo Mago + 3 Vasos de Cristal con Vertido Parabólico en el Fregadero ── */
  animators.ft_swap = {
    setup() {
      const worldGroup = new THREE.Group()
      worldScene.add(worldGroup)

      // 3 vasos reales sobre el borde frontal de mármol del fregadero
      const vesselA = createGlassVessel('*a', '42', '#0ea5e9', -2.68, 1.0, -3.14, 0.54)
      const vesselTmp = createGlassVessel('tmp', '∅', '#8b5cf6', -2.18, 1.0, -3.14, 0.54)
      const vesselB = createGlassVessel('*b', '7', '#f59e0b', -1.68, 1.0, -3.14, 0.54)
      worldGroup.add(vesselA.root, vesselTmp.root, vesselB.root)

      // Chorro líquido parabólico 3D
      const streamMat = new THREE.MeshPhysicalMaterial({
        color: COLOR_CYAN.clone(),
        emissive: COLOR_CYAN_EMISSIVE.clone(),
        emissiveIntensity: 0.55,
        roughness: 0.08,
        transparent: true,
        opacity: 0.92,
        clearcoat: 1.0,
      })
      const streamMesh = new THREE.Mesh(new THREE.BufferGeometry(), streamMat)
      streamMesh.visible = false
      streamMesh.renderOrder = 5
      worldGroup.add(streamMesh)

      const streamLight = new THREE.PointLight(0x38bdf8, 0, 3.6, 1.8)
      worldGroup.add(streamLight)

      // 24 gotas voladoras
      const dropletGeo = new THREE.SphereGeometry(0.025, 8, 8)
      const dropletMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: COLOR_CYAN_EMISSIVE.clone(),
        emissiveIntensity: 0.9,
        roughness: 0.1,
      })
      const droplets = Array.from({ length: 24 }, () => {
        const m = new THREE.Mesh(dropletGeo, dropletMat)
        m.visible = false
        worldGroup.add(m)
        return m
      })

      // Chispas doradas de la varita del Sapo Mago
      const sparkGeo = new THREE.OctahedronGeometry(0.024, 0)
      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.92 })
      const sparks = Array.from({ length: 16 }, (_, idx) => {
        const m = new THREE.Mesh(sparkGeo, sparkMat)
        m.visible = false
        m.userData = { seed: idx * 1.37 }
        worldGroup.add(m)
        return m
      })

      // Gota de agua cayendo del grifo de cobre del fregadero (x=-2.20, z=-4.12)
      const dripMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 10, 10),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.05, clearcoat: 1.0 })
      )
      dripMesh.scale.set(0.85, 1.35, 0.85)
      worldGroup.add(dripMesh)

      const wandTipWorld = new THREE.Vector3()
      const curveMid = new THREE.Vector3()

      return {
        worldGroup,
        vesselA,
        vesselTmp,
        vesselB,
        streamMat,
        streamMesh,
        streamLight,
        droplets,
        dropletMat,
        sparks,
        dripMesh,
        wandTipWorld,
        curveMid,
      }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      // Gota de grifo
      const dripT = (elapsed * 0.55) % 1
      if (dripT < 0.72) {
        const fall = smoothstep(0.12, 0.72, dripT)
        st.dripMesh.visible = true
        st.dripMesh.position.set(-2.2, 1.46 - fall * fall * 0.56, -4.08)
      } else {
        st.dripMesh.visible = false
      }

      const updatePourStream = (fromVessel, toVessel, progress, color, emissiveColor) => {
        const active = progress > 0.04 && progress < 0.96
        if (!active) {
          st.streamMesh.visible = false
          st.streamLight.intensity *= 0.85
          st.droplets.forEach((d) => {
            d.visible = false
          })
          return
        }
        const start = fromVessel.getPourPoint()
        const end = toVessel.getPourPoint()
        st.curveMid.copy(start).lerp(end, 0.5)
        st.curveMid.y = Math.max(start.y, end.y) + 0.56 + Math.sin(elapsed * 4.5) * 0.03
        st.curveMid.z += 0.07

        const curve = new THREE.QuadraticBezierCurve3(start, st.curveMid, end)
        const fade = Math.min(smoothstep(0.04, 0.18, progress), 1 - smoothstep(0.84, 0.96, progress))
        const radius = 0.034 * fade + Math.sin(elapsed * 12) * 0.003

        st.streamMesh.geometry.dispose()
        st.streamMesh.geometry = new THREE.TubeGeometry(curve, 22, Math.max(0.009, radius), 10, false)
        st.streamMat.color.copy(color)
        st.streamMat.emissive.copy(emissiveColor)
        st.streamMat.opacity = 0.9 * fade
        st.streamMesh.visible = true

        st.streamLight.position.copy(st.curveMid)
        st.streamLight.color.copy(emissiveColor)
        st.streamLight.intensity = 1.45 * fade

        st.dropletMat.emissive.copy(emissiveColor)
        const count = st.droplets.length
        for (let idx = 0; idx < count; idx++) {
          const d = st.droplets[idx]
          const u = (elapsed * 1.45 + idx / count) % 1
          const pt = curve.getPoint(u)
          const jitter = Math.sin(elapsed * 8 + idx * 2.1) * 0.03
          d.position.set(pt.x + jitter, pt.y + Math.cos(elapsed * 7 + idx) * 0.025, pt.z + jitter * 0.6)
          d.scale.setScalar(Math.max(0.01, (0.55 + 0.65 * Math.sin(u * Math.PI)) * fade))
          d.visible = fade > 0.08
        }
      }

      const transferP = smoothstep(0.12, 0.88, localT)
      let aLevel = 0.88
      let aCol = COLOR_CYAN
      let aEm = COLOR_CYAN_EMISSIVE
      let aSplash = 0
      let tmpLevel = 0
      let tmpCol = COLOR_CYAN
      let tmpEm = COLOR_CYAN_EMISSIVE
      let tmpSplash = 0
      let bLevel = 0.88
      let bCol = COLOR_AMBER
      let bEm = COLOR_AMBER_EMISSIVE
      let bSplash = 0

      let aLift = 0
      let aTilt = 0
      let tmpLift = 0
      let tmpTilt = 0
      let bLift = 0
      let bTilt = 0
      let frogHeadYaw = 0.12
      let wandWave = 0
      let celebrateBounce = 0

      if (phaseIdx === 0) {
        st.vesselA.updateLabel('42', '#0ea5e9')
        st.vesselTmp.updateLabel('∅', '#8b5cf6')
        st.vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(st.vesselA, st.vesselTmp, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
        frogHeadYaw = Math.sin(elapsed * 1.4) * 0.18
      } else if (phaseIdx === 1) {
        aLevel = 0.88 * (1 - transferP)
        tmpLevel = 0.88 * transferP
        tmpSplash = Math.sin(transferP * Math.PI)
        aLift = Math.sin(localT * Math.PI) * 0.34
        aTilt = -Math.sin(localT * Math.PI) * 0.22
        st.vesselA.updateLabel(transferP > 0.75 ? '∅' : '42', '#0ea5e9')
        st.vesselTmp.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        st.vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(st.vesselA, st.vesselTmp, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
        frogHeadYaw = 0.04 + transferP * 0.2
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
        st.vesselA.updateLabel(transferP > 0.2 ? '7' : '∅', '#f59e0b')
        st.vesselTmp.updateLabel('42', '#0ea5e9')
        st.vesselB.updateLabel(transferP > 0.75 ? '∅' : '7', '#f59e0b')
        updatePourStream(st.vesselB, st.vesselA, localT, COLOR_AMBER, COLOR_AMBER_EMISSIVE)
        frogHeadYaw = 0.3 - transferP * 0.28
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
        st.vesselA.updateLabel('7', '#f59e0b')
        st.vesselTmp.updateLabel(transferP > 0.75 ? '∅' : '42', '#8b5cf6')
        st.vesselB.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        updatePourStream(st.vesselTmp, st.vesselB, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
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
        st.vesselA.updateLabel('7', '#f59e0b')
        st.vesselTmp.updateLabel('∅', '#8b5cf6')
        st.vesselB.updateLabel('42', '#0ea5e9')
        updatePourStream(st.vesselA, st.vesselB, 0, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
        celebrateBounce = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.22
        frogHeadYaw = Math.sin(elapsed * 4) * 0.16
        wandWave = Math.sin(elapsed * 8) * 0.48
      }

      st.vesselA.vesselGroup.position.y = 0.055 + aLift
      st.vesselA.vesselGroup.rotation.z = aTilt
      st.vesselTmp.vesselGroup.position.y = 0.055 + tmpLift
      st.vesselTmp.vesselGroup.rotation.z = tmpTilt
      st.vesselB.vesselGroup.position.y = 0.055 + bLift
      st.vesselB.vesselGroup.rotation.z = bTilt

      st.vesselA.haloMat.opacity = phaseIdx === 1 || phaseIdx === 2 || phaseIdx === 4 ? 0.45 : 0.18
      st.vesselTmp.haloMat.opacity = phaseIdx === 1 || phaseIdx === 3 ? 0.52 : 0.18
      st.vesselB.haloMat.opacity = phaseIdx === 2 || phaseIdx === 3 || phaseIdx === 4 ? 0.45 : 0.18

      st.vesselA.setLiquid(aLevel, aCol, aEm, aSplash, elapsed)
      st.vesselTmp.setLiquid(tmpLevel, tmpCol, tmpEm, tmpSplash, elapsed)
      st.vesselB.setLiquid(bLevel, bCol, bEm, bSplash, elapsed)

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { yOffset: celebrateBounce })
        if (rig.head) {
          const targetY = rig.rest.headRot.y + frogHeadYaw
          rig.head.rotation.y += (targetY - rig.head.rotation.y) * 0.1
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 1.9) * 0.04
        }
        const blinkCycle = elapsed % 3.8
        const blinkAmt = blinkCycle > 3.62 ? Math.sin(((blinkCycle - 3.62) / 0.18) * Math.PI) : 0
        rig.eyelids.forEach((lid, i) => {
          lid.rotation.x = (rig.rest.lidX[i] ?? -0.82) + blinkAmt * 1.18
        })
        if (rig.armR) {
          rig.armR.rotation.x =
            rig.rest.armRRot.x - 0.12 + wandWave * 0.65 + (phaseIdx === 4 ? -0.45 : 0)
          rig.armR.rotation.z =
            rig.rest.armRRot.z + Math.cos(elapsed * 3.0) * 0.14 + (phaseIdx === 4 ? 0.25 : 0)
        }
        if (rig.armL) {
          rig.armL.rotation.x =
            rig.rest.armLRot.x - 0.08 - wandWave * 0.35 + (phaseIdx === 4 ? -0.45 : 0)
        }
        if (rig.wandStar) {
          rig.wandStar.rotation.y = elapsed * 2.4
          if (rig.wandLight) {
            rig.wandLight.intensity = phaseIdx >= 1 && phaseIdx <= 3 ? 1.55 : 0.9
          }
          rig.wandStar.getWorldPosition(st.wandTipWorld)
          st.sparks.forEach((sp, idx) => {
            sp.visible = true
            const seed = sp.userData.seed
            const radius = phaseIdx === 4 ? 0.26 + ((elapsed * 0.5 + idx * 0.09) % 0.48) : 0.13 + (idx % 4) * 0.04
            const ang = elapsed * (2.2 + (idx % 3) * 0.6) + seed
            sp.position.set(
              st.wandTipWorld.x + Math.cos(ang) * radius,
              st.wandTipWorld.y + Math.sin(elapsed * 2.8 + seed) * (phaseIdx === 4 ? 0.32 : 0.14),
              st.wandTipWorld.z + Math.sin(ang) * radius
            )
            sp.scale.setScalar(0.52 + 0.52 * Math.sin(elapsed * 5 + seed))
            sp.rotation.y = elapsed * 3
          })
        }
      }
    },
  }

  /* ── 3. ft_putstr · La Tele en la Ventana gritando '4', '2', '!' ── */
  animators.ft_putstr = {
    setup(group) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.08, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.78 })
      )
      rail.position.set(0.0, 0.04, 0.82)
      rail.receiveShadow = true
      group.add(rail)

      const neon = new THREE.Mesh(
        new THREE.BoxGeometry(1.66, 0.024, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      )
      neon.position.set(0.0, 0.088, 0.96)
      group.add(neon)

      const chars = ['4', '2', '!']
      const colors = ['#38bdf8', '#818cf8', '#f59e0b']
      const targetsX = [-0.52, 0.0, 0.52]
      const tiles = chars.map((ch, idx) => {
        const t = createCharTile(ch, {
          bg: '#0f172a',
          border: colors[idx],
          fg: '#ffffff',
          scale: 0.88,
          halo: true,
        })
        t.group.position.set(targetsX[idx], 0.08, 0.82)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const waves = Array.from({ length: 3 }, (_, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 10, 28), mat)
        mesh.position.set(0, 0.72, 0.45)
        mesh.userData = { offset: idx / 3 }
        group.add(mesh)
        return { mesh, mat }
      })

      return { tiles, waves, targetsX }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const firing = phaseIdx >= 1 && phaseIdx <= 3
      if (rig.loaded) {
        const pulse = firing ? Math.sin(localT * Math.PI) * 0.09 : 0
        applyBreathing(rig, elapsed, { amp: 0.02 + pulse * 0.35, speed: firing ? 8 : 2.6, yOffset: pulse })
        if (rig.head) {
          rig.head.rotation.z =
            rig.rest.headRot.z + Math.sin(elapsed * (firing ? 11 : 3)) * (firing ? 0.16 : 0.04)
          rig.head.rotation.y =
            rig.rest.headRot.y + (firing ? Math.sin(elapsed * 5) * 0.16 : Math.sin(elapsed * 1.6) * 0.08)
        }
      }

      st.waves.forEach((w) => {
        if (!firing) {
          w.mat.opacity = 0
          return
        }
        const u = (elapsed * 1.45 + w.mesh.userData.offset) % 1
        w.mesh.position.set(0, 0.72, lerp(0.45, 1.05, u))
        w.mesh.scale.setScalar(0.55 + u * 1.45)
        w.mat.opacity = (1 - u) * 0.78
        w.mat.color.set(phaseIdx === 1 ? 0x38bdf8 : phaseIdx === 2 ? 0x818cf8 : 0xf59e0b)
      })

      st.tiles.forEach((t, idx) => {
        const launchPhase = idx + 1
        if (phaseIdx < launchPhase) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        if (phaseIdx === launchPhase) {
          const p = smoothstep(0.08, 0.78, localT)
          t.group.position.set(
            lerp(0, st.targetsX[idx], p),
            lerp(0.62, 0.08, p) + Math.sin(p * Math.PI) * 0.45,
            lerp(0.44, 0.82, p)
          )
          t.tileGroup.rotation.y = (1 - p) * Math.PI * 1.5
          t.setGlow(0.75)
          t.setHalo(p * 0.6)
        } else {
          t.group.position.set(st.targetsX[idx], 0.08, 0.82)
          t.tileGroup.position.y = t.baseTileY + (phaseIdx === 4 ? Math.sin(elapsed * 4 + idx) * 0.05 : 0)
          t.tileGroup.rotation.y = 0
          t.setGlow(phaseIdx === 4 ? 0.5 : 0.26)
          t.setHalo(0.36)
        }
      })
    },
  }

  /* ── 4. ft_strcpy · Fotocopiadora Violeta en la Alacena ── */
  animators.ft_strcpy = {
    setup(group) {
      const chars = ['C', 'a', 'f', 'e', '\\0']
      const xs = [-0.72, -0.36, 0.0, 0.36, 0.72]

      const trayBot = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.05, 0.34),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 })
      )
      trayBot.position.set(0, 0.025, 0.88)
      trayBot.receiveShadow = true
      group.add(trayBot)

      const srcTiles = chars.map((ch, i) => {
        const isNull = i === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#2e1065',
          border: isNull ? '#ef4444' : '#a78bfa',
          fg: '#ffffff',
          scale: 0.66,
          halo: false,
        })
        t.group.position.set(xs[i], 1.18, 0.42)
        group.add(t.group)
        return t
      })

      const destTiles = chars.map((ch, i) => {
        const isNull = i === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#083344',
          border: isNull ? '#f87171' : '#22d3ee',
          fg: '#ffffff',
          scale: 0.68,
          halo: true,
        })
        t.group.position.set(xs[i], 0.05, 0.88)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const laserBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.05, 0.52),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.34 })
      )
      laserBar.position.set(xs[0], 0.65, 0.65)
      laserBar.visible = false
      group.add(laserBar)

      const beam = createEnergyBeam(0x22d3ee, 0.024)
      group.add(beam.mesh)

      const sparks = createSparkPool(group, 10, 0xc084fc, 0.032)
      return { xs, srcTiles, destTiles, laserBar, beam, sparks, pA: new THREE.Vector3(), pB: new THREE.Vector3() }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let copiedCount = 0
      let scanIdx = -1
      let scanSubT = 0

      if (phaseIdx === 1) {
        scanIdx = localT < 0.5 ? 0 : 1
        scanSubT = localT < 0.5 ? localT * 2 : (localT - 0.5) * 2
        copiedCount = scanIdx + (scanSubT > 0.35 ? 1 : 0)
      } else if (phaseIdx === 2) {
        scanIdx = localT < 0.5 ? 2 : 3
        scanSubT = localT < 0.5 ? localT * 2 : (localT - 0.5) * 2
        copiedCount = scanIdx + (scanSubT > 0.35 ? 1 : 0)
      } else if (phaseIdx === 3) {
        scanIdx = 4
        scanSubT = localT
        copiedCount = scanSubT > 0.3 ? 5 : 4
      } else if (phaseIdx === 4) {
        copiedCount = 5
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { amp: 0.015 })
        if (rig.head) {
          const openAmt = scanIdx >= 0 ? 0.42 + Math.sin(elapsed * 7) * 0.12 : phaseIdx === 4 ? 0.18 : 0.05
          rig.head.rotation.x = rig.rest.headRot.x - openAmt
        }
      }

      st.srcTiles.forEach((t, i) => {
        t.tileGroup.position.y = t.baseTileY + Math.sin(elapsed * 2.5 + i) * 0.025
        t.setGlow(i === scanIdx ? 0.78 : 0.2)
      })

      st.destTiles.forEach((t, i) => {
        if (i >= copiedCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        if (i === scanIdx) {
          const drop = smoothstep(0.3, 0.9, scanSubT)
          t.group.position.set(st.xs[i], lerp(1.05, 0.05, drop), lerp(0.48, 0.88, drop))
          t.tileGroup.scale.setScalar(0.68 * (0.45 + 0.55 * drop))
          t.setGlow(0.75)
          t.setHalo(0.65)
        } else {
          t.group.position.set(st.xs[i], 0.05, 0.88)
          t.tileGroup.scale.setScalar(0.68)
          t.setGlow(phaseIdx === 4 ? 0.48 : 0.24)
          t.setHalo(phaseIdx === 4 ? 0.48 : 0.26)
        }
      })

      if (scanIdx >= 0) {
        const sx = st.xs[scanIdx]
        const col = scanIdx === 4 ? 0xef4444 : 0x22d3ee
        st.laserBar.visible = true
        st.laserBar.position.x = sx
        st.laserBar.material.color.setHex(col)
        st.pA.set(sx, 1.28, 0.42)
        st.pB.set(sx, 0.2, 0.88)
        st.beam.setEndpoints(st.pA, st.pB, 0.88, col)
      } else {
        st.laserBar.visible = false
        st.beam.setEndpoints(st.pA, st.pA, 0)
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = scanIdx >= 0
        if (!sp.visible) return
        const ang = elapsed * 4.5 + sp.userData.seed
        const rad = 0.18 + (i % 3) * 0.08
        sp.position.set(
          st.xs[scanIdx] + Math.cos(ang) * rad,
          0.35 + ((elapsed * 1.2 + i * 0.15) % 0.72),
          0.8 + Math.sin(ang) * rad
        )
        sp.rotation.x = elapsed * 4
      })
    },
  }

  /* ── 5. fizzbuzz · Microondas Terracota con Explosión de Badges & Orbes ── */
  animators.fizzbuzz = {
    setup(group) {
      const specs = [
        { ch: '2', border: '#94a3b8', sub: 'num' },
        { ch: 'fizz', border: '#10b981', sub: '%3' },
        { ch: 'buzz', border: '#f59e0b', sub: '%5' },
        { ch: '15!', border: '#d9614a', sub: '%15' },
      ]
      const tiles = specs.map((sp, i) => {
        const t = createCharTile(sp.ch, {
          bg: '#18181b',
          border: sp.border,
          fg: '#ffffff',
          scale: 0.74,
          halo: true,
          subtext: sp.sub,
        })
        t.group.position.set(-0.57 + i * 0.38, 0.04, 0.86)
        group.add(t.group)
        return t
      })

      const orbGeo = new THREE.SphereGeometry(0.058, 10, 10)
      const orbs = Array.from({ length: 14 }, (_, i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x10b981,
          emissiveIntensity: 0.92,
          roughness: 0.14,
        })
        const m = new THREE.Mesh(orbGeo, mat)
        m.visible = false
        m.userData = {
          theta: (i / 14) * Math.PI * 2,
          speed: 0.72 + (i % 4) * 0.22,
        }
        group.add(m)
        return { mesh: m, mat }
      })

      return { tiles, orbs }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const burstColor =
        phaseIdx === 1 ? 0x10b981 : phaseIdx === 2 ? 0xf59e0b : phaseIdx === 3 ? 0xd9614a : 0xfbbf24
      const burstActive = phaseIdx >= 1

      if (phaseIdx === 0) {
        st.tiles[0].setChar(localT < 0.5 ? '1' : '2', { border: '#94a3b8', subtext: 'num' })
      }

      st.tiles.forEach((t, i) => {
        const active = i === phaseIdx || (phaseIdx === 4 && i === 3)
        t.tileGroup.position.y = t.baseTileY + (active ? 0.22 + Math.sin(elapsed * 8) * 0.06 : 0)
        t.setGlow(active ? 0.82 : 0.18)
        t.setHalo(active ? 0.7 : 0.16)
      })

      if (rig.loaded) {
        const rattle =
          phaseIdx === 3
            ? Math.sin(elapsed * 32) * 0.036
            : burstActive
            ? Math.sin(elapsed * 20) * 0.016
            : 0
        applyBreathing(rig, elapsed, { xOffset: rattle, yOffset: Math.abs(rattle) * 0.8 })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 9) * (burstActive ? 0.08 : 0.02)
        }
        if (rig.extra.mwDial) {
          rig.extra.mwDial.rotation.z = elapsed * (phaseIdx === 3 ? 6 : 2.2)
        }
        if (rig.extra.mwGlass?.material?.emissive) {
          rig.extra.mwGlass.material.emissive.setHex(phaseIdx === 0 ? 0x38bdf8 : burstColor)
          rig.extra.mwGlass.material.emissiveIntensity = burstActive
            ? 0.95 + Math.sin(elapsed * 12) * 0.35
            : 0.35
        }
      }

      st.orbs.forEach((o, idx) => {
        if (!burstActive) {
          o.mesh.visible = false
          return
        }
        const cycle = (localT * 1.35 + (idx % 3) * 0.12) % 1
        const r = cycle * (phaseIdx === 3 ? 1.05 : 0.72) * o.mesh.userData.speed
        const y = 0.75 + Math.sin(cycle * Math.PI) * (phaseIdx === 3 ? 0.95 : 0.62)
        o.mesh.visible = true
        o.mesh.position.set(
          Math.cos(o.mesh.userData.theta + elapsed * 1.5) * r,
          y,
          0.65 + Math.sin(o.mesh.userData.theta + elapsed * 1.5) * r * 0.65
        )
        o.mesh.scale.setScalar(Math.max(0.01, (1 - cycle) * (phaseIdx === 3 ? 1.3 : 0.95)))
        const cHex = phaseIdx === 3 && idx % 2 === 0 ? 0xfbbf24 : burstColor
        o.mat.color.setHex(cHex)
        o.mat.emissive.setHex(cHex)
      })
    },
  }

  /* ── 6. first_word · Cuchillo de Chef sobre la Tabla de la Isla Central ── */
  animators.first_word = {
    setup(group) {
      const chars = ['␣', '␣', '4', '2', '␣', '!']
      const xs = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]
      const tiles = chars.map((ch, idx) => {
        const isSpace = ch === '␣'
        const isWord = idx === 2 || idx === 3
        const t = createCharTile(ch, {
          bg: isSpace ? '#18181b' : isWord ? '#064e3b' : '#27272a',
          border: isSpace ? '#52525b' : isWord ? '#10b981' : '#71717a',
          fg: isSpace ? '#a1a1aa' : '#ffffff',
          scale: 0.62,
          halo: true,
        })
        t.group.position.set(xs[idx], 0.11, 0.08)
        group.add(t.group)
        return t
      })

      const chopBarrier = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.5, 0.65),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0 })
      )
      chopBarrier.position.set(xs[4], 0.36, 0.08)
      group.add(chopBarrier)

      const sparks = createSparkPool(group, 12, 0xfbbf24, 0.034)
      return { xs, tiles, chopBarrier, sparks, boardSynced: false, boardZ: 0.08, boardTopY: 0.11 }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      // Sincroniza las fichas exactamente encima de la tabla de cortar real de Blender
      if (rig.loaded && !st.boardSynced && rig.extra.cutBoard) {
        st.boardSynced = true
        const b = getLocalBoundsInGroup(rig.extra.cutBoard, group)
        if (!b.isEmpty()) {
          const cx = (b.min.x + b.max.x) * 0.5
          const cz = (b.min.z + b.max.z) * 0.5
          const span = Math.min(1.5, Math.max(1.1, (b.max.x - b.min.x) * 0.78))
          st.boardZ = cz
          st.boardTopY = b.max.y
          st.tiles.forEach((t, idx) => {
            const x = cx - span * 0.5 + (idx / 5) * span
            st.xs[idx] = x
            t.group.position.set(x, st.boardTopY, st.boardZ)
          })
          st.chopBarrier.position.set(st.xs[4], st.boardTopY + 0.26, st.boardZ)
        }
      }

      let knifeDx = -0.2
      let knifeDy = 0.05
      let knifeTilt = 0
      let sparkOriginX = st.xs[2]
      let sparkActive = false

      if (phaseIdx === 0) {
        knifeDx = 0
        knifeDy = Math.sin(elapsed * 3) * 0.05
      } else if (phaseIdx === 1) {
        knifeDx = lerp(0.15, 0.75, localT)
        knifeDy = 0.16 + Math.abs(Math.sin(localT * Math.PI * 2)) * 0.36
        knifeTilt = -0.22
      } else if (phaseIdx === 2) {
        knifeDx = lerp(0.75, 1.25, localT)
        knifeDy = 0.24 + Math.sin(localT * Math.PI * 2) * 0.12
        knifeTilt = 0.08
        sparkOriginX = lerp(st.xs[2], st.xs[3], localT)
        sparkActive = true
      } else if (phaseIdx === 3) {
        const chop = smoothstep(0.15, 0.45, localT)
        knifeDx = 1.55
        knifeDy = lerp(0.48, -0.14, chop)
        knifeTilt = lerp(-0.35, 0.38, chop)
        sparkOriginX = st.xs[4]
        sparkActive = localT > 0.32
      } else {
        knifeDx = 1.55
        knifeDy = 0.08 + Math.sin(elapsed * 4) * 0.05
        knifeTilt = 0.15
      }

      if (rig.loaded && rig.body) {
        const tx = rig.rest.bodyPos.x + knifeDx
        const ty = rig.rest.bodyPos.y + knifeDy
        rig.body.position.x += (tx - rig.body.position.x) * 0.14
        rig.body.position.y += (ty - rig.body.position.y) * 0.18
        rig.body.rotation.z += (rig.rest.bodyRot.z + knifeTilt - rig.body.rotation.z) * 0.16
      }

      st.tiles.forEach((t, i) => {
        const isWord = i === 2 || i === 3
        const lit =
          (phaseIdx === 2 && ((i === 2 && localT > 0.05) || (i === 3 && localT > 0.5))) ||
          (phaseIdx >= 3 && isWord)
        t.tileGroup.position.y = t.baseTileY + (lit ? 0.1 + Math.sin(elapsed * 6 + i) * 0.03 : 0)
        t.setGlow(
          lit ? 0.8 : i === 4 && phaseIdx >= 3 ? 0.55 : 0.12,
          i === 4 && phaseIdx >= 3 ? '#ef4444' : undefined
        )
        t.setHalo(lit ? 0.68 : 0.14)
        if (i === 5) t.tileGroup.scale.setScalar(phaseIdx >= 3 ? 0.5 : 0.62)
      })

      st.chopBarrier.material.opacity = phaseIdx >= 3 ? 0.58 + Math.sin(elapsed * 8) * 0.15 : 0

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkActive
        if (!sparkActive) return
        const ang = elapsed * 5 + sp.userData.seed
        const rad = 0.15 + (i % 4) * 0.07
        sp.position.set(
          sparkOriginX + Math.cos(ang) * rad,
          st.boardTopY + 0.25 + Math.abs(Math.sin(elapsed * 6 + i)) * 0.36,
          st.boardZ + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 4
      })
      st.sparks.mat.color.setHex(phaseIdx === 3 ? 0xef4444 : 0xfbbf24)
    },
  }

  /* ── 7. rev_print · Reverendo Moonwalk frente al Espejo Dorado ── */
  animators.rev_print = {
    setup(group) {
      const xs = [-0.66, -0.22, 0.22, 0.66]
      const revChars = ['A', 'M', 'O', 'R']
      const outTiles = revChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#451a03',
          border: '#fbbf24',
          fg: '#fef3c7',
          scale: 0.78,
          halo: true,
        })
        t.group.position.set(xs[i], 0.02, 0.92)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const sparks = createSparkPool(group, 10, 0xfbbf24, 0.035)
      return { xs, outTiles, sparks }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let dx = 0
      let moonwalking = false
      let outCount = 0

      if (phaseIdx === 0) {
        dx = lerp(0, 1.35, localT)
      } else if (phaseIdx === 1) {
        moonwalking = true
        dx = lerp(1.35, 0.9, localT)
        outCount = localT > 0.25 ? 1 : 0
      } else if (phaseIdx === 2) {
        moonwalking = true
        dx = lerp(0.9, 0.25, localT)
        outCount = localT < 0.5 ? 2 : 3
      } else if (phaseIdx === 3) {
        moonwalking = true
        dx = lerp(0.25, 0, localT)
        outCount = 4
      } else {
        dx = 0
        outCount = 4
      }

      if (rig.loaded) {
        const stride = Math.sin(elapsed * (moonwalking ? 10 : 7))
        const lift = Math.abs(stride) * 0.07
        applyBreathing(rig, elapsed, { xOffset: dx, yOffset: lift })
        if (rig.body) {
          rig.body.rotation.y =
            rig.rest.bodyRot.y + (moonwalking ? 0.55 : phaseIdx === 0 ? 0.35 : 0.12)
          rig.body.rotation.z = moonwalking ? -0.1 : 0
        }
        if (rig.armL) rig.armL.rotation.x = rig.rest.armLRot.x + stride * 0.55
        if (rig.armR) rig.armR.rotation.x = rig.rest.armRRot.x - stride * 0.55
      }

      st.outTiles.forEach((t, i) => {
        if (i >= outCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        t.tileGroup.position.y =
          t.baseTileY + (phaseIdx === 4 ? 0.08 + Math.sin(elapsed * 5 + i) * 0.05 : 0.04)
        t.setGlow(phaseIdx === 4 ? 0.65 : 0.4)
        t.setHalo(0.55)
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = moonwalking || phaseIdx === 4
        if (!sp.visible) return
        const ang = elapsed * 3.5 + sp.userData.seed
        sp.position.set(
          Math.cos(ang) * 0.55,
          0.38 + Math.abs(Math.sin(elapsed * 4 + i)) * 0.46,
          0.72 + Math.sin(ang) * 0.35
        )
      })
    },
  }

  /* ── 8. rotone · Ratón Teletransportador junto al Especiero y su Portal Violeta ── */
  animators.rotone = {
    setup(group) {
      const xs = [-0.66, -0.22, 0.22, 0.66]
      const initChars = ['a', 'b', 'y', 'z']
      const tiles = initChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#1e1b4b',
          border: i === 3 ? '#a855f7' : '#38bdf8',
          fg: '#ffffff',
          scale: 0.72,
          halo: true,
        })
        t.group.position.set(xs[i], 0.02, 0.92)
        group.add(t.group)
        return t
      })

      const vortexMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      })
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.38, 28), vortexMat)
      vortex.position.set(1.05, 0.72, 0.15)
      group.add(vortex)

      const portalTile = createCharTile('z', {
        bg: '#3b0764',
        border: '#c084fc',
        fg: '#ffffff',
        scale: 0.66,
        halo: false,
      })
      portalTile.group.visible = false
      group.add(portalTile.group)

      const sparks = createSparkPool(group, 12, 0xc084fc, 0.032)
      return {
        xs,
        tiles,
        vortex,
        vortexMat,
        portalTile,
        sparks,
        portalPos: new THREE.Vector3(1.05, 0.72, 0.15),
        portalSynced: false,
      }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      if (rig.loaded && !st.portalSynced && rig.extra.portalRing) {
        st.portalSynced = true
        const b = getLocalBoundsInGroup(rig.extra.portalRing, group)
        if (!b.isEmpty()) {
          b.getCenter(st.portalPos)
          st.vortex.position.copy(st.portalPos)
        }
      }

      let mouseDx = 0
      let mouseHop = 0
      if (phaseIdx === 1) {
        mouseDx = lerp(0.1, 0.65, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.24
      } else if (phaseIdx === 2) {
        mouseDx = lerp(0.65, 1.0, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI)) * 0.24
      } else if (phaseIdx === 3) {
        mouseDx = lerp(1.0, 1.25, smoothstep(0, 0.4, localT))
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.16
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { xOffset: mouseDx, yOffset: mouseHop })
        if (rig.head) {
          rig.head.rotation.y =
            rig.rest.headRot.y + (phaseIdx === 3 ? 0.35 : Math.sin(elapsed * 3) * 0.14)
        }
      }

      st.tiles[0].setChar(phaseIdx >= 1 && (phaseIdx > 1 || localT > 0.35) ? 'b' : 'a', {
        border: phaseIdx >= 1 ? '#10b981' : '#38bdf8',
      })
      st.tiles[1].setChar(phaseIdx >= 1 && (phaseIdx > 1 || localT > 0.75) ? 'c' : 'b', {
        border: phaseIdx >= 1 && (phaseIdx > 1 || localT > 0.75) ? '#10b981' : '#38bdf8',
      })
      st.tiles[2].setChar(phaseIdx >= 2 && (phaseIdx > 2 || localT > 0.45) ? 'z' : 'y', {
        border: phaseIdx >= 2 && (phaseIdx > 2 || localT > 0.45) ? '#f59e0b' : '#38bdf8',
      })
      st.tiles[3].setChar(phaseIdx >= 4 || (phaseIdx === 3 && localT > 0.82) ? 'a' : 'z', {
        border: phaseIdx >= 4 || (phaseIdx === 3 && localT > 0.82) ? '#c084fc' : '#a855f7',
      })

      if (phaseIdx === 3) {
        st.portalTile.group.visible = true
        const p = localT
        const px = st.portalPos.x
        const py = st.portalPos.y
        const pz = st.portalPos.z
        if (p < 0.5) {
          const u = p * 2
          st.portalTile.setChar('z', { border: '#a855f7' })
          st.portalTile.group.position.set(
            lerp(st.xs[3], px, u),
            lerp(0.24, py, u) + Math.sin(u * Math.PI) * 0.32,
            lerp(0.92, pz, u)
          )
        } else {
          const u = (p - 0.5) * 2
          st.portalTile.setChar('a', { border: '#34d399' })
          st.portalTile.group.position.set(
            lerp(px, st.xs[3], u),
            lerp(py, 0.24, u) + Math.sin(u * Math.PI) * 0.38,
            lerp(pz, 0.92, u)
          )
        }
        st.portalTile.tileGroup.rotation.y = elapsed * 6
        st.tiles[3].tileGroup.visible = p > 0.86
      } else {
        st.portalTile.group.visible = false
        st.tiles[3].tileGroup.visible = true
      }

      st.vortex.rotation.z = elapsed * 3
      st.vortexMat.opacity = phaseIdx === 3 ? 0.82 : 0.32 + Math.sin(elapsed * 3) * 0.12

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx >= 3
        if (!sp.visible) return
        const ang = elapsed * 4.5 + sp.userData.seed
        const rad = 0.4 + Math.sin(elapsed * 5 + i) * 0.1
        sp.position.set(
          st.portalPos.x + Math.cos(ang) * rad,
          st.portalPos.y + Math.sin(ang) * rad,
          st.portalPos.z + 0.06
        )
      })
    },
  }

  /* ── 9. rot_13 · Rueda Cifrada ROT13 flotando sobre el Cajón Abierto Iluminado ── */
  animators.rot_13 = {
    setup(group) {
      const initChars = ['a', 'n', 'z', 'm']
      const borders = ['#fbbf24', '#818cf8', '#818cf8', '#fbbf24']
      const subs = ['+13', '-13', '-13', '+13']
      const angles = [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5]

      const tiles = initChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#18181b',
          border: borders[i],
          fg: '#ffffff',
          scale: 0.66,
          halo: false,
          subtext: subs[i],
        })
        group.add(t.group)
        return t
      })

      const beamGold = createEnergyBeam(0xfbbf24, 0.028)
      const beamIndigo = createEnergyBeam(0x818cf8, 0.028)
      group.add(beamGold.mesh, beamIndigo.mesh)

      return {
        tiles,
        angles,
        beamGold,
        beamIndigo,
        wheelCenter: new THREE.Vector3(0, 0.56, 0.08),
        targetPos: new THREE.Vector3(),
      }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let wheelAngle = 0
      if (phaseIdx === 1) wheelAngle = smoothstep(0.05, 0.85, localT) * Math.PI
      else if (phaseIdx === 2 || phaseIdx === 3) wheelAngle = Math.PI
      else if (phaseIdx === 4) wheelAngle = Math.PI + smoothstep(0.15, 0.85, localT) * Math.PI

      if (rig.loaded) {
        const hover = 0.08 + Math.sin(elapsed * 2.6) * 0.045
        applyBreathing(rig, elapsed, { amp: 0.015, yOffset: hover })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z - wheelAngle
        }
      }

      const flippedA = phaseIdx >= 2 || (phaseIdx === 1 && localT > 0.55)
      const flippedN = phaseIdx >= 3 || (phaseIdx === 2 && localT > 0.55)
      const flippedZM = phaseIdx >= 4 || (phaseIdx === 3 && localT > 0.55)

      st.tiles[0].setChar(flippedA ? 'n' : 'a', {
        border: flippedA ? '#818cf8' : '#fbbf24',
        subtext: flippedA ? 'a+13' : '+13',
      })
      st.tiles[1].setChar(flippedN ? 'a' : 'n', {
        border: flippedN ? '#fbbf24' : '#818cf8',
        subtext: flippedN ? 'n-13' : '-13',
      })
      st.tiles[2].setChar(flippedZM ? 'm' : 'z', {
        border: flippedZM ? '#fbbf24' : '#818cf8',
        subtext: flippedZM ? 'z-13' : '-13',
      })
      st.tiles[3].setChar(flippedZM ? 'z' : 'm', {
        border: flippedZM ? '#818cf8' : '#fbbf24',
        subtext: flippedZM ? 'm+13' : '+13',
      })

      // Órbita circular elegante alrededor de la rueda ROT13
      const orbitRad = 0.88
      st.tiles.forEach((t, i) => {
        const ang = st.angles[i] + elapsed * 0.55 + wheelAngle * 0.5
        t.group.position.set(
          Math.cos(ang) * orbitRad,
          0.56 + Math.sin(ang) * 0.42,
          0.42 + Math.sin(ang) * 0.14
        )
        const active =
          (phaseIdx === 1 && i === 0) ||
          (phaseIdx === 2 && i === 1) ||
          (phaseIdx === 3 && (i === 2 || i === 3))
        t.setGlow(active ? 0.82 : 0.24)
      })

      if (phaseIdx === 1) {
        st.targetPos.copy(st.tiles[0].group.position)
        st.targetPos.y += 0.14
        st.beamGold.setEndpoints(st.wheelCenter, st.targetPos, 0.9, 0xfbbf24)
        st.beamIndigo.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
      } else if (phaseIdx === 2) {
        st.beamGold.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
        st.targetPos.copy(st.tiles[1].group.position)
        st.targetPos.y += 0.14
        st.beamIndigo.setEndpoints(st.wheelCenter, st.targetPos, 0.9, 0x818cf8)
      } else if (phaseIdx === 3) {
        st.targetPos.copy(st.tiles[2].group.position)
        st.targetPos.y += 0.14
        st.beamIndigo.setEndpoints(st.wheelCenter, st.targetPos, 0.85, 0x818cf8)
        st.targetPos.copy(st.tiles[3].group.position)
        st.targetPos.y += 0.14
        st.beamGold.setEndpoints(st.wheelCenter, st.targetPos, 0.85, 0xfbbf24)
      } else {
        st.beamGold.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
        st.beamIndigo.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
      }
    },
  }

  /* ── 10. repeat_alpha · Loro Alfa en su Percha apilando Torres de Letras ── */
  animators.repeat_alpha = {
    setup(group) {
      const xs = [-0.54, -0.18, 0.18, 0.54]
      const cols = [
        { ch: 'a', count: 1, border: '#f43f5e', bg: '#4c0519' },
        { ch: 'b', count: 2, border: '#f59e0b', bg: '#451a03' },
        { ch: 'c', count: 3, border: '#10b981', bg: '#064e3b' },
        { ch: '!', count: 1, border: '#38bdf8', bg: '#082f49' },
      ]

      cols.forEach((_, idx) => {
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.18, 0.05, 20),
          new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.28, metalness: 0.82 })
        )
        ped.position.set(xs[idx], 0.025, 0.62)
        ped.receiveShadow = true
        group.add(ped)
      })

      const stacks = cols.map((col, colIdx) => {
        const items = Array.from({ length: col.count }, (_, stackIdx) => {
          const t = createCharTile(col.ch, {
            bg: col.bg,
            border: col.border,
            fg: '#ffffff',
            scale: 0.62,
            halo: stackIdx === 0,
          })
          t.group.position.set(xs[colIdx], 0.05 + stackIdx * 0.29, 0.62)
          t.group.visible = false
          group.add(t.group)
          return t
        })
        return { x: xs[colIdx], items }
      })

      return { stacks }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const flapping = phaseIdx >= 1
      const flapFreq = phaseIdx === 3 ? 16 : phaseIdx === 2 ? 12 : 9

      if (rig.loaded) {
        const bob = flapping ? Math.sin(elapsed * flapFreq) * 0.055 : Math.sin(elapsed * 2.5) * 0.02
        applyBreathing(rig, elapsed, { yOffset: bob })
        if (rig.armL)
          rig.armL.rotation.z =
            rig.rest.armLRot.z - (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 0.85 : 0.08)
        if (rig.armR)
          rig.armR.rotation.z =
            rig.rest.armRRot.z + (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 0.85 : 0.08)
        if (rig.head) {
          rig.head.rotation.y =
            rig.rest.headRot.y + (flapping ? 0.22 + Math.sin(elapsed * 6) * 0.12 : 0.08)
        }
      }

      st.stacks.forEach((stack, sIdx) => {
        const activePhase = sIdx + 1
        stack.items.forEach((tile, level) => {
          const targetY = 0.05 + level * 0.29
          if (phaseIdx < activePhase) {
            tile.group.visible = false
            return
          }
          if (phaseIdx === activePhase) {
            const seg = 1 / stack.items.length
            const start = level * seg
            if (localT < start) {
              tile.group.visible = false
              return
            }
            const u = smoothstep(0, 1, (localT - start) / seg)
            tile.group.visible = true
            tile.group.position.set(
              lerp(0, stack.x, u),
              lerp(1.22, targetY, u) + Math.sin(u * Math.PI) * 0.36,
              lerp(0.18, 0.62, u)
            )
            tile.tileGroup.rotation.y = (1 - u) * Math.PI
            tile.setGlow(0.75)
          } else {
            tile.group.visible = true
            tile.group.position.set(stack.x, targetY, 0.62)
            tile.tileGroup.rotation.y = 0
            tile.setGlow(0.32)
          }
        })
      })
    },
  }

  /* ── 11. search_and_replace · Ninja Carmesí cortando 'a'→'o' en la Isla Central ── */
  animators.search_and_replace = {
    setup(group) {
      const chars = ['p', 'a', 'p', 'a', 's']
      const xs = [-0.6, -0.3, 0.0, 0.3, 0.6]
      const tiles = chars.map((ch) => {
        const isTarget = ch === 'a'
        const t = createCharTile(ch, {
          bg: isTarget ? '#450a0a' : '#1e293b',
          border: isTarget ? '#f43f5e' : '#94a3b8',
          fg: '#ffffff',
          scale: 0.64,
          halo: true,
        })
        t.group.position.set(0, 0.11, 0.08)
        group.add(t.group)
        return t
      })

      const replacements = [1, 3].map((idx) => {
        const t = createCharTile('o', {
          bg: '#064e3b',
          border: '#10b981',
          fg: '#ecfdf5',
          scale: 0.66,
          halo: true,
        })
        t.group.position.set(xs[idx], 1.25, 0.08)
        t.group.visible = false
        group.add(t.group)
        return { idx, tile: t }
      })

      const sparks = createSparkPool(group, 14, 0xf43f5e, 0.036)
      return { xs, tiles, replacements, sparks, boardSynced: false, boardZ: 0.08, boardTopY: 0.11 }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      if (rig.loaded && !st.boardSynced && rig.extra.srBoard) {
        st.boardSynced = true
        const b = getLocalBoundsInGroup(rig.extra.srBoard, group)
        if (!b.isEmpty()) {
          const cx = (b.min.x + b.max.x) * 0.5
          const cz = (b.min.z + b.max.z) * 0.5
          const span = Math.min(1.4, Math.max(1.0, (b.max.x - b.min.x) * 0.78))
          st.boardZ = cz
          st.boardTopY = b.max.y
          st.tiles.forEach((t, i) => {
            const x = cx - span * 0.5 + (i / 4) * span
            st.xs[i] = x
            t.group.position.set(x, st.boardTopY, st.boardZ)
          })
          st.replacements.forEach(({ idx, tile }) => {
            tile.group.position.set(st.xs[idx], st.boardTopY + 1.15, st.boardZ)
          })
        }
      }

      let ninjaDx = 0
      let slash = 0
      let sparkX = st.xs[1]
      let sparkOn = false

      if (phaseIdx === 1) {
        ninjaDx = lerp(0, 0.55, localT)
      } else if (phaseIdx === 2) {
        ninjaDx = lerp(0.55, 0.95, smoothstep(0, 0.35, localT))
        slash = Math.sin(smoothstep(0.25, 0.72, localT) * Math.PI)
        sparkX = st.xs[1]
        sparkOn = localT > 0.25 && localT < 0.82
      } else if (phaseIdx === 3) {
        ninjaDx = lerp(0.95, 1.55, smoothstep(0, 0.4, localT))
        slash = Math.sin(smoothstep(0.3, 0.75, localT) * Math.PI)
        sparkX = st.xs[3]
        sparkOn = localT > 0.3 && localT < 0.85
      } else if (phaseIdx === 4) {
        ninjaDx = lerp(1.55, 0.05, smoothstep(0, 0.5, localT))
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { xOffset: ninjaDx, zOffset: 0.28 })
        if (rig.armR) {
          rig.armR.rotation.x = rig.rest.armRRot.x - slash * 1.45
          rig.armR.rotation.z = rig.rest.armRRot.z + slash * 0.55
        }
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (phaseIdx >= 1 && phaseIdx <= 3 ? 0.26 : 0)
        }
      }

      const slice1 = phaseIdx > 2 ? 1 : phaseIdx === 2 ? smoothstep(0.35, 0.85, localT) : 0
      const slice2 = phaseIdx > 3 ? 1 : phaseIdx === 3 ? smoothstep(0.38, 0.88, localT) : 0
      const slices = [slice1, slice2]

      st.replacements.forEach(({ idx, tile }, k) => {
        const s = slices[k]
        const orig = st.tiles[idx]
        if (s <= 0.01) {
          orig.group.visible = true
          orig.group.position.set(st.xs[idx], st.boardTopY, st.boardZ)
          orig.tileGroup.rotation.z = 0
          tile.group.visible = false
        } else {
          orig.group.visible = s < 0.92
          orig.group.position.set(
            st.xs[idx] + s * 0.3,
            st.boardTopY + s * 1.35,
            st.boardZ - s * 0.75
          )
          orig.tileGroup.rotation.z = s * 2.4

          tile.group.visible = true
          const drop = smoothstep(0.15, 0.85, s)
          tile.group.position.set(st.xs[idx], lerp(st.boardTopY + 1.1, st.boardTopY, drop), st.boardZ)
          tile.setGlow(0.68)
          tile.setHalo(0.65)
        }
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkOn
        if (!sparkOn) return
        const ang = elapsed * 8 + sp.userData.seed
        const rad = 0.18 + (i % 4) * 0.08
        sp.position.set(
          sparkX + Math.cos(ang) * rad,
          st.boardTopY + 0.26 + Math.abs(Math.sin(elapsed * 7 + i)) * 0.45,
          st.boardZ + Math.sin(ang) * rad
        )
      })
    },
  }

  /* ── 12. ulstr · Ultrón + Batidora invirtiendo ±32 en "HoLa" ── */
  animators.ulstr = {
    setup(group) {
      const xs = [-0.6, -0.2, 0.2, 0.6]
      const initChars = ['H', 'o', 'L', 'a']
      const isUpperInit = [true, false, true, false]
      const HIGH_Y = 0.72
      const LOW_Y = 0.08

      const railGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.9, 8)
      const railMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 })
      xs.forEach((x) => {
        const r = new THREE.Mesh(railGeo, railMat)
        r.position.set(x, 0.48, 0.82)
        group.add(r)
      })

      const tiles = initChars.map((ch, i) => {
        const up = isUpperInit[i]
        const t = createCharTile(ch, {
          bg: up ? '#082f49' : '#451a03',
          border: up ? '#38bdf8' : '#f59e0b',
          fg: '#ffffff',
          scale: 0.72,
          halo: true,
        })
        t.group.position.set(xs[i], up ? HIGH_Y : LOW_Y, 0.82)
        group.add(t.group)
        return t
      })

      const rings = xs.map((x, i) => {
        const mat = new THREE.MeshBasicMaterial({
          color: isUpperInit[i] ? 0x38bdf8 : 0xf59e0b,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
        const m = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), mat)
        m.rotation.x = Math.PI / 2
        m.position.set(x, 0.5, 0.82)
        group.add(m)
        return { mesh: m, mat }
      })

      return { HIGH_Y, LOW_Y, tiles, rings }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      if (rig.loaded) {
        const hover = Math.sin(elapsed * 3.2) * 0.08
        applyBreathing(rig, elapsed, { yOffset: hover })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + Math.sin(elapsed * 2.2) * 0.25
        }
        if (rig.armR) {
          const spinSpeed = phaseIdx >= 1 && phaseIdx <= 3 ? 18 : 6
          rig.armR.rotation.y += spinSpeed * 0.016
        }
      }

      const p0 = phaseIdx > 1 ? 1 : phaseIdx === 1 ? smoothstep(0.1, 0.85, localT) : 0
      const p1 = phaseIdx > 2 ? 1 : phaseIdx === 2 ? smoothstep(0.1, 0.85, localT) : 0
      const p2 = phaseIdx > 3 ? 1 : phaseIdx === 3 ? smoothstep(0.08, 0.78, localT) : 0
      const p3 = phaseIdx > 3 ? 1 : phaseIdx === 3 ? smoothstep(0.18, 0.88, localT) : 0
      const ps = [p0, p1, p2, p3]
      const pairs = [
        ['H', 'h', true],
        ['o', 'O', false],
        ['L', 'l', true],
        ['a', 'A', false],
      ]

      ps.forEach((p, i) => {
        const [fromCh, toCh, startsHigh] = pairs[i]
        const t = st.tiles[i]
        const y = startsHigh ? lerp(st.HIGH_Y, st.LOW_Y, p) : lerp(st.LOW_Y, st.HIGH_Y, p)
        t.group.position.y = y
        const flipped = p > 0.5
        const isCyan = startsHigh ? !flipped : flipped
        t.setChar(flipped ? toCh : fromCh, {
          bg: isCyan ? '#082f49' : '#451a03',
          border: isCyan ? '#38bdf8' : '#f59e0b',
        })
        const moving = p > 0.02 && p < 0.98
        t.setGlow(moving ? 0.88 : 0.26)
        t.setHalo(moving ? 0.75 : 0.22)

        const ring = st.rings[i]
        ring.mesh.position.y = y + 0.2
        ring.mesh.scale.setScalar(0.85 + Math.sin(elapsed * 14 + i) * 0.24)
        ring.mat.opacity = moving ? 0.82 : 0
        ring.mat.color.setHex(startsHigh ? 0x38bdf8 : 0xf59e0b)
      })
    },
  }

  return animators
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
    const animators = createStationAnimators(scene)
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
    loadCachedGlb(WORLD_MODEL_URL)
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

    const animate = (now) => {
      raf = requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - lastNow) / 1000)
      lastNow = now
      elapsed += dt

      const curMode = modeRef.current
      const curFocusId = focusedIdRef.current

      // ── 1. Actualizar cámara (Órbita/Enfoque suave ó Caminar libre WASD) ──
      if (curMode === 'walk') {
        const wk = walkRef.current
        const moveSpeed = 3.2 * dt
        const fwdX = -Math.sin(wk.yaw)
        const fwdZ = -Math.cos(wk.yaw)
        const rightX = Math.cos(wk.yaw)
        const rightZ = -Math.sin(wk.yaw)

        const ks = keysRef.current
        let mx = 0
        let mz = 0
        if (ks.f) {
          mx += fwdX
          mz += fwdZ
        }
        if (ks.b) {
          mx -= fwdX
          mz -= fwdZ
        }
        if (ks.r) {
          mx += rightX
          mz += rightZ
        }
        if (ks.l) {
          mx -= rightX
          mz -= rightZ
        }
        const len = Math.hypot(mx, mz)
        if (len > 0.001) {
          wk.x += (mx / len) * moveSpeed
          wk.z += (mz / len) * moveSpeed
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

  const setDpad = (dir, down) => {
    keysRef.current[dir] = down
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
      {/* Barra superior del Mundo 3D Unificado */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-3 py-2">
        {/* Selector de los 3 modos dentro de la misma cocina */}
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
            <span>Cocina completa</span>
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

        {/* Navegación Loci (← Anterior / #n/12 / Siguiente → / Auto-tour) + Pantalla completa */}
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
              #{currentIdx >= 0 ? currentIdx + 1 : 1}/12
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

      {/* Lienzo WebGL 3D único de la Cocina Completa */}
      <div
        className={clsx('relative w-full min-h-0', isFullscreen ? 'flex-1' : '')}
        style={isFullscreen ? undefined : { height }}
      >
        <div ref={containerRef} className="h-full w-full" />

        {/* Indicador ligero de carga progresiva */}
        {loadingAll && (
          <div className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-2 rounded-xl border border-line bg-surface/90 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm">
            <Loader2 size={13} className="animate-spin text-accent" />
            <span>
              {worldReady
                ? `Cargando personajes 3D (${loadedCount}/${STATIONS.length})…`
                : 'Cargando Cocina 3D esculpida…'}
            </span>
          </div>
        )}

        {/* HUD en vivo del código C cuando estás enfocado o caminando frente a una estación */}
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

        {/* D-pad táctil compacto en modo Caminar */}
        {mode === 'walk' && (
          <div className="absolute bottom-3 right-3 z-10 grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface/90 backdrop-blur-md p-1.5 shadow-md">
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

        {/* Hint limpio en Vista general o Caminar */}
        {!hudStation && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-xl border border-line bg-surface/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-medium text-ink-soft shadow-sm">
            Haz clic en cualquier personaje para acercarte · Arrastra para{' '}
            {mode === 'walk' ? 'mirar' : 'orbitar'} · WASD para caminar
          </div>
        )}
      </div>

      {/* Barra inferior: controles de paso C (cuando hay estación enfocada) ó resumen compacto */}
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
            <span className="font-semibold text-ink">12 personajes esculpidos vivos a la vez</span>
            <span className="hidden sm:inline">· Cocina 3D completa (12m × 9.2m)</span>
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
