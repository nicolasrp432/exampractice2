import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   El desglose línea a línea de un ejercicio: código y por qué.

   Estaba dentro de `PlanPanel`, mezclado con el resaltado de la traza. Pero el
   mismo desglose hace falta ANTES de escribir código —en la pestaña Lógica—,
   y repetir el render habría dejado que las dos vistas se separaran con el
   tiempo. Que lo que lees antes de escribir sea literalmente lo mismo que se
   ilumina mientras ejecutas es parte del valor: el plan y la ejecución hablan
   el mismo idioma.

   `activa` y `anclas` son opcionales: sin traza, el desglose es una lista.
   ──────────────────────────────────────────────────────────────────────────── */

const MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }

/**
 * @param {object} props
 * @param {Array<{codigo:string, porque:string}>} props.lineas
 * @param {string|null} [props.activa] el `codigo` que está ejecutándose ahora
 * @param {Map<string|number, string>|null} [props.anclas] código → nº de línea real
 */
export default function Desglose({ lineas = [], activa = null, anclas = null }) {
  if (!lineas.length) return null
  return (
    <ol className="space-y-1">
      {lineas.map((e, i) => {
        const on = activa !== null && e.codigo === activa
        return (
          <li
            key={i}
            className={clsx('rounded-md px-2 py-1 transition-colors duration-200', on && 'bg-accent-soft')}
          >
            <code
              className={clsx('block text-[11px]', on ? 'text-accent-ink' : 'text-ink-soft')}
              style={MONO}
            >
              {e.codigo}
            </code>
            <span className={clsx('text-[11px] leading-snug', on ? 'text-accent-ink' : 'text-ink-faint')}>
              {e.porque}
            </span>
            {anclas?.has(e.codigo) && (
              <span className="ml-1 font-mono text-[10px] text-ink-faint">· línea {anclas.get(e.codigo)}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
