import * as THREE from 'three'
import { createCharTile, smoothstep } from '../dioramas/cocinaScenes'

const COLOR_CYAN = new THREE.Color(0x0ea5e9)
const COLOR_CYAN_EMISSIVE = new THREE.Color(0x38bdf8)
const COLOR_AMBER = new THREE.Color(0xf59e0b)
const COLOR_AMBER_EMISSIVE = new THREE.Color(0xfbbf24)

const lerp = (a, b, t) => a + (b - a) * t

export const SWAP_PHASES = [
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

/** Insignia flotante absurda 3D para reforzar la asociación mnemotécnica (ej. `= 4`, `FIZZBUZZ!`, `±32`). */
function createFloatingActionBadge(initialText, { bg = '#0f172a', border = '#38bdf8', fg = '#ffffff', scale = [0.95, 0.36] } = {}) {
  let lastKey = ''
  const canvas = document.createElement('canvas')
  canvas.width = 280
  canvas.height = 104
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace

  const draw = (text, nextBorder = border, nextBg = bg, nextFg = fg) => {
    const key = `${text}|${nextBorder}|${nextBg}|${nextFg}`
    if (key === lastKey) return
    lastKey = key
    ctx.clearRect(0, 0, 280, 104)
    ctx.fillStyle = nextBg
    ctx.beginPath()
    ctx.roundRect(8, 8, 264, 88, 24)
    ctx.fill()
    ctx.strokeStyle = nextBorder
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = nextFg
    const fs = text.length > 9 ? 30 : text.length > 6 ? 36 : 44
    ctx.font = `900 ${fs}px "JetBrains Mono", ui-monospace, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 140, 54)
    tex.needsUpdate = true
  }

  draw(initialText)
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale[0], scale[1], 1)
  sprite.renderOrder = 11
  return { sprite, mat, setText: draw }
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

function applyBreathing(
  rig,
  elapsed,
  { amp = 0.035, speed = 3.0, yOffset = 0, xOffset = 0, zOffset = 0, stretchY = 1 } = {}
) {
  if (!rig?.loaded || !rig.body) return
  const baseScale = rig.rest.bodyScale || { x: 1, y: 1, z: 1 }
  const b = (1 + Math.sin(elapsed * speed) * amp) * stretchY
  const invRoot = 1 / Math.sqrt(Math.max(0.5, b))
  rig.body.scale.set(baseScale.x * invRoot, baseScale.y * b, baseScale.z * invRoot)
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

/**
 * Construye los 12 animadores 3D simultáneos y absurdos de La Cocina (Nivel 1),
 * compartidos entre `CocinaWorld3D` y `CasaCompletaWorld3D`.
 *
 * @param {THREE.Object3D} roomParent - La escena de CocinaWorld3D o `roomGroups.cocina` en CasaCompletaWorld3D
 */
export function createCocinaStationAnimators(roomParent) {
  const animators = {}

  /* ── 1. ft_strlen · Alien Elástico que se estira contando H-o-l-a hasta chocar con \0 ── */
  animators.ft_strlen = {
    setup(group) {
      const chars = ['H', 'o', 'l', 'a', '\\0']
      const tiles = chars.map((ch, idx) => {
        const isNull = idx === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#0f2937',
          border: isNull ? '#ef4444' : '#34d399',
          fg: isNull ? '#fecaca' : '#ecfdf5',
          scale: 0.78,
          halo: true,
          subtext: `[${idx}]`,
        })
        t.group.position.set(-0.78 + idx * 0.39, 0.35, 0.96)
        group.add(t.group)
        return t
      })

      const beam = createEnergyBeam(0x34d399, 0.038)
      group.add(beam.mesh)

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
      )
      orb.visible = false
      group.add(orb)

      const countBadge = createFloatingActionBadge('i = 0', {
        bg: '#052e16',
        border: '#34d399',
        fg: '#ecfdf5',
        scale: [0.85, 0.32],
      })
      countBadge.sprite.position.set(0, 1.95, 0.45)
      group.add(countBadge.sprite)

      const sparks = createSparkPool(group, 14, 0x34d399, 0.044)
      return {
        tiles,
        beam,
        orb,
        countBadge,
        sparks,
        armLocal: new THREE.Vector3(),
        targetLocal: new THREE.Vector3(),
      }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      let activeIdx = 0
      let beamActive = false
      let celebrate = 0
      let elasticStretch = 1.0
      let countLabel = 'i = 0'
      let badgeBorder = '#34d399'

      if (phaseIdx === 0) {
        elasticStretch = 1.0 + Math.sin(elapsed * 4) * 0.05
        countLabel = 'i = 0'
      } else if (phaseIdx === 1) {
        activeIdx = localT < 0.5 ? 0 : 1
        beamActive = true
        elasticStretch = 1.12 + activeIdx * 0.12
        countLabel = `i = ${activeIdx + 1}`
      } else if (phaseIdx === 2) {
        activeIdx = localT < 0.5 ? 2 : 3
        beamActive = true
        elasticStretch = 1.14 + activeIdx * 0.1
        countLabel = `i = ${activeIdx + 1}`
      } else if (phaseIdx === 3) {
        activeIdx = 4
        beamActive = true
        // Choca con '\0' y rebota como goma
        elasticStretch = 1.42 - smoothstep(0.15, 0.85, localT) * 0.58 + Math.sin(localT * Math.PI * 5) * 0.08
        countLabel = '\\0 STOP!'
        badgeBorder = '#ef4444'
      } else {
        activeIdx = 4
        celebrate = Math.abs(Math.sin(localT * Math.PI * 4)) * 0.28
        elasticStretch = 1.0 + Math.sin(elapsed * 10) * 0.14
        countLabel = 'return 4!'
        badgeBorder = '#fbbf24'
      }

      st.countBadge.setText(countLabel, badgeBorder, phaseIdx === 3 ? '#450a0a' : '#052e16')
      st.countBadge.sprite.position.y = 1.88 + (elasticStretch - 1) * 0.45 + Math.sin(elapsed * 5) * 0.06
      const badgeScale = phaseIdx === 4 ? 1.18 + Math.sin(elapsed * 9) * 0.08 : 0.96
      st.countBadge.sprite.scale.set(0.88 * badgeScale, 0.34 * badgeScale, 1)

      st.tiles.forEach((t, idx) => {
        const isCurrent = idx === activeIdx && phaseIdx < 4
        const isCounted =
          (phaseIdx === 1 && idx <= activeIdx) ||
          (phaseIdx === 2 && idx <= activeIdx) ||
          (phaseIdx >= 3 && idx < 4)
        const lift = isCurrent
          ? 0.22 + Math.sin(elapsed * 9) * 0.06
          : phaseIdx === 4 && idx < 4
          ? 0.12 + Math.sin(elapsed * 6 + idx * 0.7) * 0.05
          : Math.sin(elapsed * 2.5 + idx * 0.6) * 0.03
        t.tileGroup.position.y = t.baseTileY + lift
        t.tileGroup.rotation.y = isCurrent ? Math.sin(elapsed * 7) * 0.22 : 0
        t.setGlow(isCurrent ? 0.88 : isCounted ? 0.44 : 0.15)
        t.setHalo(isCurrent ? 0.8 : isCounted ? 0.38 : 0.14)
      })

      const targetTile = st.tiles[Math.min(activeIdx, 4)]

      if (rig.loaded) {
        const bounce = beamActive ? Math.abs(Math.sin(localT * Math.PI * 2)) * 0.12 : Math.abs(Math.sin(elapsed * 3)) * 0.04
        applyBreathing(rig, elapsed, { yOffset: bounce + celebrate, stretchY: elasticStretch, amp: 0.04 })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (activeIdx - 2) * 0.18
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 3.8) * 0.12
        }
        if (rig.armR) {
          rig.armR.rotation.z = rig.rest.armRRot.z + (beamActive ? 0.75 + Math.sin(elapsed * 12) * 0.1 : celebrate > 0 ? 1.15 : 0.18)
          rig.armR.rotation.x = rig.rest.armRRot.x - (beamActive ? 0.42 : 0)
          if (group) {
            rig.armR.getWorldPosition(st.armLocal)
            group.worldToLocal(st.armLocal)
          } else {
            st.armLocal.set(0.35, 0.82, 0.28)
          }
        } else {
          st.armLocal.set(0.35, 0.82, 0.28)
        }
        if (rig.armL) {
          rig.armL.rotation.z = rig.rest.armLRot.z - (celebrate > 0 ? 1.05 : 0.22 * Math.sin(elapsed * 4.2))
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
        st.beam.setEndpoints(st.armLocal, st.targetLocal, 0.94, beamCol)
        st.orb.visible = true
        st.orb.position.copy(st.targetLocal)
        st.orb.material.color.setHex(beamCol)
        st.orb.scale.setScalar(0.95 + Math.sin(elapsed * 14) * 0.3)
      } else {
        st.beam.setEndpoints(st.armLocal, st.armLocal, 0)
        st.orb.visible = false
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx === 4 || (phaseIdx === 3 && i < 8) || (beamActive && i < 4)
        if (!sp.visible) return
        const ang = elapsed * 3.4 + sp.userData.seed
        const rad = phaseIdx === 4 ? 0.48 + (i % 3) * 0.2 : 0.28
        sp.position.set(
          targetTile.group.position.x + Math.cos(ang) * rad,
          0.65 + Math.sin(elapsed * 5 + i) * 0.3,
          0.96 + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 4
      })
    },
  }

  /* ── 2. ft_swap · Sapo Mago + 3 Vasos de Cristal con Vertido Parabólico en el Fregadero ── */
  animators.ft_swap = {
    setup() {
      const worldGroup = new THREE.Group()
      roomParent.add(worldGroup)

      const vesselA = createGlassVessel('*a', '42', '#0ea5e9', -2.68, 1.0, -3.14, 0.54)
      const vesselTmp = createGlassVessel('tmp', '∅', '#8b5cf6', -2.18, 1.0, -3.14, 0.54)
      const vesselB = createGlassVessel('*b', '7', '#f59e0b', -1.68, 1.0, -3.14, 0.54)
      worldGroup.add(vesselA.root, vesselTmp.root, vesselB.root)

      const streamMat = new THREE.MeshPhysicalMaterial({
        color: COLOR_CYAN.clone(),
        emissive: COLOR_CYAN_EMISSIVE.clone(),
        emissiveIntensity: 0.65,
        roughness: 0.08,
        transparent: true,
        opacity: 0.94,
        clearcoat: 1.0,
      })
      const streamMesh = new THREE.Mesh(new THREE.BufferGeometry(), streamMat)
      streamMesh.visible = false
      streamMesh.renderOrder = 5
      worldGroup.add(streamMesh)

      const streamLight = new THREE.PointLight(0x38bdf8, 0, 3.6, 1.8)
      worldGroup.add(streamLight)

      const dropletGeo = new THREE.SphereGeometry(0.028, 8, 8)
      const dropletMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: COLOR_CYAN_EMISSIVE.clone(),
        emissiveIntensity: 0.95,
        roughness: 0.1,
      })
      const droplets = Array.from({ length: 24 }, () => {
        const m = new THREE.Mesh(dropletGeo, dropletMat)
        m.visible = false
        worldGroup.add(m)
        return m
      })

      const sparkGeo = new THREE.OctahedronGeometry(0.028, 0)
      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.94 })
      const sparks = Array.from({ length: 18 }, (_, idx) => {
        const m = new THREE.Mesh(sparkGeo, sparkMat)
        m.visible = false
        m.userData = { seed: idx * 1.37 }
        worldGroup.add(m)
        return m
      })

      const dripMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 10, 10),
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
        st.curveMid.y = Math.max(start.y, end.y) + 0.62 + Math.sin(elapsed * 5.2) * 0.04
        st.curveMid.z += 0.07

        const curve = new THREE.QuadraticBezierCurve3(start, st.curveMid, end)
        const fade = Math.min(smoothstep(0.04, 0.18, progress), 1 - smoothstep(0.84, 0.96, progress))
        const radius = 0.038 * fade + Math.sin(elapsed * 12) * 0.004

        st.streamMesh.geometry.dispose()
        st.streamMesh.geometry = new THREE.TubeGeometry(curve, 22, Math.max(0.01, radius), 10, false)
        st.streamMat.color.copy(color)
        st.streamMat.emissive.copy(emissiveColor)
        st.streamMat.opacity = 0.94 * fade
        st.streamMesh.visible = true

        st.streamLight.position.copy(st.curveMid)
        st.streamLight.color.copy(emissiveColor)
        st.streamLight.intensity = 1.65 * fade

        st.dropletMat.emissive.copy(emissiveColor)
        const count = st.droplets.length
        for (let idx = 0; idx < count; idx++) {
          const d = st.droplets[idx]
          const u = (elapsed * 1.55 + idx / count) % 1
          const pt = curve.getPoint(u)
          const jitter = Math.sin(elapsed * 8 + idx * 2.1) * 0.032
          d.position.set(pt.x + jitter, pt.y + Math.cos(elapsed * 7 + idx) * 0.028, pt.z + jitter * 0.6)
          d.scale.setScalar(Math.max(0.01, (0.6 + 0.7 * Math.sin(u * Math.PI)) * fade))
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
        frogHeadYaw = Math.sin(elapsed * 2.4) * 0.24
        wandWave = Math.sin(elapsed * 3.5) * 0.25
      } else if (phaseIdx === 1) {
        aLevel = 0.88 * (1 - transferP)
        tmpLevel = 0.88 * transferP
        tmpSplash = Math.sin(transferP * Math.PI)
        aLift = Math.sin(localT * Math.PI) * 0.4
        aTilt = -Math.sin(localT * Math.PI) * 0.28
        st.vesselA.updateLabel(transferP > 0.75 ? '∅' : '42', '#0ea5e9')
        st.vesselTmp.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        st.vesselB.updateLabel('7', '#f59e0b')
        updatePourStream(st.vesselA, st.vesselTmp, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
        frogHeadYaw = 0.04 + transferP * 0.24
        wandWave = Math.sin(localT * Math.PI * 2) * 0.5
      } else if (phaseIdx === 2) {
        aLevel = 0.88 * transferP
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        aSplash = Math.sin(transferP * Math.PI)
        tmpLevel = 0.88
        bLevel = 0.88 * (1 - transferP)
        bLift = Math.sin(localT * Math.PI) * 0.42
        bTilt = Math.sin(localT * Math.PI) * 0.28
        st.vesselA.updateLabel(transferP > 0.2 ? '7' : '∅', '#f59e0b')
        st.vesselTmp.updateLabel('42', '#0ea5e9')
        st.vesselB.updateLabel(transferP > 0.75 ? '∅' : '7', '#f59e0b')
        updatePourStream(st.vesselB, st.vesselA, localT, COLOR_AMBER, COLOR_AMBER_EMISSIVE)
        frogHeadYaw = 0.34 - transferP * 0.32
        wandWave = -Math.sin(localT * Math.PI * 2) * 0.54
      } else if (phaseIdx === 3) {
        aLevel = 0.88
        aCol = COLOR_AMBER
        aEm = COLOR_AMBER_EMISSIVE
        tmpLevel = 0.88 * (1 - transferP)
        bLevel = 0.88 * transferP
        bCol = COLOR_CYAN
        bEm = COLOR_CYAN_EMISSIVE
        bSplash = Math.sin(transferP * Math.PI)
        tmpLift = Math.sin(localT * Math.PI) * 0.4
        tmpTilt = -Math.sin(localT * Math.PI) * 0.28
        st.vesselA.updateLabel('7', '#f59e0b')
        st.vesselTmp.updateLabel(transferP > 0.75 ? '∅' : '42', '#8b5cf6')
        st.vesselB.updateLabel(transferP > 0.2 ? '42' : '∅', '#0ea5e9')
        updatePourStream(st.vesselTmp, st.vesselB, localT, COLOR_CYAN, COLOR_CYAN_EMISSIVE)
        frogHeadYaw = 0.16 + transferP * 0.26
        wandWave = Math.sin(localT * Math.PI * 2) * 0.5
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
        celebrateBounce = Math.abs(Math.sin(localT * Math.PI * 4)) * 0.28
        frogHeadYaw = Math.sin(elapsed * 5) * 0.22
        wandWave = Math.sin(elapsed * 9) * 0.58
      }

      st.vesselA.vesselGroup.position.y = 0.055 + aLift
      st.vesselA.vesselGroup.rotation.z = aTilt
      st.vesselTmp.vesselGroup.position.y = 0.055 + tmpLift
      st.vesselTmp.vesselGroup.rotation.z = tmpTilt
      st.vesselB.vesselGroup.position.y = 0.055 + bLift
      st.vesselB.vesselGroup.rotation.z = bTilt

      st.vesselA.haloMat.opacity = phaseIdx === 1 || phaseIdx === 2 || phaseIdx === 4 ? 0.52 : 0.2
      st.vesselTmp.haloMat.opacity = phaseIdx === 1 || phaseIdx === 3 ? 0.6 : 0.2
      st.vesselB.haloMat.opacity = phaseIdx === 2 || phaseIdx === 3 || phaseIdx === 4 ? 0.52 : 0.2

      st.vesselA.setLiquid(aLevel, aCol, aEm, aSplash, elapsed)
      st.vesselTmp.setLiquid(tmpLevel, tmpCol, tmpEm, tmpSplash, elapsed)
      st.vesselB.setLiquid(bLevel, bCol, bEm, bSplash, elapsed)

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { yOffset: celebrateBounce, amp: 0.035 })
        if (rig.head) {
          const targetY = rig.rest.headRot.y + frogHeadYaw
          rig.head.rotation.y += (targetY - rig.head.rotation.y) * 0.14
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 2.4) * 0.07
        }
        const blinkCycle = elapsed % 3.4
        const blinkAmt = blinkCycle > 3.22 ? Math.sin(((blinkCycle - 3.22) / 0.18) * Math.PI) : 0
        ;(rig.eyelids || []).forEach((lid, i) => {
          lid.rotation.x = (rig.rest.lidX?.[i] ?? -0.82) + blinkAmt * 1.18
        })
        if (rig.armR) {
          rig.armR.rotation.x =
            rig.rest.armRRot.x - 0.12 + wandWave * 0.72 + (phaseIdx === 4 ? -0.5 : 0)
          rig.armR.rotation.z =
            rig.rest.armRRot.z + Math.cos(elapsed * 3.4) * 0.18 + (phaseIdx === 4 ? 0.3 : 0)
        }
        if (rig.armL) {
          rig.armL.rotation.x =
            rig.rest.armLRot.x - 0.08 - wandWave * 0.42 + (phaseIdx === 4 ? -0.5 : 0)
        }
        if (rig.wandStar) {
          rig.wandStar.rotation.y = elapsed * 3.2
          if (rig.wandLight) {
            rig.wandLight.intensity = phaseIdx >= 1 && phaseIdx <= 3 ? 1.8 : 1.0
          }
          rig.wandStar.getWorldPosition(st.wandTipWorld)
          st.worldGroup.worldToLocal(st.wandTipWorld)
          st.sparks.forEach((sp, idx) => {
            sp.visible = true
            const seed = sp.userData.seed
            const radius = phaseIdx === 4 ? 0.3 + ((elapsed * 0.55 + idx * 0.09) % 0.52) : 0.15 + (idx % 4) * 0.045
            const ang = elapsed * (2.6 + (idx % 3) * 0.65) + seed
            sp.position.set(
              st.wandTipWorld.x + Math.cos(ang) * radius,
              st.wandTipWorld.y + Math.sin(elapsed * 3.2 + seed) * (phaseIdx === 4 ? 0.36 : 0.16),
              st.wandTipWorld.z + Math.sin(ang) * radius
            )
            sp.scale.setScalar(0.58 + 0.56 * Math.sin(elapsed * 5.5 + seed))
            sp.rotation.y = elapsed * 3.5
          })
        }
      }
    },
  }

  /* ── 3. ft_putstr · La Tele que grita letras '4', '2', '!' con ondas expansivas ── */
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
        new THREE.BoxGeometry(1.66, 0.028, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      )
      neon.position.set(0.0, 0.09, 0.96)
      group.add(neon)

      const chars = ['4', '2', '!']
      const colors = ['#38bdf8', '#818cf8', '#f59e0b']
      const targetsX = [-0.52, 0.0, 0.52]
      const tiles = chars.map((ch, idx) => {
        const t = createCharTile(ch, {
          bg: '#0f172a',
          border: colors[idx],
          fg: '#ffffff',
          scale: 0.92,
          halo: true,
        })
        t.group.position.set(targetsX[idx], 0.08, 0.82)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const waves = Array.from({ length: 4 }, (_, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 10, 28), mat)
        mesh.position.set(0, 0.72, 0.45)
        mesh.userData = { offset: idx / 4 }
        group.add(mesh)
        return { mesh, mat }
      })

      const shoutBadge = createFloatingActionBadge('write(1)', {
        bg: '#0c4a6e',
        border: '#38bdf8',
        fg: '#e0f2fe',
        scale: [0.9, 0.32],
      })
      shoutBadge.sprite.position.set(0, 1.55, 0.45)
      group.add(shoutBadge.sprite)

      return { tiles, waves, targetsX, shoutBadge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const firing = phaseIdx >= 1 && phaseIdx <= 3
      const shoutTexts = ['write(1)', 'GRITA "4"!', 'GRITA "2"!', 'GRITA "!"!', 'stdout: 42!']
      st.shoutBadge.setText(
        shoutTexts[Math.min(phaseIdx, 4)],
        phaseIdx === 3 ? '#f59e0b' : phaseIdx === 4 ? '#34d399' : '#38bdf8'
      )
      st.shoutBadge.sprite.position.y = 1.48 + Math.sin(elapsed * (firing ? 9 : 3)) * 0.08
      const bSc = firing ? 1.08 + Math.sin(elapsed * 12) * 0.1 : 0.92
      st.shoutBadge.sprite.scale.set(0.92 * bSc, 0.34 * bSc, 1)

      if (rig.loaded) {
        const pulse = firing ? Math.sin(localT * Math.PI) * 0.16 : Math.abs(Math.sin(elapsed * 2.8)) * 0.04
        applyBreathing(rig, elapsed, {
          amp: 0.03 + pulse * 0.45,
          speed: firing ? 11 : 3.2,
          yOffset: pulse,
          stretchY: firing ? 1.08 + Math.sin(elapsed * 14) * 0.08 : 1.0,
        })
        if (rig.head) {
          rig.head.rotation.z =
            rig.rest.headRot.z + Math.sin(elapsed * (firing ? 13 : 3.5)) * (firing ? 0.22 : 0.06)
          rig.head.rotation.y =
            rig.rest.headRot.y + (firing ? Math.sin(elapsed * 6) * 0.22 : Math.sin(elapsed * 2) * 0.12)
        }
      }

      st.waves.forEach((w) => {
        const u = (elapsed * (firing ? 1.65 : 0.75) + w.mesh.userData.offset) % 1
        w.mesh.position.set(0, 0.72, lerp(0.45, 1.15, u))
        w.mesh.scale.setScalar(0.55 + u * 1.6)
        w.mat.opacity = (1 - u) * (firing ? 0.88 : 0.28)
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
          const p = smoothstep(0.06, 0.78, localT)
          t.group.position.set(
            lerp(0, st.targetsX[idx], p),
            lerp(0.66, 0.08, p) + Math.sin(p * Math.PI) * 0.55,
            lerp(0.44, 0.82, p)
          )
          t.tileGroup.rotation.y = (1 - p) * Math.PI * 2
          t.setGlow(0.88)
          t.setHalo(p * 0.75)
        } else {
          t.group.position.set(st.targetsX[idx], 0.08, 0.82)
          t.tileGroup.position.y = t.baseTileY + Math.sin(elapsed * 5 + idx) * 0.06
          t.tileGroup.rotation.y = Math.sin(elapsed * 2 + idx) * 0.14
          t.setGlow(phaseIdx === 4 ? 0.65 : 0.34)
          t.setHalo(0.46)
        }
      })
    },
  }

  /* ── 4. ft_strcpy · Fotocopiadora Violeta escaneando y clonando "Cafe\0" ── */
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
          scale: 0.7,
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
          scale: 0.72,
          halo: true,
        })
        t.group.position.set(xs[i], 0.05, 0.88)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const laserBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 1.12, 0.56),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.42 })
      )
      laserBar.position.set(xs[0], 0.65, 0.65)
      laserBar.visible = false
      group.add(laserBar)

      const beam = createEnergyBeam(0x22d3ee, 0.03)
      group.add(beam.mesh)

      const sparks = createSparkPool(group, 12, 0xc084fc, 0.038)
      return { xs, srcTiles, destTiles, laserBar, beam, sparks, pA: new THREE.Vector3(), pB: new THREE.Vector3() }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let copiedCount = 0
      let scanIdx = -1
      let scanSubT = 0

      if (phaseIdx === 1) {
        scanIdx = localT < 0.5 ? 0 : 1
        scanSubT = localT < 0.5 ? localT * 2 : (localT - 0.5) * 2
        copiedCount = scanIdx + (scanSubT > 0.3 ? 1 : 0)
      } else if (phaseIdx === 2) {
        scanIdx = localT < 0.5 ? 2 : 3
        scanSubT = localT < 0.5 ? localT * 2 : (localT - 0.5) * 2
        copiedCount = scanIdx + (scanSubT > 0.3 ? 1 : 0)
      } else if (phaseIdx === 3) {
        scanIdx = 4
        scanSubT = localT
        copiedCount = scanSubT > 0.28 ? 5 : 4
      } else if (phaseIdx === 4) {
        copiedCount = 5
      }

      if (rig.loaded) {
        const chompBounce = scanIdx >= 0 ? Math.abs(Math.sin(elapsed * 9)) * 0.07 : 0.02
        applyBreathing(rig, elapsed, { amp: 0.032, yOffset: chompBounce })
        if (rig.head) {
          const openAmt = scanIdx >= 0 ? 0.55 + Math.sin(elapsed * 9) * 0.18 : phaseIdx === 4 ? 0.25 : 0.1 + Math.sin(elapsed * 3) * 0.06
          rig.head.rotation.x = rig.rest.headRot.x - openAmt
        }
      }

      st.srcTiles.forEach((t, i) => {
        t.tileGroup.position.y = t.baseTileY + Math.sin(elapsed * 3 + i) * 0.04 + (i === scanIdx ? 0.1 : 0)
        t.setGlow(i === scanIdx ? 0.9 : 0.24)
      })

      st.destTiles.forEach((t, i) => {
        if (i >= copiedCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        if (i === scanIdx) {
          const drop = smoothstep(0.25, 0.88, scanSubT)
          t.group.position.set(st.xs[i], lerp(1.12, 0.05, drop) + Math.sin(drop * Math.PI) * 0.2, lerp(0.46, 0.88, drop))
          t.tileGroup.scale.setScalar(0.72 * (0.5 + 0.5 * drop))
          t.tileGroup.rotation.y = (1 - drop) * Math.PI
          t.setGlow(0.88)
          t.setHalo(0.76)
        } else {
          t.group.position.set(st.xs[i], 0.05, 0.88)
          t.tileGroup.scale.setScalar(0.72)
          t.tileGroup.rotation.y = 0
          t.setGlow(phaseIdx === 4 ? 0.6 : 0.3)
          t.setHalo(phaseIdx === 4 ? 0.56 : 0.3)
        }
      })

      if (scanIdx >= 0) {
        const sx = st.xs[scanIdx]
        const col = scanIdx === 4 ? 0xef4444 : 0x22d3ee
        st.laserBar.visible = true
        st.laserBar.position.x = sx
        st.laserBar.material.color.setHex(col)
        st.pA.set(sx, 1.32, 0.42)
        st.pB.set(sx, 0.2, 0.88)
        st.beam.setEndpoints(st.pA, st.pB, 0.94, col)
      } else {
        st.laserBar.visible = false
        st.beam.setEndpoints(st.pA, st.pA, 0)
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = scanIdx >= 0 || phaseIdx === 4
        if (!sp.visible) return
        const ang = elapsed * 5 + sp.userData.seed
        const rad = 0.22 + (i % 3) * 0.09
        const cx = scanIdx >= 0 ? st.xs[scanIdx] : 0
        sp.position.set(
          cx + Math.cos(ang) * rad,
          0.35 + ((elapsed * 1.4 + i * 0.15) % 0.82),
          0.8 + Math.sin(ang) * rad
        )
        sp.rotation.x = elapsed * 5
      })
    },
  }

  /* ── 5. fizzbuzz · Microondas Terracota temblando y explotando FIZZ / BUZZ / FIZZBUZZ! ── */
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
          scale: 0.78,
          halo: true,
          subtext: sp.sub,
        })
        t.group.position.set(-0.57 + i * 0.38, 0.04, 0.86)
        group.add(t.group)
        return t
      })

      const burstBadge = createFloatingActionBadge('FIZZBUZZ!', {
        bg: '#450a0a',
        border: '#f59e0b',
        fg: '#fef08a',
        scale: [1.05, 0.36],
      })
      burstBadge.sprite.position.set(0, 1.55, 0.35)
      group.add(burstBadge.sprite)

      const orbGeo = new THREE.SphereGeometry(0.068, 10, 10)
      const orbs = Array.from({ length: 16 }, (_, i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x10b981,
          emissiveIntensity: 0.98,
          roughness: 0.14,
        })
        const m = new THREE.Mesh(orbGeo, mat)
        m.visible = false
        m.userData = {
          theta: (i / 16) * Math.PI * 2,
          speed: 0.78 + (i % 4) * 0.25,
        }
        group.add(m)
        return { mesh: m, mat }
      })

      return { tiles, orbs, burstBadge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const burstColor =
        phaseIdx === 1 ? 0x10b981 : phaseIdx === 2 ? 0xf59e0b : phaseIdx === 3 ? 0xd9614a : 0xfbbf24
      const burstActive = phaseIdx >= 1

      if (phaseIdx === 0) {
        st.tiles[0].setChar(localT < 0.5 ? '1' : '2', { border: '#94a3b8', subtext: 'num' })
      }

      const labels = ['1, 2...', 'FIZZ! (%3)', 'BUZZ! (%5)', 'FIZZBUZZ!', '1..100 OK']
      const borders = ['#94a3b8', '#10b981', '#f59e0b', '#ef4444', '#fbbf24']
      const idxLbl = Math.min(phaseIdx, 4)
      st.burstBadge.setText(labels[idxLbl], borders[idxLbl], phaseIdx === 3 ? '#7f1d1d' : '#18181b')
      const pop = burstActive ? 1.08 + Math.sin(elapsed * 12) * 0.14 : 0.86
      st.burstBadge.sprite.scale.set(1.06 * pop, 0.36 * pop, 1)
      st.burstBadge.sprite.position.y = 1.48 + (phaseIdx === 3 ? Math.abs(Math.sin(elapsed * 10)) * 0.25 : Math.sin(elapsed * 4) * 0.06)

      st.tiles.forEach((t, i) => {
        const active = i === phaseIdx || (phaseIdx === 4 && i === 3)
        t.tileGroup.position.y = t.baseTileY + (active ? 0.28 + Math.sin(elapsed * 9) * 0.08 : 0)
        t.tileGroup.rotation.z = active ? Math.sin(elapsed * 10) * 0.14 : 0
        t.setGlow(active ? 0.92 : 0.2)
        t.setHalo(active ? 0.8 : 0.16)
      })

      if (rig.loaded) {
        const rattle =
          phaseIdx === 3
            ? Math.sin(elapsed * 34) * 0.06
            : burstActive
            ? Math.sin(elapsed * 22) * 0.028
            : Math.sin(elapsed * 6) * 0.008
        const hop = phaseIdx === 3 ? Math.abs(Math.sin(elapsed * 12)) * 0.16 : Math.abs(rattle) * 1.4
        applyBreathing(rig, elapsed, { xOffset: rattle, yOffset: hop, amp: burstActive ? 0.06 : 0.03 })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 11) * (burstActive ? 0.14 : 0.04)
        }
        if (rig.extra?.mwDial) {
          rig.extra.mwDial.rotation.z = elapsed * (phaseIdx === 3 ? 9 : 3.2)
        }
        if (rig.extra?.mwGlass?.material?.emissive) {
          rig.extra.mwGlass.material.emissive.setHex(phaseIdx === 0 ? 0x38bdf8 : burstColor)
          rig.extra.mwGlass.material.emissiveIntensity = burstActive
            ? 1.15 + Math.sin(elapsed * 14) * 0.4
            : 0.4
        }
      }

      st.orbs.forEach((o, idx) => {
        if (!burstActive) {
          o.mesh.visible = false
          return
        }
        const cycle = (localT * 1.45 + (idx % 3) * 0.12) % 1
        const r = cycle * (phaseIdx === 3 ? 1.18 : 0.82) * o.mesh.userData.speed
        const y = 0.75 + Math.sin(cycle * Math.PI) * (phaseIdx === 3 ? 1.12 : 0.72)
        o.mesh.visible = true
        o.mesh.position.set(
          Math.cos(o.mesh.userData.theta + elapsed * 1.9) * r,
          y,
          0.65 + Math.sin(o.mesh.userData.theta + elapsed * 1.9) * r * 0.65
        )
        o.mesh.scale.setScalar(Math.max(0.01, (1 - cycle) * (phaseIdx === 3 ? 1.45 : 1.05)))
        const cHex = phaseIdx === 3 && idx % 2 === 0 ? 0xfbbf24 : burstColor
        o.mat.color.setHex(cHex)
        o.mat.emissive.setHex(cHex)
      })
    },
  }

  /* ── 6. first_word · Cuchillo de Chef saltando espacios y guillotina en el corte ── */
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
          scale: 0.66,
          halo: true,
        })
        t.group.position.set(xs[idx], 0.11, 0.08)
        group.add(t.group)
        return t
      })

      const chopBarrier = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.62, 0.72),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0 })
      )
      chopBarrier.position.set(xs[4], 0.36, 0.08)
      group.add(chopBarrier)

      const sparks = createSparkPool(group, 14, 0xfbbf24, 0.04)
      return { xs, tiles, chopBarrier, sparks, boardSynced: false, boardZ: 0.08, boardTopY: 0.11 }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      if (rig.loaded && !st.boardSynced && rig.extra?.cutBoard && group) {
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
          st.chopBarrier.position.set(st.xs[4], st.boardTopY + 0.3, st.boardZ)
        }
      }

      let knifeDx = -0.2
      let knifeDy = 0.08
      let knifeTilt = 0
      let sparkOriginX = st.xs[2]
      let sparkActive = false

      if (phaseIdx === 0) {
        knifeDx = Math.sin(elapsed * 3) * 0.08
        knifeDy = 0.12 + Math.abs(Math.sin(elapsed * 4.5)) * 0.14
        knifeTilt = Math.sin(elapsed * 4.5) * 0.15
      } else if (phaseIdx === 1) {
        knifeDx = lerp(0.15, 0.75, localT)
        knifeDy = 0.2 + Math.abs(Math.sin(localT * Math.PI * 2)) * 0.48
        knifeTilt = -0.32
      } else if (phaseIdx === 2) {
        knifeDx = lerp(0.75, 1.25, localT)
        knifeDy = 0.28 + Math.sin(localT * Math.PI * 3) * 0.16
        knifeTilt = 0.12
        sparkOriginX = lerp(st.xs[2], st.xs[3], localT)
        sparkActive = true
      } else if (phaseIdx === 3) {
        const chop = smoothstep(0.12, 0.42, localT)
        knifeDx = 1.55
        knifeDy = lerp(0.62, -0.16, chop)
        knifeTilt = lerp(-0.48, 0.46, chop)
        sparkOriginX = st.xs[4]
        sparkActive = localT > 0.28
      } else {
        knifeDx = 1.55
        knifeDy = 0.12 + Math.sin(elapsed * 5) * 0.08
        knifeTilt = 0.18
      }

      if (rig.loaded && rig.body) {
        const tx = rig.rest.bodyPos.x + knifeDx
        const ty = rig.rest.bodyPos.y + knifeDy
        rig.body.position.x += (tx - rig.body.position.x) * 0.18
        rig.body.position.y += (ty - rig.body.position.y) * 0.22
        rig.body.rotation.z += (rig.rest.bodyRot.z + knifeTilt - rig.body.rotation.z) * 0.2
      }

      st.tiles.forEach((t, i) => {
        const isWord = i === 2 || i === 3
        const lit =
          (phaseIdx === 2 && ((i === 2 && localT > 0.05) || (i === 3 && localT > 0.5))) ||
          (phaseIdx >= 3 && isWord)
        t.tileGroup.position.y = t.baseTileY + (lit ? 0.14 + Math.sin(elapsed * 7 + i) * 0.04 : 0)
        t.setGlow(
          lit ? 0.9 : i === 4 && phaseIdx >= 3 ? 0.65 : 0.14,
          i === 4 && phaseIdx >= 3 ? '#ef4444' : undefined
        )
        t.setHalo(lit ? 0.78 : 0.14)
        // La palabra descartada ('!') sale despedida tras el corte
        if (i === 5) {
          const kicked = phaseIdx >= 3 ? (phaseIdx === 3 ? smoothstep(0.35, 0.9, localT) : 1) : 0
          t.group.position.x = st.xs[5] + kicked * 0.42
          t.tileGroup.rotation.z = -kicked * 1.1
          t.tileGroup.scale.setScalar(0.66 * (1 - kicked * 0.35))
        }
      })

      st.chopBarrier.material.opacity = phaseIdx >= 3 ? 0.7 + Math.sin(elapsed * 10) * 0.18 : 0

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkActive
        if (!sparkActive) return
        const ang = elapsed * 6 + sp.userData.seed
        const rad = 0.18 + (i % 4) * 0.08
        sp.position.set(
          sparkOriginX + Math.cos(ang) * rad,
          st.boardTopY + 0.28 + Math.abs(Math.sin(elapsed * 7 + i)) * 0.42,
          st.boardZ + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 5
      })
      st.sparks.mat.color.setHex(phaseIdx === 3 ? 0xef4444 : 0xfbbf24)
    },
  }

  /* ── 7. rev_print · Reverendo Moonwalk caminando hacia atrás y soltando "A M O R" ── */
  animators.rev_print = {
    setup(group) {
      const xs = [-0.66, -0.22, 0.22, 0.66]
      const revChars = ['A', 'M', 'O', 'R']
      const outTiles = revChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#451a03',
          border: '#fbbf24',
          fg: '#fef3c7',
          scale: 0.82,
          halo: true,
        })
        t.group.position.set(xs[i], 0.02, 0.92)
        t.group.visible = false
        group.add(t.group)
        return t
      })

      const revBadge = createFloatingActionBadge('← i--', {
        bg: '#451a03',
        border: '#fbbf24',
        fg: '#fef3c7',
        scale: [0.85, 0.3],
      })
      revBadge.sprite.position.set(0, 1.55, 0.35)
      group.add(revBadge.sprite)

      const sparks = createSparkPool(group, 14, 0xfbbf24, 0.04)
      return { xs, outTiles, revBadge, sparks }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let dx = 0
      let moonwalking = false
      let outCount = 0

      if (phaseIdx === 0) {
        dx = lerp(0, 1.35, localT)
        st.revBadge.setText('i++ al final →', '#94a3b8')
      } else if (phaseIdx === 1) {
        moonwalking = true
        dx = lerp(1.35, 0.9, localT)
        outCount = localT > 0.25 ? 1 : 0
        st.revBadge.setText('← MOONWALK i--', '#fbbf24')
      } else if (phaseIdx === 2) {
        moonwalking = true
        dx = lerp(0.9, 0.25, localT)
        outCount = localT < 0.5 ? 2 : 3
        st.revBadge.setText('← A · M · O', '#fbbf24')
      } else if (phaseIdx === 3) {
        moonwalking = true
        dx = lerp(0.25, 0, localT)
        outCount = 4
        st.revBadge.setText('← AMOR!', '#34d399')
      } else {
        dx = 0
        outCount = 4
        st.revBadge.setText('ROMA → AMOR', '#34d399')
      }

      st.revBadge.sprite.position.y = 1.5 + Math.sin(elapsed * 5) * 0.06

      if (rig.loaded) {
        const stride = Math.sin(elapsed * (moonwalking ? 12 : 8))
        const lift = Math.abs(stride) * 0.1
        applyBreathing(rig, elapsed, { xOffset: dx, yOffset: lift, amp: 0.04 })
        if (rig.body) {
          rig.body.rotation.y =
            rig.rest.bodyRot.y + (moonwalking ? 0.65 : phaseIdx === 0 ? 0.35 : Math.sin(elapsed * 3) * 0.2)
          rig.body.rotation.z = moonwalking ? -0.18 + Math.sin(elapsed * 6) * 0.05 : 0
        }
        if (rig.armL) rig.armL.rotation.x = rig.rest.armLRot.x + stride * 0.72
        if (rig.armR) rig.armR.rotation.x = rig.rest.armRRot.x - stride * 0.72
      }

      st.outTiles.forEach((t, i) => {
        if (i >= outCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        t.tileGroup.position.y =
          t.baseTileY + (phaseIdx === 4 ? 0.14 + Math.sin(elapsed * 6 + i) * 0.06 : 0.06)
        t.tileGroup.rotation.y = phaseIdx === 4 ? Math.sin(elapsed * 4 + i) * 0.2 : 0
        t.setGlow(phaseIdx === 4 ? 0.8 : 0.5)
        t.setHalo(0.68)
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = moonwalking || phaseIdx === 4
        if (!sp.visible) return
        const ang = elapsed * 4.2 + sp.userData.seed
        sp.position.set(
          Math.cos(ang) * 0.62,
          0.38 + Math.abs(Math.sin(elapsed * 5 + i)) * 0.52,
          0.72 + Math.sin(ang) * 0.38
        )
        sp.rotation.y = elapsed * 5
      })
    },
  }

  /* ── 8. rotone · Ratón Teletransportador saltando +1 y lanzando 'z' al Portal → 'a' ── */
  animators.rotone = {
    setup(group) {
      const xs = [-0.66, -0.22, 0.22, 0.66]
      const initChars = ['a', 'b', 'y', 'z']
      const tiles = initChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#1e1b4b',
          border: i === 3 ? '#a855f7' : '#38bdf8',
          fg: '#ffffff',
          scale: 0.76,
          halo: true,
        })
        t.group.position.set(xs[i], 0.02, 0.92)
        group.add(t.group)
        return t
      })

      const vortexMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), vortexMat)
      vortex.position.set(1.05, 0.72, 0.15)
      group.add(vortex)

      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.032, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.85 })
      )
      outerRing.position.copy(vortex.position)
      group.add(outerRing)

      const portalTile = createCharTile('z', {
        bg: '#3b0764',
        border: '#c084fc',
        fg: '#ffffff',
        scale: 0.72,
        halo: false,
      })
      portalTile.group.visible = false
      group.add(portalTile.group)

      const sparks = createSparkPool(group, 14, 0xc084fc, 0.038)
      return {
        xs,
        tiles,
        vortex,
        vortexMat,
        outerRing,
        portalTile,
        sparks,
        portalPos: new THREE.Vector3(1.05, 0.72, 0.15),
        portalSynced: false,
      }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      if (rig.loaded && !st.portalSynced && rig.extra?.portalRing && group) {
        st.portalSynced = true
        const b = getLocalBoundsInGroup(rig.extra.portalRing, group)
        if (!b.isEmpty()) {
          b.getCenter(st.portalPos)
          st.vortex.position.copy(st.portalPos)
          st.outerRing.position.copy(st.portalPos)
        }
      }

      let mouseDx = 0
      let mouseHop = Math.abs(Math.sin(elapsed * 4.2)) * 0.1
      if (phaseIdx === 1) {
        mouseDx = lerp(0.1, 0.65, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.34
      } else if (phaseIdx === 2) {
        mouseDx = lerp(0.65, 1.0, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.32
      } else if (phaseIdx === 3) {
        mouseDx = lerp(1.0, 1.25, smoothstep(0, 0.4, localT))
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.24
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { xOffset: mouseDx, yOffset: mouseHop, amp: 0.045 })
        if (rig.head) {
          rig.head.rotation.y =
            rig.rest.headRot.y + (phaseIdx === 3 ? 0.45 : Math.sin(elapsed * 4) * 0.2)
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
        border: phaseIdx >= 4 || (phaseIdx === 3 && localT > 0.82) ? '#34d399' : '#a855f7',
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
            lerp(0.24, py, u) + Math.sin(u * Math.PI) * 0.42,
            lerp(0.92, pz, u)
          )
        } else {
          const u = (p - 0.5) * 2
          st.portalTile.setChar('a', { border: '#34d399' })
          st.portalTile.group.position.set(
            lerp(px, st.xs[3], u),
            lerp(py, 0.24, u) + Math.sin(u * Math.PI) * 0.46,
            lerp(pz, 0.92, u)
          )
        }
        st.portalTile.tileGroup.rotation.y = elapsed * 8
        st.tiles[3].tileGroup.visible = p > 0.86
      } else {
        st.portalTile.group.visible = false
        st.tiles[3].tileGroup.visible = true
      }

      st.vortex.rotation.z = elapsed * 4.5
      st.outerRing.rotation.z = -elapsed * 3.5
      st.outerRing.scale.setScalar(phaseIdx === 3 ? 1.18 + Math.sin(elapsed * 10) * 0.1 : 1.0)
      st.vortexMat.opacity = phaseIdx === 3 ? 0.88 : 0.4 + Math.sin(elapsed * 4) * 0.15

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx >= 3 || i < 5
        if (!sp.visible) return
        const ang = elapsed * 5 + sp.userData.seed
        const rad = 0.44 + Math.sin(elapsed * 6 + i) * 0.12
        sp.position.set(
          st.portalPos.x + Math.cos(ang) * rad,
          st.portalPos.y + Math.sin(ang) * rad,
          st.portalPos.z + 0.08
        )
        sp.rotation.z = elapsed * 4
      })
    },
  }

  /* ── 9. rot_13 · Rueda Cifrada ROT13 girando 180° (+13 / -13) con rayos ── */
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
          scale: 0.72,
          halo: false,
          subtext: subs[i],
        })
        group.add(t.group)
        return t
      })

      const beamGold = createEnergyBeam(0xfbbf24, 0.032)
      const beamIndigo = createEnergyBeam(0x818cf8, 0.032)
      group.add(beamGold.mesh, beamIndigo.mesh)

      const rotBadge = createFloatingActionBadge('+13 ↔ -13', {
        bg: '#312e81',
        border: '#fbbf24',
        fg: '#fef3c7',
        scale: [0.92, 0.3],
      })
      rotBadge.sprite.position.set(0, 1.38, 0.25)
      group.add(rotBadge.sprite)

      return {
        tiles,
        angles,
        beamGold,
        beamIndigo,
        rotBadge,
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
        const hover = 0.1 + Math.sin(elapsed * 3.4) * 0.06
        applyBreathing(rig, elapsed, { amp: 0.03, yOffset: hover })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z - wheelAngle - elapsed * 0.65
        }
      }

      st.rotBadge.sprite.position.y = 1.36 + Math.sin(elapsed * 4.5) * 0.06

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

      const orbitRad = 0.92
      st.tiles.forEach((t, i) => {
        const ang = st.angles[i] + elapsed * 0.85 + wheelAngle * 0.5
        t.group.position.set(
          Math.cos(ang) * orbitRad,
          0.56 + Math.sin(ang) * 0.44,
          0.42 + Math.sin(ang) * 0.16
        )
        const active =
          (phaseIdx === 1 && i === 0) ||
          (phaseIdx === 2 && i === 1) ||
          (phaseIdx === 3 && (i === 2 || i === 3))
        t.setGlow(active ? 0.9 : 0.3)
      })

      if (phaseIdx === 1) {
        st.targetPos.copy(st.tiles[0].group.position)
        st.targetPos.y += 0.14
        st.beamGold.setEndpoints(st.wheelCenter, st.targetPos, 0.95, 0xfbbf24)
        st.beamIndigo.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
      } else if (phaseIdx === 2) {
        st.beamGold.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
        st.targetPos.copy(st.tiles[1].group.position)
        st.targetPos.y += 0.14
        st.beamIndigo.setEndpoints(st.wheelCenter, st.targetPos, 0.95, 0x818cf8)
      } else if (phaseIdx === 3) {
        st.targetPos.copy(st.tiles[2].group.position)
        st.targetPos.y += 0.14
        st.beamIndigo.setEndpoints(st.wheelCenter, st.targetPos, 0.9, 0x818cf8)
        st.targetPos.copy(st.tiles[3].group.position)
        st.targetPos.y += 0.14
        st.beamGold.setEndpoints(st.wheelCenter, st.targetPos, 0.9, 0xfbbf24)
      } else {
        st.beamGold.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
        st.beamIndigo.setEndpoints(st.wheelCenter, st.wheelCenter, 0)
      }
    },
  }

  /* ── 10. repeat_alpha · Loro Alfa aleteando y disparando torres a / bb / ccc ── */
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
            scale: 0.66,
            halo: stackIdx === 0,
          })
          t.group.position.set(xs[colIdx], 0.05 + stackIdx * 0.3, 0.62)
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
      const flapFreq = phaseIdx === 3 ? 18 : phaseIdx === 2 ? 14 : 10

      if (rig.loaded) {
        const bob = flapping ? Math.sin(elapsed * flapFreq) * 0.08 : Math.sin(elapsed * 3.5) * 0.035
        applyBreathing(rig, elapsed, { yOffset: bob, amp: 0.04 })
        if (rig.armL)
          rig.armL.rotation.z =
            rig.rest.armLRot.z - (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 1.05 : 0.18 + Math.abs(Math.sin(elapsed * 4)) * 0.2)
        if (rig.armR)
          rig.armR.rotation.z =
            rig.rest.armRRot.z + (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 1.05 : 0.18 + Math.abs(Math.sin(elapsed * 4)) * 0.2)
        if (rig.head) {
          rig.head.rotation.y =
            rig.rest.headRot.y + (flapping ? 0.28 + Math.sin(elapsed * 7) * 0.18 : Math.sin(elapsed * 2.5) * 0.15)
        }
      }

      st.stacks.forEach((stack, sIdx) => {
        const activePhase = sIdx + 1
        stack.items.forEach((tile, level) => {
          const targetY = 0.05 + level * 0.3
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
              lerp(1.28, targetY, u) + Math.sin(u * Math.PI) * 0.44,
              lerp(0.18, 0.62, u)
            )
            tile.tileGroup.rotation.y = (1 - u) * Math.PI * 1.5
            tile.setGlow(0.88)
          } else {
            tile.group.visible = true
            tile.group.position.set(stack.x, targetY + Math.sin(elapsed * 4 + sIdx + level) * 0.025, 0.62)
            tile.tileGroup.rotation.y = 0
            tile.setGlow(0.42)
          }
        })
      })
    },
  }

  /* ── 11. search_and_replace · Ninja Carmesí cortando 'a'→'o' con chispas ── */
  animators.search_and_replace = {
    setup(group) {
      const chars = ['p', 'a', 'p', 'a', 's']
      const xs = [-0.6, -0.3, 0.0, 0.3, 0.6]
      const tiles = chars.map((ch, idx) => {
        const isTarget = ch === 'a'
        const t = createCharTile(ch, {
          bg: isTarget ? '#450a0a' : '#1e293b',
          border: isTarget ? '#f43f5e' : '#94a3b8',
          fg: '#ffffff',
          scale: 0.68,
          halo: true,
        })
        t.group.position.set(xs[idx], 0.11, 0.08)
        group.add(t.group)
        return t
      })

      const replacements = [1, 3].map((idx) => {
        const t = createCharTile('o', {
          bg: '#064e3b',
          border: '#10b981',
          fg: '#ecfdf5',
          scale: 0.7,
          halo: true,
        })
        t.group.position.set(xs[idx], 1.25, 0.08)
        t.group.visible = false
        group.add(t.group)
        return { idx, tile: t }
      })

      const sparks = createSparkPool(group, 16, 0xf43f5e, 0.042)
      return { xs, tiles, replacements, sparks, boardSynced: false, boardZ: 0.08, boardTopY: 0.11 }
    },
    update(st, phaseIdx, localT, elapsed, rig, group) {
      if (rig.loaded && !st.boardSynced && rig.extra?.srBoard && group) {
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

      if (phaseIdx === 0) {
        ninjaDx = Math.sin(elapsed * 4) * 0.1
      } else if (phaseIdx === 1) {
        ninjaDx = lerp(0, 0.55, localT)
      } else if (phaseIdx === 2) {
        ninjaDx = lerp(0.55, 0.95, smoothstep(0, 0.35, localT))
        slash = Math.sin(smoothstep(0.22, 0.72, localT) * Math.PI)
        sparkX = st.xs[1]
        sparkOn = localT > 0.22 && localT < 0.84
      } else if (phaseIdx === 3) {
        ninjaDx = lerp(0.95, 1.55, smoothstep(0, 0.4, localT))
        slash = Math.sin(smoothstep(0.28, 0.75, localT) * Math.PI)
        sparkX = st.xs[3]
        sparkOn = localT > 0.28 && localT < 0.86
      } else if (phaseIdx === 4) {
        ninjaDx = lerp(1.55, 0.05, smoothstep(0, 0.5, localT))
      }

      if (rig.loaded) {
        const dashHop = slash * 0.22 + Math.abs(Math.sin(elapsed * 4)) * 0.04
        applyBreathing(rig, elapsed, { xOffset: ninjaDx, yOffset: dashHop, zOffset: 0.28, amp: 0.04 })
        if (rig.armR) {
          rig.armR.rotation.x = rig.rest.armRRot.x - slash * 1.7
          rig.armR.rotation.z = rig.rest.armRRot.z + slash * 0.7
        }
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (phaseIdx >= 1 && phaseIdx <= 3 ? 0.32 : Math.sin(elapsed * 2.5) * 0.15)
        }
      }

      const slice1 = phaseIdx > 2 ? 1 : phaseIdx === 2 ? smoothstep(0.32, 0.84, localT) : 0
      const slice2 = phaseIdx > 3 ? 1 : phaseIdx === 3 ? smoothstep(0.36, 0.86, localT) : 0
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
            st.xs[idx] + s * 0.45,
            st.boardTopY + s * 1.55,
            st.boardZ - s * 0.85
          )
          orig.tileGroup.rotation.z = s * 3.6

          tile.group.visible = true
          const drop = smoothstep(0.15, 0.85, s)
          tile.group.position.set(st.xs[idx], lerp(st.boardTopY + 1.25, st.boardTopY, drop), st.boardZ)
          tile.setGlow(0.8)
          tile.setHalo(0.75)
        }
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkOn
        if (!sparkOn) return
        const ang = elapsed * 9 + sp.userData.seed
        const rad = 0.22 + (i % 4) * 0.09
        sp.position.set(
          sparkX + Math.cos(ang) * rad,
          st.boardTopY + 0.28 + Math.abs(Math.sin(elapsed * 8 + i)) * 0.52,
          st.boardZ + Math.sin(ang) * rad
        )
        sp.rotation.z = elapsed * 6
      })
    },
  }

  /* ── 12. ulstr · Ultrón + Batidora electrocutando ±32 en "HoLa" ── */
  animators.ulstr = {
    setup(group) {
      const xs = [-0.6, -0.2, 0.2, 0.6]
      const initChars = ['H', 'o', 'L', 'a']
      const isUpperInit = [true, false, true, false]
      const HIGH_Y = 0.78
      const LOW_Y = 0.08

      const railGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8)
      const railMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 })
      xs.forEach((x) => {
        const r = new THREE.Mesh(railGeo, railMat)
        r.position.set(x, 0.5, 0.82)
        group.add(r)
      })

      const tiles = initChars.map((ch, i) => {
        const up = isUpperInit[i]
        const t = createCharTile(ch, {
          bg: up ? '#082f49' : '#451a03',
          border: up ? '#38bdf8' : '#f59e0b',
          fg: '#ffffff',
          scale: 0.76,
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
        const m = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 24), mat)
        m.rotation.x = Math.PI / 2
        m.position.set(x, 0.5, 0.82)
        group.add(m)
        return { mesh: m, mat }
      })

      const voltBadge = createFloatingActionBadge('±32 ⚡', {
        bg: '#1e1b4b',
        border: '#38bdf8',
        fg: '#fef08a',
        scale: [0.82, 0.3],
      })
      voltBadge.sprite.position.set(0, 1.5, 0.45)
      group.add(voltBadge.sprite)

      return { HIGH_Y, LOW_Y, tiles, rings, voltBadge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const zapping = phaseIdx >= 1 && phaseIdx <= 3
      if (rig.loaded) {
        const jitterX = zapping ? Math.sin(elapsed * 32) * 0.032 : 0
        const hover = Math.sin(elapsed * 4.0) * 0.1
        applyBreathing(rig, elapsed, { xOffset: jitterX, yOffset: hover, amp: zapping ? 0.055 : 0.03 })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + Math.sin(elapsed * 3.2) * 0.34
        }
        if (rig.armR) {
          const spinSpeed = zapping ? 22 : 7
          rig.armR.rotation.y += spinSpeed * 0.016
        }
      }

      st.voltBadge.sprite.position.y = 1.48 + Math.sin(elapsed * 6) * 0.07
      const zSc = zapping ? 1.12 + Math.sin(elapsed * 16) * 0.1 : 0.92
      st.voltBadge.sprite.scale.set(0.82 * zSc, 0.3 * zSc, 1)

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
        t.tileGroup.rotation.y = moving ? p * Math.PI * 2 : 0
        t.setGlow(moving ? 0.95 : 0.3)
        t.setHalo(moving ? 0.85 : 0.24)

        const ring = st.rings[i]
        ring.mesh.position.y = y + 0.2
        ring.mesh.scale.setScalar(0.9 + Math.sin(elapsed * 16 + i) * 0.28)
        ring.mat.opacity = moving ? 0.9 : 0.16
        ring.mat.color.setHex(startsHigh ? 0x38bdf8 : 0xf59e0b)
      })
    },
  }

  return animators
}
