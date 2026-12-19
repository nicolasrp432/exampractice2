import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadCachedGlb } from '../glbCache'
import { attachRenderPause } from '../renderLifecycle'
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Camera,
  Maximize2,
  Minimize2,
  Box,
  Code2,
  Loader2,
  EyeOff,
  FileCode2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import clsx from 'clsx'
import SwapFrogDiorama3D from './SwapFrogDiorama3D'
import { COCINA_SCENES } from './cocinaScenes'

/* ─────────────────────────────────────────────────────────────────────────────
   PalaceDioramaStage3D · Motor Reutilizable Híbrido (Blender GLB + Three.js PBR)

   · Reutiliza la misma iluminación Pixar/editorial, cámara orbital 360°,
     HUD en vivo sincronizado con código C y controles paso a paso que
     `SwapFrogDiorama3D.jsx`, con caché en memoria de modelos GLB para
     cambiar al instante entre los 12 ejercicios de la Cocina.
   ──────────────────────────────────────────────────────────────────────────── */

/* Caché global compartida importada desde ../glbCache */

/** Busca un nodo Blender tolerando sufijos automáticos `.001`, `.002`, etc. */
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

function GenericCocinaDiorama({ sceneDef, height = 470 }) {
  const wrapperRef = useRef(null)
  const containerRef = useRef(null)

  const phases = sceneDef.phases
  const totalCycle = useMemo(() => phases.reduce((sum, p) => sum + p.duration, 0), [phases])
  const phaseStarts = useMemo(
    () =>
      phases.reduce((acc, p, idx) => {
        acc.push(idx === 0 ? 0 : acc[idx - 1] + phases[idx - 1].duration)
        return acc
      }, []),
    [phases]
  )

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
  const camGoalRef = useRef({ ...sceneDef.camPresets.diorama })

  useEffect(() => {
    playingRef.current = playing
  }, [playing])
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  // Reinicia cámara y timeline limpiamente al cambiar de ejercicio
  useEffect(() => {
    cycleTimeRef.current = 0
    setActivePhase(0)
    setActiveCam('diorama')
    camGoalRef.current = { ...sceneDef.camPresets.diorama }
  }, [sceneDef])

  const jumpToPhase = (phaseIdx) => {
    cycleTimeRef.current = (phaseStarts[phaseIdx] ?? 0) + 0.04
    setActivePhase(phaseIdx)
  }

  const selectCamPreset = (key) => {
    if (!sceneDef.camPresets[key]) return
    setActiveCam(key)
    camGoalRef.current = { ...sceneDef.camPresets[key] }
  }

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

    // Entorno PBR de estudio controlado (idéntico al calibrado en SwapFrogDiorama3D)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.42
    roomEnv.dispose()

    // Iluminación cálida equilibrada con alto contraste Pixar/editorial
    const hemi = new THREE.HemisphereLight(
      0xfff5e4,
      isDark ? 0x1e1928 : 0x8f7760,
      isDark ? 0.52 : 0.58
    )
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

    const winLight = new THREE.PointLight(0xffdfb0, 0.72, 9, 1.7)
    winLight.position.set(2.1, 2.3, -1.2)
    scene.add(winLight)

    // Rig del personaje Blender cargado desde GLB
    const rig = {
      loaded: false,
      root: null,
      body: null,
      head: null,
      armL: null,
      armR: null,
      stationProp: null,
      extra: {},
      rest: {
        bodyPos: new THREE.Vector3(),
        bodyRot: new THREE.Euler(),
        bodyScale: new THREE.Vector3(1, 1, 1),
        headRot: new THREE.Euler(),
        armLRot: new THREE.Euler(),
        armRRot: new THREE.Euler(),
      },
    }

    // Construimos la utilería algorítmica 3D PBR inmediatamente (antes incluso de que termine el GLB)
    const propsGroup = new THREE.Group()
    scene.add(propsGroup)
    const sceneState = sceneDef.setup(propsGroup, rig)

    // Carga cacheada en paralelo del escenario base + personaje Blender
    const clonedMaterials = []
    Promise.all([loadCachedGlb(sceneDef.roomModel), loadCachedGlb(sceneDef.actorModel)])
      .then(([roomGltf, actorGltf]) => {
        if (disposed) return

        const roomClone = roomGltf.scene.clone(true)
        roomClone.traverse((obj) => {
          obj.userData.isSharedGltf = true
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        scene.add(roomClone)

        const actorClone = actorGltf.scene.clone(true)
        actorClone.traverse((obj) => {
          obj.userData.isSharedGltf = true
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
            // Clonar material sólo si vamos a animar su emisivo (ej. mw_glow_glass)
            if (obj.name?.startsWith('mw_glow_glass') && obj.material) {
              obj.material = obj.material.clone()
              clonedMaterials.push(obj.material)
            }
          }
        })
        scene.add(actorClone)

        rig.root = actorClone
        rig.body = findByPrefix(actorClone, 'char_body') || actorClone
        rig.head = findByPrefix(actorClone, 'char_head')
        rig.armL = findByPrefix(actorClone, 'char_arm_L')
        rig.armR = findByPrefix(actorClone, 'char_arm_R')
        rig.stationProp = findByPrefix(actorClone, 'station_prop')
        rig.extra = {
          tvScreen: findByPrefix(actorClone, 'tv_screen'),
          mwGlass: findByPrefix(actorClone, 'mw_glow_glass'),
          mwDial: findByPrefix(actorClone, 'mw_dial_top'),
          portalRing: findByPrefix(actorClone, 'portal_ring'),
          mirrorGlass: findByPrefix(actorClone, 'mirror_glass'),
          cutBoard: findByPrefix(actorClone, 'cut_board'),
          srBoard: findByPrefix(actorClone, 'sr_board'),
        }

        rig.rest = {
          bodyPos: rig.body ? rig.body.position.clone() : new THREE.Vector3(),
          bodyRot: rig.body ? rig.body.rotation.clone() : new THREE.Euler(),
          bodyScale: rig.body ? rig.body.scale.clone() : new THREE.Vector3(1, 1, 1),
          headRot: rig.head ? rig.head.rotation.clone() : new THREE.Euler(),
          armLRot: rig.armL ? rig.armL.rotation.clone() : new THREE.Euler(),
          armRRot: rig.armR ? rig.armR.rotation.clone() : new THREE.Euler(),
        }
        rig.loaded = true
        setLoadingModels(false)
      })
      .catch(() => {
        if (!disposed) setLoadingModels(false)
      })

    // Órbita 360° + zoom rueda + pinch táctil 2 dedos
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
          camGoalRef.current.dist = Math.max(
            2.6,
            Math.min(11.5, camGoalRef.current.dist - (dist - lastPinchDist) * 0.02)
          )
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
      camGoalRef.current.pitch = Math.max(0.06, Math.min(1.15, camGoalRef.current.pitch + dy * 0.006))
    }

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId)
      if (activePointers.size < 2) lastPinchDist = 0
      dragging = false
      renderer.domElement.style.cursor = 'grab'
    }

    const onWheel = (e) => {
      e.preventDefault()
      camGoalRef.current.dist = Math.max(2.6, Math.min(11.5, camGoalRef.current.dist + e.deltaY * 0.006))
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
        cycleTimeRef.current = (cycleTimeRef.current + dt * speedRef.current) % totalCycle
      }

      const { index: phaseIdx, localT } = getPhaseInfo(phases, totalCycle, cycleTimeRef.current)
      if (phaseIdx !== lastReportedPhase) {
        lastReportedPhase = phaseIdx
        setActivePhase(phaseIdx)
      }

      // Cámara suave hacia preset / órbita del usuario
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

      // Actualiza animación Blender + utilería algorítmica Three.js
      sceneDef.update(sceneState, phaseIdx, localT, elapsed, rig)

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

      // Limpieza estricta de utilería local (sin destruir geometrías/materiales cacheados de GLB)
      propsGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach((m) => {
            m.map?.dispose()
            m.dispose()
          })
        }
      })
      clonedMaterials.forEach((m) => m.dispose())
      envTarget.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [sceneDef, phases, totalCycle, height])

  const phaseMeta = useMemo(() => phases[activePhase] || phases[0], [phases, activePhase])

  return (
    <div
      ref={wrapperRef}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden flex flex-col',
        isFullscreen ? 'h-[100dvh] rounded-none' : ''
      )}
    >
      {/* Cabecera Híbrida Blender GLB + Three.js PBR */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/70 px-2.5 sm:px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent border border-accent-line">
            <Box size={15} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-ink truncate">
                {sceneDef.title}
              </span>
              <code className="rounded bg-surface border border-line px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">
                {sceneDef.id}
              </code>
              <span className="hidden sm:inline-flex rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent-ink">
                Blender GLB + Three.js PBR
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-ink-soft">
              Arrastra 360° · Rueda o pellizco para zoom · Pulsa un paso de C para saltar
            </p>
          </div>
        </div>

        {/* Presets de cámara + Pantalla completa */}
        <div className="flex items-center gap-1 min-w-0 max-w-full">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 overflow-x-auto scrollbar-none">
            {Object.entries(sceneDef.camPresets).map(([key, preset]) => (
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

      {/* Escenario WebGL PBR */}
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
              <span>Cargando diorama Blender de {sceneDef.id}…</span>
            </div>
          </div>
        )}

        {/* HUD plegable en vivo: en móvil arranca recogido para no tapar el 3D */}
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
              {phaseMeta.vars?.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-line/70 pt-1.5 font-mono text-[10.5px]">
                  {phaseMeta.vars.map((item, idx) => (
                    <span key={`${item.k}-${idx}`} className="inline-flex items-center gap-1">
                      <span className={item.accent ? 'text-accent-ink font-semibold' : 'text-ink-faint'}>
                        {item.k}:
                      </span>
                      <span className={item.accent ? 'font-bold text-accent-ink' : 'font-bold text-ink'}>
                        {item.v}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Barra inferior compacta: Reproducción + Pasos C en carrusel horizontal */}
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

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none snap-x">
          <Code2 size={13} className="text-ink-faint shrink-0 mr-0.5" />
          {phases.map((p) => {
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

export default function PalaceDioramaStage3D({ exerciseId, height = 470 }) {
  if (exerciseId === 'ft_swap') {
    return <SwapFrogDiorama3D height={height} />
  }

  const sceneDef = COCINA_SCENES[exerciseId]
  if (!sceneDef) {
    return <SwapFrogDiorama3D height={height} />
  }

  return <GenericCocinaDiorama key={sceneDef.id} sceneDef={sceneDef} height={height} />
}
