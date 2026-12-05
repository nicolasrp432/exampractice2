import { useState, useCallback } from 'react'
import { Play, Loader2 } from 'lucide-react'
import TraceScene from '@/components/trace/TraceScene'

/* ─────────────────────────────────────────────────────────────────────────────
   El recorrido visual de la solución oficial de ESTE ejercicio.

   POR QUÉ NO SE ESCRIBIÓ A MANO
   -----------------------------
   `repeat_alpha` tiene una lección escrita a mano: 209 líneas de prosa,
   escenas y datos. Excelente, y hay 55 ejercicios más. Escribir 55 deprisa
   habría repetido el error que este proyecto ya arrastraba en dos sitios
   —plantillas genéricas disfrazadas de contenido propio—, y una explicación
   equivocada con pinta de autoridad es peor que ninguna: el alumno no tiene
   cómo saber que le están mintiendo.

   Así que no se escribe nada: se EJECUTA. `scripts/gen-lecciones.mjs` compila
   la solución oficial de cada ejercicio, la corre con el caso de prueba que
   más código recorre y guarda la traza. Los valores son los que toma ese
   código; la explicación de cada línea sigue saliendo del `desglose` que el
   ejercicio ya traía, por el mismo emparejador que se usa con el código del
   alumno, y solo se enciende donde de verdad casa.

   POR QUÉ PRECALCULADO Y NO COMPILANDO AQUÍ
   -----------------------------------------
   Porque entonces existe ANTES de escribir una línea y sin servidor: el
   alumno que abre un ejercicio que no sabe hacer puede ver cómo se resuelve.
   Compilar en vivo ya está, y es lo que usa con SU código.

   POR QUÉ EN DIFERIDO
   -------------------
   Los 56 recorridos pesan 348 KB. Metidos en el bundle los pagaría toda la
   gente que abre cualquier página; cargados a mano los paga quien pulsa el
   botón, y solo el suyo (unos 6 KB). `import.meta.glob` con `query: '?url'`
   no sirve aquí: hace falta el objeto, así que se usa el modo perezoso, que
   deja un trozo por ejercicio.
   ──────────────────────────────────────────────────────────────────────────── */

const RECORRIDOS = import.meta.glob('../../data/lecciones/*.json')

/** La traza se guarda compacta —`vars` como tuplas— para no triplicar el peso. */
function aPasos(datos) {
  return (datos?.pasos || []).map((p) => ({
    line: p.line,
    functionName: p.fn,
    variables: (p.vars || []).map(([name, type, value, changed]) => ({
      name,
      type,
      value,
      changed: changed === 1,
    })),
  }))
}

export default function RecorridoOficial({ exercise }) {
  const [estado, setEstado] = useState('cerrado') // cerrado | cargando | abierto | nada
  const [datos, setDatos] = useState(null)

  const cargar = useCallback(async () => {
    const carga = RECORRIDOS[`../../data/lecciones/${exercise?.id}.json`]
    if (!carga) { setEstado('nada'); return }
    setEstado('cargando')
    try {
      const mod = await carga()
      setDatos(mod.default || mod)
      setEstado('abierto')
    } catch {
      setEstado('nada')
    }
  }, [exercise?.id])

  if (!exercise?.id || estado === 'nada') return null

  if (estado !== 'abierto') {
    return (
      <button
        type="button"
        onClick={cargar}
        disabled={estado === 'cargando'}
        className="flex w-full items-center gap-2.5 rounded-xl border border-accent-line bg-accent-soft px-3.5 py-3 text-left transition-colors hover:bg-accent-soft/70 disabled:opacity-60"
      >
        {estado === 'cargando'
          ? <Loader2 size={16} className="animate-spin text-accent-ink" />
          : <Play size={16} className="text-accent-ink" />}
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold text-accent-ink">
            Ver la solución oficial ejecutándose
          </span>
          <span className="block text-[11px] text-accent-ink/70">
            Paso a paso, con los valores reales de cada variable
          </span>
        </span>
      </button>
    )
  }

  const entrada = datos?.args?.length
    ? datos.args.map((a) => (a === '' ? '""' : a)).join(' ')
    : 'sin argumentos'

  return (
    <section className="space-y-2.5 rounded-xl border border-accent-line bg-surface p-3.5">
      {/* Decir de quién es el código y con qué entrada corre no es un adorno:
          sin eso el alumno no sabe si está viendo su solución o la de la casa,
          ni por qué `i` llega hasta 11 y no hasta 5. */}
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Solución oficial, ejecutada de verdad
        </h3>
        <code
          className="rounded-md border border-line bg-sunk px-1.5 py-0.5 text-[11px] text-ink-soft"
          style={{ fontVariantLigatures: 'none' }}
        >
          ./{exercise.id} {entrada}
        </code>
      </header>

      <TraceScene
        steps={aPasos(datos)}
        source={datos?.fuente || ''}
        stdout={datos?.stdout || ''}
        args={datos?.args || []}
        desglose={exercise.desglose}
      />

      <p className="text-[11px] leading-relaxed text-ink-faint">
        Las direcciones de memoria se muestran anonimizadas (<code>0xa1</code>,
        <code> 0xa2</code>…): la de verdad cambia en cada ejecución y lo único que
        importa de un puntero aquí es si es el mismo que otro o no.
      </p>
    </section>
  )
}
