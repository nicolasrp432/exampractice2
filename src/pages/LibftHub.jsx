import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ArrowRight, Play, Layers, CheckCircle2, Clock } from 'lucide-react'
import clsx from 'clsx'
import {
  LIBFT_PARTES,
  LIBFT_CATEGORIAS,
  catalogoLibft,
  libftPorParte,
} from '@/data/libft/catalogo'
import { useLibftStore } from '@/store/libftStore'
import GuidedTour, { LIBFT_TOUR_STEPS } from '@/components/common/GuidedTour'

const STATUS_STYLE = {
  dominado:    { label: 'Dominado',    bg: 'bg-ok-soft',   text: 'text-ok'       },
  practicando: { label: 'Practicando', bg: 'bg-warn-soft', text: 'text-warn'     },
  estudiando:  { label: 'Estudiando',  bg: 'bg-accent-soft', text: 'text-accent-ink' },
  no_iniciado: { label: 'Sin iniciar', bg: 'bg-sunk',      text: 'text-ink-faint' },
}

const DIFICULTAD_STYLE = {
  'fácil':   'border-line bg-sunk text-ok',
  'medio':   'border-line bg-sunk text-warn',
  'difícil': 'border-line bg-sunk text-err',
}

export default function LibftHub() {
  const progreso = useLibftStore((s) => s.progreso)
  const [parteActiva, setParteActiva] = useState('todas')
  const [categoriaActiva, setCategoriaActiva] = useState('todas')
  const [estadoFiltro, setEstadoFiltro] = useState('todas') // 'todas' | 'pendientes' | 'dominadas'
  const [busqueda, setBusqueda] = useState('')

  const dominadasTotal = useMemo(
    () => catalogoLibft.filter((fn) => progreso[fn.id]?.estado === 'dominado').length,
    [progreso]
  )

  const siguienteSugerida = useMemo(
    () =>
      catalogoLibft.find((fn) => progreso[fn.id]?.estado !== 'dominado') ??
      catalogoLibft[0],
    [progreso]
  )

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return catalogoLibft.filter((fn) => {
      if (parteActiva !== 'todas' && fn.parte !== parteActiva) return false
      if (categoriaActiva !== 'todas' && fn.categoria !== categoriaActiva) return false
      const done = progreso[fn.id]?.estado === 'dominado'
      if (estadoFiltro === 'dominadas' && !done) return false
      if (estadoFiltro === 'pendientes' && done) return false
      if (!q) return true
      return (
        fn.nombre.toLowerCase().includes(q) ||
        fn.resumen.toLowerCase().includes(q) ||
        fn.regla.toLowerCase().includes(q) ||
        fn.prototipo.toLowerCase().includes(q)
      )
    })
  }, [parteActiva, categoriaActiva, estadoFiltro, busqueda, progreso])

  const pctGlobal = Math.round((dominadasTotal / catalogoLibft.length) * 100)

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-6">
      <GuidedTour
        tourId="libft-hub"
        title="Laboratorio 42 Libft"
        steps={LIBFT_TOUR_STEPS}
        defaultCollapsed
      />
      {/* Cabecera */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Layers size={18} />
            </span>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">
              42 Libft · Laboratorio Visual
            </h1>
            <span className="rounded-full border border-accent-line bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent-ink">
              {catalogoLibft.length} funciones
            </span>
          </div>
          <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">
            Domina paso a paso toda la librería estándar de 42 (Parte 1, Parte 2 y Bonus de listas{' '}
            <code className="rounded bg-sunk px-1 py-0.5 font-mono text-[11px] text-ink">t_list</code>)
            con diagramas isométricos en vivo, análisis Big-O y tests reales con{' '}
            <code className="rounded bg-sunk px-1 py-0.5 font-mono text-[11px] text-ink">-Wall -Wextra -Werror</code>.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          <div className="flex items-baseline gap-2 sm:justify-end">
            <span className="text-xl font-bold tabular-nums text-ink sm:text-2xl">
              {dominadasTotal}/{catalogoLibft.length}
            </span>
            <span className="text-xs text-ink-faint">dominadas ({pctGlobal}%)</span>
          </div>
          {siguienteSugerida && (
            <Link
              to={`/libft/${siguienteSugerida.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              <Play size={13} />
              <span>Seguir con {siguienteSugerida.nombre}</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>

      {/* Tarjetas por parte (filtro rápido) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LIBFT_PARTES.map((parte) => {
          const lista = libftPorParte[parte.id] || []
          const hechas = lista.filter((fn) => progreso[fn.id]?.estado === 'dominado').length
          const pct = Math.round((hechas / (lista.length || 1)) * 100)
          const activa = parteActiva === parte.id

          return (
            <button
              key={parte.id}
              type="button"
              onClick={() => setParteActiva((cur) => (cur === parte.id ? 'todas' : parte.id))}
              aria-pressed={activa}
              className={clsx(
                'flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all',
                activa
                  ? 'border-accent bg-accent-soft/45 shadow-sm'
                  : 'border-line bg-surface hover:border-line-strong'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-ink">
                    <span className="text-lg">{parte.emoji}</span>
                    {parte.titulo}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-ink-soft">
                    {hechas}/{lista.length}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">{parte.descripcion}</p>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-sunk">
                <div
                  className={clsx('h-full rounded-full transition-all duration-500', activa ? 'bg-accent' : 'bg-ink/70')}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Buscador y filtros por categoría */}
      <div className="space-y-2.5 rounded-xl border border-line bg-surface p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar función, prototipo o concepto (ej: memmove, malloc, split, lst)…"
              className="w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
            <div className="flex items-center rounded-lg border border-line bg-paper p-0.5">
              {[
                ['todas', 'Todas'],
                ['pendientes', 'Pendientes'],
                ['dominadas', 'Dominadas'],
              ].map(([fid, flabel]) => (
                <button
                  key={fid}
                  type="button"
                  onClick={() => setEstadoFiltro(fid)}
                  className={clsx(
                    'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
                    estadoFiltro === fid ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                  )}
                >
                  {flabel}
                </button>
              ))}
            </div>
            <span className="tabular-nums">
              {filtradas.length}/{catalogoLibft.length}
            </span>
            {(parteActiva !== 'todas' || categoriaActiva !== 'todas' || estadoFiltro !== 'todas' || busqueda) && (
              <button
                type="button"
                onClick={() => {
                  setParteActiva('todas')
                  setCategoriaActiva('todas')
                  setEstadoFiltro('todas')
                  setBusqueda('')
                }}
                className="rounded-md border border-line px-2 py-1 text-[11px] font-semibold text-ink-soft hover:bg-sunk"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoriaActiva('todas')}
            className={clsx(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
              categoriaActiva === 'todas'
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-paper text-ink-soft hover:border-line-strong'
            )}
          >
            Todas
          </button>
          {LIBFT_CATEGORIAS.map((cat) => {
            const on = categoriaActiva === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaActiva((cur) => (cur === cat.id ? 'todas' : cat.id))}
                className={clsx(
                  'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                  on
                    ? 'border-accent bg-accent text-white'
                    : 'border-line bg-paper text-ink-soft hover:border-line-strong'
                )}
              >
                <span>{cat.emoji}</span>
                <span>{cat.titulo}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Grid de funciones */}
      {filtradas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center">
          <p className="text-sm font-semibold text-ink">No hay funciones que coincidan con ese filtro</p>
          <p className="mt-1 text-xs text-ink-faint">Prueba otro nombre o limpia los filtros.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtradas.map((fn, i) => {
            const prog = progreso[fn.id]
            const estado = prog?.estado ?? 'no_iniciado'
            const statusCfg = STATUS_STYLE[estado] || STATUS_STYLE.no_iniciado

            return (
              <motion.div
                key={fn.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.015, 0.25), duration: 0.18 }}
              >
                <Link
                  to={`/libft/${fn.id}`}
                  className="group flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover sm:p-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunk text-lg">
                          {fn.emoji}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm font-bold text-ink group-hover:text-accent transition-colors">
                            {fn.nombre}
                          </p>
                          <p className="text-[10.5px] text-ink-faint">
                            {fn.parte === 'parte1' ? 'Parte 1 · Libc' : fn.parte === 'parte2' ? 'Parte 2 · Adicional' : 'Bonus · t_list'}
                          </p>
                        </div>
                      </div>
                      <span
                        title={`Complejidad temporal ${fn.complejidad.tiempo}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-sunk px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-soft"
                      >
                        <Clock size={10} />
                        {fn.complejidad.tiempo}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-ink-soft">
                      {fn.resumen}
                    </p>

                    <p
                      className="truncate rounded-md border border-line/80 bg-sunk px-2 py-1 font-mono text-[10.5px] text-ink"
                      title={fn.regla}
                    >
                      {fn.regla}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <span className={clsx('rounded border px-1.5 py-0.5 text-[10px] font-medium', DIFICULTAD_STYLE[fn.dificultad])}>
                        {fn.dificultad}
                      </span>
                      <span className={clsx('inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium', statusCfg.bg, statusCfg.text)}>
                        {estado === 'dominado' && <CheckCircle2 size={10} />}
                        {statusCfg.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
                      Abrir →
                    </span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
