import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { attachRenderPause } from './renderLifecycle'
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Compass,
  Sparkles,
  Maximize2,
  Minimize2,
  Orbit,
  Footprints,
  Navigation,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { getMnemonicImageSrc, personaDe } from '@/data/exercisePersonas'
import { PALACE_ROOM_MEDIA, locusDe, getRoomLociSequence } from '@/data/palaceLoci'
import { PALACE_ROOMS, PALACE_ROOM_BY_ID } from '@/components/palace/RoomIcon'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'

/* ─────────────────────────────────────────────────────────────────────────────
   Palacio de la Memoria 3D Real · Método de Loci (Three.js WebGL).

   · 4 Habitaciones arquitectónicas con murales luminosos Nano Banana 3
     (Cocina · Salón · Dormitorio · Garaje) + iluminación atmosférica dedicada.
   · 56 Tótems 3D ordenados por secuencia de Loci, con esculturas cinéticas 3D
     animadas a medida (10 arquetipos) + tarjetas 512×512 de alta nitidez.
   · Rutas luminosas en el suelo conectando cada locus en orden (1 → 2 → … → N).
   · 3 modos de cámara: Órbita · Recorrido Loci (con Auto-tour) · Explorar WASD.
   · HUD Spotlight mnemotécnico interactivo en la parte inferior del visor.
   ──────────────────────────────────────────────────────────────────────────── */

const ROOM_LAYOUT = {
  cocina: {
    nivel: 1,
    cx: -11.4,
    cz: -9.8,
    w: 16.4,
    d: 14.0,
    accent: 0x7c3aed,
    glow: 0xc084fc,
    warmAccent: 0xd9614a,
    floorLight: 0xf4eef8,
    floorDark: 0x201b2b,
    wallLight: 0xe6dcef,
    wallDark: 0x2b243b,
    cam: { tx: -11.4, ty: 1.8, tz: -9.8, dist: 18.2, yaw: 0.62, pitch: 0.56 },
  },
  salon: {
    nivel: 2,
    cx: 11.4,
    cz: -9.8,
    w: 19.6,
    d: 16.2,
    accent: 0x2f7d4f,
    glow: 0x34d399,
    warmAccent: 0xfbbf24,
    floorLight: 0xebf3ed,
    floorDark: 0x19251e,
    wallLight: 0xd9e7dc,
    wallDark: 0x223429,
    cam: { tx: 11.4, ty: 1.8, tz: -9.8, dist: 21.0, yaw: -0.62, pitch: 0.54 },
  },
  dormitorio: {
    nivel: 3,
    cx: -11.4,
    cz: 9.8,
    w: 17.6,
    d: 14.8,
    accent: 0xc97b18,
    glow: 0xf59e0b,
    warmAccent: 0xfde68a,
    floorLight: 0xf7f0e2,
    floorDark: 0x282117,
    wallLight: 0xebdcb8,
    wallDark: 0x382d1d,
    cam: { tx: -11.4, ty: 1.8, tz: 9.8, dist: 19.4, yaw: 0.58, pitch: 0.55 },
  },
  garaje: {
    nivel: 4,
    cx: 11.4,
    cz: 9.8,
    w: 15.8,
    d: 13.6,
    accent: 0xc0392b,
    glow: 0xf87171,
    warmAccent: 0xd97706,
    floorLight: 0xf5ebe9,
    floorDark: 0x281b1a,
    wallLight: 0xe7d3cf,
    wallDark: 0x3a2523,
    cam: { tx: 11.4, ty: 1.8, tz: 9.8, dist: 17.8, yaw: -0.58, pitch: 0.56 },
  },
}

const ALL_CAM = { tx: 0, ty: 0.9, tz: 0.2, dist: 41.0, yaw: 0.56, pitch: 0.68 }
const LEVEL_TO_ROOM_ID = { 1: 'cocina', 2: 'salon', 3: 'dormitorio', 4: 'garaje' }

function shortestAngleDelta(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2)
  if (diff < 0) diff += Math.PI * 2
  return diff - Math.PI
}

/** Genera coordenadas ordenadas perimetralmente en sentido continuo alrededor de cada sala. */
function computeTotemSlots(count, w, d) {
  const halfW = w / 2 - 1.65
  const halfD = d / 2 - 1.65
  const perimeter = []

  // Distribución proporcionada a lo ancho y largo para evitar solapes incluso con 19 loci en Salón
  const topN = Math.min(7, Math.max(2, Math.ceil(count * 0.34)))
  const botN = Math.min(6, Math.max(2, Math.ceil(count * 0.30)))
  const rem = Math.max(0, count - topN - botN)
  const rightN = Math.ceil(rem / 2)
  const leftN = rem - rightN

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

  return Array.from({ length: count }, (_, i) => perimeter[i] || { lx: 0, lz: 0 })
}

/** Dibuja una placa de una línea (sala) en CanvasTexture. */
function makePillTexture(
  text,
  { bg = '#1e1f26', fg = '#fffdf8', border = '#2563eb', fontSize = 28, w = 480, h = 84 } = {}
) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const r = 22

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
  const label = String(text).length > 26 ? String(text).slice(0, 25) + '…' : String(text)
  ctx.fillText(label, w / 2, h / 2 + 1)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Dibuja una placa de 2 líneas para cada tótem: nombre del ejercicio + #orden · Locus. */
function makeLocusLabelTexture(
  nombre,
  locusLine,
  { bg = '#fffdf8', fg = '#181a20', subFg = '#1e40af', border = '#7c3aed', w = 512, h = 118 } = {}
) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(8, 8, w - 16, h - 16, 26)
  ctx.fill()

  ctx.strokeStyle = border
  ctx.lineWidth = 5
  ctx.stroke()

  ctx.fillStyle = fg
  ctx.font = '800 32px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const topTxt = nombre.length > 20 ? nombre.slice(0, 19) + '…' : nombre
  ctx.fillText(topTxt, w / 2, h * 0.37)

  ctx.fillStyle = subFg
  ctx.font = '700 22px "Inter", system-ui, -apple-system, sans-serif'
  const subTxt = locusLine.length > 28 ? locusLine.slice(0, 27) + '…' : locusLine
  ctx.fillText(subTxt, w / 2, h * 0.72)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Tarjeta 512×512 nítida con la ilustración mnemotécnica, marco de estado y medalla #orden. */
function createArtworkTexture(ex, locusMeta, roomAccentHex, statusBorderHex) {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const drawBadge = () => {
    const numTxt = `#${locusMeta.order}`
    ctx.save()
    ctx.fillStyle = 'rgba(20, 21, 27, 0.86)'
    ctx.beginPath()
    ctx.roundRect(22, 22, 78, 46, 14)
    ctx.fill()
    ctx.strokeStyle = statusBorderHex || roomAccentHex
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#fffdf8'
    ctx.font = '800 24px "JetBrains Mono", ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(numTxt, 61, 46)
    ctx.restore()
  }

  const drawFallback = () => {
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = `${roomAccentHex}18`
    ctx.beginPath()
    ctx.roundRect(14, 14, size - 28, size - 28, 28)
    ctx.fill()
    ctx.strokeStyle = statusBorderHex || roomAccentHex
    ctx.lineWidth = 10
    ctx.stroke()

    ctx.font = '184px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ex.emoji || '✨', size / 2, size / 2 - 22)

    ctx.fillStyle = '#181a20'
    ctx.font = '800 36px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(ex.nombre.slice(0, 18), size / 2, size - 68)
    drawBadge()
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
        const pad = 12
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
        ctx.roundRect(pad, pad, inner, inner, 26)
        ctx.clip()
        ctx.drawImage(img, sx, sy, sw, sh, pad, pad, inner, inner)
        ctx.restore()

        ctx.strokeStyle = statusBorderHex || roomAccentHex
        ctx.lineWidth = 10
        ctx.beginPath()
        ctx.roundRect(pad, pad, inner, inner, 26)
        ctx.stroke()

        drawBadge()
        tex.needsUpdate = true
      } catch {
        /* conserva fallback */
      }
    }
    img.src = src
  }

  return tex
}

/**
 * Construye la escultura cinética 3D real debajo de cada tótem según su arquetipo `anim`.
 * Comparte geometrías (`sharedGeos`) para mantener 60fps estables en los 56 ejercicios.
 */
function buildKineticSculpture(animType, accentColor, sharedGeos, animCallbacks, phase) {
  const group = new THREE.Group()
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.42,
    roughness: 0.3,
    metalness: 0.25,
  })
  const terraMat = new THREE.MeshStandardMaterial({
    color: 0xd9614a,
    emissive: 0xd9614a,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.2,
  })
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.6,
    roughness: 0.25,
    metalness: 0.3,
  })
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x2a2b34,
    roughness: 0.5,
    metalness: 0.35,
  })

  if (animType === 'elastic') {
    // Fila de 5 mini-cubos estirándose y contando hasta un tope luminoso '\0'
    const cubes = []
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(sharedGeos.miniCube, i % 2 === 0 ? accentMat : goldMat)
      m.position.set(-0.5 + i * 0.22, 0.16, 0)
      group.add(m)
      cubes.push(m)
    }
    const stopper = new THREE.Mesh(sharedGeos.stopperPost, terraMat)
    stopper.position.set(0.62, 0.22, 0)
    group.add(stopper)

    animCallbacks.push((t) => {
      const stretch = 1 + 0.32 * Math.sin(t * 2.4 + phase)
      cubes.forEach((c, i) => {
        c.position.x = -0.52 + i * 0.22 * stretch
        c.scale.set(0.85 + 0.25 * stretch, 1 + 0.2 * Math.sin(t * 3.1 + i * 0.7 + phase), 1)
      })
      stopper.position.x = -0.52 + 5 * 0.22 * stretch + 0.08
    })
  } else if (animType === 'swap') {
    // Dos orbes contrastantes cruzándose en arcos figura-8
    const orbA = new THREE.Mesh(sharedGeos.orb, accentMat)
    const orbB = new THREE.Mesh(sharedGeos.orb, terraMat)
    const cup = new THREE.Mesh(sharedGeos.miniRing, goldMat)
    cup.rotation.x = Math.PI / 2
    cup.position.y = 0.08
    group.add(orbA, orbB, cup)

    animCallbacks.push((t) => {
      const a = t * 2.2 + phase
      orbA.position.set(Math.cos(a) * 0.42, 0.26 + Math.sin(a) * 0.18, Math.sin(a) * 0.16)
      orbB.position.set(-Math.cos(a) * 0.42, 0.26 - Math.sin(a) * 0.18, -Math.sin(a) * 0.16)
      cup.rotation.z = t * 1.4
    })
  } else if (animType === 'bits') {
    // 8 cubos de bits encendiéndose/apagándose en ola binaria en vivo
    const bitMats = []
    const bits = []
    for (let i = 0; i < 8; i++) {
      const bm = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.2,
        roughness: 0.3,
      })
      const b = new THREE.Mesh(sharedGeos.bitCube, bm)
      b.position.set(-0.56 + i * 0.16, 0.18, 0)
      group.add(b)
      bits.push(b)
      bitMats.push(bm)
    }
    animCallbacks.push((t) => {
      const byteVal = (Math.floor(t * 2.8 + phase * 3) * 37) & 0xff
      for (let i = 0; i < 8; i++) {
        const on = ((byteVal >> (7 - i)) & 1) === 1
        bits[i].position.y = on ? 0.28 : 0.12
        bits[i].scale.y = on ? 1.5 : 0.75
        bitMats[i].emissiveIntensity = on ? 1.0 : 0.08
        bitMats[i].color.setHex(on ? 0xfbbf24 : accentColor)
        bitMats[i].emissive.setHex(on ? 0xfbbf24 : accentColor)
      }
    })
  } else if (animType === 'orbit') {
    // Dos anillos concéntricos rotando como ruleta de cifrado/engranaje
    const outer = new THREE.Mesh(sharedGeos.orbitOuter, accentMat)
    const inner = new THREE.Mesh(sharedGeos.orbitInner, terraMat)
    const core = new THREE.Mesh(sharedGeos.smallOrb, goldMat)
    outer.position.y = 0.28
    inner.position.y = 0.28
    core.position.y = 0.28
    group.add(outer, inner, core)

    animCallbacks.push((t) => {
      outer.rotation.x = t * 1.2 + phase
      outer.rotation.y = t * 0.9
      inner.rotation.y = -t * 1.8 + phase
      inner.rotation.z = t * 1.3
    })
  } else if (animType === 'slice') {
    // Hoja luminosa terracota cortando una barra de bloques
    const leftBlock = new THREE.Mesh(sharedGeos.sliceHalf, accentMat)
    const rightBlock = new THREE.Mesh(sharedGeos.sliceHalf, darkMat)
    const blade = new THREE.Mesh(sharedGeos.blade, terraMat)
    leftBlock.position.set(-0.24, 0.16, 0)
    rightBlock.position.set(0.24, 0.16, 0)
    blade.position.set(0, 0.28, 0)
    group.add(leftBlock, rightBlock, blade)

    animCallbacks.push((t) => {
      const s = Math.sin(t * 2.8 + phase)
      blade.position.x = s * 0.44
      blade.rotation.z = -s * 0.28
      const split = Math.max(0, 1 - Math.abs(s) * 2.5) * 0.14
      leftBlock.position.x = -0.22 - split
      rightBlock.position.x = 0.22 + split
    })
  } else if (animType === 'ripple') {
    // Rejilla 3x3 de baldosas iluminándose en onda BFS / flood-fill
    const tiles = []
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const tm = new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: accentColor,
          emissiveIntensity: 0.2,
          roughness: 0.35,
        })
        const tile = new THREE.Mesh(sharedGeos.rippleTile, tm)
        tile.position.set((c - 1) * 0.26, 0.1, (r - 1) * 0.26)
        group.add(tile)
        tiles.push({ mesh: tile, mat: tm, dist: Math.hypot(r - 1, c - 1) })
      }
    }
    animCallbacks.push((t) => {
      const wave = (t * 2.2 + phase) % 3.2
      tiles.forEach(({ mesh, mat, dist }) => {
        const pulse = Math.max(0, 1 - Math.abs(wave - dist) * 1.35)
        mesh.position.y = 0.08 + pulse * 0.2
        mat.emissiveIntensity = 0.15 + pulse * 0.95
        mat.color.setHex(pulse > 0.55 ? 0xd9614a : accentColor)
        mat.emissive.setHex(pulse > 0.55 ? 0xd9614a : accentColor)
      })
    })
  } else if (animType === 'chain') {
    // 3 nodos cápsula enlazados con una cuenta dorada viajando nodo a nodo
    const positions = [-0.46, 0, 0.46]
    positions.forEach((x) => {
      const node = new THREE.Mesh(sharedGeos.chainNode, accentMat)
      node.position.set(x, 0.22, 0)
      group.add(node)
    })
    const rod = new THREE.Mesh(sharedGeos.chainRod, darkMat)
    rod.rotation.z = Math.PI / 2
    rod.position.set(0, 0.22, 0)
    group.add(rod)

    const bead = new THREE.Mesh(sharedGeos.smallOrb, goldMat)
    bead.position.set(-0.46, 0.22, 0)
    group.add(bead)

    animCallbacks.push((t) => {
      const u = ((t * 0.9 + phase * 0.3) % 1)
      bead.position.x = -0.46 + u * 0.92
      bead.position.y = 0.22 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.16
    })
  } else if (animType === 'bars') {
    // 4 pilares verticales ordenándose y rebotando
    const bars = []
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(sharedGeos.bar, i === 3 ? terraMat : accentMat)
      bar.position.set(-0.36 + i * 0.24, 0.18, 0)
      group.add(bar)
      bars.push(bar)
    }
    animCallbacks.push((t) => {
      bars.forEach((b, i) => {
        const h = 0.45 + 0.35 * (i + 1) * 0.35 + Math.sin(t * 2.5 + i * 1.1 + phase) * 0.28
        b.scale.y = Math.max(0.35, h)
        b.position.y = 0.06 + (0.24 * b.scale.y) / 2
      })
    })
  } else if (animType === 'mirror') {
    // Dos prismas reflectantes contrarrotando a ambos lados de un espejo central
    const pL = new THREE.Mesh(sharedGeos.prism, accentMat)
    const pR = new THREE.Mesh(sharedGeos.prism, terraMat)
    const pane = new THREE.Mesh(sharedGeos.mirrorPane, goldMat)
    pL.position.set(-0.34, 0.24, 0)
    pR.position.set(0.34, 0.24, 0)
    pane.position.set(0, 0.24, 0)
    group.add(pL, pR, pane)

    animCallbacks.push((t) => {
      pL.rotation.y = t * 1.9 + phase
      pR.rotation.y = -(t * 1.9 + phase)
      pL.position.y = 0.24 + Math.sin(t * 2.4 + phase) * 0.06
      pR.position.y = 0.24 + Math.sin(t * 2.4 + phase) * 0.06
    })
  } else {
    // 'pulse': 3 anillos armónicos apilados latiendo hacia arriba
    const rings = []
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(sharedGeos.pulseRing, i === 1 ? terraMat : accentMat)
      r.rotation.x = Math.PI / 2
      r.position.y = 0.12 + i * 0.14
      group.add(r)
      rings.push(r)
    }
    animCallbacks.push((t) => {
      rings.forEach((r, i) => {
        const p = (t * 1.1 + i * 0.33 + phase * 0.2) % 1
        r.position.y = 0.08 + p * 0.42
        const sc = 0.65 + Math.sin(p * Math.PI) * 0.55
        r.scale.set(sc, sc, 1)
      })
    })
  }

  return group
}

/** Construye las esculturas surrealistas centrales de cada habitación en 3D. */
function buildSurrealRoomCenterpiece(roomId, accentHex, animList) {
  const group = new THREE.Group()

  if (roomId === 'cocina') {
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.15, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.52 })
    )
    island.position.y = 0.62
    island.castShadow = true
    island.receiveShadow = true
    group.add(island)

    const topMat = new THREE.MeshStandardMaterial({ color: 0x262730, roughness: 0.38, metalness: 0.2 })
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.5), topMat)
    counterTop.position.y = 1.24
    group.add(counterTop)

    const burnerMat = new THREE.MeshStandardMaterial({
      color: 0xd9614a,
      emissive: 0xd9614a,
      emissiveIntensity: 0.72,
    })
    ;[-0.88, 0.88].forEach((bx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 24), burnerMat)
      b.position.set(bx, 1.35, 0)
      group.add(b)
    })

    const potGroup = new THREE.Group()
    potGroup.position.set(0, 2.55, 0)
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.74, 0.98, 24),
      new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.32, metalness: 0.35 })
    )
    pot.castShadow = true
    potGroup.add(pot)
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, roughness: 0.28, metalness: 0.45 })
    )
    lid.position.y = 0.74
    lid.rotation.z = 0.22
    potGroup.add(lid)
    group.add(potGroup)
    animList.push((t) => {
      potGroup.position.y = 2.5 + Math.sin(t * 1.9) * 0.22
      potGroup.rotation.y = t * 0.55
      potGroup.rotation.z = Math.sin(t * 1.3) * 0.14
    })

    for (let k = 0; k < 3; k++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.68 + k * 0.32, 0.065, 12, 32),
        new THREE.MeshStandardMaterial({
          color: k % 2 === 0 ? 0xd9614a : accentHex,
          emissive: k % 2 === 0 ? 0xd9614a : accentHex,
          emissiveIntensity: 0.35,
          roughness: 0.35,
        })
      )
      ring.position.y = 3.7 + k * 0.56
      ring.rotation.x = Math.PI / 2
      group.add(ring)
      animList.push((t) => {
        ring.rotation.z = t * (0.6 + k * 0.25)
        ring.rotation.x = Math.PI / 2 + Math.sin(t * 1.2 + k) * 0.28
        ring.position.y = 3.7 + k * 0.56 + Math.sin(t * 1.6 + k) * 0.14
      })
    }
  } else if (roomId === 'salon') {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.08, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xd4e6d8, roughness: 0.9 })
    )
    rug.position.y = 0.05
    group.add(rug)

    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4f, roughness: 0.62 })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.64, 1.35), sofaMat)
    seat.position.set(0, 0.42, 0.95)
    seat.castShadow = true
    group.add(seat)
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.18, 0.38), sofaMat)
    back.position.set(0, 0.9, 1.46)
    back.castShadow = true
    group.add(back)

    const tvGroup = new THREE.Group()
    tvGroup.position.set(0, 2.45, -0.82)
    const tvBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.5, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x262730, roughness: 0.4, metalness: 0.2 })
    )
    tvBox.castShadow = true
    tvGroup.add(tvBox)
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.82, 1.14),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, emissive: 0xd9614a, emissiveIntensity: 0.72 })
    )
    screen.position.z = 0.56
    tvGroup.add(screen)
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.065, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.4 })
    )
    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.045, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.4 })
    )
    tvGroup.add(orbitRing, orbitRing2)
    group.add(tvGroup)
    animList.push((t) => {
      tvGroup.position.y = 2.45 + Math.sin(t * 1.5) * 0.2
      orbitRing.rotation.x = t * 0.7
      orbitRing.rotation.y = t * 0.9
      orbitRing2.rotation.y = -t * 1.1
      orbitRing2.rotation.z = t * 0.65
    })

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 2.8, 12),
      new THREE.MeshStandardMaterial({ color: 0x2a2b2f })
    )
    pole.position.set(2.3, 1.45, 0.65)
    group.add(pole)
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 0.75, 20),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, emissive: 0xd9614a, emissiveIntensity: 0.48 })
    )
    shade.position.set(2.3, 2.95, 0.65)
    group.add(shade)
  } else if (roomId === 'dormitorio') {
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.56, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x9b6b2f, roughness: 0.68 })
    )
    bedFrame.position.y = 0.32
    bedFrame.castShadow = true
    group.add(bedFrame)

    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.34, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xd9614a, roughness: 0.72 })
    )
    duvet.position.set(0.36, 0.74, 0)
    group.add(duvet)

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 1.55),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.85 })
    )
    pillow.position.set(-1.14, 0.76, 0)
    group.add(pillow)

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.55, 2.55),
      new THREE.MeshStandardMaterial({ color: 0x7a511e, roughness: 0.6 })
    )
    head.position.set(-1.62, 0.86, 0)
    group.add(head)

    const moonSystem = new THREE.Group()
    moonSystem.position.set(0, 3.25, 0)
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.28, 16, 36, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.62,
        roughness: 0.3,
      })
    )
    moon.rotation.z = 0.4
    moonSystem.add(moon)

    const starColors = [0xd9614a, 0xfffdf8, 0xfbbf24]
    const stars = starColors.map((col, idx) => {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.26, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.5 })
      )
      st.position.set(Math.cos(idx * 2.1) * 1.75, Math.sin(idx * 2.1) * 0.42, Math.sin(idx * 2.1) * 1.75)
      moonSystem.add(st)
      return st
    })
    group.add(moonSystem)
    animList.push((t) => {
      moonSystem.rotation.y = t * 0.45
      moonSystem.position.y = 3.25 + Math.sin(t * 1.4) * 0.24
      stars.forEach((st, i) => {
        st.rotation.x = t * (1.1 + i * 0.3)
        st.rotation.y = t * 1.2
      })
    })
  } else {
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.08, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x262730, roughness: 0.48, metalness: 0.28 })
    )
    bench.position.y = 0.58
    bench.castShadow = true
    group.add(bench)

    const topPlate = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.15, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.38, metalness: 0.2 })
    )
    topPlate.position.y = 1.18
    group.add(topPlate)

    const makeGear = (radius, color) => {
      const g = new THREE.Group()
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.22,
        roughness: 0.32,
        metalness: 0.42,
      })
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

    const gearA = makeGear(1.08, 0xd9614a)
    gearA.position.set(-0.72, 2.95, 0)
    const gearB = makeGear(0.76, 0xf59e0b)
    gearB.position.set(1.18, 3.45, 0.15)
    group.add(gearA, gearB)
    animList.push((t) => {
      gearA.rotation.z = t * 0.85
      gearB.rotation.z = -t * 1.18
      gearA.position.y = 2.95 + Math.sin(t * 1.5) * 0.14
      gearB.position.y = 3.45 + Math.cos(t * 1.5) * 0.14
    })
  }

  return group
}

export default function Palace3DScene({
  activeRoom = 'all',
  selectedId = null,
  ejercicios = {},
  onSelectExercise = () => {},
  onSelectRoom = () => {},
  cameraMode: controlledMode,
  onCameraModeChange = null,
  height = 540,
}) {
  const containerRef = useRef(null)
  const wrapperRef = useRef(null)

  const [hovered, setHovered] = useState(null)
  const [internalMode, setInternalMode] = useState('orbit') // 'orbit' | 'walkthrough' | 'walk'
  const [autoOrbit, setAutoOrbit] = useState(false)
  const [autoTour, setAutoTour] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hudExpanded, setHudExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )

  const cameraMode = controlledMode ?? internalMode
  const setCameraMode = useCallback(
    (next) => {
      setInternalMode(next)
      onCameraModeChange?.(next)
      if (next !== 'walkthrough') setAutoTour(false)
      if (next !== 'orbit') setAutoOrbit(false)
    },
    [onCameraModeChange]
  )

  const cameraGoalRef = useRef({ ...ALL_CAM })
  const walkStateRef = useRef({ x: -11.4, y: 2.35, z: -4.8, yaw: Math.PI, pitch: -0.05 })
  const keysRef = useRef(new Set())
  const cameraModeRef = useRef(cameraMode)
  const autoOrbitRef = useRef(false)
  const selectedIdRef = useRef(selectedId)
  const onSelectExerciseRef = useRef(onSelectExercise)
  const onSelectRoomRef = useRef(onSelectRoom)
  const ejerciciosRef = useRef(ejercicios)
  const totemPositionsRef = useRef({})
  const totemMapRef = useRef(new Map())

  useEffect(() => { cameraModeRef.current = cameraMode }, [cameraMode])
  useEffect(() => { autoOrbitRef.current = autoOrbit }, [autoOrbit])
  useEffect(() => { selectedIdRef.current = selectedId }, [selectedId])
  useEffect(() => { onSelectExerciseRef.current = onSelectExercise }, [onSelectExercise])
  useEffect(() => { onSelectRoomRef.current = onSelectRoom }, [onSelectRoom])
  useEffect(() => { ejerciciosRef.current = ejercicios }, [ejercicios])

  // Agrupa los 56 ejercicios por habitación y los ordena estrictamente por `locusDe(id).order`
  const grouped = useMemo(() => {
    const map = { cocina: [], salon: [], dormitorio: [], garaje: [] }
    catalogo.forEach((ex) => {
      const rid = LEVEL_TO_ROOM_ID[ex.nivel] || 'cocina'
      map[rid].push(ex)
    })
    Object.keys(map).forEach((rid) => {
      map[rid].sort((a, b) => locusDe(a.id).order - locusDe(b.id).order)
    })
    return map
  }, [])

  // Secuencia activa de loci para el Recorrido Loci (1 → 2 → ... → N)
  const activeSequence = useMemo(() => getRoomLociSequence(activeRoom), [activeRoom])

  const selectedExercise = useMemo(
    () => catalogo.find((e) => e.id === selectedId) || null,
    [selectedId]
  )
  const selectedLocus = useMemo(
    () => (selectedExercise ? locusDe(selectedExercise.id) : null),
    [selectedExercise]
  )
  const selectedRoomObj = selectedExercise
    ? PALACE_ROOM_BY_ID[LEVEL_TO_ROOM_ID[selectedExercise.nivel] || 'cocina']
    : null

  const currentSeqIdx = useMemo(() => {
    if (!selectedId) return -1
    return activeSequence.findIndex((item) => item.id === selectedId)
  }, [activeSequence, selectedId])

  const stepLocus = useCallback(
    (delta) => {
      if (!activeSequence.length) return
      const nextIdx =
        currentSeqIdx < 0
          ? 0
          : (currentSeqIdx + delta + activeSequence.length) % activeSequence.length
      const next = activeSequence[nextIdx]
      if (next) {
        onSelectExerciseRef.current(next.id, next.room)
      }
    },
    [activeSequence, currentSeqIdx]
  )

  // Auto-tour en modo Recorrido Loci (avanza cada 4.5s)
  useEffect(() => {
    if (!autoTour || cameraMode !== 'walkthrough') return
    const timer = window.setInterval(() => {
      stepLocus(1)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [autoTour, cameraMode, stepLocus])

  // Si se activa Walkthrough sin ejercicio seleccionado, selecciona el Locus #1 de la sala
  useEffect(() => {
    if (cameraMode === 'walkthrough' && activeSequence.length > 0) {
      const inSeq = activeSequence.some((item) => item.id === selectedId)
      if (!inSeq) {
        const first = activeSequence[0]
        onSelectExerciseRef.current(first.id, first.room)
      }
    }
  }, [cameraMode, activeSequence, selectedId])

  // Actualiza posición inicial de Explorar WASD al cambiar de modo o sala
  useEffect(() => {
    if (cameraMode !== 'walk') return
    const rm = activeRoom !== 'all' && ROOM_LAYOUT[activeRoom] ? ROOM_LAYOUT[activeRoom] : ROOM_LAYOUT.cocina
    const selPos = selectedId ? totemPositionsRef.current[selectedId] : null
    if (selPos && (activeRoom === 'all' || selPos.roomId === activeRoom)) {
      const rCfg = ROOM_LAYOUT[selPos.roomId] || rm
      const dx = rCfg.cx - selPos.x
      const dz = rCfg.cz - selPos.z
      const len = Math.hypot(dx, dz) || 1
      const camX = selPos.x + (dx / len) * 4.5
      const camZ = selPos.z + (dz / len) * 4.5
      walkStateRef.current = {
        x: camX,
        y: 2.35,
        z: camZ,
        yaw: Math.atan2(selPos.x - camX, selPos.z - camZ),
        pitch: -0.05,
      }
    } else {
      walkStateRef.current = {
        x: rm.cx,
        y: 2.35,
        z: rm.cz + (rm.cz < 0 ? 3.5 : -3.5),
        yaw: rm.cz < 0 ? Math.PI : 0,
        pitch: -0.04,
      }
    }
  }, [cameraMode, activeRoom, selectedId])

  // Encuadre de cámara al cambiar sala o ejercicio en modos Órbita y Recorrido Loci
  useEffect(() => {
    if (cameraMode === 'walk') return

    const pos = selectedId ? totemPositionsRef.current[selectedId] : null

    if (cameraMode === 'walkthrough' && pos) {
      // Primer plano inmersivo: cámara dentro de la sala mirando directo al tótem + escultura + mural Nano Banana 3 detrás
      const roomCfg = ROOM_LAYOUT[pos.roomId] || ROOM_LAYOUT.cocina
      const toCenterX = roomCfg.cx - pos.x
      const toCenterZ = roomCfg.cz - pos.z
      const yaw = Math.atan2(toCenterX || 0.01, toCenterZ || 1)
      cameraGoalRef.current = {
        tx: pos.x,
        ty: 1.85,
        tz: pos.z,
        dist: 6.8,
        yaw,
        pitch: 0.24,
      }
      return
    }

    if (activeRoom === 'all') {
      if (pos && selectedId) {
        cameraGoalRef.current = {
          ...ALL_CAM,
          tx: pos.x * 0.45,
          ty: 1.4,
          tz: pos.z * 0.45,
          dist: 29.0,
        }
      } else {
        cameraGoalRef.current = { ...ALL_CAM }
      }
      return
    }

    const base = ROOM_LAYOUT[activeRoom]?.cam || ALL_CAM
    if (pos && pos.roomId === activeRoom) {
      cameraGoalRef.current = {
        ...base,
        tx: base.tx * 0.58 + pos.x * 0.42,
        ty: 1.75,
        tz: base.tz * 0.58 + pos.z * 0.42,
        dist: Math.min(base.dist, 15.2),
      }
    } else {
      cameraGoalRef.current = { ...base }
    }
  }, [activeRoom, selectedId, cameraMode])

  // Actualiza en vivo colores de estado (dominado / practicando) sin reconstruir WebGL
  useEffect(() => {
    totemMapRef.current.forEach((tm, id) => {
      const estado = ejercicios[id]?.estado || 'no_iniciado'
      const statusHex =
        estado === 'dominado' ? 0x2f7d4f : estado === 'practicando' ? 0xd97706 : tm.roomAccent
      tm.ringMat.color.setHex(statusHex)
      tm.ringMat.emissive.setHex(statusHex)
      tm.edgeMat.color.setHex(statusHex)
    })
  }, [ejercicios])

  // Escucha cambio nativo de pantalla completa
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Montaje principal de la escena Three.js
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let unmounted = false
    const isDark = document.documentElement.dataset.theme === 'dark'
    const bgColor = isDark ? 0x111216 : 0xf7f8fb

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgColor)
    scene.fog = new THREE.Fog(bgColor, 54, 108)

    const width = el.clientWidth || 720
    const h = el.clientHeight || height
    const camera = new THREE.PerspectiveCamera(44, width / h, 0.2, 180)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 1.08 : 1.04
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4)

    // Iluminación arquitectónica equilibrada
    const hemi = new THREE.HemisphereLight(0xfffaf2, isDark ? 0x1d1f29 : 0xdbe0eb, isDark ? 0.95 : 1.15)
    scene.add(hemi)

    const dir = new THREE.DirectionalLight(0xfff7ec, isDark ? 1.05 : 1.15)
    dir.position.set(18, 32, 20)
    dir.castShadow = true
    dir.shadow.mapSize.set(1024, 1024)
    dir.shadow.camera.near = 2
    dir.shadow.camera.far = 85
    const s = 30
    dir.shadow.camera.left = -s
    dir.shadow.camera.right = s
    dir.shadow.camera.top = s
    dir.shadow.camera.bottom = -s
    scene.add(dir)

    const fill = new THREE.DirectionalLight(0xd9614a, 0.25)
    fill.position.set(-20, 14, -18)
    scene.add(fill)

    // Rejilla arquitectónica sutil bajo el palacio
    const grid = new THREE.GridHelper(76, 56, isDark ? 0x343642 : 0xd5dbe6, isDark ? 0x22232c : 0xe9edf5)
    grid.position.y = -0.34
    scene.add(grid)

    const animCallbacks = []
    const pickables = []
    const totemMap = new Map()
    totemMapRef.current = totemMap
    const explicitTexs = []
    const textureLoader = new THREE.TextureLoader()

    // Partículas ambientales flotantes doradas / acento en todo el palacio
    const moteCount = 150
    const motePositions = new Float32Array(moteCount * 3)
    const moteSeeds = new Float32Array(moteCount)
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 44
      motePositions[i * 3 + 1] = 0.8 + Math.random() * 5.8
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 36
      moteSeeds[i] = Math.random() * Math.PI * 2
    }
    const moteGeo = new THREE.BufferGeometry()
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
    const moteMat = new THREE.PointsMaterial({
      color: isDark ? 0xfbbf24 : 0xd9614a,
      size: 0.14,
      transparent: true,
      opacity: isDark ? 0.55 : 0.35,
      depthWrite: false,
    })
    const motes = new THREE.Points(moteGeo, moteMat)
    scene.add(motes)
    animCallbacks.push((t) => {
      const posArr = moteGeo.attributes.position.array
      for (let i = 0; i < moteCount; i++) {
        posArr[i * 3 + 1] += Math.sin(t * 0.9 + moteSeeds[i]) * 0.0028
      }
      moteGeo.attributes.position.needsUpdate = true
      motes.rotation.y = t * 0.015
    })

    // Geometrías compartidas para los 56 tótems + esculturas cinéticas (máximo rendimiento WebGL)
    const sharedGeos = {
      ped: new THREE.CylinderGeometry(0.72, 0.84, 0.34, 20),
      ring: new THREE.TorusGeometry(0.8, 0.06, 10, 28),
      card: new THREE.BoxGeometry(1.52, 1.52, 0.14),
      beam: new THREE.CylinderGeometry(0.58, 0.78, 3.1, 20, 1, true),
      // Esculturas cinéticas
      miniCube: new THREE.BoxGeometry(0.15, 0.15, 0.15),
      stopperPost: new THREE.BoxGeometry(0.08, 0.34, 0.2),
      orb: new THREE.SphereGeometry(0.13, 14, 14),
      smallOrb: new THREE.SphereGeometry(0.09, 12, 12),
      miniRing: new THREE.TorusGeometry(0.32, 0.035, 8, 20),
      bitCube: new THREE.BoxGeometry(0.11, 0.16, 0.11),
      orbitOuter: new THREE.TorusGeometry(0.34, 0.035, 8, 24),
      orbitInner: new THREE.TorusGeometry(0.22, 0.03, 8, 20),
      sliceHalf: new THREE.BoxGeometry(0.34, 0.16, 0.16),
      blade: new THREE.BoxGeometry(0.05, 0.42, 0.28),
      rippleTile: new THREE.BoxGeometry(0.2, 0.07, 0.2),
      chainNode: new THREE.SphereGeometry(0.12, 12, 12),
      chainRod: new THREE.CylinderGeometry(0.028, 0.028, 0.96, 8),
      bar: new THREE.BoxGeometry(0.14, 0.24, 0.14),
      prism: new THREE.OctahedronGeometry(0.14, 0),
      mirrorPane: new THREE.BoxGeometry(0.03, 0.38, 0.34),
      pulseRing: new THREE.TorusGeometry(0.28, 0.032, 8, 22),
      pathBeacon: new THREE.SphereGeometry(0.12, 12, 12),
    }

    const roomMetaById = Object.fromEntries(PALACE_ROOMS.map((r) => [r.id, r]))

    // Construcción de las 4 habitaciones arquitectónicas + murales Nano Banana 3 + 56 loci
    Object.entries(ROOM_LAYOUT).forEach(([roomId, cfg]) => {
      const roomGroup = new THREE.Group()
      roomGroup.position.set(cfg.cx, 0, cfg.cz)
      scene.add(roomGroup)

      const meta = roomMetaById[roomId]

      // Losa arquitectónica del suelo
      const slabGeo = new THREE.BoxGeometry(cfg.w, 0.46, cfg.d)
      const slabMat = new THREE.MeshStandardMaterial({
        color: isDark ? cfg.floorDark : cfg.floorLight,
        roughness: 0.84,
      })
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x24252d, roughness: 0.58 })
      const slab = new THREE.Mesh(slabGeo, [rimMat, rimMat, slabMat, rimMat, rimMat, rimMat])
      slab.position.y = -0.22
      slab.receiveShadow = true
      roomGroup.add(slab)

      // Luz puntual atmosférica por habitación (identidad cromática viva)
      const roomLight = new THREE.PointLight(cfg.glow, isDark ? 2.4 : 1.35, 22, 1.5)
      roomLight.position.set(0, 5.2, 0)
      roomGroup.add(roomLight)
      animCallbacks.push((t) => {
        roomLight.intensity = (isDark ? 2.25 : 1.25) + Math.sin(t * 1.1 + cfg.nivel) * 0.25
      })

      // Muros de galería en L (esquina exterior para nunca tapar la cámara)
      const wallMat = new THREE.MeshStandardMaterial({
        color: isDark ? cfg.wallDark : cfg.wallLight,
        roughness: 0.85,
      })
      const wallH = 5.4
      const backZ = cfg.cz < 0 ? -cfg.d / 2 + 0.14 : cfg.d / 2 - 0.14
      const sideX = cfg.cx < 0 ? -cfg.w / 2 + 0.14 : cfg.w / 2 - 0.14
      const backInwardDir = cfg.cz < 0 ? 1 : -1
      const sideInwardDir = cfg.cx < 0 ? 1 : -1

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, wallH, 0.28), wallMat)
      backWall.position.set(0, wallH / 2, backZ)
      backWall.receiveShadow = true
      roomGroup.add(backWall)

      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, cfg.d), wallMat)
      sideWall.position.set(sideX, wallH / 2, 0)
      sideWall.receiveShadow = true
      roomGroup.add(sideWall)

      // ── Mural luminoso Nano Banana 3 en los muros interiores de la habitación ──
      const muralSrc = PALACE_ROOM_MEDIA[roomId]
      const muralFrameMat = new THREE.MeshStandardMaterial({
        color: 0x1d1e25,
        roughness: 0.42,
        metalness: 0.35,
      })
      const washerMat = new THREE.MeshStandardMaterial({
        color: cfg.glow,
        emissive: cfg.glow,
        emissiveIntensity: 0.95,
      })

      const backMuralW = Math.min(cfg.w - 2.4, 11.4)
      const backMuralH = 4.25
      const sideMuralW = Math.min(cfg.d - 2.4, 9.6)
      const sideMuralH = 4.0

      const muralMatBack = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.45,
        metalness: 0.05,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: isDark ? 0.46 : 0.26,
      })
      const muralMatSide = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.48,
        metalness: 0.05,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: isDark ? 0.36 : 0.2,
      })

      if (muralSrc) {
        textureLoader.load(muralSrc, (tex) => {
          if (unmounted) {
            tex.dispose()
            return
          }
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = maxAniso
          explicitTexs.push(tex)
          muralMatBack.map = tex
          muralMatBack.emissiveMap = tex
          muralMatBack.needsUpdate = true
          muralMatSide.map = tex
          muralMatSide.emissiveMap = tex
          muralMatSide.needsUpdate = true
        })
      }

      // Marco + mural en muro trasero
      const backFrame = new THREE.Mesh(
        new THREE.BoxGeometry(backMuralW + 0.36, backMuralH + 0.36, 0.12),
        muralFrameMat
      )
      backFrame.position.set(0, 2.75, backZ + backInwardDir * 0.17)
      roomGroup.add(backFrame)

      const backMural = new THREE.Mesh(new THREE.PlaneGeometry(backMuralW, backMuralH), muralMatBack)
      backMural.position.set(0, 2.75, backZ + backInwardDir * 0.24)
      if (backInwardDir < 0) backMural.rotation.y = Math.PI
      roomGroup.add(backMural)

      const backWasher = new THREE.Mesh(new THREE.BoxGeometry(backMuralW, 0.09, 0.16), washerMat)
      backWasher.position.set(0, 2.75 + backMuralH / 2 + 0.16, backZ + backInwardDir * 0.26)
      roomGroup.add(backWasher)

      // Marco + mural complementario en muro lateral
      const sideFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, sideMuralH + 0.36, sideMuralW + 0.36),
        muralFrameMat
      )
      sideFrame.position.set(sideX + sideInwardDir * 0.17, 2.72, 0)
      roomGroup.add(sideFrame)

      const sideMural = new THREE.Mesh(new THREE.PlaneGeometry(sideMuralW, sideMuralH), muralMatSide)
      sideMural.position.set(sideX + sideInwardDir * 0.24, 2.72, 0)
      sideMural.rotation.y = sideInwardDir > 0 ? Math.PI / 2 : -Math.PI / 2
      roomGroup.add(sideMural)

      const sideWasher = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, sideMuralW), washerMat)
      sideWasher.position.set(sideX + sideInwardDir * 0.26, 2.72 + sideMuralH / 2 + 0.16, 0)
      roomGroup.add(sideWasher)

      // Placa arquitectónica superior con nombre de la sala
      const plaqueTex = makePillTexture(`0${cfg.nivel} · ${meta.nombre.toUpperCase()} (${grouped[roomId].length})`, {
        bg: '#1c1d24',
        fg: '#fffdf8',
        border: meta.accentHex,
        fontSize: 26,
        w: 480,
        h: 78,
      })
      explicitTexs.push(plaqueTex)
      const plaque = new THREE.Sprite(new THREE.SpriteMaterial({ map: plaqueTex, transparent: true }))
      plaque.scale.set(5.4, 0.88, 1)
      plaque.position.set(0, 6.05, backZ * 0.88)
      roomGroup.add(plaque)

      // Escultura surrealista central
      const centerpiece = buildSurrealRoomCenterpiece(roomId, cfg.accent, animCallbacks)
      roomGroup.add(centerpiece)

      // Tótems 3D ordenados por secuencia de Loci
      const list = grouped[roomId] || []
      const slots = computeTotemSlots(list.length, cfg.w, cfg.d)

      // Ruta luminosa del Palacio de la Memoria en el suelo conectando Locus 1 → 2 → … → N
      if (slots.length >= 2) {
        const pathPoints = slots.map((sl) => new THREE.Vector3(sl.lx, 0.08, sl.lz))
        const pathCurve = new THREE.CatmullRomCurve3(pathPoints, false, 'catmullrom', 0.25)
        const pathTube = new THREE.Mesh(
          new THREE.TubeGeometry(pathCurve, slots.length * 10, 0.055, 8, false),
          new THREE.MeshStandardMaterial({
            color: cfg.glow,
            emissive: cfg.glow,
            emissiveIntensity: 0.75,
            transparent: true,
            opacity: isDark ? 0.72 : 0.58,
          })
        )
        roomGroup.add(pathTube)

        // Esfera luminosa viajando continuamente por la ruta Loci
        const routeOrb = new THREE.Mesh(
          sharedGeos.pathBeacon,
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xfbbf24,
            emissiveIntensity: 1.0,
          })
        )
        roomGroup.add(routeOrb)
        animCallbacks.push((t) => {
          const u = (t * 0.08 + cfg.nivel * 0.21) % 1
          const pt = pathCurve.getPointAt(u)
          routeOrb.position.set(pt.x, 0.16 + Math.sin(t * 5) * 0.04, pt.z)
        })
      }

      list.forEach((ex, idx) => {
        const slot = slots[idx]
        const locusMeta = locusDe(ex.id)
        const totem = new THREE.Group()
        totem.position.set(slot.lx, 0, slot.lz)
        roomGroup.add(totem)

        const worldX = cfg.cx + slot.lx
        const worldZ = cfg.cz + slot.lz
        totemPositionsRef.current[ex.id] = { x: worldX, z: worldZ, lx: slot.lx, lz: slot.lz, roomId }

        const estado = ejerciciosRef.current[ex.id]?.estado || 'no_iniciado'
        const statusColor =
          estado === 'dominado' ? 0x2f7d4f : estado === 'practicando' ? 0xd97706 : cfg.accent
        const statusBorderHex =
          estado === 'dominado' ? '#2f7d4f' : estado === 'practicando' ? '#d97706' : meta.accentHex

        // Pedestal arquitectónico
        const pedMat = new THREE.MeshStandardMaterial({
          color: isDark ? 0x2a2c36 : 0xfffdf8,
          roughness: 0.5,
          metalness: 0.1,
        })
        const ped = new THREE.Mesh(sharedGeos.ped, pedMat)
        ped.position.y = 0.17
        ped.castShadow = true
        ped.receiveShadow = true
        totem.add(ped)

        // Anillo luminoso de estado
        const ringMat = new THREE.MeshStandardMaterial({
          color: statusColor,
          emissive: statusColor,
          emissiveIntensity: 0.42,
          roughness: 0.28,
        })
        const ring = new THREE.Mesh(sharedGeos.ring, ringMat)
        ring.rotation.x = Math.PI / 2
        ring.position.y = 0.36
        totem.add(ring)

        // Escultura cinética 3D real justo encima del pedestal (y = 0.42..0.95)
        const kinetic = buildKineticSculpture(
          locusMeta.anim,
          cfg.accent,
          sharedGeos,
          animCallbacks,
          idx * 0.68 + cfg.nivel * 1.4
        )
        kinetic.position.y = 0.42
        totem.add(kinetic)

        // Haz vertical luminoso (visible en hover / selección / recorrido)
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xd9614a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
        const beam = new THREE.Mesh(sharedGeos.beam, beamMat)
        beam.position.y = 1.65
        totem.add(beam)

        // Tarjeta 3D flotante 512×512 con ilustración mnemotécnica
        const artTex = createArtworkTexture(ex, locusMeta, meta.accentHex, statusBorderHex)
        explicitTexs.push(artTex)
        const faceMat = new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.38 })
        const edgeMat = new THREE.MeshStandardMaterial({
          color: statusColor,
          emissive: statusColor,
          emissiveIntensity: 0.16,
          roughness: 0.32,
          metalness: 0.25,
        })
        const card = new THREE.Mesh(sharedGeos.card, [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat])
        card.position.y = 2.02
        card.castShadow = true
        card.userData = { exercise: ex, roomId }
        totem.add(card)
        pickables.push(card)

        // Placa flotante de 2 líneas: nombre del ejercicio + #order · Locus
        const lblTex = makeLocusLabelTexture(ex.nombre, `#${locusMeta.order} · ${locusMeta.locus}`, {
          bg: isDark ? '#1c1e26' : '#fffdf8',
          fg: isDark ? '#f4f0e8' : '#181a20',
          subFg: isDark ? '#93c5fd' : '#1e40af',
          border: statusBorderHex,
        })
        explicitTexs.push(lblTex)
        const lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: lblTex, transparent: true }))
        lbl.scale.set(2.15, 0.5, 1)
        lbl.position.y = 3.22
        totem.add(lbl)

        totemMap.set(ex.id, {
          card,
          ring,
          ringMat,
          beamMat,
          edgeMat,
          lbl,
          kinetic,
          worldX,
          worldZ,
          roomAccent: cfg.accent,
          phase: idx * 0.72 + cfg.nivel * 1.3,
        })
      })
    })

    // Estado de cámara + interacción multi-touch (órbita + pinch zoom + WASD walk)
    const camState = { ...cameraGoalRef.current }
    const activePointers = new Map()
    let isDragging = false
    let movedDist = 0
    let lastX = 0
    let lastY = 0
    let lastPinchDist = null
    let hoveredId = null

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2(-99, -99)

    const updatePointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (activePointers.size === 2) {
        const pts = [...activePointers.values()]
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
        isDragging = false
        return
      }
      isDragging = true
      movedDist = 0
      lastX = e.clientX
      lastY = e.clientY
      updatePointer(e.clientX, e.clientY)
    }

    const onPointerMove = (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }

      // Pinch-zoom táctil con 2 dedos
      if (activePointers.size === 2) {
        const pts = [...activePointers.values()]
        const distNow = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
        if (lastPinchDist !== null && cameraModeRef.current !== 'walk') {
          const delta = (lastPinchDist - distNow) * 0.075
          cameraGoalRef.current.dist = Math.max(4.5, Math.min(58, cameraGoalRef.current.dist + delta))
        }
        lastPinchDist = distNow
        return
      }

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

      if (cameraModeRef.current === 'walk') {
        walkStateRef.current.yaw -= dx * 0.0048
        walkStateRef.current.pitch = Math.max(
          -0.55,
          Math.min(0.55, walkStateRef.current.pitch - dy * 0.004)
        )
      } else {
        cameraGoalRef.current.yaw -= dx * 0.0062
        cameraGoalRef.current.pitch = Math.max(
          0.16,
          Math.min(1.26, cameraGoalRef.current.pitch + dy * 0.0052)
        )
      }
    }

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId)
      if (activePointers.size < 2) lastPinchDist = null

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
      if (cameraModeRef.current === 'walk') {
        const ws = walkStateRef.current
        const step = -Math.sign(e.deltaY) * 0.85
        ws.x = Math.max(-22, Math.min(22, ws.x + Math.sin(ws.yaw) * step))
        ws.z = Math.max(-19, Math.min(19, ws.z + Math.cos(ws.yaw) * step))
        return
      }
      cameraGoalRef.current.dist = Math.max(4.5, Math.min(58, cameraGoalRef.current.dist + e.deltaY * 0.022))
    }

    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return
      const key = e.key.toLowerCase()
      if (
        cameraModeRef.current === 'walk' &&
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)
      ) {
        e.preventDefault()
        keysRef.current.add(key)
      }
    }

    const onKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase())
    }

    const dom = renderer.domElement
    dom.style.cursor = 'grab'
    dom.style.touchAction = 'none'
    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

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
    const lifecycle = attachRenderPause(el, {
      onResume: () => {
        if (!unmounted) {
          clock.getDelta()
          if (!raf) raf = requestAnimationFrame(animate)
        }
      },
    })

    const animate = () => {
      raf = 0
      if (unmounted || !lifecycle.isActive()) return
      raf = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime

      const modeNow = cameraModeRef.current

      if (modeNow === 'walk') {
        const ws = walkStateRef.current
        const speed = 7.2 * dt
        const keys = keysRef.current
        const fwdX = Math.sin(ws.yaw)
        const fwdZ = Math.cos(ws.yaw)
        const rightX = -Math.cos(ws.yaw)
        const rightZ = Math.sin(ws.yaw)

        if (keys.has('w') || keys.has('arrowup')) {
          ws.x += fwdX * speed
          ws.z += fwdZ * speed
        }
        if (keys.has('s') || keys.has('arrowdown')) {
          ws.x -= fwdX * speed
          ws.z -= fwdZ * speed
        }
        if (keys.has('d') || keys.has('arrowright')) {
          ws.x += rightX * speed
          ws.z += rightZ * speed
        }
        if (keys.has('a') || keys.has('arrowleft')) {
          ws.x -= rightX * speed
          ws.z -= rightZ * speed
        }
        ws.x = Math.max(-22, Math.min(22, ws.x))
        ws.z = Math.max(-19, Math.min(19, ws.z))

        camera.position.lerp(new THREE.Vector3(ws.x, ws.y, ws.z), 0.16)
        const lookX = camera.position.x + Math.sin(ws.yaw) * Math.cos(ws.pitch) * 8
        const lookY = camera.position.y + Math.sin(ws.pitch) * 8
        const lookZ = camera.position.z + Math.cos(ws.yaw) * Math.cos(ws.pitch) * 8
        camera.lookAt(lookX, lookY, lookZ)
      } else {
        if (modeNow === 'orbit' && autoOrbitRef.current && !isDragging) {
          cameraGoalRef.current.yaw += 0.003
        }
        const k = modeNow === 'walkthrough' ? 0.085 : 0.09
        camState.tx += (cameraGoalRef.current.tx - camState.tx) * k
        camState.ty += (cameraGoalRef.current.ty - camState.ty) * k
        camState.tz += (cameraGoalRef.current.tz - camState.tz) * k
        camState.dist += (cameraGoalRef.current.dist - camState.dist) * k
        camState.yaw += shortestAngleDelta(camState.yaw, cameraGoalRef.current.yaw) * k
        camState.pitch += (cameraGoalRef.current.pitch - camState.pitch) * k

        const horiz = Math.cos(camState.pitch) * camState.dist
        camera.position.set(
          camState.tx + Math.sin(camState.yaw) * horiz,
          camState.ty + Math.sin(camState.pitch) * camState.dist,
          camState.tz + Math.cos(camState.yaw) * horiz
        )
        camera.lookAt(camState.tx, camState.ty, camState.tz)
      }

      // Animaciones de esculturas centrales, cinéticas, rutas y partículas
      for (const fn of animCallbacks) fn(t)

      // Levitación, orientación hacia cámara y foco luminoso de los 56 tótems
      const curSel = selectedIdRef.current
      totemMap.forEach((tm, id) => {
        const isSel = id === curSel
        const isHov = id === hoveredId
        const targetY = isSel ? 2.28 : isHov ? 2.15 : 1.98 + Math.sin(t * 1.65 + tm.phase) * 0.07
        const targetScale = isSel ? 1.2 : isHov ? 1.12 : 1.0

        tm.card.position.y += (targetY - tm.card.position.y) * 0.14
        const sNow = tm.card.scale.x + (targetScale - tm.card.scale.x) * 0.14
        tm.card.scale.setScalar(sNow)

        // Orientación suave hacia la cámara real (legible en Órbita, Recorrido Loci y WASD)
        const faceYaw = Math.atan2(camera.position.x - tm.worldX, camera.position.z - tm.worldZ)
        tm.card.rotation.y = faceYaw + (isSel ? 0 : Math.sin(t * 0.85 + tm.phase) * 0.05)
        tm.lbl.position.y = tm.card.position.y + 1.06 * sNow

        const targetBeam = isSel ? 0.26 : isHov ? 0.15 : 0
        tm.beamMat.opacity += (targetBeam - tm.beamMat.opacity) * 0.14
        tm.ringMat.emissiveIntensity = isSel ? 1.0 : isHov ? 0.68 : 0.36
        tm.kinetic.scale.setScalar(isSel ? 1.16 : 1.0)
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      unmounted = true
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
      keysRef.current.clear()

      // Limpieza total de geometrías, materiales y texturas WebGL
      const disposedGeos = new Set()
      const disposedMats = new Set()
      const disposedTexs = new Set()
      scene.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          obj.geometry.dispose()
          disposedGeos.add(obj.geometry)
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach((m) => {
            if (!m || disposedMats.has(m)) return
            if (m.map && !disposedTexs.has(m.map)) {
              m.map.dispose()
              disposedTexs.add(m.map)
            }
            if (m.emissiveMap && !disposedTexs.has(m.emissiveMap)) {
              m.emissiveMap.dispose()
              disposedTexs.add(m.emissiveMap)
            }
            m.dispose()
            disposedMats.add(m)
          })
        }
      })
      Object.values(sharedGeos).forEach((g) => {
        if (!disposedGeos.has(g)) g.dispose()
      })
      explicitTexs.forEach((tx) => {
        if (!disposedTexs.has(tx)) tx.dispose()
      })
      renderer.dispose()
    }
  }, [grouped, height])

  const resetCamera = () => {
    if (cameraMode === 'walk') {
      const rm = activeRoom !== 'all' && ROOM_LAYOUT[activeRoom] ? ROOM_LAYOUT[activeRoom] : ROOM_LAYOUT.cocina
      walkStateRef.current = { x: rm.cx, y: 2.35, z: rm.cz + (rm.cz < 0 ? 3.5 : -3.5), yaw: rm.cz < 0 ? Math.PI : 0, pitch: -0.04 }
      return
    }
    cameraGoalRef.current =
      activeRoom !== 'all' && ROOM_LAYOUT[activeRoom] ? { ...ROOM_LAYOUT[activeRoom].cam } : { ...ALL_CAM }
  }

  const zoom = (delta) => {
    if (cameraMode === 'walk') {
      const ws = walkStateRef.current
      const step = -Math.sign(delta) * 1.4
      ws.x = Math.max(-22, Math.min(22, ws.x + Math.sin(ws.yaw) * step))
      ws.z = Math.max(-19, Math.min(19, ws.z + Math.cos(ws.yaw) * step))
      return
    }
    cameraGoalRef.current.dist = Math.max(4.5, Math.min(58, cameraGoalRef.current.dist + delta))
  }

  const nudgeWalk = (fwd, right) => {
    const ws = walkStateRef.current
    const step = 1.6
    ws.x = Math.max(-22, Math.min(22, ws.x + (Math.sin(ws.yaw) * fwd - Math.cos(ws.yaw) * right) * step))
    ws.z = Math.max(-19, Math.min(19, ws.z + (Math.cos(ws.yaw) * fwd + Math.sin(ws.yaw) * right) * step))
  }

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  const hoveredLocus = hovered ? locusDe(hovered.id) : null
  const hoveredPersona = hovered ? personaDe(hovered.id) : null

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'relative w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-line bg-paper select-none flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : 'h-[430px] sm:h-[540px]'
      )}
    >
      {/* Barra superior de modos de cámara y controles */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line bg-sunk/80 px-2.5 py-1.5 shrink-0">
        {/* Selector de los 3 modos de cámara */}
        <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-0.5 shadow-2xs overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setCameraMode('orbit')}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors shrink-0',
              cameraMode === 'orbit'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:bg-sunk hover:text-ink'
            )}
          >
            <Orbit size={13} />
            <span>Órbita</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCameraMode('walkthrough')
              setHudExpanded(true)
            }}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors shrink-0',
              cameraMode === 'walkthrough'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:bg-sunk hover:text-ink'
            )}
          >
            <Footprints size={13} />
            <span>Recorrido Loci</span>
          </button>
          <button
            type="button"
            onClick={() => setCameraMode('walk')}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors shrink-0',
              cameraMode === 'walk'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-ink-soft hover:bg-sunk hover:text-ink'
            )}
          >
            <Navigation size={13} />
            <span className="hidden xs:inline">Explorar (WASD)</span>
            <span className="xs:hidden">WASD</span>
          </button>
        </div>

        {/* Acciones rápidas */}
        <div className="flex items-center gap-1 shrink-0">
          {cameraMode === 'walkthrough' && (
            <button
              type="button"
              onClick={() => setAutoTour((v) => !v)}
              title={autoTour ? 'Pausar Auto-tour' : 'Iniciar Auto-tour (4.5s por locus)'}
              className={clsx(
                'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors shadow-2xs',
                autoTour
                  ? 'border-accent bg-accent text-white'
                  : 'border-accent-line bg-accent-soft text-accent-ink hover:opacity-90'
              )}
            >
              {autoTour ? <Pause size={12} /> : <Play size={12} />}
              <span className="hidden sm:inline">{autoTour ? 'Pausar' : 'Auto-tour'}</span>
            </button>
          )}

          <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => zoom(-4)}
              title="Acercar"
              aria-label="Acercar cámara"
              className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              onClick={() => zoom(4)}
              title="Alejar"
              aria-label="Alejar cámara"
              className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              onClick={resetCamera}
              title="Reencuadrar sala"
              aria-label="Reencuadrar cámara"
              className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
            >
              <RotateCcw size={13} />
            </button>
            {cameraMode === 'orbit' && (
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
                <Compass size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Pantalla completa"
              aria-label="Pantalla completa"
              className="rounded-md p-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          </div>
        </div>
      </div>

      {/* Área WebGL + Overlays */}
      <div className="relative flex-1 min-h-0 w-full">
        <div ref={containerRef} className="w-full h-full" />

        {/* Pista contextual discreta en la esquina superior izquierda */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 hidden sm:flex items-center gap-1.5 rounded-lg border border-line/80 bg-surface/85 px-2.5 py-1 text-[11px] font-medium text-ink-soft backdrop-blur-md shadow-2xs">
          <Sparkles size={12} className="text-accent shrink-0" />
          <span>
            {cameraMode === 'walkthrough'
              ? 'Recorrido Loci activo · Avanza paso a paso o pulsa Auto-tour'
              : cameraMode === 'walk'
              ? 'Usa W/A/S/D o flechas para caminar · Arrastra para mirar'
              : 'Arrastra para orbitar · Rueda/pinch zoom · Clic en un tótem'}
          </span>
        </div>

        {/* Tooltip vivo al pasar el cursor sobre otro tótem (arriba a la derecha para no tapar el HUD inferior) */}
        {hovered && hovered.id !== selectedId && (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 max-w-[260px] rounded-xl border border-accent-line bg-surface/95 px-3 py-2 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-accent-ink">
              <MapPin size={11} className="shrink-0" />
              <span className="truncate">
                #{hoveredLocus?.order} · {hoveredLocus?.locus}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="font-mono text-xs font-extrabold text-ink truncate">{hovered.nombre}</span>
              <span className="text-[10.5px] text-ink-faint shrink-0">· N{hovered.nivel}</span>
            </div>
            <p className="text-[11px] font-semibold text-ink-soft truncate">{hovered.personaje}</p>
            {hoveredPersona?.regla && (
              <p className="mt-0.5 font-mono text-[10px] text-ink-faint truncate">{hoveredPersona.regla}</p>
            )}
          </div>
        )}

        {/* Controles táctiles compactos para Explorar (WASD) en móvil/tablet */}
        {cameraMode === 'walk' && (
          <div className="absolute top-2.5 right-2.5 z-20 grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface/90 p-1.5 backdrop-blur-md shadow-sm">
            <span />
            <button
              type="button"
              onClick={() => nudgeWalk(1, 0)}
              aria-label="Avanzar"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-sunk active:scale-95"
            >
              <ArrowUp size={13} />
            </button>
            <span />
            <button
              type="button"
              onClick={() => nudgeWalk(0, -1)}
              aria-label="Izquierda"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-sunk active:scale-95"
            >
              <ArrowLeft size={13} />
            </button>
            <button
              type="button"
              onClick={() => nudgeWalk(-1, 0)}
              aria-label="Retroceder"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-sunk active:scale-95"
            >
              <ArrowDown size={13} />
            </button>
            <button
              type="button"
              onClick={() => nudgeWalk(0, 1)}
              aria-label="Derecha"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-sunk active:scale-95"
            >
              <ArrowRight size={13} />
            </button>
          </div>
        )}

        {/* HUD Spotlight Mnemotécnico inferior (vidrio esmerilado con navegación de Loci) */}
        {selectedExercise && selectedLocus && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20">
            <div className="rounded-xl border border-accent-line/80 bg-surface/95 backdrop-blur-md shadow-lg overflow-hidden">
              {hudExpanded ? (
                <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 p-2.5 sm:px-3">
                  {/* Avatar animado + texto mnemotécnico */}
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <div className="relative shrink-0 animate-pulse [animation-duration:3.6s]">
                      <MnemonicAvatar
                        exerciseId={selectedExercise.id}
                        emoji={selectedExercise.emoji}
                        alt={selectedExercise.personaje || selectedExercise.nombre}
                        size="md"
                        className="ring-2 ring-accent/40 shadow-sm"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full bg-accent-soft border border-accent-line px-2 py-0.5 text-[10px] font-extrabold text-accent-ink">
                          <MapPin size={10} className="shrink-0" />
                          <span>
                            #{selectedLocus.order} · {selectedLocus.locus}
                          </span>
                        </span>
                        <span className="text-[10.5px] font-semibold text-ink-faint whitespace-nowrap">
                          {selectedRoomObj?.nombre}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-ink truncate">
                          {selectedExercise.nombre}
                        </span>
                        <span className="hidden sm:inline text-[11px] font-semibold text-accent-ink truncate">
                          · {selectedExercise.personaje}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug text-ink-soft line-clamp-2">
                        {selectedLocus.cue}
                      </p>
                    </div>
                  </div>

                  {/* Controles Anterior / Siguiente + colapsar HUD */}
                  <div className="flex items-center justify-between lg:justify-end gap-1.5 shrink-0 border-t lg:border-t-0 border-line/70 pt-2 lg:pt-0">
                    <button
                      type="button"
                      onClick={() => stepLocus(-1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-sunk transition-colors"
                    >
                      <ChevronLeft size={13} />
                      <span>Anterior</span>
                    </button>
                    <span className="font-mono text-[10.5px] font-bold text-ink-faint px-1">
                      {currentSeqIdx >= 0 ? currentSeqIdx + 1 : 1}/{activeSequence.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepLocus(1)}
                      className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:opacity-95 transition-opacity"
                    >
                      <span>Siguiente</span>
                      <ChevronRight size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHudExpanded(false)}
                      title="Minimizar ficha"
                      aria-label="Minimizar ficha mnemotécnica"
                      className="rounded-lg border border-line bg-paper p-1.5 text-ink-faint hover:text-ink transition-colors"
                    >
                      <ChevronDown size={13} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-accent-ink shrink-0">
                      <MapPin size={11} />#{selectedLocus.order} · {selectedLocus.locus}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-ink truncate">
                      {selectedExercise.nombre}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepLocus(-1)}
                      aria-label="Locus anterior"
                      className="rounded-md border border-line bg-paper p-1 text-ink-soft hover:text-ink"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepLocus(1)}
                      aria-label="Locus siguiente"
                      className="rounded-md bg-accent p-1 text-white"
                    >
                      <ChevronRight size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHudExpanded(true)}
                      aria-label="Expandir ficha mnemotécnica"
                      className="rounded-md border border-line bg-paper p-1 text-ink-soft hover:text-ink"
                    >
                      <ChevronUp size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
