import { useMemo, useEffect, useRef } from 'react'
import clsx from 'clsx'
import { resaltarC } from '@/utils/resaltarC'

// Los colores viven en tokens.css porque el panel es oscuro en los dos temas.
const COLOR = {
  reservada: 'var(--code-reservada)',
  cadena: 'var(--code-cadena)',
  numero: 'var(--code-numero)',
  comentario: 'var(--code-comentario)',
  preproc: 'var(--code-preproc)',
  constante: 'var(--code-constante)',
}

/* ─────────────────────────────────────────────────────────────────────────────
   Los dos paneles que acompañan a cualquier escena: el código y el estado.

   Están aquí y no dentro de una vista concreta porque el resaltado ligado
   —ver lo mismo señalado en el diagrama, en la línea de código y en la fila de
   datos— es el mecanismo, no un adorno de la lección. Lo usan igual la lección
   escrita a mano y el recorrido generado desde la traza real.
   ──────────────────────────────────────────────────────────────────────────── */

export function CodePanel({ code, activeLines, titulo = 'Código', extra = null, maxHeight = 360 }) {
  const lines = useMemo(() => String(code || '').split('\n'), [code])
  const coloreadas = useMemo(() => resaltarC(code), [code])
  const active = useMemo(() => new Set(activeLines || []), [activeLines])
  const marca = useRef(null)

  // En una traza real la línea activa salta por todo el archivo. Sin esto, el
  // alumno ve cambiar el diagrama y no encuentra la línea que lo explica.
  useEffect(() => {
    marca.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeLines])

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-code-bg">
      <div className="flex items-center justify-between border-b border-white/5 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-code-faint">
          {titulo}
        </span>
        {extra}
        {active.size > 0 && (
          <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent">
            {active.size === 1 ? `línea ${[...active][0]}` : `líneas ${Math.min(...active)}–${Math.max(...active)}`}
          </span>
        )}
      </div>
      {/* Sin ligaduras: en C hay que reconocer >= y != tal cual se escriben.
          JetBrains Mono los dibuja como ≥ y ≠, que es justo lo que el alumno
          NO debe teclear en el examen. */}
      <pre
        className="overflow-auto py-1.5 text-[12px] leading-[1.55]"
        style={{ fontVariantLigatures: 'none', maxHeight }}
      >
        {lines.map((line, i) => {
          const n = i + 1
          const on = active.has(n)
          return (
            <div
              key={n}
              ref={on && n === Math.min(...active) ? marca : null}
              className={clsx(
                'grid grid-cols-[2.4rem_1fr] gap-2 px-1 transition-colors duration-200',
                on && 'bg-accent/10'
              )}
              style={on ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}
            >
              <span className={clsx('select-none pr-1 text-right font-mono', on ? 'text-accent' : 'text-code-faint')}>
                {n}
              </span>
              <code
                className={clsx('whitespace-pre font-mono', on ? 'text-code-ink' : 'text-code-ink/75')}
              >
                {line
                  ? coloreadas[i].map((t, k) => (
                      <span key={k} style={t.clase === 'llano' ? undefined : { color: COLOR[t.clase] }}>
                        {t.t}
                      </span>
                    ))
                  : ' '}
              </code>
            </div>
          )
        })}
      </pre>
    </div>
  )
}

export function DataPanel({ datos }) {
  if (!datos?.length) return null
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
        Estado
      </p>
      <dl className="space-y-0.5">
        {datos.map((d, i) => (
          <div
            key={i}
            className={clsx(
              'flex items-baseline justify-between gap-3 rounded-md px-2 py-1 transition-colors duration-200',
              d.activo && 'bg-accent-soft'
            )}
          >
            <dt className={clsx('font-mono text-[12px]', d.activo ? 'text-accent-ink' : 'text-ink-soft')}>
              {d.label}
            </dt>
            <dd className={clsx('font-mono text-[12px] font-semibold', d.activo ? 'text-accent-ink' : 'text-ink')}>
              {d.valor}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

