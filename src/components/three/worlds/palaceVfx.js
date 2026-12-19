import * as THREE from 'three'

/* ─────────────────────────────────────────────────────────────────────────────
   palaceVfx.js · VFX ligeros de alto impacto visual (60fps) para el Palacio 3D

   · Geometrías compartidas en módulo (0 sobrecarga de memoria GPU):
     - `createRichTile`: fichas 3D HD 256×256 con reflejo de cristal y brillo neón.
     - `createStationAuraVfx`: halo de foco en el suelo + 3 chispas diamante en órbita.
     - `createFocusSpotlightRig`: luz de estudio dinámica que persigue suavemente
       al personaje enfocado o más cercano para un impacto tipo vitrina Pixar.
   ──────────────────────────────────────────────────────────────────────────── */

const SHARED_TILE_BOX_GEO = new THREE.BoxGeometry(0.4, 0.4, 0.11)
const SHARED_TILE_FACE_GEO = new THREE.PlaneGeometry(0.365, 0.365)
const SHARED_AURA_RING_GEO = new THREE.RingGeometry(0.46, 0.56, 28)
const SHARED_AURA_DISC_GEO = new THREE.CircleGeometry(0.46, 24)
const SHARED_SPARK_GEO = new THREE.OctahedronGeometry(0.055, 0)

function makeRichTileTex(char, bg, border) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')

  // Fondo degradado profundo
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, '#090d16')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.roundRect(10, 10, 236, 236, 36)
  ctx.fill()

  // Brillo superior cristalizado tipo ficha coleccionable
  const gloss = ctx.createLinearGradient(0, 16, 0, 118)
  gloss.addColorStop(0, 'rgba(255,255,255,0.28)')
  gloss.addColorStop(1, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = gloss
  ctx.beginPath()
  ctx.roundRect(22, 18, 212, 98, 26)
  ctx.fill()

  // Borde neón doble
  ctx.shadowColor = border
  ctx.shadowBlur = 16
  ctx.strokeStyle = border
  ctx.lineWidth = 11
  ctx.beginPath()
  ctx.roundRect(14, 14, 228, 228, 34)
  ctx.stroke()
  ctx.shadowBlur = 0

  // Carácter o valor con alto contraste y sombra
  const label = String(char)
  const fs =
    label.length >= 6 ? 40 : label.length === 5 ? 48 : label.length === 4 ? 58 : label.length === 3 ? 74 : label.length === 2 ? 96 : 126
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 ${fs}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0,0,0,0.65)'
  ctx.shadowBlur = 12
  ctx.fillText(label, 128, 134)
  ctx.shadowBlur = 0

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Ficha 3D HD (256px, reflejo cristal + borde neón) usando geometría compartida ligera. */
export function createRichTile(char, { bg = '#1e293b', border = '#38bdf8', size = 0.28 } = {}) {
  const group = new THREE.Group()
  const s = size / 0.4

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(border),
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.24,
    roughness: 0.18,
    metalness: 0.35,
  })
  const body = new THREE.Mesh(SHARED_TILE_BOX_GEO, bodyMat)
  body.userData.isSharedGeo = true
  body.scale.setScalar(s)
  group.add(body)

  const faceTex = makeRichTileTex(char, bg, border)
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.14,
    metalness: 0.08,
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.12,
  })
  const front = new THREE.Mesh(SHARED_TILE_FACE_GEO, faceMat)
  front.userData.isSharedGeo = true
  front.scale.setScalar(s)
  front.position.z = 0.057 * s

  const back = new THREE.Mesh(SHARED_TILE_FACE_GEO, faceMat)
  back.userData.isSharedGeo = true
  back.scale.setScalar(s)
  back.rotation.y = Math.PI
  back.position.z = -0.057 * s

  group.add(front, back)

  return {
    mesh: group,
    setHighlight: (on) => {
      bodyMat.emissiveIntensity = on ? 1.05 : 0.24
      faceMat.emissiveIntensity = on ? 0.44 : 0.12
    },
  }
}

/** Halo de suelo luminoso + 3 chispas diamante flotantes alrededor de cada estación. */
export function createStationAuraVfx(stationGroup, accentHex = '#f59e0b') {
  const color = new THREE.Color(accentHex)
  const vfxGroup = new THREE.Group()
  stationGroup.add(vfxGroup)

  const ringMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const ring = new THREE.Mesh(SHARED_AURA_RING_GEO, ringMat)
  ring.userData.isSharedGeo = true
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.018
  vfxGroup.add(ring)

  const discMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const disc = new THREE.Mesh(SHARED_AURA_DISC_GEO, discMat)
  disc.userData.isSharedGeo = true
  disc.rotation.x = -Math.PI / 2
  disc.position.y = 0.014
  vfxGroup.add(disc)

  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: color,
    emissiveIntensity: 1.85,
    roughness: 0.1,
  })
  const sparks = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(SHARED_SPARK_GEO, sparkMat)
    m.userData.isSharedGeo = true
    m.userData.phase = (i * Math.PI * 2) / 3
    vfxGroup.add(m)
    return m
  })

  const update = (t, active = false) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * (active ? 4.8 : 2.2))
    ring.scale.setScalar((active ? 1.18 : 1.0) + pulse * (active ? 0.12 : 0.05))
    ringMat.opacity = active ? 0.72 + pulse * 0.2 : 0.28 + pulse * 0.12
    discMat.opacity = active ? 0.24 + pulse * 0.1 : 0.08 + pulse * 0.04

    const speed = active ? 2.1 : 0.95
    const radius = active ? 0.62 : 0.52
    for (let i = 0; i < sparks.length; i += 1) {
      const sp = sparks[i]
      const a = t * speed + sp.userData.phase
      const rise = ((t * 0.45 + i * 0.33) % 1)
      sp.position.set(Math.cos(a) * radius, 0.16 + rise * 1.15, Math.sin(a) * radius)
      sp.rotation.y = t * 3.0 + i
      sp.rotation.x = t * 2.0
      const fade = Math.sin(rise * Math.PI)
      sp.scale.setScalar((active ? 1.25 : 0.78) * Math.max(0.05, fade))
    }
  }

  return { group: vfxGroup, update }
}

/** Luz de foco dinámica que persigue suavemente a la estación enfocada o señalada. */
export function createFocusSpotlightRig(scene) {
  const light = new THREE.PointLight(0xffe6b3, 0.0, 5.8, 1.5)
  light.position.set(0, 3.0, 0)
  scene.add(light)

  const goalPos = new THREE.Vector3(0, 3.0, 0)
  const goalColor = new THREE.Color(0xffe6b3)
  let goalIntensity = 0

  const setTarget = (worldPos, accentHex, active) => {
    if (active && worldPos) {
      goalPos.set(worldPos[0], worldPos[1] + 1.55, worldPos[2] + 0.45)
      goalColor.set(accentHex || '#ffe6b3')
      goalIntensity = 2.1
    } else {
      goalIntensity = 0.0
    }
  }

  const update = (dt) => {
    const k = 1 - Math.exp(-dt * 8.0)
    light.position.lerp(goalPos, k)
    light.color.lerp(goalColor, k)
    light.intensity += (goalIntensity - light.intensity) * k
  }

  return { light, setTarget, update }
}
