import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Map,
  BrainCircuit,
  Users,
  ArrowLeft,
  ArrowRight,
  Search,
  MapPin,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import clsx from 'clsx';
import { catalogo as allExercises } from '@/data/catalogo';
import { PALACE_ROOM_MEDIA, locusDe } from '@/data/palaceLoci';
import { useProgressStore } from '@/store/progressStore';
import AnkiFlashcardStudio from '@/components/flashcards/AnkiFlashcardStudio';
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar';
import RoomIcon, { PALACE_ROOMS, PALACE_ROOM_BY_ID, PALACE_ROOM_BY_LEVEL } from '@/components/palace/RoomIcon';
import Palace3DDropdown from '@/components/palace/Palace3DDropdown';
import GuidedTour, { PALACE_TOUR_STEPS, FLASHCARDS_TOUR_STEPS } from '@/components/common/GuidedTour';

function PalaceView({ ejercicios }) {
  const [zoomedRoom, setZoomedRoom] = useState(null);
  const navigate = useNavigate();

  const getExercisesForRoom = useCallback(
    (level) =>
      allExercises
        .filter((e) => e.nivel === level)
        .sort((a, b) => locusDe(a.id).order - locusDe(b.id).order),
    []
  );

  if (zoomedRoom) {
    const room = PALACE_ROOM_BY_ID[zoomedRoom] || PALACE_ROOMS[0];
    const roomExercises = getExercisesForRoom(room.nivel);
    const dominados = roomExercises.filter((ex) => ejercicios[ex.id]?.estado === 'dominado').length;
    const pct = roomExercises.length ? Math.round((dominados / roomExercises.length) * 100) : 0;
    const roomImg = PALACE_ROOM_MEDIA[room.id];

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        {/* Banner arquitectónico de la habitación con render Nano Banana 3 */}
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
          <div className="relative min-h-[215px] sm:h-56 w-full overflow-hidden">
            {roomImg && (
              <img
                src={roomImg}
                alt={`Habitación ${room.nombre} del Palacio de la Memoria`}
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />

            {/* Botón volver */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
              <button
                type="button"
                onClick={() => setZoomedRoom(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md hover:bg-black/75 transition-colors"
              >
                <ArrowLeft size={15} />
                <span>Volver al Palacio</span>
              </button>
            </div>

            {/* Información superpuesta */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="inline-flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-surface/90 shadow-md backdrop-blur-xs">
                  <RoomIcon nivel={room.nivel} size={38} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      {room.nombre}
                    </h2>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs"
                      style={{ backgroundColor: room.accentHex }}
                    >
                      Nivel {room.nivel} · {roomExercises.length} loci
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/85 mt-0.5 line-clamp-1">
                    {room.tagline} — {room.desc}
                  </p>
                </div>
              </div>

              <div className="sm:w-56 shrink-0 rounded-xl border border-white/15 bg-black/45 p-2.5 backdrop-blur-md">
                <div className="flex items-center justify-between text-[11px] font-bold text-white/90 mb-1.5">
                  <span>Progreso de la sala</span>
                  <span className="font-mono">
                    {dominados}/{roomExercises.length} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: room.accentHex }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Escenario 3D abierto enfocado en esta habitación */}
        <Palace3DDropdown
          key={room.id}
          initialRoom={room.id}
          defaultOpen
          title={`Escenario 3D: ${room.nombre} (${roomExercises.length} loci animados)`}
          subtitle={`Recorre la ruta Loci de ${room.nombre} en 3D real con su canvas interactivo integrado.`}
        />

        {/* Tarjetas de Loci ordenadas por ruta */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">
              Ruta de Loci en {room.nombre} ({roomExercises.length})
            </h3>
            <span className="text-xs text-ink-faint">
              Pulsa cualquier locus para abrir la lección completa
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {roomExercises.map((ex, i) => {
              const estado = ejercicios[ex.id]?.estado || 'no_iniciado';
              const loc = locusDe(ex.id);
              const estadoCard =
                estado === 'dominado'
                  ? 'border-ok/40 bg-ok-soft/45 hover:border-ok'
                  : estado === 'practicando'
                  ? 'border-warn/40 bg-warn-soft/45 hover:border-warn'
                  : 'border-line bg-surface hover:border-line-strong';

              return (
                <motion.button
                  key={ex.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.35) }}
                  onClick={() => navigate(`/ejercicio/${ex.id}`)}
                  className={clsx(
                    'flex flex-col rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer overflow-hidden',
                    estadoCard
                  )}
                >
                  <div className="w-full flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 text-[10.5px] font-bold text-accent-ink truncate">
                      <MapPin size={10} className="shrink-0" />
                      <span className="truncate">
                        #{loc.order} · {loc.locus}
                      </span>
                    </span>
                    <span
                      className={clsx(
                        'shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                        estado === 'dominado'
                          ? 'bg-ok-soft text-ok'
                          : estado === 'practicando'
                          ? 'bg-warn-soft text-warn'
                          : 'bg-sunk text-ink-faint'
                      )}
                    >
                      {estado === 'dominado' && <CheckCircle2 size={10} />}
                      {estado === 'dominado'
                        ? 'Dominado'
                        : estado === 'practicando'
                        ? 'En curso'
                        : 'Pendiente'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-2.5">
                    <MnemonicAvatar
                      exerciseId={ex.id}
                      emoji={ex.emoji || '❓'}
                      alt={ex.personaje || ex.nombre}
                      size="lg"
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-ink text-sm leading-tight truncate">
                        {ex.personaje || 'Sin Personaje'}
                      </h4>
                      <span className="mt-0.5 block font-mono text-xs text-ink-soft truncate">
                        {ex.nombre}
                      </span>
                    </div>
                  </div>

                  <p className="mt-auto text-xs leading-relaxed text-ink-soft line-clamp-2 pt-2 border-t border-line/70">
                    {loc.cue}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Escenario 3D Real desplegable con las 4 habitaciones, 56 loci animados y Canvas integrado */}
      <Palace3DDropdown
        initialRoom="all"
        defaultOpen
        title="Escenario 3D del Palacio · 56 loci animados en 4 habitaciones"
        subtitle="Recorre Cocina, Salón, Dormitorio y Garaje en 3D real, activa el Recorrido Loci y estudia cada canvas paso a paso."
      />

      {/* 4 Habitaciones con visuales Nano Banana 3 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PALACE_ROOMS.map((room, i) => {
          const roomExercises = getExercisesForRoom(room.nivel);
          const dominados = roomExercises.filter((ex) => ejercicios[ex.id]?.estado === 'dominado').length;
          const pct = roomExercises.length ? Math.round((dominados / roomExercises.length) * 100) : 0;
          const coverSrc = PALACE_ROOM_MEDIA[room.id];

          return (
            <motion.button
              key={room.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => setZoomedRoom(room.id)}
              className="group relative flex flex-col rounded-2xl border border-line bg-surface text-left shadow-soft transition-all hover:-translate-y-1 hover:shadow-md hover:border-line-strong overflow-hidden"
            >
              {/* Banner 16:9 Nano Banana 3 */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-sunk">
                {coverSrc && (
                  <img
                    src={coverSrc}
                    alt={`Habitación ${room.nombre} — Palacio de la Memoria`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

                {/* Etiqueta superior de nivel */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm"
                    style={{ backgroundColor: room.accentHex }}
                  >
                    Nivel {room.nivel}
                  </span>
                  <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-md">
                    {roomExercises.length} loci
                  </span>
                </div>

                {/* CTA flotante superior derecha */}
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md transition-colors group-hover:bg-accent group-hover:border-accent">
                    <span>Recorrer en 3D</span>
                    <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>

                {/* Título + icono isométrico sobre el scrim */}
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end gap-3">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-surface/95 shadow-md">
                    <RoomIcon nivel={room.nivel} size={34} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-xl font-extrabold text-white leading-tight tracking-tight">
                      {room.nombre}
                    </h2>
                    <p className="text-xs text-white/85 line-clamp-1 mt-0.5">{room.tagline}</p>
                  </div>
                </div>
              </div>

              {/* Cuerpo semántico inferior: progreso + previews de loci */}
              <div className="flex flex-1 flex-col justify-between gap-3.5 p-4 bg-surface">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-ink-soft font-medium truncate">{room.desc}</span>
                    <span className="font-mono font-bold text-ink shrink-0">
                      {dominados}/{roomExercises.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-sunk overflow-hidden border border-line/60">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: room.accentHex }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {roomExercises.slice(0, 6).map((ex) => (
                      <MnemonicAvatar
                        key={ex.id}
                        exerciseId={ex.id}
                        emoji={ex.emoji || '❓'}
                        alt={ex.nombre}
                        size="xs"
                        className="h-8 w-8 rounded-lg"
                      />
                    ))}
                    {roomExercises.length > 6 && (
                      <span className="inline-flex h-8 items-center justify-center rounded-lg border border-line bg-sunk px-2 font-mono text-[11px] font-bold text-ink-soft">
                        +{roomExercises.length - 6}
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-accent shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <Sparkles size={13} />
                    <span>Entrar</span>
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function CharactersView({ ejercicios }) {
  const navigate = useNavigate();
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allExercises.filter((ex) => {
      const st = ejercicios[ex.id]?.estado || 'no_iniciado';
      const loc = locusDe(ex.id);
      if (filterLevel !== 'all' && ex.nivel !== parseInt(filterLevel, 10)) return false;
      if (filterDifficulty !== 'all' && ex.dificultad !== filterDifficulty) return false;
      if (filterStatus !== 'all' && st !== filterStatus) return false;
      if (
        q &&
        !ex.nombre.toLowerCase().includes(q) &&
        !(ex.personaje || '').toLowerCase().includes(q) &&
        !loc.locus.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [filterLevel, filterDifficulty, filterStatus, search, ejercicios]);

  return (
    <div className="space-y-6">
      {/* FILTROS */}
      <div className="bg-surface p-4 rounded-2xl border border-line shadow-soft flex flex-col sm:flex-row flex-wrap gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="text"
            placeholder="Buscar personaje, ejercicio o locus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-sunk border border-line rounded-xl text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
          />
        </div>

        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="px-3 py-2 bg-sunk border border-line rounded-xl text-sm text-ink outline-none focus:border-accent"
        >
          <option value="all">Todos los niveles</option>
          <option value="1">Nivel 1 · Cocina</option>
          <option value="2">Nivel 2 · Salón</option>
          <option value="3">Nivel 3 · Dormitorio</option>
          <option value="4">Nivel 4 · Garaje</option>
        </select>

        <select
          value={filterDifficulty}
          onChange={(e) => setFilterDifficulty(e.target.value)}
          className="px-3 py-2 bg-sunk border border-line rounded-xl text-sm text-ink outline-none focus:border-accent"
        >
          <option value="all">Todas las dif.</option>
          <option value="fácil">Fácil</option>
          <option value="medio">Medio</option>
          <option value="difícil">Difícil</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-sunk border border-line rounded-xl text-sm text-ink outline-none focus:border-accent"
        >
          <option value="all">Todos los estados</option>
          <option value="no_iniciado">Sin empezar</option>
          <option value="practicando">Practicando</option>
          <option value="dominado">Dominado</option>
        </select>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {filtered.map((ex) => {
            const estado = ejercicios[ex.id]?.estado || 'no_iniciado';
            const loc = locusDe(ex.id);
            const roomMeta = PALACE_ROOM_BY_LEVEL[ex.nivel];
            return (
              <motion.button
                layout
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                key={ex.id}
                onClick={() => navigate(`/ejercicio/${ex.id}`)}
                className="bg-surface border border-line rounded-2xl p-4 flex flex-col items-center text-center hover:shadow-md hover:border-line-strong transition-all h-full overflow-hidden"
              >
                <span className="mb-2.5 inline-flex items-center gap-1 rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 text-[10.5px] font-bold text-accent-ink max-w-full">
                  <MapPin size={10} className="shrink-0" />
                  <span className="truncate">
                    #{loc.order} · {loc.locus}
                  </span>
                </span>

                <MnemonicAvatar
                  exerciseId={ex.id}
                  emoji={ex.emoji || '❓'}
                  alt={ex.personaje || ex.nombre}
                  size="lg"
                  className="mb-3"
                />
                <h3 className="font-bold text-ink leading-tight mb-1">
                  {ex.personaje || 'Sin Personaje'}
                </h3>
                <span className="font-mono text-xs text-ink-soft mb-2">{ex.nombre}</span>
                <p className="text-[11.5px] leading-snug text-ink-faint line-clamp-2 mb-3">
                  {loc.cue}
                </p>

                <div className="w-full flex items-center justify-between mt-auto pt-3 border-t border-line">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 bg-sunk text-ink-soft rounded-md">
                    <RoomIcon nivel={ex.nivel} size={14} />
                    <span>
                      {roomMeta?.nombre || `N${ex.nivel}`} · N{ex.nivel}
                    </span>
                  </span>
                  <span
                    className={clsx(
                      'w-3 h-3 rounded-full',
                      estado === 'dominado'
                        ? 'bg-ok'
                        : estado === 'practicando'
                        ? 'bg-warn'
                        : 'bg-line-strong'
                    )}
                    title={estado}
                  />
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-ink-faint rounded-2xl border border-dashed border-line bg-sunk/40">
            No se encontraron personajes con esos filtros.
          </div>
        )}
      </div>
    </div>
  );
}

export default function MemoryPalace() {
  const [mode, setMode] = useState('palace'); // 'palace' | 'flashcards' | 'characters'
  const [searchParams, setSearchParams] = useSearchParams();
  const { ejercicios } = useProgressStore();

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'flashcards' || paramMode === 'characters' || paramMode === 'palace') {
      setMode(paramMode);
    }
  }, [searchParams]);

  const updateMode = useCallback(
    (nextMode) => {
      setMode(nextMode);
      setSearchParams({ mode: nextMode }, { replace: true });
    },
    [setSearchParams]
  );

  const tabs = [
    { id: 'palace', label: 'Palacio', icon: <Map size={16} /> },
    { id: 'flashcards', label: 'Flashcards Anki', icon: <BrainCircuit size={16} /> },
    { id: 'characters', label: 'Personajes', icon: <Users size={16} /> },
  ];

  return (
    <div className="px-3 py-4 sm:p-6 md:p-8 max-w-7xl w-full min-w-0 mx-auto min-h-screen overflow-x-hidden">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-6 mb-4 sm:mb-7">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight mb-1 sm:mb-2">
            Palacio & Flashcards
          </h1>
          <p className="text-xs sm:text-sm text-ink-soft">
            Repasa conceptos de C, lógica de examen y mnemotecnia del Método de Loci en 3D con repetición espaciada.
          </p>
        </div>

        {/* TOGGLE */}
        <div className="flex items-center p-1 bg-sunk rounded-xl self-start max-w-full shrink-0 border border-line overflow-x-auto scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => updateMode(tab.id)}
              className={clsx(
                'flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all relative whitespace-nowrap',
                mode === tab.id ? 'text-ink' : 'text-ink-soft hover:text-ink'
              )}
            >
              {mode === tab.id && (
                <motion.div
                  layoutId="palace-tab-indicator"
                  className="absolute inset-0 bg-surface rounded-lg shadow-xs border border-line"
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {tab.icon}
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* TOUR GUIADO CONTEXTUAL (Palacio de la Memoria / Flashcards Anki) */}
      <div className="mb-6">
        {mode === 'flashcards' ? (
          <GuidedTour
            tourId="flashcards"
            title="Tour guiado · Flashcards Anki"
            steps={FLASHCARDS_TOUR_STEPS}
          />
        ) : (
          <GuidedTour
            tourId="palace"
            title="Tour guiado · Palacio de la Memoria 3D"
            steps={PALACE_TOUR_STEPS}
          />
        )}
      </div>

      {/* CONTENT */}
      <div className="relative">
        <AnimatePresence mode="wait">
          {mode === 'palace' && (
            <motion.div
              key="palace"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PalaceView ejercicios={ejercicios} />
            </motion.div>
          )}
          {mode === 'flashcards' && (
            <motion.div
              key="flashcards"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AnkiFlashcardStudio />
            </motion.div>
          )}
          {mode === 'characters' && (
            <motion.div
              key="characters"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <CharactersView ejercicios={ejercicios} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
