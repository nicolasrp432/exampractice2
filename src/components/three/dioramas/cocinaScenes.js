import * as THREE from 'three'

/* ─────────────────────────────────────────────────────────────────────────────
   Escenas Híbridas 3D · Habitación 1: La Cocina (11 ejercicios + ft_swap)

   · Cada escena combina el escenario base de Blender (`cocina_base.glb`,
     encimera en y = 0) + el personaje esculpido en Blender (`<id>.glb`) +
     utilería algorítmica 3D PBR construida en Three.js sincronizada 1:1
     con el código C paso a paso.
   ──────────────────────────────────────────────────────────────────────────── */

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

/** Genera una textura CanvasTexture de alta nitidez para fichas y carteles 3D. */
function makeTileFaceTexture(char, { bg = '#1e293b', border = '#38bdf8', fg = '#ffffff', subtext = '' } = {}) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')

  // Fondo con sutil degradado vertical para look editorial/Pixar
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, '#0f172a')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.roundRect(10, 10, 236, 236, 36)
  ctx.fill()

  // Brillo superior suave
  const gloss = ctx.createLinearGradient(0, 14, 0, 118)
  gloss.addColorStop(0, 'rgba(255,255,255,0.22)')
  gloss.addColorStop(1, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = gloss
  ctx.beginPath()
  ctx.roundRect(20, 18, 216, 98, 28)
  ctx.fill()

  // Borde luminoso
  ctx.strokeStyle = border
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.roundRect(14, 14, 228, 228, 34)
  ctx.stroke()

  // Carácter principal
  const label = String(char)
  const fontSize = label.length >= 4 ? 54 : label.length === 3 ? 72 : label.length === 2 ? 92 : 122
  ctx.fillStyle = fg
  ctx.font = `800 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = 10
  ctx.fillText(label, 128, subtext ? 114 : 132)
  ctx.shadowBlur = 0

  if (subtext) {
    ctx.fillStyle = border
    ctx.font = '700 30px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(subtext, 128, 200)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Geometría compartida de bloque biselado redondeado (táctil y brillante). */
function createBeveledBlockGeometry(w = 0.42, h = 0.42, d = 0.14, r = 0.06) {
  const shape = new THREE.Shape()
  const hw = w / 2
  const hh = h / 2
  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r)
  shape.lineTo(hw, hh - r)
  shape.quadraticCurveTo(hw, hh, hw - r, hh)
  shape.lineTo(-hw + r, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r)
  shape.lineTo(-hw, -hh + r)
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
  })
  geo.center()
  return geo
}

/**
 * Crea una ficha 3D brillante con letra nítida de alta resolución en la cara frontal
 * (y trasera para órbita 360°), cuerpo PBR satinado, halo opcional y pedestal de latón.
 */
export function createCharTile(
  char,
  {
    bg = '#1e293b',
    border = '#38bdf8',
    fg = '#ffffff',
    scale = 1,
    pedestal = false,
    halo = true,
    subtext = '',
  } = {}
) {
  const group = new THREE.Group()
  const tileGroup = new THREE.Group()
  tileGroup.scale.setScalar(scale)
  group.add(tileGroup)

  const baseY = pedestal ? 0.07 : 0
  tileGroup.position.y = baseY + 0.24 * scale

  // Pedestal opcional de latón cepillado
  if (pedestal) {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.25 * scale, 0.065, 24),
      new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.28, metalness: 0.82 })
    )
    ped.position.y = 0.0325
    ped.castShadow = true
    ped.receiveShadow = true
    group.add(ped)
  }

  // Halo luminoso en el suelo
  let haloMat = null
  let haloMesh = null
  if (halo) {
    haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(border),
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    })
    haloMesh = new THREE.Mesh(new THREE.RingGeometry(0.24 * scale, 0.31 * scale, 28), haloMat)
    haloMesh.rotation.x = -Math.PI / 2
    haloMesh.position.y = 0.012
    group.add(haloMesh)
  }

  // Cuerpo biselado PBR
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(border),
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.16,
    roughness: 0.22,
    metalness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  })
  const bodyMesh = new THREE.Mesh(createBeveledBlockGeometry(0.42, 0.42, 0.14, 0.06), bodyMat)
  bodyMesh.castShadow = true
  bodyMesh.receiveShadow = true
  tileGroup.add(bodyMesh)

  // Cara frontal y trasera con letra CanvasTexture nítida
  const initialOpts = { bg, border, fg, subtext }
  const faceTex = makeTileFaceTexture(char, initialOpts)
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.18,
    metalness: 0.08,
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.08,
  })
  const faceGeo = new THREE.PlaneGeometry(0.39, 0.39)
  const frontFace = new THREE.Mesh(faceGeo, faceMat)
  frontFace.position.z = 0.098
  tileGroup.add(frontFace)

  const backFace = new THREE.Mesh(faceGeo, faceMat)
  backFace.rotation.y = Math.PI
  backFace.position.z = -0.098
  tileGroup.add(backFace)

  let lastKey = `${char}|${bg}|${border}|${fg}|${subtext}`

  const setChar = (nextChar, nextOpts = {}) => {
    const merged = { ...initialOpts, ...nextOpts }
    const key = `${nextChar}|${merged.bg}|${merged.border}|${merged.fg}|${merged.subtext}`
    if (key === lastKey) return
    lastKey = key
    const tex = makeTileFaceTexture(nextChar, merged)
    faceMat.map?.dispose()
    faceMat.map = tex
    faceMat.needsUpdate = true
    bodyMat.color.set(merged.border)
    bodyMat.emissive.set(merged.border)
    faceMat.emissive.set(merged.border)
    if (haloMat) haloMat.color.set(merged.border)
  }

  const setGlow = (intensity = 0.16, colorHex) => {
    bodyMat.emissiveIntensity = intensity
    faceMat.emissiveIntensity = intensity * 0.45
    if (colorHex) {
      bodyMat.emissive.set(colorHex)
      faceMat.emissive.set(colorHex)
    }
  }

  const setHalo = (opacity = 0.22, colorHex) => {
    if (!haloMat) return
    haloMat.opacity = opacity
    if (colorHex) haloMat.color.set(colorHex)
  }

  return {
    group,
    tileGroup,
    baseTileY: baseY + 0.24 * scale,
    bodyMat,
    faceMat,
    haloMat,
    haloMesh,
    setChar,
    setGlow,
    setHalo,
  }
}

/** Etiqueta flotante 3D (Sprite) con actualización perezosa para 60fps limpios. */
function makeBadgeTexture(text, { bg = '#1f2026', border = '#2563eb', fg = '#fffdf8', sub = '' } = {}) {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 112
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 320, 112)

  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(8, 8, 304, 96, 24)
  ctx.fill()

  ctx.strokeStyle = border
  ctx.lineWidth = 5
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (sub) {
    ctx.fillStyle = '#a8a6a0'
    ctx.font = '700 24px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(sub, 160, 36)
    ctx.fillStyle = fg
    ctx.font = '800 34px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(text, 160, 74)
  } else {
    ctx.fillStyle = fg
    ctx.font = '800 38px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(text, 160, 58)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createFloatingBadge(text, opts = {}) {
  const { scaleX = 1.05, scaleY = 0.37 } = opts
  const mat = new THREE.SpriteMaterial({
    map: makeBadgeTexture(text, opts),
    transparent: true,
    depthTest: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scaleX, scaleY, 1)
  sprite.renderOrder = 14

  let lastKey = `${text}|${opts.border || ''}|${opts.sub || ''}`
  const update = (nextText, nextOpts = {}) => {
    const merged = { ...opts, ...nextOpts }
    const key = `${nextText}|${merged.border || ''}|${merged.sub || ''}`
    if (key === lastKey) return
    lastKey = key
    const tex = makeBadgeTexture(nextText, merged)
    mat.map?.dispose()
    mat.map = tex
    mat.needsUpdate = true
  }

  return { sprite, update }
}

/** Rayo de energía 3D cilíndrico entre dos puntos del espacio. */
function createEnergyBeam(colorHex = 0x38bdf8, radius = 0.03) {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, 12, 1, false)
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

/** Piscina de chispas octaédricas reutilizables para partículas 3D. */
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

/** Aplica respiración orgánica al cuerpo del personaje de Blender. */
function applyBreathing(rig, elapsed, { amp = 0.025, speed = 2.6, yOffset = 0, xOffset = 0, zOffset = 0 } = {}) {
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

/* ─────────────────────────────────────────────────────────────────────────────
   DEFINICIÓN DE LAS 11 ESCENAS DE LA COCINA (ft_swap usa SwapFrogDiorama3D)
   ──────────────────────────────────────────────────────────────────────────── */

export const COCINA_SCENES = {
  /* ── 1. ft_strlen · El Alien Elástico ── */
  ft_strlen: {
    id: 'ft_strlen',
    title: 'El Alien Elástico',
    character: 'El Alien Elástico',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/ft_strlen.glb',
    camPresets: {
      diorama:   { label: 'Diorama',   tx: 0.15,  ty: 1.02, tz: 0.22, dist: 6.5, yaw: 0.12, pitch: 0.25 },
      character: { label: 'Alien',     tx: -1.18, ty: 0.95, tz: 0.15, dist: 3.2, yaw: 0.32, pitch: 0.18 },
      algorithm: { label: 'Contador',  tx: 0.85,  ty: 0.56, tz: 0.55, dist: 3.7, yaw: -0.08, pitch: 0.30 },
    },
    phases: [
      {
        id: 0,
        label: 'int i = 0',
        code: 'int i = 0;',
        caption: 'El Alien se prepara frente a "Hola\\0" con el contador i a cero.',
        duration: 2.2,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 'str[i]', v: "'H'" }, { k: 'len', v: '0' }],
      },
      {
        id: 1,
        label: "'H' → 'o'",
        code: 'while (str[i]) i++; // H, o',
        caption: 'Estira su rayo elástico hasta "H" (i=0) y "o" (i=1), sumando +1 en cada ficha.',
        duration: 3.0,
        vars: [{ k: 'i', v: '0 → 2', accent: true }, { k: 'str[i]', v: "'H','o'" }, { k: '≠ \\0', v: 'true' }],
      },
      {
        id: 2,
        label: "'l' → 'a'",
        code: 'while (str[i]) i++; // l, a',
        caption: 'Avanza por "l" (i=2) y "a" (i=3): el contador sube hasta 4.',
        duration: 3.0,
        vars: [{ k: 'i', v: '2 → 4', accent: true }, { k: 'str[i]', v: "'l','a'" }, { k: '≠ \\0', v: 'true' }],
      },
      {
        id: 3,
        label: "Tope '\\0'",
        code: "str[4] == '\\0' // fin del bucle",
        caption: 'Choca con el bloque rojo "\\0": la condición del while pasa a falsa y frena.',
        duration: 2.6,
        vars: [{ k: 'i', v: '4', accent: true }, { k: 'str[4]', v: "'\\0'" }, { k: '≠ \\0', v: 'false' }],
      },
      {
        id: 4,
        label: 'return 4',
        code: 'return (i); // 4',
        caption: 'Devuelve exactamente 4: cuenta las letras sin incluir el nulo "\\0".',
        duration: 2.6,
        vars: [{ k: 'return', v: '4', accent: true }, { k: 'str', v: '"Hola"' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const chars = ['H', 'o', 'l', 'a', '\\0']
      const tiles = chars.map((ch, idx) => {
        const isNull = idx === 4
        const tile = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#0f2937',
          border: isNull ? '#ef4444' : '#34d399',
          fg: isNull ? '#fecaca' : '#ecfdf5',
          scale: 0.96,
          pedestal: true,
          subtext: `[${idx}]`,
        })
        tile.group.position.set(-0.22 + idx * 0.54, 0, 0.58)
        root.add(tile.group)
        return tile
      })

      const beam = createEnergyBeam(0x34d399, 0.032)
      root.add(beam.mesh)

      const beamOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
      )
      beamOrb.visible = false
      root.add(beamOrb)

      const badge = createFloatingBadge('i = 0', { border: '#34d399', sub: 'ft_strlen' })
      badge.sprite.position.set(-0.22, 1.02, 0.58)
      root.add(badge.sprite)

      const sparks = createSparkPool(root, 14, 0x34d399, 0.035)
      const armWorld = new THREE.Vector3()
      const targetWorld = new THREE.Vector3()

      return { root, tiles, beam, beamOrb, badge, sparks, armWorld, targetWorld }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let activeIdx = 0
      let badgeText = 'i = 0'
      let badgeBorder = '#34d399'
      let beamActive = false
      let celebrate = 0

      if (phaseIdx === 0) {
        activeIdx = 0
        badgeText = 'i = 0'
      } else if (phaseIdx === 1) {
        activeIdx = localT < 0.5 ? 0 : 1
        badgeText = localT < 0.5 ? 'i = 0 → 1' : 'i = 1 → 2'
        beamActive = true
      } else if (phaseIdx === 2) {
        activeIdx = localT < 0.5 ? 2 : 3
        badgeText = localT < 0.5 ? 'i = 2 → 3' : 'i = 3 → 4'
        beamActive = true
      } else if (phaseIdx === 3) {
        activeIdx = 4
        badgeText = "str[4] == '\\0'"
        badgeBorder = '#ef4444'
        beamActive = true
      } else {
        activeIdx = 4
        badgeText = 'return 4'
        badgeBorder = '#fbbf24'
        celebrate = Math.abs(Math.sin(localT * Math.PI * 3)) * 0.24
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
          ? 0.08 + Math.sin(elapsed * 5 + idx * 0.7) * 0.05
          : 0
        t.tileGroup.position.y = t.baseTileY + lift
        t.setGlow(isCurrent ? 0.65 : isCounted ? 0.34 : 0.12)
        t.setHalo(isCurrent ? 0.65 : isCounted ? 0.34 : 0.16)
      })

      const targetTile = st.tiles[Math.min(activeIdx, 4)]
      const bx = lerp(st.badge.sprite.position.x, targetTile.group.position.x, 0.14)
      st.badge.sprite.position.set(bx, 1.06 + Math.sin(elapsed * 3.5) * 0.04, 0.58)
      st.badge.update(badgeText, { border: badgeBorder })

      if (rig.loaded) {
        const bounce = beamActive ? Math.abs(Math.sin(localT * Math.PI * 2)) * 0.10 : 0
        applyBreathing(rig, elapsed, { yOffset: bounce + celebrate })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + 0.18 + activeIdx * 0.07
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 2.4) * 0.05
        }
        if (rig.armR) {
          rig.armR.rotation.z = rig.rest.armRRot.z + (beamActive ? 0.65 : celebrate > 0 ? 0.9 : 0.1)
          rig.armR.rotation.x = rig.rest.armRRot.x - (beamActive ? 0.35 : 0)
          rig.armR.getWorldPosition(st.armWorld)
        } else {
          st.armWorld.set(-0.85, 0.72, 0.22)
        }
        if (rig.armL) {
          rig.armL.rotation.z = rig.rest.armLRot.z - (celebrate > 0 ? 0.85 : 0.08 * Math.sin(elapsed * 2.2))
        }
      } else {
        st.armWorld.set(-0.85, 0.72, 0.22)
      }

      if (beamActive) {
        st.targetWorld.set(targetTile.group.position.x, targetTile.tileGroup.position.y, targetTile.group.position.z)
        const beamCol = activeIdx === 4 ? 0xef4444 : 0x34d399
        st.beam.setEndpoints(st.armWorld, st.targetWorld, 0.85, beamCol)
        st.beamOrb.visible = true
        st.beamOrb.position.copy(st.targetWorld)
        st.beamOrb.material.color.setHex(beamCol)
        st.beamOrb.scale.setScalar(0.85 + Math.sin(elapsed * 12) * 0.25)
      } else {
        st.beam.setEndpoints(st.armWorld, st.armWorld, 0)
        st.beamOrb.visible = false
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx === 4 || (phaseIdx === 3 && i < 6)
        if (!sp.visible) return
        const ang = elapsed * 2.8 + sp.userData.seed
        const rad = phaseIdx === 4 ? 0.45 + (i % 4) * 0.22 : 0.32
        sp.position.set(
          targetTile.group.position.x + Math.cos(ang) * rad,
          0.55 + Math.sin(elapsed * 4 + i) * 0.28,
          0.58 + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 3
      })
    },
  },

  /* ── 2. ft_putstr · La Tele que grita letras ── */
  ft_putstr: {
    id: 'ft_putstr',
    title: 'La Tele que grita letras',
    character: 'La Tele que grita letras',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/ft_putstr.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.15,  ty: 1.05, tz: 0.22, dist: 6.4, yaw: 0.14, pitch: 0.24 },
      character: { label: 'Tele',    tx: -1.42, ty: 0.88, tz: 0.10, dist: 3.3, yaw: 0.28, pitch: 0.16 },
      algorithm: { label: 'stdout',  tx: 0.72,  ty: 0.65, tz: 0.56, dist: 3.7, yaw: -0.08, pitch: 0.26 },
    },
    phases: [
      {
        id: 0,
        label: 'Inicio',
        code: 'void ft_putstr(char *str)',
        caption: 'La tele retro recibe "42!\\0" y apunta su pantalla hacia el raíl stdout (fd = 1).',
        duration: 2.0,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 'fd', v: '1' }, { k: 'stdout', v: '""' }],
      },
      {
        id: 1,
        label: "write '4'",
        code: "write(1, &str[0], 1); // '4'",
        caption: 'Dispara el primer byte "4" con ondas sonoras hacia el raíl de salida.',
        duration: 2.6,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 'str[0]', v: "'4'" }, { k: 'stdout', v: '"4"' }],
      },
      {
        id: 2,
        label: "write '2'",
        code: "write(1, &str[1], 1); // '2'",
        caption: 'Incrementa i y proyecta "2" justo detrás de "4" en stdout.',
        duration: 2.6,
        vars: [{ k: 'i', v: '1', accent: true }, { k: 'str[1]', v: "'2'" }, { k: 'stdout', v: '"42"' }],
      },
      {
        id: 3,
        label: "write '!'",
        code: "write(1, &str[2], 1); // '!'",
        caption: 'Emite el último carácter visible "!" con máxima potencia acústica.',
        duration: 2.6,
        vars: [{ k: 'i', v: '2', accent: true }, { k: 'str[2]', v: "'!'" }, { k: 'stdout', v: '"42!"' }],
      },
      {
        id: 4,
        label: "Fin '\\0'",
        code: "while (str[i]) // str[3] == '\\0'",
        caption: 'Encuentra "\\0" y deja de escribir: stdout muestra exactamente "42!".',
        duration: 2.4,
        vars: [{ k: 'i', v: '3', accent: true }, { k: 'str[3]', v: "'\\0'" }, { k: 'stdout', v: '"42!"' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      // Raíl luminoso de stdout (fd = 1) sobre la encimera
      const railMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.3,
        metalness: 0.78,
      })
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.34), railMat)
      rail.position.set(0.82, 0.04, 0.56)
      rail.castShadow = true
      rail.receiveShadow = true
      root.add(rail)

      const neonStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.26, 0.02, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      )
      neonStrip.position.set(0.82, 0.085, 0.70)
      root.add(neonStrip)

      // 3 bloques de letras voladoras ('4', '2', '!')
      const chars = ['4', '2', '!']
      const colors = ['#38bdf8', '#818cf8', '#f59e0b']
      const tiles = chars.map((ch, idx) => {
        const t = createCharTile(ch, {
          bg: '#0f172a',
          border: colors[idx],
          fg: '#ffffff',
          scale: 1.05,
          halo: true,
        })
        t.group.position.set(0.18 + idx * 0.64, 0.08, 0.56)
        t.group.visible = false
        root.add(t.group)
        return t
      })

      // 3 anillos de ondas sonoras 3D que salen de la pantalla de la tele
      const waves = Array.from({ length: 3 }, (_, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 10, 32), mat)
        mesh.position.set(-1.1, 0.72, 0.45)
        mesh.rotation.y = Math.PI / 2 - 0.35
        mesh.userData = { offset: idx / 3 }
        root.add(mesh)
        return { mesh, mat }
      })

      const badge = createFloatingBadge('stdout: ""', { border: '#38bdf8', sub: 'fd = 1' })
      badge.sprite.position.set(0.82, 1.08, 0.56)
      root.add(badge.sprite)

      return { root, tiles, waves, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const origin = new THREE.Vector3(-1.15, 0.74, 0.46)
      const firing = phaseIdx >= 1 && phaseIdx <= 3

      // Animación de la Tele Blender
      if (rig.loaded) {
        const pulse = firing ? Math.sin(localT * Math.PI) * 0.09 : 0
        applyBreathing(rig, elapsed, { amp: 0.02 + pulse * 0.4, speed: firing ? 8 : 2.6, yOffset: pulse })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * (firing ? 11 : 3)) * (firing ? 0.14 : 0.04)
          rig.head.rotation.y = rig.rest.headRot.y + (firing ? 0.22 : Math.sin(elapsed * 1.6) * 0.1)
        }
      }

      // Ondas sonoras 3D viajando desde la pantalla hacia el raíl
      st.waves.forEach((w) => {
        if (!firing) {
          w.mat.opacity = 0
          return
        }
        const u = (elapsed * 1.4 + w.mesh.userData.offset) % 1
        w.mesh.position.set(lerp(-1.05, 0.15, u), 0.72, lerp(0.48, 0.56, u))
        w.mesh.scale.setScalar(0.55 + u * 1.55)
        w.mat.opacity = (1 - u) * 0.75
        w.mat.color.set(phaseIdx === 1 ? 0x38bdf8 : phaseIdx === 2 ? 0x818cf8 : 0xf59e0b)
      })

      // Vuelo parabólico de cada carácter hacia su ranura en stdout
      const targetsX = [0.18, 0.82, 1.46]
      st.tiles.forEach((t, idx) => {
        const launchPhase = idx + 1
        if (phaseIdx < launchPhase) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        if (phaseIdx === launchPhase) {
          const p = smoothstep(0.08, 0.78, localT)
          const tx = lerp(origin.x, targetsX[idx], p)
          const ty = lerp(origin.y - 0.2, 0.08, p) + Math.sin(p * Math.PI) * 0.65
          const tz = lerp(origin.z, 0.56, p)
          t.group.position.set(tx, ty, tz)
          t.tileGroup.rotation.y = (1 - p) * Math.PI * 1.5
          t.setGlow(0.72)
          t.setHalo(p * 0.6)
        } else {
          t.group.position.set(targetsX[idx], 0.08, 0.56)
          t.tileGroup.position.y = t.baseTileY + (phaseIdx === 4 ? Math.sin(elapsed * 4 + idx) * 0.05 : 0)
          t.tileGroup.rotation.y = 0
          t.setGlow(phaseIdx === 4 ? 0.5 : 0.25)
          t.setHalo(0.35)
        }
      })

      const outStr =
        phaseIdx === 0 ? '""' : phaseIdx === 1 ? '"4"' : phaseIdx === 2 ? '"42"' : '"42!"'
      st.badge.update(`stdout: ${outStr}`, { border: phaseIdx === 4 ? '#10b981' : '#38bdf8' })
    },
  },

  /* ── 3. ft_strcpy · La Fotocopiadora de recetas ── */
  ft_strcpy: {
    id: 'ft_strcpy',
    title: 'La Fotocopiadora de recetas',
    character: 'La Fotocopiadora de recetas',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/ft_strcpy.glb',
    camPresets: {
      diorama:   { label: 'Diorama',      tx: 0.15,  ty: 1.02, tz: 0.25, dist: 6.4, yaw: 0.12, pitch: 0.26 },
      character: { label: 'Copiadora',    tx: -1.42, ty: 0.72, tz: -0.05, dist: 3.1, yaw: 0.34, pitch: 0.22 },
      algorithm: { label: 'src → dest',   tx: 0.85,  ty: 0.68, tz: 0.45, dist: 3.8, yaw: -0.08, pitch: 0.28 },
    },
    phases: [
      {
        id: 0,
        label: 'Preparar',
        code: 'char *ft_strcpy(char *s1, char *s2)',
        caption: 'Arriba está el original s2 = "Cafe\\0". Abajo espera el buffer destino s1.',
        duration: 2.0,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 's2', v: '"Cafe"' }, { k: 's1', v: '""' }],
      },
      {
        id: 1,
        label: "Clona 'C','a'",
        code: 's1[i] = s2[i]; // C, a',
        caption: 'El láser cian escanea s2[0..1] y clona "C" y "a" en la bandeja inferior s1.',
        duration: 3.0,
        vars: [{ k: 'i', v: '0 → 2', accent: true }, { k: 's1', v: '"Ca"' }],
      },
      {
        id: 2,
        label: "Clona 'f','e'",
        code: 's1[i] = s2[i]; // f, e',
        caption: 'Continúa copiando "f" y "e" byte a byte con chispas violetas.',
        duration: 3.0,
        vars: [{ k: 'i', v: '2 → 4', accent: true }, { k: 's1', v: '"Cafe"' }],
      },
      {
        id: 3,
        label: "Cierra '\\0'",
        code: "s1[i] = '\\0'; // ¡obligatorio!",
        caption: 'Al salir del while, escribe el nulo "\\0" al final de s1 para cerrar la cadena.',
        duration: 2.6,
        vars: [{ k: 'i', v: '4', accent: true }, { k: 's1[4]', v: "'\\0'" }],
      },
      {
        id: 4,
        label: 'return s1',
        code: 'return (s1); // puntero inicio',
        caption: 'Devuelve el puntero inicial s1 intacto con la copia completa "Cafe\\0".',
        duration: 2.4,
        vars: [{ k: 'return', v: 's1', accent: true }, { k: 's1', v: '"Cafe\\0"' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const chars = ['C', 'a', 'f', 'e', '\\0']
      const xs = [-0.20, 0.32, 0.84, 1.36, 1.88]

      // Bandeja superior (src) y bandeja inferior (dest)
      const trayGeo = new THREE.BoxGeometry(2.65, 0.05, 0.36)
      const trayTop = new THREE.Mesh(
        trayGeo,
        new THREE.MeshStandardMaterial({ color: 0x3b2f4a, roughness: 0.35, metalness: 0.65 })
      )
      trayTop.position.set(0.84, 0.96, 0.25)
      root.add(trayTop)

      const trayBot = new THREE.Mesh(
        trayGeo,
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 })
      )
      trayBot.position.set(0.84, 0.025, 0.65)
      trayBot.receiveShadow = true
      root.add(trayBot)

      const srcTiles = chars.map((ch, i) => {
        const isNull = i === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#2e1065',
          border: isNull ? '#ef4444' : '#a78bfa',
          fg: '#ffffff',
          scale: 0.88,
          halo: false,
        })
        t.group.position.set(xs[i], 0.99, 0.25)
        root.add(t.group)
        return t
      })

      const destTiles = chars.map((ch, i) => {
        const isNull = i === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#083344',
          border: isNull ? '#f87171' : '#22d3ee',
          fg: '#ffffff',
          scale: 0.88,
          halo: true,
        })
        t.group.position.set(xs[i], 0.05, 0.65)
        t.group.visible = false
        root.add(t.group)
        return t
      })

      // Barra láser escáner cian
      const laserBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.10, 0.95, 0.54),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.32 })
      )
      laserBar.position.set(xs[0], 0.56, 0.45)
      laserBar.visible = false
      root.add(laserBar)

      const beam = createEnergyBeam(0x22d3ee, 0.026)
      root.add(beam.mesh)

      const sparks = createSparkPool(root, 16, 0xc084fc, 0.036)
      const badge = createFloatingBadge('s1 = ""', { border: '#a78bfa', sub: 'ft_strcpy' })
      badge.sprite.position.set(0.84, 1.62, 0.30)
      root.add(badge.sprite)

      return { root, xs, srcTiles, destTiles, laserBar, beam, sparks, badge }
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

      // Tapa escáner articulada de la fotocopiadora Blender
      if (rig.loaded) {
        applyBreathing(rig, elapsed, { amp: 0.015 })
        if (rig.head) {
          const openAmt = scanIdx >= 0 ? 0.38 + Math.sin(elapsed * 7) * 0.12 : phaseIdx === 4 ? 0.18 : 0.05
          rig.head.rotation.x = rig.rest.headRot.x - openAmt
        }
      }

      st.srcTiles.forEach((t, i) => {
        t.setGlow(i === scanIdx ? 0.72 : 0.18)
      })

      st.destTiles.forEach((t, i) => {
        if (i >= copiedCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        if (i === scanIdx) {
          const drop = smoothstep(0.3, 0.9, scanSubT)
          t.group.position.set(st.xs[i], lerp(0.85, 0.05, drop), lerp(0.32, 0.65, drop))
          t.tileGroup.scale.setScalar(0.88 * (0.4 + 0.6 * drop))
          t.setGlow(0.75)
          t.setHalo(0.65)
        } else {
          t.group.position.set(st.xs[i], 0.05, 0.65)
          t.tileGroup.scale.setScalar(0.88)
          t.setGlow(phaseIdx === 4 ? 0.45 : 0.24)
          t.setHalo(phaseIdx === 4 ? 0.48 : 0.26)
        }
      })

      if (scanIdx >= 0) {
        const sx = st.xs[scanIdx]
        st.laserBar.visible = true
        st.laserBar.position.x = sx
        st.laserBar.material.color.setHex(scanIdx === 4 ? 0xef4444 : 0x22d3ee)
        st.beam.setEndpoints(
          new THREE.Vector3(sx, 1.15, 0.25),
          new THREE.Vector3(sx, 0.25, 0.65),
          0.85,
          scanIdx === 4 ? 0xef4444 : 0x22d3ee
        )
      } else {
        st.laserBar.visible = false
        st.beam.setEndpoints(new THREE.Vector3(), new THREE.Vector3(), 0)
      }

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = scanIdx >= 0
        if (!sp.visible) return
        const ang = elapsed * 4.5 + sp.userData.seed
        const rad = 0.22 + (i % 4) * 0.09
        sp.position.set(
          st.xs[scanIdx] + Math.cos(ang) * rad,
          0.35 + ((elapsed * 1.2 + i * 0.15) % 0.7),
          0.62 + Math.sin(ang) * rad
        )
        sp.rotation.x = elapsed * 4
      })

      const labels = ['s1 = ""', 's1 = "Ca"', 's1 = "Cafe"', 's1 = "Cafe\\0"', 'return s1']
      st.badge.update(labels[phaseIdx], { border: phaseIdx === 3 ? '#ef4444' : '#22d3ee' })
    },
  },

  /* ── 4. fizzbuzz · El Microondas que cuenta mal ── */
  fizzbuzz: {
    id: 'fizzbuzz',
    title: 'El Microondas que cuenta mal',
    character: 'El Microondas que cuenta mal',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/fizzbuzz.glb',
    camPresets: {
      diorama:   { label: 'Diorama',    tx: 0.15,  ty: 1.02, tz: 0.22, dist: 6.4, yaw: 0.14, pitch: 0.24 },
      character: { label: 'Microondas', tx: -1.45, ty: 0.72, tz: -0.02, dist: 3.1, yaw: 0.30, pitch: 0.18 },
      algorithm: { label: 'Múltiplos',  tx: 0.78,  ty: 0.75, tz: 0.48, dist: 3.6, yaw: -0.10, pitch: 0.26 },
    },
    phases: [
      {
        id: 0,
        label: '1, 2 → num',
        code: 'else ft_putnbr(i); // 1, 2',
        caption: 'Los números 1 y 2 no son divisibles por 3 ni por 5: se imprimen tal cual.',
        duration: 2.4,
        vars: [{ k: 'i', v: '1 → 2', accent: true }, { k: 'out', v: '1, 2' }],
      },
      {
        id: 1,
        label: '3 → fizz',
        code: 'else if (i % 3 == 0) write(1, "fizz", 4);',
        caption: '3 % 3 == 0: el microondas pita en verde esmeralda y dispara "fizz".',
        duration: 2.8,
        vars: [{ k: 'i', v: '3', accent: true }, { k: 'i % 3', v: '0' }, { k: 'out', v: '"fizz"' }],
      },
      {
        id: 2,
        label: '5 → buzz',
        code: 'else if (i % 5 == 0) write(1, "buzz", 4);',
        caption: '5 % 5 == 0: destello ámbar caliente y sale "buzz".',
        duration: 2.8,
        vars: [{ k: 'i', v: '5', accent: true }, { k: 'i % 5', v: '0' }, { k: 'out', v: '"buzz"' }],
      },
      {
        id: 3,
        label: '15 → fizzbuzz',
        code: 'if (i % 15 == 0) write(1, "fizzbuzz", 8);',
        caption: '¡Primero comprobar % 15! Con 15 estallan fuegos artificiales terracota-oro.',
        duration: 3.2,
        vars: [{ k: 'i', v: '15', accent: true }, { k: 'i % 15', v: '0' }, { k: 'out', v: '"fizzbuzz"' }],
      },
      {
        id: 4,
        label: '1 .. 100',
        code: 'while (i <= 100) { ... write(1, "\\n", 1); i++; }',
        caption: 'Recorre del 1 al 100 siempre cerrando cada línea con salto "\\n".',
        duration: 2.4,
        vars: [{ k: 'rango', v: '1..100', accent: true }, { k: 'orden', v: '%15→%3→%5' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      // Plataforma giratoria de contadores 3D
      const turntable = new THREE.Group()
      turntable.position.set(0.80, 0, 0.48)
      root.add(turntable)

      const baseDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.05, 0.08, 36),
        new THREE.MeshStandardMaterial({ color: 0x26262f, roughness: 0.32, metalness: 0.72 })
      )
      baseDisc.position.y = 0.04
      baseDisc.receiveShadow = true
      turntable.add(baseDisc)

      const ringEdge = new THREE.Mesh(
        new THREE.TorusGeometry(0.97, 0.025, 10, 40),
        new THREE.MeshStandardMaterial({ color: 0xd9a45b, roughness: 0.25, metalness: 0.85 })
      )
      ringEdge.rotation.x = Math.PI / 2
      ringEdge.position.y = 0.08
      turntable.add(ringEdge)

      // 4 pedestales rotativos (1/2, 3, 5, 15)
      const specs = [
        { ch: '2', border: '#94a3b8', sub: 'num' },
        { ch: '3', border: '#10b981', sub: '%3' },
        { ch: '5', border: '#f59e0b', sub: '%5' },
        { ch: '15', border: '#d9614a', sub: '%15' },
      ]
      const tiles = specs.map((sp, i) => {
        const ang = (i / 4) * Math.PI * 2
        const t = createCharTile(sp.ch, {
          bg: '#18181b',
          border: sp.border,
          fg: '#ffffff',
          scale: 0.98,
          pedestal: true,
          subtext: sp.sub,
        })
        t.group.position.set(Math.sin(ang) * 0.56, 0.08, Math.cos(ang) * 0.56)
        turntable.add(t.group)
        return t
      })

      // 18 orbes de fuegos artificiales 3D
      const orbGeo = new THREE.SphereGeometry(0.062, 12, 12)
      const orbs = Array.from({ length: 18 }, (_, i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x10b981,
          emissiveIntensity: 0.9,
          roughness: 0.15,
        })
        const m = new THREE.Mesh(orbGeo, mat)
        m.visible = false
        m.userData = {
          theta: (i / 18) * Math.PI * 2,
          phi: 0.35 + (i % 3) * 0.32,
          speed: 0.75 + (i % 4) * 0.22,
        }
        root.add(m)
        return { mesh: m, mat }
      })

      const badge = createFloatingBadge('1 → 2', { border: '#94a3b8', sub: 'stdout' })
      badge.sprite.position.set(0.80, 1.38, 0.48)
      root.add(badge.sprite)

      return { root, turntable, tiles, orbs, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const targetRot = -(Math.min(phaseIdx, 3) * Math.PI) / 2
      if (phaseIdx === 4) {
        st.turntable.rotation.y += 0.018
      } else {
        st.turntable.rotation.y += (targetRot - st.turntable.rotation.y) * 0.1
      }

      // Mantener fichas mirando de frente mientras gira el carrusel
      st.tiles.forEach((t, i) => {
        t.tileGroup.rotation.y = -st.turntable.rotation.y
        const active = i === phaseIdx || (phaseIdx === 4 && i === 3)
        t.tileGroup.position.y = t.baseTileY + (active ? 0.14 + Math.sin(elapsed * 7) * 0.05 : 0)
        t.setGlow(active ? 0.72 : 0.18)
      })

      if (phaseIdx === 0) {
        st.tiles[0].setChar(localT < 0.5 ? '1' : '2', { border: '#94a3b8', subtext: 'num' })
      }

      const burstColor =
        phaseIdx === 1 ? 0x10b981 : phaseIdx === 2 ? 0xf59e0b : phaseIdx === 3 ? 0xd9614a : 0xfbbf24
      const burstActive = phaseIdx >= 1

      // Microondas tiembla, gira el dial y cambia el brillo de su cristal
      if (rig.loaded) {
        const rattle = phaseIdx === 3 ? Math.sin(elapsed * 32) * 0.035 : burstActive ? Math.sin(elapsed * 20) * 0.015 : 0
        applyBreathing(rig, elapsed, { xOffset: rattle, yOffset: Math.abs(rattle) * 0.8 })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z + Math.sin(elapsed * 9) * (burstActive ? 0.08 : 0.02)
        }
        if (rig.extra.mwDial) {
          rig.extra.mwDial.rotation.z = elapsed * (phaseIdx === 3 ? 6 : 2.2)
        }
        if (rig.extra.mwGlass?.material?.emissive) {
          rig.extra.mwGlass.material.emissive.setHex(phaseIdx === 0 ? 0x38bdf8 : burstColor)
          rig.extra.mwGlass.material.emissiveIntensity = burstActive ? 0.9 + Math.sin(elapsed * 12) * 0.35 : 0.35
        }
      }

      // Fuegos artificiales de orbes 3D
      st.orbs.forEach((o, idx) => {
        if (!burstActive) {
          o.mesh.visible = false
          return
        }
        const cycle = (localT * 1.35 + (idx % 3) * 0.12) % 1
        const r = cycle * (phaseIdx === 3 ? 1.25 : 0.85) * o.mesh.userData.speed
        const y = 0.65 + Math.sin(cycle * Math.PI) * (phaseIdx === 3 ? 1.1 : 0.72)
        o.mesh.visible = true
        o.mesh.position.set(
          0.80 + Math.cos(o.mesh.userData.theta + elapsed * 1.4) * r,
          y,
          0.48 + Math.sin(o.mesh.userData.theta + elapsed * 1.4) * r
        )
        const sc = Math.max(0.01, (1 - cycle) * (phaseIdx === 3 ? 1.35 : 1.0))
        o.mesh.scale.setScalar(sc)
        const cHex = phaseIdx === 3 && idx % 2 === 0 ? 0xfbbf24 : burstColor
        o.mat.color.setHex(cHex)
        o.mat.emissive.setHex(cHex)
      })

      const badgeMap = [
        { t: localT < 0.5 ? '1' : '2', b: '#94a3b8' },
        { t: '"fizz"', b: '#10b981' },
        { t: '"buzz"', b: '#f59e0b' },
        { t: '"fizzbuzz"', b: '#d9614a' },
        { t: '1 .. 100', b: '#fbbf24' },
      ]
      const cur = badgeMap[phaseIdx]
      st.badge.update(cur.t, { border: cur.b })
    },
  },

  /* ── 5. first_word · El Cuchillo ── */
  first_word: {
    id: 'first_word',
    title: 'El Cuchillo',
    character: 'El Cuchillo',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/first_word.glb',
    camPresets: {
      diorama:   { label: 'Diorama',  tx: 0.12,  ty: 0.92, tz: 0.25, dist: 6.0, yaw: 0.10, pitch: 0.28 },
      character: { label: 'Cuchillo', tx: -0.95, ty: 0.85, tz: 0.22, dist: 3.1, yaw: 0.34, pitch: 0.20 },
      algorithm: { label: 'Tabla',    tx: 0.35,  ty: 0.52, tz: 0.25, dist: 3.4, yaw: -0.06, pitch: 0.36 },
    },
    phases: [
      {
        id: 0,
        label: 'Entrada',
        code: 'av[1] = "  42 !"',
        caption: 'La cadena tiene 2 espacios delante, luego "42", otro espacio y "!".',
        duration: 2.0,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 'out', v: '""' }],
      },
      {
        id: 1,
        label: 'Salta espacios',
        code: "while (s[i] == ' ' || s[i] == '\\t') i++;",
        caption: 'El Cuchillo salta limpiamente los 2 bloques oscuros de espacio inicial.',
        duration: 2.8,
        vars: [{ k: 'i', v: '0 → 2', accent: true }, { k: 'skip', v: "' ', ' '" }],
      },
      {
        id: 2,
        label: 'Imprime "42"',
        code: "while (s[i] && s[i] != ' ' && s[i] != '\\t') write(...);",
        caption: 'Alumbrado en esmeralda-oro, imprime "4" y "2" hasta topar con un delimitador.',
        duration: 3.0,
        vars: [{ k: 'i', v: '2 → 4', accent: true }, { k: 'out', v: '"42"' }],
      },
      {
        id: 3,
        label: '¡Corte en espacio!',
        code: "s[4] == ' ' // ¡STOP! Ignora '!'",
        caption: 'Clava el filo sobre el espacio tras "42": el resto de la cadena queda fuera.',
        duration: 2.8,
        vars: [{ k: 'i', v: '4', accent: true }, { k: 's[4]', v: "' '" }, { k: 'out', v: '"42"' }],
      },
      {
        id: 4,
        label: 'write("\\n")',
        code: 'write(1, "\\n", 1);',
        caption: 'Incluso si ac != 2 o no hay palabra, siempre imprime "\\n" al final.',
        duration: 2.2,
        vars: [{ k: 'final', v: '"42\\n"', accent: true }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      // 6 fichas sobre la tabla de cortar de Blender (cut_board top y = 0.105)
      const chars = ['␣', '␣', '4', '2', '␣', '!']
      const xs = [-0.68, -0.27, 0.14, 0.55, 0.96, 1.37]
      const tiles = chars.map((ch, idx) => {
        const isSpace = ch === '␣'
        const isWord = idx === 2 || idx === 3
        const t = createCharTile(ch, {
          bg: isSpace ? '#18181b' : isWord ? '#064e3b' : '#27272a',
          border: isSpace ? '#52525b' : isWord ? '#10b981' : '#71717a',
          fg: isSpace ? '#a1a1aa' : '#ffffff',
          scale: 0.80,
          halo: true,
        })
        t.group.position.set(xs[idx], 0.105, 0.22)
        root.add(t.group)
        return t
      })

      // Barrera roja de corte sobre el espacio final (índice 4)
      const chopBarrier = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.58, 0.72),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0 })
      )
      chopBarrier.position.set(xs[4], 0.39, 0.22)
      root.add(chopBarrier)

      const sparks = createSparkPool(root, 16, 0xfbbf24, 0.036)
      const badge = createFloatingBadge('out: ""', { border: '#10b981', sub: 'first_word' })
      badge.sprite.position.set(0.35, 1.15, 0.22)
      root.add(badge.sprite)

      return { root, xs, tiles, chopBarrier, sparks, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let knifeTargetX = -1.35
      let knifeTargetY = 0.55
      let knifeTilt = 0
      let sparkOriginX = 0.35
      let sparkActive = false

      if (phaseIdx === 0) {
        knifeTargetX = -1.25
        knifeTargetY = 0.58 + Math.sin(elapsed * 3) * 0.04
      } else if (phaseIdx === 1) {
        // Salta sobre los 2 espacios iniciales (xs[0] y xs[1])
        knifeTargetX = lerp(st.xs[0], st.xs[1] + 0.15, localT)
        knifeTargetY = 0.72 + Math.abs(Math.sin(localT * Math.PI * 2)) * 0.38
        knifeTilt = -0.22
      } else if (phaseIdx === 2) {
        // Ilumina '4' y '2'
        knifeTargetX = lerp(st.xs[2], st.xs[3], localT)
        knifeTargetY = 0.78 + Math.sin(localT * Math.PI * 2) * 0.12
        knifeTilt = 0.08
        sparkOriginX = knifeTargetX
        sparkActive = true
      } else if (phaseIdx === 3) {
        // ¡Tajo seco sobre el espacio final xs[4]!
        const chop = smoothstep(0.15, 0.45, localT)
        knifeTargetX = st.xs[4]
        knifeTargetY = lerp(1.05, 0.44, chop)
        knifeTilt = lerp(-0.35, 0.38, chop)
        sparkOriginX = st.xs[4]
        sparkActive = localT > 0.32
      } else {
        knifeTargetX = st.xs[4]
        knifeTargetY = 0.62 + Math.sin(elapsed * 4) * 0.05
        knifeTilt = 0.15
      }

      if (rig.loaded && rig.body) {
        rig.body.position.x += (knifeTargetX - rig.body.position.x) * 0.14
        rig.body.position.y += (knifeTargetY - rig.body.position.y) * 0.18
        rig.body.rotation.z += (knifeTilt - rig.body.rotation.z) * 0.16
      }

      st.tiles.forEach((t, i) => {
        const isWord = i === 2 || i === 3
        const lit =
          (phaseIdx === 2 && ((i === 2 && localT > 0.05) || (i === 3 && localT > 0.5))) ||
          (phaseIdx >= 3 && isWord)
        t.tileGroup.position.y = t.baseTileY + (lit ? 0.10 + Math.sin(elapsed * 6 + i) * 0.03 : 0)
        t.setGlow(lit ? 0.78 : i === 4 && phaseIdx >= 3 ? 0.5 : 0.10, i === 4 && phaseIdx >= 3 ? '#ef4444' : undefined)
        t.setHalo(lit ? 0.68 : 0.14)
        // Acentuar que '!' nunca se toca
        if (i === 5) t.tileGroup.scale.setScalar(phaseIdx >= 3 ? 0.68 : 0.80)
      })

      st.chopBarrier.material.opacity = phaseIdx >= 3 ? 0.55 + Math.sin(elapsed * 8) * 0.15 : 0

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkActive
        if (!sparkActive) return
        const ang = elapsed * 5 + sp.userData.seed
        const rad = 0.18 + (i % 4) * 0.09
        sp.position.set(
          sparkOriginX + Math.cos(ang) * rad,
          0.38 + Math.abs(Math.sin(elapsed * 6 + i)) * 0.42,
          0.22 + Math.sin(ang) * rad
        )
        sp.rotation.y = elapsed * 4
      })
      st.sparks.mat.color.setHex(phaseIdx === 3 ? 0xef4444 : 0xfbbf24)

      const outLabels = ['out: ""', 'skip spaces', 'out: "42"', 'STOP @ s[4]', '"42\\n"']
      st.badge.update(outLabels[phaseIdx], { border: phaseIdx === 3 ? '#ef4444' : '#10b981' })
    },
  },

  /* ── 6. rev_print · El Reverendo Moonwalk ── */
  rev_print: {
    id: 'rev_print',
    title: 'El Reverendo Moonwalk',
    character: 'El Reverendo Moonwalk',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/rev_print.glb',
    camPresets: {
      diorama:   { label: 'Diorama',   tx: 0.15,  ty: 1.05, tz: 0.12, dist: 6.5, yaw: 0.14, pitch: 0.24 },
      character: { label: 'Reverendo', tx: -0.95, ty: 0.92, tz: 0.15, dist: 3.4, yaw: 0.28, pitch: 0.18 },
      algorithm: { label: 'Espejo',    tx: 0.45,  ty: 0.72, tz: 0.35, dist: 4.1, yaw: -0.06, pitch: 0.26 },
    },
    phases: [
      {
        id: 0,
        label: 'Mide len',
        code: 'while (s[i]) i++; // i = 4',
        caption: 'El Reverendo avanza hacia la derecha midiendo "ROMA" hasta encontrar "\\0".',
        duration: 2.8,
        vars: [{ k: 'i', v: '0 → 4', accent: true }, { k: 'dir', v: '→ len' }],
      },
      {
        id: 1,
        label: "Moonwalk 'A'",
        code: "while (i--) write(1, &s[i], 1); // 'A'",
        caption: '¡Empieza el moonwalk! Retrocede a i = 3 y saca "A" al frente del espejo.',
        duration: 2.6,
        vars: [{ k: 'i', v: '3', accent: true }, { k: 'out', v: '"A"' }],
      },
      {
        id: 2,
        label: "'M' → 'O'",
        code: "write(1, &s[2], 1); write(1, &s[1], 1);",
        caption: 'Sigue deslizándose hacia atrás extrayendo "M" y luego "O".',
        duration: 3.0,
        vars: [{ k: 'i', v: '2 → 1', accent: true }, { k: 'out', v: '"AMO"' }],
      },
      {
        id: 3,
        label: "Final 'R'",
        code: "i == 0 → write(1, &s[0], 1); // 'R'",
        caption: 'Llega al principio (i = 0) y completa el reflejo luminoso "AMOR".',
        duration: 2.6,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 'out', v: '"AMOR"' }],
      },
      {
        id: 4,
        label: 'ROMA ↔ AMOR',
        code: 'write(1, "\\n", 1); // "AMOR\\n"',
        caption: '¡Magia de espejo! Recorrer desde len-1 hasta 0 invierte cualquier string.',
        duration: 2.4,
        vars: [{ k: 'in', v: '"ROMA"' }, { k: 'out', v: '"AMOR"', accent: true }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const srcChars = ['R', 'O', 'M', 'A', '\\0']
      const xs = [-0.30, 0.24, 0.78, 1.32, 1.86]

      // Fila trasera de entrada "ROMA\0"
      const srcTiles = srcChars.map((ch, i) => {
        const isNull = i === 4
        const t = createCharTile(ch, {
          bg: isNull ? '#450a0a' : '#1e1b4b',
          border: isNull ? '#ef4444' : '#818cf8',
          fg: '#ffffff',
          scale: 0.88,
          pedestal: true,
        })
        t.group.position.set(xs[i], 0, -0.18)
        root.add(t.group)
        return t
      })

      // Fila delantera de salida invertida "AMOR"
      const revChars = ['A', 'M', 'O', 'R']
      const outTiles = revChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#451a03',
          border: '#fbbf24',
          fg: '#fef3c7',
          scale: 0.94,
          halo: true,
        })
        t.group.position.set(xs[i], 0.02, 0.76)
        t.group.visible = false
        root.add(t.group)
        return t
      })

      const badge = createFloatingBadge('i: 0 → 4', { border: '#fbbf24', sub: 'rev_print' })
      badge.sprite.position.set(0.55, 1.35, 0.30)
      root.add(badge.sprite)

      const sparks = createSparkPool(root, 12, 0xfbbf24, 0.036)
      return { root, xs, srcTiles, outTiles, badge, sparks }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let revX = -1.45
      let moonwalking = false
      let outCount = 0
      let activeSrcIdx = 0

      if (phaseIdx === 0) {
        // Camina a la derecha midiendo 0 -> 4
        revX = lerp(-1.45, 1.35, localT)
        activeSrcIdx = Math.min(4, Math.floor(localT * 5))
      } else if (phaseIdx === 1) {
        moonwalking = true
        revX = lerp(1.35, 0.78, localT)
        activeSrcIdx = 3
        outCount = localT > 0.25 ? 1 : 0
      } else if (phaseIdx === 2) {
        moonwalking = true
        revX = lerp(0.78, -0.30, localT)
        activeSrcIdx = localT < 0.5 ? 2 : 1
        outCount = localT < 0.5 ? 2 : 3
      } else if (phaseIdx === 3) {
        moonwalking = true
        revX = lerp(-0.30, -1.45, localT)
        activeSrcIdx = 0
        outCount = 4
      } else {
        revX = -1.45
        activeSrcIdx = -1
        outCount = 4
      }

      if (rig.loaded) {
        const stride = Math.sin(elapsed * (moonwalking ? 10 : 7))
        const lift = Math.abs(stride) * 0.07
        applyBreathing(rig, elapsed, { xOffset: revX - rig.rest.bodyPos.x, yOffset: lift, zOffset: 0.16 })
        if (rig.body) {
          // En moonwalk mira hacia la derecha mientras desliza hacia la izquierda
          rig.body.rotation.y = rig.rest.bodyRot.y + (moonwalking ? 0.55 : phaseIdx === 0 ? 0.35 : 0.12)
          rig.body.rotation.z = moonwalking ? -0.10 : 0
        }
        if (rig.armL) rig.armL.rotation.x = rig.rest.armLRot.x + stride * 0.55
        if (rig.armR) rig.armR.rotation.x = rig.rest.armRRot.x - stride * 0.55
      }

      st.srcTiles.forEach((t, i) => {
        const on = i === activeSrcIdx
        t.tileGroup.position.y = t.baseTileY + (on ? 0.14 : 0)
        t.setGlow(on ? 0.7 : 0.16)
      })

      st.outTiles.forEach((t, i) => {
        if (i >= outCount) {
          t.group.visible = false
          return
        }
        t.group.visible = true
        t.tileGroup.position.y = t.baseTileY + (phaseIdx === 4 ? 0.08 + Math.sin(elapsed * 5 + i) * 0.05 : 0.04)
        t.setGlow(phaseIdx === 4 ? 0.62 : 0.38)
        t.setHalo(0.55)
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = moonwalking || phaseIdx === 4
        if (!sp.visible) return
        const ang = elapsed * 3.5 + sp.userData.seed
        sp.position.set(
          (phaseIdx === 4 ? 0.55 : revX) + Math.cos(ang) * 0.55,
          0.35 + Math.abs(Math.sin(elapsed * 4 + i)) * 0.5,
          0.55 + Math.sin(ang) * 0.45
        )
      })

      const texts = ['len: 0 → 4', 'out: "A"', 'out: "AMO"', 'out: "AMOR"', 'ROMA → AMOR']
      st.badge.update(texts[phaseIdx], { border: phaseIdx === 4 ? '#10b981' : '#fbbf24' })
    },
  },

  /* ── 7. rotone · El Ratón Teletransportador ── */
  rotone: {
    id: 'rotone',
    title: 'El Ratón Teletransportador',
    character: 'El Ratón Teletransportador',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/rotone.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.22,  ty: 0.98, tz: 0.24, dist: 6.5, yaw: 0.12, pitch: 0.24 },
      character: { label: 'Ratón',   tx: -1.35, ty: 0.78, tz: 0.12, dist: 3.1, yaw: 0.34, pitch: 0.20 },
      algorithm: { label: 'Portal',  tx: 0.95,  ty: 0.70, tz: 0.38, dist: 3.9, yaw: -0.14, pitch: 0.25 },
    },
    phases: [
      {
        id: 0,
        label: 'Entrada',
        code: 'str = "abyz"',
        caption: 'El Ratón prepara las letras "a", "b", "y" y la crítica "z" junto al portal.',
        duration: 2.0,
        vars: [{ k: 'str', v: '"abyz"', accent: true }, { k: 'regla', v: '+1 / z→a' }],
      },
      {
        id: 1,
        label: "'a'→'b', 'b'→'c'",
        code: "if (c >= 'a' && c <= 'y') c += 1;",
        caption: 'Salta sobre "a" y "b", desplazando cada una +1 posición en el alfabeto.',
        duration: 2.8,
        vars: [{ k: "'a'", v: "'b'", accent: true }, { k: "'b'", v: "'c'" }],
      },
      {
        id: 2,
        label: "'y' → 'z'",
        code: "'y' + 1 == 'z'",
        caption: 'Transforma "y" en "z" (última letra antes del salto de portal).',
        duration: 2.4,
        vars: [{ k: "'y'", v: "'z'", accent: true }, { k: 'out', v: '"bcz"' }],
      },
      {
        id: 3,
        label: "Portal 'z'→'a'",
        code: "else if (c == 'z') c = 'a';",
        caption: '¡Wrap-around! Lanza "z" en arco violeta a través del portal y emerge como "a".',
        duration: 3.2,
        vars: [{ k: "'z'", v: "'a'", accent: true }, { k: 'portal', v: 'z → a' }],
      },
      {
        id: 4,
        label: 'Resultado "bcza"',
        code: '// "abyz" → "bcza"',
        caption: 'Mismo patrón para mayúsculas (A-Y +1, Z→A); los demás caracteres no cambian.',
        duration: 2.4,
        vars: [{ k: 'out', v: '"bcza"', accent: true }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const xs = [-0.46, 0.12, 0.70, 1.28]
      const initChars = ['a', 'b', 'y', 'z']
      const tiles = initChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#1e1b4b',
          border: i === 3 ? '#a855f7' : '#38bdf8',
          fg: '#ffffff',
          scale: 0.92,
          pedestal: true,
        })
        t.group.position.set(xs[i], 0, 0.56)
        root.add(t.group)
        return t
      })

      // Vórtice brillante dentro del portal_ring de Blender ([1.85, 0.72, 0.05])
      const vortexMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), vortexMat)
      vortex.position.set(1.85, 0.72, 0.05)
      root.add(vortex)

      // Orbe viajero que cruza el portal ('z' -> 'a')
      const portalTile = createCharTile('z', {
        bg: '#3b0764',
        border: '#c084fc',
        fg: '#ffffff',
        scale: 0.80,
        halo: false,
      })
      portalTile.group.visible = false
      root.add(portalTile.group)

      const sparks = createSparkPool(root, 16, 0xc084fc, 0.036)
      const badge = createFloatingBadge('"abyz"', { border: '#a855f7', sub: 'rotone' })
      badge.sprite.position.set(0.55, 1.32, 0.50)
      root.add(badge.sprite)

      return { root, xs, tiles, vortex, vortexMat, portalTile, sparks, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let mouseX = -1.45
      let mouseHop = 0

      if (phaseIdx === 1) {
        mouseX = lerp(-1.2, 0.12, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.28
      } else if (phaseIdx === 2) {
        mouseX = lerp(0.12, 0.70, localT)
        mouseHop = Math.abs(Math.sin(localT * Math.PI)) * 0.28
      } else if (phaseIdx === 3) {
        mouseX = lerp(0.70, 1.15, smoothstep(0, 0.4, localT))
        mouseHop = Math.abs(Math.sin(localT * Math.PI * 2)) * 0.18
      } else {
        mouseX = -1.45
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { xOffset: mouseX - rig.rest.bodyPos.x, yOffset: mouseHop })
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (phaseIdx === 3 ? 0.35 : Math.sin(elapsed * 3) * 0.15)
        }
      }

      // Actualizar letras transformadas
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

      // Vuelo parabólico de 'z' a través del portal_ring de Blender [1.85, 0.72, 0.05]
      if (phaseIdx === 3) {
        st.portalTile.group.visible = true
        const p = localT
        if (p < 0.5) {
          const u = p * 2
          st.portalTile.setChar('z', { border: '#a855f7' })
          st.portalTile.group.position.set(
            lerp(1.28, 1.85, u),
            lerp(0.24, 0.72, u) + Math.sin(u * Math.PI) * 0.35,
            lerp(0.56, 0.05, u)
          )
        } else {
          const u = (p - 0.5) * 2
          st.portalTile.setChar('a', { border: '#34d399' })
          st.portalTile.group.position.set(
            lerp(1.85, 1.28, u),
            lerp(0.72, 0.24, u) + Math.sin(u * Math.PI) * 0.45,
            lerp(0.05, 0.56, u)
          )
        }
        st.portalTile.tileGroup.rotation.y = elapsed * 6
        st.tiles[3].tileGroup.visible = p > 0.86
      } else {
        st.portalTile.group.visible = false
        st.tiles[3].tileGroup.visible = true
      }

      // Vórtice del portal
      st.vortex.rotation.z = elapsed * 3
      st.vortexMat.opacity = phaseIdx === 3 ? 0.78 : 0.32 + Math.sin(elapsed * 3) * 0.12

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = phaseIdx >= 3
        if (!sp.visible) return
        const ang = elapsed * 4.5 + sp.userData.seed
        const rad = 0.44 + Math.sin(elapsed * 5 + i) * 0.12
        sp.position.set(1.85 + Math.cos(ang) * rad, 0.72 + Math.sin(ang) * rad, 0.08)
      })

      const badges = ['"abyz"', '"bc.." (+1)', '"bcz." (+1)', 'Portal: z → a', 'out: "bcza"']
      st.badge.update(badges[phaseIdx], { border: phaseIdx === 3 ? '#c084fc' : '#10b981' })
    },
  },

  /* ── 8. rot_13 · Habitación 13 Rótulo Roto ── */
  rot_13: {
    id: 'rot_13',
    title: 'Habitación 13 Rótulo Roto',
    character: 'Rueda Cifrada ROT13',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/rot_13.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.22,  ty: 1.02, tz: 0.25, dist: 6.4, yaw: 0.12, pitch: 0.22 },
      character: { label: 'Rueda',   tx: -1.15, ty: 0.90, tz: 0.10, dist: 3.1, yaw: 0.24, pitch: 0.14 },
      algorithm: { label: '±13',     tx: 0.98,  ty: 0.72, tz: 0.48, dist: 3.9, yaw: -0.08, pitch: 0.24 },
    },
    phases: [
      {
        id: 0,
        label: 'Disco en 0°',
        code: 'str = "anzm" // 26 letras = 13 + 13',
        caption: 'La rueda de 13 muescas divide el alfabeto en dos mitades exactas: a-m y n-z.',
        duration: 2.2,
        vars: [{ k: 'mitad 1', v: 'a..m (+13)', accent: true }, { k: 'mitad 2', v: 'n..z (-13)' }],
      },
      {
        id: 1,
        label: "'a' +13 → 'n'",
        code: "if (c >= 'a' && c <= 'm') c += 13;",
        caption: 'El disco interior gira 180° y el rayo dorado convierte "a" en "n".',
        duration: 2.8,
        vars: [{ k: "'a'", v: "+13 → 'n'", accent: true }, { k: 'giro', v: '180°' }],
      },
      {
        id: 2,
        label: "'n' -13 → 'a'",
        code: "else if (c >= 'n' && c <= 'z') c -= 13;",
        caption: 'El rayo índigo resta -13: "n" cruza al polo opuesto y regresa a "a".',
        duration: 2.8,
        vars: [{ k: "'n'", v: "-13 → 'a'", accent: true }, { k: 'simetría', v: 'a ↔ n' }],
      },
      {
        id: 3,
        label: "'z' ↔ 'm'",
        code: "'z' - 13 == 'm'  &&  'm' + 13 == 'z'",
        caption: 'Los dos extremos del alfabeto también se intercambian con exactitud milimétrica.',
        duration: 2.8,
        vars: [{ k: "'z'", v: "'m'", accent: true }, { k: "'m'", v: "'z'" }],
      },
      {
        id: 4,
        label: 'Simétrico 180°',
        code: '// "anzm" ↔ "namz" (involutivo)',
        caption: 'Aplicar rot_13 dos veces gira 360° y devuelve el texto original intacto.',
        duration: 2.4,
        vars: [{ k: 'out', v: '"namz"', accent: true }, { k: '360°', v: 'original' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const xs = [0.05, 0.65, 1.25, 1.85]
      const initChars = ['a', 'n', 'z', 'm']
      const borders = ['#fbbf24', '#818cf8', '#818cf8', '#fbbf24']
      const subs = ['+13', '-13', '-13', '+13']

      const tiles = initChars.map((ch, i) => {
        const t = createCharTile(ch, {
          bg: '#18181b',
          border: borders[i],
          fg: '#ffffff',
          scale: 0.94,
          pedestal: true,
          subtext: subs[i],
        })
        t.group.position.set(xs[i], 0, 0.54)
        root.add(t.group)
        return t
      })

      const beamGold = createEnergyBeam(0xfbbf24, 0.030)
      const beamIndigo = createEnergyBeam(0x818cf8, 0.030)
      root.add(beamGold.mesh, beamIndigo.mesh)

      const badge = createFloatingBadge('0° · "anzm"', { border: '#fbbf24', sub: 'rot_13' })
      badge.sprite.position.set(0.95, 1.32, 0.54)
      root.add(badge.sprite)

      return { root, xs, tiles, beamGold, beamIndigo, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      // Rotación suave de 180° (Math.PI) del disco interior de 13 muescas (char_head)
      let wheelAngle = 0
      if (phaseIdx === 1) wheelAngle = smoothstep(0.05, 0.85, localT) * Math.PI
      else if (phaseIdx === 2 || phaseIdx === 3) wheelAngle = Math.PI
      else if (phaseIdx === 4) wheelAngle = Math.PI + smoothstep(0.15, 0.85, localT) * Math.PI

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { amp: 0.015 })
        if (rig.head) {
          rig.head.rotation.z = rig.rest.headRot.z - wheelAngle
        }
      }

      const flippedA = phaseIdx >= 2 || (phaseIdx === 1 && localT > 0.55)
      const flippedN = phaseIdx >= 3 || (phaseIdx === 2 && localT > 0.55)
      const flippedZM = phaseIdx >= 4 || (phaseIdx === 3 && localT > 0.55)

      st.tiles[0].setChar(flippedA ? 'n' : 'a', { border: flippedA ? '#818cf8' : '#fbbf24', subtext: flippedA ? 'a+13' : '+13' })
      st.tiles[1].setChar(flippedN ? 'a' : 'n', { border: flippedN ? '#fbbf24' : '#818cf8', subtext: flippedN ? 'n-13' : '-13' })
      st.tiles[2].setChar(flippedZM ? 'm' : 'z', { border: flippedZM ? '#fbbf24' : '#818cf8', subtext: flippedZM ? 'z-13' : '-13' })
      st.tiles[3].setChar(flippedZM ? 'z' : 'm', { border: flippedZM ? '#818cf8' : '#fbbf24', subtext: flippedZM ? 'm+13' : '+13' })

      st.tiles.forEach((t, i) => {
        const active =
          (phaseIdx === 1 && i === 0) ||
          (phaseIdx === 2 && i === 1) ||
          (phaseIdx === 3 && (i === 2 || i === 3))
        t.tileGroup.position.y = t.baseTileY + (active ? 0.16 + Math.sin(elapsed * 7) * 0.04 : 0)
        t.setGlow(active ? 0.72 : 0.22)
      })

      const wheelCenter = new THREE.Vector3(-1.15, 0.85, 0.18)
      if (phaseIdx === 1) {
        st.beamGold.setEndpoints(wheelCenter, new THREE.Vector3(st.xs[0], 0.42, 0.54), 0.9, 0xfbbf24)
        st.beamIndigo.setEndpoints(wheelCenter, wheelCenter, 0)
      } else if (phaseIdx === 2) {
        st.beamGold.setEndpoints(wheelCenter, wheelCenter, 0)
        st.beamIndigo.setEndpoints(wheelCenter, new THREE.Vector3(st.xs[1], 0.42, 0.54), 0.9, 0x818cf8)
      } else if (phaseIdx === 3) {
        st.beamIndigo.setEndpoints(wheelCenter, new THREE.Vector3(st.xs[2], 0.42, 0.54), 0.85, 0x818cf8)
        st.beamGold.setEndpoints(wheelCenter, new THREE.Vector3(st.xs[3], 0.42, 0.54), 0.85, 0xfbbf24)
      } else {
        st.beamGold.setEndpoints(wheelCenter, wheelCenter, 0)
        st.beamIndigo.setEndpoints(wheelCenter, wheelCenter, 0)
      }

      const texts = ['0° · "anzm"', "180° · 'a'→'n'", "180° · 'n'→'a'", "'z'↔'m'", 'out: "namz"']
      st.badge.update(texts[phaseIdx], { border: phaseIdx === 2 ? '#818cf8' : '#fbbf24' })
    },
  },

  /* ── 9. repeat_alpha · El Loro Alfa ── */
  repeat_alpha: {
    id: 'repeat_alpha',
    title: 'El Loro Alfa',
    character: 'El Loro Alfa',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/repeat_alpha.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.15,  ty: 1.05, tz: 0.24, dist: 6.4, yaw: 0.12, pitch: 0.24 },
      character: { label: 'Loro',    tx: -1.42, ty: 1.02, tz: 0.08, dist: 3.1, yaw: 0.34, pitch: 0.16 },
      algorithm: { label: 'Torres',  tx: 0.70,  ty: 0.72, tz: 0.52, dist: 3.8, yaw: -0.08, pitch: 0.26 },
    },
    phases: [
      {
        id: 0,
        label: 'Fórmula',
        code: "rep = c - 'a' + 1;",
        caption: 'El Loro Alfa calcula cuántas veces repetir cada letra según su posición alfabética.',
        duration: 2.0,
        vars: [{ k: 'str', v: '"abc!"', accent: true }, { k: 'rep', v: "c - 'a' + 1" }],
      },
      {
        id: 1,
        label: "'a' × 1",
        code: "'a' - 'a' + 1 == 1 → \"a\"",
        caption: 'Aletea una vez y suelta 1 cubo brillante de "a".',
        duration: 2.4,
        vars: [{ k: 'c', v: "'a'" }, { k: 'rep', v: '1', accent: true }, { k: 'out', v: '"a"' }],
      },
      {
        id: 2,
        label: "'b' × 2",
        code: "'b' - 'a' + 1 == 2 → \"bb\"",
        caption: 'Doble aleteo: apila 2 cubos dorados de "b" en la segunda columna.',
        duration: 2.6,
        vars: [{ k: 'c', v: "'b'" }, { k: 'rep', v: '2', accent: true }, { k: 'out', v: '"abb"' }],
      },
      {
        id: 3,
        label: "'c' × 3",
        code: "'c' - 'a' + 1 == 3 → \"ccc\"",
        caption: 'Triple graznido: levanta una torre de 3 cubos esmeralda de "c".',
        duration: 2.8,
        vars: [{ k: 'c', v: "'c'" }, { k: 'rep', v: '3', accent: true }, { k: 'out', v: '"abbccc"' }],
      },
      {
        id: 4,
        label: "'!' × 1",
        code: 'else rep = 1; // "abbccc!"',
        caption: 'Los caracteres no alfabéticos como "!" siempre se imprimen una única vez.',
        duration: 2.4,
        vars: [{ k: 'c', v: "'!'" }, { k: 'rep', v: '1', accent: true }, { k: 'out', v: '"abbccc!"' }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const xs = [-0.24, 0.38, 1.00, 1.62]
      const cols = [
        { ch: 'a', count: 1, border: '#f43f5e', bg: '#4c0519' },
        { ch: 'b', count: 2, border: '#f59e0b', bg: '#451a03' },
        { ch: 'c', count: 3, border: '#10b981', bg: '#064e3b' },
        { ch: '!', count: 1, border: '#38bdf8', bg: '#082f49' },
      ]

      // Pedestales fijos
      cols.forEach((_, idx) => {
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.27, 0.06, 24),
          new THREE.MeshStandardMaterial({ color: 0xb88644, roughness: 0.28, metalness: 0.82 })
        )
        ped.position.set(xs[idx], 0.03, 0.52)
        ped.receiveShadow = true
        root.add(ped)
      })

      // Torres de cubos multiplicados
      const stacks = cols.map((col, colIdx) => {
        const items = Array.from({ length: col.count }, (_, stackIdx) => {
          const t = createCharTile(col.ch, {
            bg: col.bg,
            border: col.border,
            fg: '#ffffff',
            scale: 0.82,
            halo: stackIdx === 0,
          })
          t.group.position.set(xs[colIdx], 0.06 + stackIdx * 0.38, 0.52)
          t.group.visible = false
          root.add(t.group)
          return t
        })
        return { colIdx, x: xs[colIdx], items }
      })

      const badge = createFloatingBadge('rep = c - a + 1', { border: '#f43f5e', sub: 'repeat_alpha' })
      badge.sprite.position.set(0.69, 1.56, 0.52)
      root.add(badge.sprite)

      return { root, stacks, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      const flapping = phaseIdx >= 1
      const flapFreq = phaseIdx === 3 ? 16 : phaseIdx === 2 ? 12 : 9

      if (rig.loaded) {
        const bob = flapping ? Math.sin(elapsed * flapFreq) * 0.06 : Math.sin(elapsed * 2.5) * 0.02
        applyBreathing(rig, elapsed, { yOffset: bob })
        if (rig.armL) rig.armL.rotation.z = rig.rest.armLRot.z - (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 0.85 : 0.08)
        if (rig.armR) rig.armR.rotation.z = rig.rest.armRRot.z + (flapping ? Math.abs(Math.sin(elapsed * flapFreq)) * 0.85 : 0.08)
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (flapping ? 0.25 + Math.sin(elapsed * 6) * 0.12 : 0.1)
        }
      }

      const beakOrigin = new THREE.Vector3(-1.18, 1.28, 0.28)
      st.stacks.forEach((stack, sIdx) => {
        const activePhase = sIdx + 1
        stack.items.forEach((tile, level) => {
          const targetY = 0.06 + level * 0.38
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
              lerp(beakOrigin.x, stack.x, u),
              lerp(beakOrigin.y, targetY, u) + Math.sin(u * Math.PI) * 0.45,
              lerp(beakOrigin.z, 0.52, u)
            )
            tile.tileGroup.rotation.y = (1 - u) * Math.PI
            tile.setGlow(0.7)
          } else {
            tile.group.visible = true
            tile.group.position.set(stack.x, targetY, 0.52)
            tile.tileGroup.rotation.y = 0
            tile.setGlow(0.32)
          }
        })
      })

      const labels = ['rep = c-a+1', "'a' → 1", "'b' → 2", "'c' → 3", '"abbccc!"']
      const borders = ['#f43f5e', '#f43f5e', '#f59e0b', '#10b981', '#38bdf8']
      st.badge.update(labels[phaseIdx], { border: borders[phaseIdx] })
    },
  },

  /* ── 10. search_and_replace · El Ninja Reemplazador ── */
  search_and_replace: {
    id: 'search_and_replace',
    title: 'El Ninja Reemplazador',
    character: 'El Ninja Reemplazador',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/search_and_replace.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.15,  ty: 0.96, tz: 0.24, dist: 6.2, yaw: 0.12, pitch: 0.26 },
      character: { label: 'Ninja',   tx: -1.15, ty: 0.84, tz: 0.16, dist: 3.2, yaw: 0.32, pitch: 0.18 },
      algorithm: { label: 'Tabla',   tx: 0.35,  ty: 0.54, tz: 0.24, dist: 3.5, yaw: -0.06, pitch: 0.34 },
    },
    phases: [
      {
        id: 0,
        label: 'Validar args',
        code: 'if (ac == 4 && !av[2][1] && !av[3][1])',
        caption: 'Verifica 4 argumentos y que "a" y "o" sean de 1 carácter sobre "papas".',
        duration: 2.0,
        vars: [{ k: 'str', v: '"papas"' }, { k: 'swap', v: "'a' → 'o'", accent: true }],
      },
      {
        id: 1,
        label: "Salta 'p'",
        code: "s[0] == 'p' != 'a' → intacto",
        caption: 'El Ninja evalúa "p": no coincide con "a", así que lo deja pasar sin corte.',
        duration: 2.2,
        vars: [{ k: 'i', v: '0', accent: true }, { k: 's[0]', v: "'p'" }, { k: 'out', v: '"p"' }],
      },
      {
        id: 2,
        label: "Corta 1er 'a'",
        code: "if (s[1] == 'a') s[1] = 'o';",
        caption: '¡Tajo de katana carmesí! Lanza la primera "a" y cae el bloque esmeralda "o".',
        duration: 2.8,
        vars: [{ k: 'i', v: '1', accent: true }, { k: 'corte', v: "'a' → 'o'" }, { k: 'out', v: '"po"' }],
      },
      {
        id: 3,
        label: "Corta 2do 'a'",
        code: "if (s[3] == 'a') s[3] = 'o';",
        caption: 'Salta el segundo "p", corta el segundo "a" y sustituye por "o" luminoso.',
        duration: 3.0,
        vars: [{ k: 'i', v: '3', accent: true }, { k: 'corte', v: "'a' → 'o'" }, { k: 'out', v: '"popo"' }],
      },
      {
        id: 4,
        label: 'Salida "popos"',
        code: '// "papas" → "popos\\n"',
        caption: 'Reemplazo completado sobre toda la cadena cerrando siempre con "\\n".',
        duration: 2.4,
        vars: [{ k: 'in', v: '"papas"' }, { k: 'out', v: '"popos"', accent: true }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      // 5 bloques sobre sr_board (top y = 0.105)
      const chars = ['p', 'a', 'p', 'a', 's']
      const xs = [-0.62, -0.14, 0.34, 0.82, 1.30]
      const tiles = chars.map((ch, i) => {
        const isTarget = ch === 'a'
        const t = createCharTile(ch, {
          bg: isTarget ? '#450a0a' : '#1e293b',
          border: isTarget ? '#f43f5e' : '#94a3b8',
          fg: '#ffffff',
          scale: 0.84,
          halo: true,
        })
        t.group.position.set(xs[i], 0.105, 0.22)
        root.add(t.group)
        return t
      })

      // Bloques de reemplazo esmeralda 'o' para índices 1 y 3
      const replacements = [1, 3].map((idx) => {
        const t = createCharTile('o', {
          bg: '#064e3b',
          border: '#10b981',
          fg: '#ecfdf5',
          scale: 0.86,
          halo: true,
        })
        t.group.position.set(xs[idx], 1.4, 0.22)
        t.group.visible = false
        root.add(t.group)
        return { idx, tile: t }
      })

      const sparks = createSparkPool(root, 18, 0xf43f5e, 0.04)
      const badge = createFloatingBadge('"papas"', { border: '#f43f5e', sub: "'a' → 'o'" })
      badge.sprite.position.set(0.34, 1.24, 0.22)
      root.add(badge.sprite)

      return { root, xs, tiles, replacements, sparks, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      let ninjaX = -1.45
      let slash = 0
      let sparkX = -0.14
      let sparkOn = false

      if (phaseIdx === 1) {
        ninjaX = lerp(-1.45, -0.62, localT)
      } else if (phaseIdx === 2) {
        ninjaX = lerp(-0.62, -0.14, smoothstep(0, 0.35, localT))
        slash = Math.sin(smoothstep(0.25, 0.72, localT) * Math.PI)
        sparkX = st.xs[1]
        sparkOn = localT > 0.25 && localT < 0.82
      } else if (phaseIdx === 3) {
        ninjaX = lerp(-0.14, 0.82, smoothstep(0, 0.4, localT))
        slash = Math.sin(smoothstep(0.3, 0.75, localT) * Math.PI)
        sparkX = st.xs[3]
        sparkOn = localT > 0.3 && localT < 0.85
      } else if (phaseIdx === 4) {
        ninjaX = lerp(0.82, -1.35, smoothstep(0, 0.5, localT))
      }

      if (rig.loaded) {
        applyBreathing(rig, elapsed, { xOffset: ninjaX - rig.rest.bodyPos.x, zOffset: 0.42 })
        if (rig.armR) {
          rig.armR.rotation.x = rig.rest.armRRot.x - slash * 1.45
          rig.armR.rotation.z = rig.rest.armRRot.z + slash * 0.55
        }
        if (rig.head) {
          rig.head.rotation.y = rig.rest.headRot.y + (phaseIdx >= 1 && phaseIdx <= 3 ? 0.28 : 0)
        }
      }

      // Animar bloques 'a' saliendo despedidos y reemplazos 'o' cayendo
      const slice1 = phaseIdx > 2 ? 1 : phaseIdx === 2 ? smoothstep(0.35, 0.85, localT) : 0
      const slice2 = phaseIdx > 3 ? 1 : phaseIdx === 3 ? smoothstep(0.38, 0.88, localT) : 0
      const slices = [slice1, slice2]

      st.replacements.forEach(({ idx, tile }, k) => {
        const s = slices[k]
        const orig = st.tiles[idx]
        if (s <= 0.01) {
          orig.group.visible = true
          orig.group.position.set(st.xs[idx], 0.105, 0.22)
          orig.tileGroup.rotation.z = 0
          tile.group.visible = false
        } else {
          // El bloque 'a' sale volando hacia atrás/arriba
          orig.group.visible = s < 0.92
          orig.group.position.set(st.xs[idx] + s * 0.35, 0.105 + s * 1.6, 0.22 - s * 0.9)
          orig.tileGroup.rotation.z = s * 2.4

          // El bloque 'o' esmeralda cae con rebote en la tabla
          tile.group.visible = true
          const drop = smoothstep(0.15, 0.85, s)
          tile.group.position.set(st.xs[idx], lerp(1.35, 0.105, drop), 0.22)
          tile.setGlow(0.65)
          tile.setHalo(0.65)
        }
      })

      st.sparks.meshes.forEach((sp, i) => {
        sp.visible = sparkOn
        if (!sparkOn) return
        const ang = elapsed * 8 + sp.userData.seed
        const rad = 0.22 + (i % 5) * 0.09
        sp.position.set(
          sparkX + Math.cos(ang) * rad,
          0.35 + Math.abs(Math.sin(elapsed * 7 + i)) * 0.55,
          0.22 + Math.sin(ang) * rad
        )
      })

      const labels = ['"papas"', 'skip "p"', '"po..."', '"popo."', 'out: "popos"']
      st.badge.update(labels[phaseIdx], { border: phaseIdx === 4 ? '#10b981' : '#f43f5e' })
    },
  },

  /* ── 11. ulstr · Ultrón igualador ── */
  ulstr: {
    id: 'ulstr',
    title: 'Ultrón igualador',
    character: 'Ultrón igualador',
    roomModel: '/models/cocina/cocina_base.glb',
    actorModel: '/models/cocina/ulstr.glb',
    camPresets: {
      diorama:   { label: 'Diorama', tx: 0.15,  ty: 1.02, tz: 0.24, dist: 6.4, yaw: 0.12, pitch: 0.24 },
      character: { label: 'Ultrón',  tx: -1.45, ty: 0.96, tz: -0.02, dist: 3.1, yaw: 0.30, pitch: 0.16 },
      algorithm: { label: '±32',     tx: 0.72,  ty: 0.68, tz: 0.52, dist: 3.7, yaw: -0.08, pitch: 0.25 },
    },
    phases: [
      {
        id: 0,
        label: 'Detecta caso',
        code: 'str = "HoLa" // MAYÚS arriba, minús abajo',
        caption: 'Ultrón clasifica cada letra: mayúsculas arriba ("H","L") y minúsculas abajo ("o","a").',
        duration: 2.0,
        vars: [{ k: 'in', v: '"HoLa"', accent: true }, { k: 'delta', v: '±32' }],
      },
      {
        id: 1,
        label: "'H' +32 → 'h'",
        code: "if (c >= 'A' && c <= 'Z') c += 32;",
        caption: 'Descarga cian: "H" baja físicamente (+32 en ASCII) convirtiéndose en "h".',
        duration: 2.6,
        vars: [{ k: "'H'", v: "+32 → 'h'", accent: true }, { k: 'out', v: '"h..."' }],
      },
      {
        id: 2,
        label: "'o' -32 → 'O'",
        code: "else if (c >= 'a' && c <= 'z') c -= 32;",
        caption: 'Pulso ámbar: "o" sube con anillos eléctricos (-32 en ASCII) a "O".',
        duration: 2.6,
        vars: [{ k: "'o'", v: "-32 → 'O'", accent: true }, { k: 'out', v: '"hO.."' }],
      },
      {
        id: 3,
        label: "'L'→'l', 'a'→'A'",
        code: "'L' + 32 → 'l'  |  'a' - 32 → 'A'",
        caption: 'Las cuchillas giran al máximo e invierten simultáneamente "L" y "a".',
        duration: 2.8,
        vars: [{ k: "'L'", v: "'l'" }, { k: "'a'", v: "'A'", accent: true }],
      },
      {
        id: 4,
        label: 'Salida "hOlA"',
        code: '// "HoLa" → "hOlA\\n"',
        caption: 'Inversión limpia sin tocar números ni puntuación, cerrando con "\\n".',
        duration: 2.4,
        vars: [{ k: 'out', v: '"hOlA"', accent: true }],
      },
    ],
    setup(scene) {
      const root = new THREE.Group()
      scene.add(root)

      const xs = [-0.22, 0.38, 0.98, 1.58]
      const initChars = ['H', 'o', 'L', 'a']
      const isUpperInit = [true, false, true, false]
      const HIGH_Y = 0.72
      const LOW_Y = 0.08

      // Guías verticales sutiles donde suben/bajan los bloques
      const railGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.95, 10)
      const railMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 })
      xs.forEach((x) => {
        const r = new THREE.Mesh(railGeo, railMat)
        r.position.set(x, 0.48, 0.52)
        root.add(r)
      })

      const tiles = initChars.map((ch, i) => {
        const up = isUpperInit[i]
        const t = createCharTile(ch, {
          bg: up ? '#082f49' : '#451a03',
          border: up ? '#38bdf8' : '#f59e0b',
          fg: '#ffffff',
          scale: 0.92,
          halo: true,
        })
        t.group.position.set(xs[i], up ? HIGH_Y : LOW_Y, 0.52)
        root.add(t.group)
        return t
      })

      // Anillos eléctricos pulsantes alrededor de cada columna
      const rings = xs.map((x, i) => {
        const mat = new THREE.MeshBasicMaterial({
          color: isUpperInit[i] ? 0x38bdf8 : 0xf59e0b,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
        const m = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 10, 28), mat)
        m.rotation.x = Math.PI / 2
        m.position.set(x, 0.5, 0.52)
        root.add(m)
        return { mesh: m, mat }
      })

      const badge = createFloatingBadge('"HoLa"', { border: '#38bdf8', sub: 'ASCII ±32' })
      badge.sprite.position.set(0.68, 1.46, 0.52)
      root.add(badge.sprite)

      return { root, xs, HIGH_Y, LOW_Y, tiles, rings, badge }
    },
    update(st, phaseIdx, localT, elapsed, rig) {
      // Ultrón levita y las cuchillas de la batidora (char_arm_R) giran a toda velocidad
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

      // Progreso individual de cada letra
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
        t.setGlow(moving ? 0.85 : 0.26)
        t.setHalo(moving ? 0.75 : 0.22)

        const ring = st.rings[i]
        ring.mesh.position.y = y + 0.24
        ring.mesh.scale.setScalar(0.85 + Math.sin(elapsed * 14 + i) * 0.25)
        ring.mat.opacity = moving ? 0.82 : 0
        ring.mat.color.setHex(startsHigh ? 0x38bdf8 : 0xf59e0b)
      })

      const labels = ['"HoLa"', "'H' +32 → 'h'", "'o' -32 → 'O'", "'L'→'l', 'a'→'A'", 'out: "hOlA"']
      st.badge.update(labels[phaseIdx], { border: phaseIdx === 2 ? '#f59e0b' : '#38bdf8' })
    },
  },
}
