import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  ChevronUp,
  Box,
  ArrowRight,
  Code2,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  CheckCircle2,
  MapPin,
  Footprints,
} from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { useProgressStore } from '@/store/progressStore'
import { personaDe } from '@/data/exercisePersonas'
import { locusDe, PALACE_ROOM_ORDER } from '@/data/palaceLoci'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import LeccionDelEjercicio from '@/components/lesson/LeccionDelEjercicio'
import RoomIcon, { PALACE_ROOMS, PALACE_ROOM_BY_ID } from './RoomIcon'

const Palace3DScene = lazy(() => import('@/components/three/Palace3DScene'))
const CocinaWorld3D = lazy(() => import('@/components/three/worlds/CocinaWorld3D'))
const SalonWorld3D = lazy(() => import('@/components/three/worlds/SalonWorld3D'))
const DormitorioWorld3D = lazy(() => import('@/components/three/worlds/DormitorioWorld3D'))
const GarajeWorld3D = lazy(() => import('@/components/three/worlds/GarajeWorld3D'))
const CasaCompletaWorld3D = lazy(() => import('@/components/three/worlds/CasaCompletaWorld3D'))

const UNIFIED_WORLD_ROOMS = new Set(['all', 'cocina', 'salon', 'dormitorio', 'garaje'])

const LEVEL_TO_ROOM = { 1: 'cocina', 2: 'salon', 3: 'dormitorio', 4: 'garaje' }
const ROOM_RANK = Object.fromEntries(PALACE_ROOM_ORDER.map((r, i) => [r, i]))

function CargandoPalacio3D() {
  return (
    <div className="flex h-[480px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-sunk text-center px-4">
      <Box size={28} className="text-accent animate-pulse" />
      <p className="text-sm font-bold text-ink">Construyendo el Palacio 3D y sus 56 loci animados…</p>
      <p className="text-xs text-ink-faint">Cocina · Salón · Dormitorio · Garaje con murales y esculturas WebGL</p>
    </div>
  )
}

export default function Palace3DDropdown({
  initialRoom = 'all', // 'all' | 'cocina' | 'salon' | 'dormitorio' | 'garaje'
  defaultOpen = false,
  initialMode = 'orbit',
  title = 'Palacio de la Memoria 3D · 56 imágenes locas',
  subtitle = 'Recorre Cocina, Salón, Dormitorio y Garaje en 3D real y abre el canvas interactivo de cada ejercicio sin salir del espacio.',
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [activeRoom, setActiveRoom] = useState(initialRoom)
  const [cameraMode, setCameraMode] = useState(initialMode)
  const [showCanvas, setShowCanvas] = useState(true)
  const [showRoomWorld, setShowRoomWorld] = useState(UNIFIED_WORLD_ROOMS.has(initialRoom))
  const [worldFocusNonce, setWorldFocusNonce] = useState(0)
  const ejercicios = useProgressStore((s) => s.ejercicios)

  const defaultExId = useMemo(() => {
    if (initialRoom !== 'all') {
      const rm = PALACE_ROOM_BY_ID[initialRoom]
      const list = catalogo
        .filter((e) => e.nivel === rm?.nivel)
        .sort((a, b) => locusDe(a.id).order - locusDe(b.id).order)
      if (list[0]) return list[0].id
    }
    return catalogo[0]?.id || 'ft_strlen'
  }, [initialRoom])

  const [selectedId, setSelectedId] = useState(defaultExId)

  const visibleExercises = useMemo(() => {
    const base =
      activeRoom === 'all'
        ? catalogo
        : (() => {
            const rm = PALACE_ROOM_BY_ID[activeRoom]
            return rm ? catalogo.filter((e) => e.nivel === rm.nivel) : catalogo
          })()

    return [...base].sort((a, b) => {
      const la = locusDe(a.id)
      const lb = locusDe(b.id)
      const rd = (ROOM_RANK[la.room] ?? 99) - (ROOM_RANK[lb.room] ?? 99)
      return rd !== 0 ? rd : la.order - lb.order
    })
  }, [activeRoom])

  const selectedExercise = useMemo(
    () => catalogo.find((e) => e.id === selectedId) || visibleExercises[0] || catalogo[0],
    [selectedId, visibleExercises]
  )

  const selectedPersona = useMemo(
    () => (selectedExercise ? personaDe(selectedExercise.id) : null),
    [selectedExercise]
  )

  const selectedLocus = useMemo(
    () => (selectedExercise ? locusDe(selectedExercise.id) : null),
    [selectedExercise]
  )

  const selectedStatus = ejercicios[selectedExercise?.id]?.estado || 'no_iniciado'
  const selectedRoomObj = PALACE_ROOM_BY_ID[LEVEL_TO_ROOM[selectedExercise?.nivel] || 'cocina']
  const isCasaCompletaActive = showRoomWorld && activeRoom === 'all'
  const isCocinaWorldActive = showRoomWorld && activeRoom === 'cocina'
  const isSalonWorldActive = showRoomWorld && activeRoom === 'salon'
  const isDormitorioWorldActive = showRoomWorld && activeRoom === 'dormitorio'
  const isGarajeWorldActive = showRoomWorld && activeRoom === 'garaje'
  const isRoomWorldActive =
    isCasaCompletaActive ||
    isCocinaWorldActive ||
    isSalonWorldActive ||
    isDormitorioWorldActive ||
    isGarajeWorldActive

  const handleRoomSwitch = (roomId) => {
    setActiveRoom(roomId)
    setShowRoomWorld(UNIFIED_WORLD_ROOMS.has(roomId))
    if (roomId !== 'all') {
      const rm = PALACE_ROOM_BY_ID[roomId]
      const list = catalogo
        .filter((e) => e.nivel === rm?.nivel)
        .sort((a, b) => locusDe(a.id).order - locusDe(b.id).order)
      if (list[0] && selectedExercise?.nivel !== rm?.nivel) {
        setSelectedId(list[0].id)
      }
    }
  }

  const handlePickExercise = (exId, roomId) => {
    setSelectedId(exId)
    if (roomId && activeRoom !== 'all' && activeRoom !== roomId) {
      setActiveRoom(roomId)
      setShowRoomWorld(UNIFIED_WORLD_ROOMS.has(roomId))
    }
  }

  const toggleRoomWorld = () => {
    setShowRoomWorld((v) => !v)
  }

  const startLociWalkthrough = () => {
    setOpen(true)
    setShowRoomWorld(false)
    setCameraMode('walkthrough')
    if (visibleExercises[0] && !visibleExercises.some((e) => e.id === selectedId)) {
      setSelectedId(visibleExercises[0].id)
    }
  }

  const totalMastered = useMemo(
    () => catalogo.filter((e) => ejercicios[e.id]?.estado === 'dominado').length,
    [ejercicios]
  )

  return (
    <section className="rounded-2xl border border-line bg-surface shadow-soft overflow-hidden">
      {/* Cabecera desplegable */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-sunk/60 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Cluster de iconos isométricos 3D */}
          <div className="flex items-center -space-x-2 shrink-0">
            {initialRoom === 'all' ? (
              PALACE_ROOMS.map((rm) => (
                <span
                  key={rm.id}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-paper shadow-2xs"
                >
                  <RoomIcon nivel={rm.nivel} size={26} />
                </span>
              ))
            ) : (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent-line bg-accent-soft shadow-2xs">
                <RoomIcon room={initialRoom} size={34} />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-ink tracking-tight">
                {title}
              </h2>
              <span className="rounded-full bg-accent-soft text-accent-ink border border-accent-line px-2 py-0.5 font-mono text-[10.5px] font-bold">
                3D Real · {totalMastered}/{catalogo.length}
              </span>
            </div>
            <p className="text-xs text-ink-soft mt-0.5 line-clamp-1">{subtitle}</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start sm:self-center shrink-0 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-bold text-ink">
          <Box size={14} className="text-accent" />
          <span>{open ? 'Ocultar escenario 3D' : 'Desplegar escenario 3D'}</span>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {/* Contenido desplegable: Escenario 3D + Canvas de ejercicio integrado */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="overflow-hidden border-t border-line"
          >
            <div className="p-3 sm:p-4 space-y-3.5 bg-paper/50">
              {/* Barra superior de selección de habitación + acceso directo Recorrido Loci + toggle Canvas */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none snap-x">
                  <button
                    type="button"
                    onClick={() => handleRoomSwitch('all')}
                    className={clsx(
                      'shrink-0 snap-start inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 sm:py-1.5 text-xs font-bold transition-all',
                      activeRoom === 'all'
                        ? 'border-accent bg-accent text-white shadow-xs'
                        : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                    )}
                  >
                    <Sparkles size={13} />
                    <span>Casa completa ({catalogo.length})</span>
                  </button>

                  {PALACE_ROOMS.map((rm) => {
                    const count = catalogo.filter((e) => e.nivel === rm.nivel).length
                    const done = catalogo.filter(
                      (e) => e.nivel === rm.nivel && ejercicios[e.id]?.estado === 'dominado'
                    ).length
                    const on = activeRoom === rm.id
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => handleRoomSwitch(rm.id)}
                        className={clsx(
                          'shrink-0 snap-start inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-all',
                          on
                            ? 'border-accent-line bg-accent-soft text-accent-ink shadow-xs font-bold'
                            : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                        )}
                      >
                        <RoomIcon nivel={rm.nivel} size={18} />
                        <span>{rm.nombre}</span>
                        <span className="font-mono text-[10.5px] opacity-75">
                          {done}/{count}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={toggleRoomWorld}
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors',
                      isRoomWorldActive
                        ? 'border-accent bg-accent text-white shadow-xs'
                        : 'border-accent-line bg-accent-soft text-accent-ink hover:opacity-90'
                    )}
                  >
                    <Box size={14} />
                    <span>
                      {isRoomWorldActive
                        ? 'Mapa esquemático 3D'
                        : activeRoom === 'all'
                        ? 'Casa Completa 3D (56 escenas)'
                        : activeRoom === 'cocina'
                        ? 'Mundo 3D Cocina (12 escenas)'
                        : activeRoom === 'salon'
                        ? 'Mundo 3D Salón (19 escenas)'
                        : activeRoom === 'dormitorio'
                        ? 'Mundo 3D Dormitorio (15 escenas)'
                        : 'Mundo 3D Garaje (10 escenas)'}
                    </span>
                  </button>

                  {!isRoomWorldActive && (
                    <button
                      type="button"
                      onClick={() => {
                        if (cameraMode === 'walkthrough') setCameraMode('orbit')
                        else startLociWalkthrough()
                      }}
                      className={clsx(
                        'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors',
                        cameraMode === 'walkthrough'
                          ? 'border-accent bg-accent text-white shadow-xs'
                          : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                      )}
                    >
                      <Footprints size={14} />
                      <span>{cameraMode === 'walkthrough' ? 'En Recorrido Loci' : 'Recorrido Loci'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowCanvas((v) => !v)}
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                      showCanvas
                        ? 'border-accent-line bg-accent-soft text-accent-ink'
                        : 'border-line bg-surface text-ink-soft hover:text-ink'
                    )}
                  >
                    {showCanvas ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
                    <span>{showCanvas ? 'Ocultar canvas' : 'Abrir canvas'}</span>
                  </button>
                </div>
              </div>

              {/* Rejilla integrada: Mundo 3D Cocina (12 escenas vivas) / Mapa del Palacio + Canvas del Ejercicio */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
                <div className={clsx(showCanvas ? 'xl:col-span-7' : 'xl:col-span-12', 'min-w-0 space-y-2.5')}>
                  <Suspense fallback={<CargandoPalacio3D />}>
                    {isCasaCompletaActive ? (
                      <CasaCompletaWorld3D
                        selectedId={selectedExercise?.id}
                        focusNonce={worldFocusNonce}
                        onSelectExercise={(id) => handlePickExercise(id, 'all')}
                        height={540}
                      />
                    ) : isCocinaWorldActive ? (
                      <CocinaWorld3D
                        selectedId={selectedExercise?.id}
                        focusNonce={worldFocusNonce}
                        onSelectExercise={(id) => handlePickExercise(id, 'cocina')}
                        height={540}
                      />
                    ) : isSalonWorldActive ? (
                      <SalonWorld3D
                        selectedId={selectedExercise?.id}
                        focusNonce={worldFocusNonce}
                        onSelectExercise={(id) => handlePickExercise(id, 'salon')}
                        height={540}
                      />
                    ) : isDormitorioWorldActive ? (
                      <DormitorioWorld3D
                        selectedId={selectedExercise?.id}
                        focusNonce={worldFocusNonce}
                        onSelectExercise={(id) => handlePickExercise(id, 'dormitorio')}
                        height={540}
                      />
                    ) : isGarajeWorldActive ? (
                      <GarajeWorld3D
                        selectedId={selectedExercise?.id}
                        focusNonce={worldFocusNonce}
                        onSelectExercise={(id) => handlePickExercise(id, 'garaje')}
                        height={540}
                      />
                    ) : (
                      <Palace3DScene
                        activeRoom={activeRoom}
                        selectedId={selectedExercise?.id}
                        ejercicios={ejercicios}
                        onSelectExercise={handlePickExercise}
                        onSelectRoom={handleRoomSwitch}
                        cameraMode={cameraMode}
                        onCameraModeChange={setCameraMode}
                        height={540}
                      />
                    )}
                  </Suspense>

                  {/* Carrusel rápido de tótems ordenados por secuencia Loci */}
                  <div className="rounded-xl border border-line bg-surface p-2">
                    <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                        {activeRoom === 'all'
                          ? 'Ruta completa de Loci (56)'
                          : `Ruta Loci en ${PALACE_ROOM_BY_ID[activeRoom]?.nombre} (${visibleExercises.length})`}
                      </span>
                      <span className="text-[10.5px] text-ink-faint hidden sm:inline">
                        Pulsa un locus para enfocarlo en 3D y abrir su canvas
                      </span>
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
                      {visibleExercises.map((ex) => {
                        const isSel = ex.id === selectedExercise?.id
                        const done = ejercicios[ex.id]?.estado === 'dominado'
                        const loc = locusDe(ex.id)
                        const has3D = true
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => {
                              const targetRoom = activeRoom === 'all' ? 'all' : LEVEL_TO_ROOM[ex.nivel]
                              handlePickExercise(ex.id, targetRoom)
                              if (UNIFIED_WORLD_ROOMS.has(targetRoom)) {
                                setWorldFocusNonce((n) => n + 1)
                              }
                              setShowCanvas(true)
                            }}
                            className={clsx(
                              'shrink-0 snap-start inline-flex items-center gap-2 rounded-lg border pl-1.5 pr-2.5 py-1 text-left transition-all',
                              isSel
                                ? 'border-accent bg-accent-soft text-accent-ink shadow-2xs'
                                : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                            )}
                          >
                            <MnemonicAvatar
                              exerciseId={ex.id}
                              emoji={ex.emoji}
                              alt={ex.nombre}
                              size="xs"
                              className="h-7 w-7 rounded-md"
                            />
                            <div className="min-w-0 leading-tight">
                              <div className="flex items-center gap-1">
                                <span className={clsx('font-mono text-[11px]', isSel ? 'font-extrabold' : 'font-semibold')}>
                                  {ex.nombre}
                                </span>
                                {has3D && (
                                  <span
                                    title="Escena 3D Real Blender disponible"
                                    className="inline-flex items-center gap-0.5 rounded bg-accent-soft border border-accent-line px-1 py-px font-mono text-[8.5px] font-extrabold text-accent-ink shrink-0"
                                  >
                                    <span className="h-1 w-1 rounded-full bg-accent" />
                                    3D
                                  </span>
                                )}
                                {done && <CheckCircle2 size={11} className="text-ok shrink-0" />}
                              </div>
                              <div className="flex items-center gap-0.5 text-[10px] opacity-80 truncate max-w-[130px]">
                                <MapPin size={9} className="shrink-0" />
                                <span className="truncate">
                                  #{loc.order} · {loc.locus}
                                </span>
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Canvas del ejercicio perfectamente integrado en el mismo espacio */}
                {showCanvas && selectedExercise && (
                  <div className="xl:col-span-5 min-w-0 rounded-xl border border-line bg-surface p-3.5 shadow-soft space-y-3">
                    <div className="flex items-start gap-3 pb-3 border-b border-line">
                      <MnemonicAvatar
                        exerciseId={selectedExercise.id}
                        emoji={selectedExercise.emoji}
                        alt={selectedExercise.personaje || selectedExercise.nombre}
                        size="md"
                        className="shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 rounded-md border border-line bg-sunk px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                            <RoomIcon nivel={selectedExercise.nivel} size={14} />
                            <span>
                              {selectedRoomObj?.nombre} · N{selectedExercise.nivel}
                            </span>
                          </span>
                          {selectedLocus && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-accent-line bg-accent-soft px-1.5 py-0.5 text-[10.5px] font-bold text-accent-ink">
                              <MapPin size={10} />
                              <span>
                                #{selectedLocus.order} · {selectedLocus.locus}
                              </span>
                            </span>
                          )}
                          <span
                            className={clsx(
                              'rounded-full px-2 py-0.5 text-[10px] font-bold',
                              selectedStatus === 'dominado'
                                ? 'bg-ok-soft text-ok'
                                : selectedStatus === 'practicando'
                                ? 'bg-warn-soft text-warn'
                                : 'bg-sunk text-ink-faint'
                            )}
                          >
                            {selectedStatus === 'dominado'
                              ? 'Dominado'
                              : selectedStatus === 'practicando'
                              ? 'Practicando'
                              : 'Sin iniciar'}
                          </span>
                        </div>
                        <h3 className="mt-1 font-mono text-base font-extrabold text-ink truncate">
                          {selectedExercise.nombre}
                        </h3>
                        <p className="text-xs font-semibold text-accent-ink truncate">
                          {selectedExercise.personaje}
                        </p>
                      </div>
                    </div>

                    {/* Escena visual mnemotécnica del Locus + regla C */}
                    {selectedLocus?.cue && (
                      <div className="rounded-lg border border-line bg-sunk/70 px-3 py-2 text-xs leading-relaxed text-ink-soft">
                        <span className="font-bold text-ink">Escena en {selectedLocus.locus}: </span>
                        {selectedLocus.cue}
                      </div>
                    )}

                    {selectedPersona?.regla && (
                      <div className="rounded-lg border border-accent-line bg-accent-soft px-2.5 py-1.5 font-mono text-[11px] font-semibold text-accent-ink">
                        {selectedPersona.regla}
                      </div>
                    )}

                    {/* Canvas interactivo 2D / 3D de la lección del ejercicio */}
                    <div className="max-h-[430px] overflow-y-auto pr-0.5">
                      <LeccionDelEjercicio key={selectedExercise.id} id={selectedExercise.id} compact />
                    </div>

                    {/* Acciones directas */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                      <Link
                        to={`/practicar/${selectedExercise.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sunk px-3 py-1.5 text-xs font-semibold text-ink hover:border-line-strong transition-colors"
                      >
                        <Code2 size={13} />
                        <span>Practicar C</span>
                      </Link>
                      <Link
                        to={`/ejercicio/${selectedExercise.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-white px-3.5 py-1.5 text-xs font-bold shadow-xs hover:opacity-95 transition-opacity"
                      >
                        <span>Abrir ejercicio completo</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
