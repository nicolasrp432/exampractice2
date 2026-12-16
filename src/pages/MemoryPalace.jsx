import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Map, BrainCircuit, Users, ArrowLeft, ArrowRight, Check, X, Search, RotateCcw, Gauge } from 'lucide-react';
import clsx from 'clsx';
import { catalogo as allExercises } from '@/data/catalogo';
import { useProgressStore } from '@/store/progressStore';
import { getToolById } from '@/utils/tools';
import AnkiFlashcardStudio from '@/components/flashcards/AnkiFlashcardStudio';
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar';
import RoomIcon from '@/components/palace/RoomIcon';
import Palace3DDropdown from '@/components/palace/Palace3DDropdown';
import GuidedTour, { PALACE_TOUR_STEPS, FLASHCARDS_TOUR_STEPS } from '@/components/common/GuidedTour';

const ROOMS = [
  { id: 'cocina', name: 'Cocina', level: 1, color: 'bg-purple-50 border-purple-200 text-purple-700', active: 'bg-purple-100' },
  { id: 'salon', name: 'Salón', level: 2, color: 'bg-green-50 border-green-200 text-green-700', active: 'bg-green-100' },
  { id: 'dormitorio', name: 'Dormitorio', level: 3, color: 'bg-orange-50 border-orange-200 text-orange-700', active: 'bg-orange-100' },
  { id: 'garaje', name: 'Garaje', level: 4, color: 'bg-red-50 border-red-200 text-red-700', active: 'bg-red-100' },
];

function PalaceView({ ejercicios }) {
  const [zoomedRoom, setZoomedRoom] = useState(null);
  const navigate = useNavigate();

  const getExercisesForRoom = (level) => allExercises.filter(e => e.nivel === level);

  if (zoomedRoom) {
    const room = ROOMS.find(r => r.id === zoomedRoom);
    const roomExercises = getExercisesForRoom(room.level);
    
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => setZoomedRoom(null)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <ArrowLeft size={24} className="text-zinc-600" />
          </button>
          <div className="flex items-center gap-3">
            <RoomIcon nivel={room.level} size={42} />
            <h2 className="text-2xl font-bold text-ink">{room.name}</h2>
            <span className="px-3 py-1 bg-sunk text-ink-soft rounded-full text-sm font-medium">Nivel {room.level}</span>
          </div>
        </div>

        <Palace3DDropdown
          key={room.id}
          initialRoom={room.id}
          defaultOpen
          title={`Escenario 3D: ${room.name} (${roomExercises.length} imágenes locas)`}
          subtitle={`Explora los tótems 3D de ${room.name} con su canvas interactivo integrado.`}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {roomExercises.map((ex, i) => {
            const estado = ejercicios[ex.id]?.estado || 'no_iniciado';
            const savedImg = localStorage.getItem(`42prep-img-${ex.id}`);
            const estadoColor = estado === 'dominado' ? 'border-green-300 bg-green-50' : 
                               estado === 'practicando' ? 'border-orange-300 bg-orange-50' : 
                               'border-zinc-200 bg-white hover:border-zinc-300';
                               
            return (
              <motion.button
                key={ex.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/ejercicio/${ex.id}`)}
                className={clsx('flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all hover:shadow-md cursor-pointer overflow-hidden', estadoColor)}
              >
                <MnemonicAvatar
                  exerciseId={ex.id}
                  emoji={ex.emoji || '❓'}
                  alt={ex.personaje || ex.nombre}
                  size="lg"
                  className="mb-2.5"
                />
                <span className="font-bold text-zinc-800 text-sm mb-1">{ex.personaje || 'Sin Personaje'}</span>
                <span className="font-mono text-xs text-zinc-500">{ex.nombre}</span>
              </motion.button>
            )
          })}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Escenario 3D Real desplegable con las 4 habitaciones, 56 imágenes locas y Canvas integrado */}
      <Palace3DDropdown
        initialRoom="all"
        defaultOpen
        title="Escenario 3D del Palacio · 56 imágenes locas en 4 habitaciones"
        subtitle="Recorre Cocina, Salón, Dormitorio y Garaje en 3D real, selecciona cualquier tótem y estudia su canvas paso a paso."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ROOMS.map((room, i) => {
          const roomExercises = getExercisesForRoom(room.level);
          const dominados = roomExercises.filter(ex => ejercicios[ex.id]?.estado === 'dominado').length;
          
          return (
            <motion.button
              key={room.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => setZoomedRoom(room.id)}
              className={clsx(
                "relative flex flex-col items-center justify-center p-6 rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-md overflow-hidden group",
                room.color
              )}
            >
              <div className={clsx("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity", room.active)} />
              <div className="relative z-10 flex flex-col items-center">
                <RoomIcon nivel={room.level} size={56} className="mb-3 drop-shadow-sm" />
                <h2 className="text-xl font-bold mb-1.5">{room.name}</h2>
                <div className="px-3.5 py-1 bg-white/75 backdrop-blur-xs rounded-full text-xs font-semibold shadow-2xs">
                  Nivel {room.level} • {dominados}/{roomExercises.length} dominados
                </div>
              </div>
              
              <div className="relative z-10 w-full mt-5 flex flex-wrap justify-center gap-1.5 px-2">
                {roomExercises.slice(0, 7).map((ex) => (
                  <MnemonicAvatar
                    key={ex.id}
                    exerciseId={ex.id}
                    emoji={ex.emoji || '❓'}
                    alt={ex.nombre}
                    size="xs"
                    className="h-8 w-8 rounded-lg ring-1 ring-white/80 shadow-2xs"
                  />
                ))}
                {roomExercises.length > 7 && (
                  <span className="text-xs font-bold opacity-75 flex items-center justify-center h-8 px-2 rounded-lg bg-white/60">
                    +{roomExercises.length - 7}
                  </span>
                )}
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
    return allExercises.filter(ex => {
      const st = ejercicios[ex.id]?.estado || 'no_iniciado';
      if (filterLevel !== 'all' && ex.nivel !== parseInt(filterLevel)) return false;
      if (filterDifficulty !== 'all' && ex.dificultad !== filterDifficulty) return false;
      if (filterStatus !== 'all' && st !== filterStatus) return false;
      if (search && !ex.nombre.toLowerCase().includes(search.toLowerCase()) && !(ex.personaje||'').toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [filterLevel, filterDifficulty, filterStatus, search, ejercicios]);

  return (
    <div className="space-y-6">
      {/* FILTROS */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Buscar personaje o ejercicio..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
          <option value="all">Todos los niveles</option>
          <option value="1">Nivel 1</option>
          <option value="2">Nivel 2</option>
          <option value="3">Nivel 3</option>
          <option value="4">Nivel 4</option>
        </select>

        <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)} className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
          <option value="all">Todas las dif.</option>
          <option value="fácil">Fácil</option>
          <option value="medio">Medio</option>
          <option value="difícil">Difícil</option>
        </select>

        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
          <option value="all">Todos los estados</option>
          <option value="no_iniciado">Sin empezar</option>
          <option value="practicando">Practicando</option>
          <option value="dominado">Dominado</option>
        </select>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {filtered.map(ex => {
            const estado = ejercicios[ex.id]?.estado || 'no_iniciado';
            const savedImg = localStorage.getItem(`42prep-img-${ex.id}`);
            return (
              <motion.button
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                key={ex.id}
                onClick={() => navigate(`/ejercicio/${ex.id}`)}
                className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center text-center hover:shadow-md hover:border-zinc-300 transition-all text-left h-full overflow-hidden"
              >
                <MnemonicAvatar
                  exerciseId={ex.id}
                  emoji={ex.emoji || '❓'}
                  alt={ex.personaje || ex.nombre}
                  size="lg"
                  className="mb-3"
                />
                <h3 className="font-bold text-zinc-800 leading-tight mb-1">{ex.personaje || 'Sin Personaje'}</h3>
                <span className="font-mono text-xs text-zinc-500 mb-3">{ex.nombre}</span>
                
                <div className="w-full flex items-center justify-between mt-auto pt-3 border-t border-zinc-100">
                  <span className="text-xs font-semibold px-2 py-1 bg-zinc-100 text-zinc-600 rounded-md">
                    Nivel {ex.nivel}
                  </span>
                  <span className={clsx(
                    "w-3 h-3 rounded-full",
                    estado === 'dominado' ? 'bg-green-500' :
                    estado === 'practicando' ? 'bg-orange-400' : 'bg-zinc-300'
                  )} title={estado} />
                </div>
              </motion.button>
            )
          })}
        </AnimatePresence>
        
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500">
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

  const updateMode = useCallback((nextMode) => {
    setMode(nextMode);
    setSearchParams({ mode: nextMode }, { replace: true });
  }, [setSearchParams]);

  const tabs = [
    { id: 'palace', label: 'Palacio', icon: <Map size={16} /> },
    { id: 'flashcards', label: 'Flashcards Anki', icon: <BrainCircuit size={16} /> },
    { id: 'characters', label: 'Personajes', icon: <Users size={16} /> },
  ];

  return (
    <div className="px-3 py-4 sm:p-6 md:p-8 max-w-7xl w-full min-w-0 mx-auto min-h-screen overflow-x-hidden">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 mb-2">Palacio & Flashcards</h1>
          <p className="text-zinc-500">Repasa conceptos de C, lógica de examen y mnemotecnia con repetición espaciada.</p>
        </div>

        {/* TOGGLE */}
        <div className="flex items-center p-1 bg-sunk rounded-xl self-stretch sm:self-start md:self-auto border border-line overflow-x-auto scrollbar-none">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => updateMode(tab.id)}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all relative",
                mode === tab.id ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              {mode === tab.id && (
                <motion.div
                  layoutId="palace-tab-indicator"
                  className="absolute inset-0 bg-white rounded-lg shadow-sm border border-zinc-200/50"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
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
            <motion.div key="palace" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <PalaceView ejercicios={ejercicios} />
            </motion.div>
          )}
          {mode === 'flashcards' && (
            <motion.div key="flashcards" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <AnkiFlashcardStudio />
            </motion.div>
          )}
          {mode === 'characters' && (
            <motion.div key="characters" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <CharactersView ejercicios={ejercicios} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
