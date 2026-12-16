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

/**
 * El rótulo de la cabecera: qué líneas están encendidas.
 *
 * Decía siempre `líneas <mínima>–<máxima>`, y eso solo es cierto cuando el
 * tramo es seguido. Medido sobre los 56 guiones: **160 de 314 compases**
 * resaltan líneas sueltas, así que la etiqueta nombraba un rango lleno de
 * líneas que NO están encendidas. En `flood_fill` ponía «líneas 19–74» para
 * tres líneas. Un rótulo que no coincide con lo que se ve enseña a no fiarse
 * de los rótulos.
 */
function rotuloDeLineas(active) {
  const ns = [...active].sort((a, b) => a - b)
  if (ns.length === 1) return `línea ${ns[0]}`
  const seguido = ns[ns.length - 1] - ns[0] + 1 === ns.length
  if (seguido) return `líneas ${ns[0]}–${ns[ns.length - 1]}`
  if (ns.length <= 4) return `líneas ${ns.join(', ')}`
  return `${ns.length} líneas, de la ${ns[0]} a la ${ns[ns.length - 1]}`
}

export function CodePanel({ code, activeLines, titulo = 'Código', extra = null, maxHeight = 360 }) {
  const lines = useMemo(() => String(code || '').split('\n'), [code])
  const coloreadas = useMemo(() => resaltarC(code), [code])
  const active = useMemo(() => new Set(activeLines || []), [activeLines])
  const caja = useRef(null)

  // En una traza real la línea activa salta por todo el archivo. Sin esto, el
  // alumno ve cambiar el diagrama y no encuentra la línea que lo explica.
  //
  // Se busca la ventana del alto del panel donde caben MÁS líneas encendidas,
  // y se centra lo que haya dentro. Tres cosas que no hacía antes, las tres
  // vistas en pantalla:
  //
  //  1. Un compás resalta varias líneas, no una. Con `scrollIntoView` sobre la
  //     primera y `block: 'nearest'`, el navegador la dejaba pegada al borde de
  //     abajo: en `flood_fill` la cabecera decía «líneas 75-81» y el literal de
  //     la rejilla —de lo que habla el texto— se quedaba fuera.
  //  2. Medido sobre los 56 guiones, 8 compases resaltan líneas separadas por
  //     más de lo que cabe en el panel (`sort_list` pide la 2 y la 60). Ahí no
  //     hay desplazamiento que las enseñe todas, pero sí el grupo mayor.
  //  3. Se mide por rectángulos, no por `offsetTop`: `offsetTop` se cuenta
  //     contra el ancestro POSICIONADO más cercano, y el `<pre>` no lo es.
  //
  // Y se calcula sobre la caja en vez de llamar a `scrollIntoView` porque ese
  // mueve TODOS los contenedores con desplazamiento, la página incluida:
  // centrar aquí dentro no debe dar un salto a la página.
  useEffect(() => {
    const pre = caja.current
    if (!pre) return
    const marcas = [...pre.querySelectorAll('[data-marca]')]
    if (!marcas.length) return
    const cero = pre.getBoundingClientRect().top - pre.scrollTop
    const pos = marcas.map((el) => {
      const r = el.getBoundingClientRect()
      return { top: r.top - cero, bottom: r.bottom - cero }
    })
    const alto = pre.clientHeight
    let mejor = { n: -1, desde: 0 }
    for (const p of pos) {
      const desde = p.top - 8
      const n = pos.filter((q) => q.top >= desde && q.bottom <= desde + alto).length
      if (n > mejor.n) mejor = { n, desde }
    }
    const dentro = pos.filter((q) => q.top >= mejor.desde && q.bottom <= mejor.desde + alto)
    const centro = dentro.length
      ? (dentro[0].top + dentro[dentro.length - 1].bottom) / 2 - alto / 2
      : mejor.desde
    const top = Math.max(0, Math.min(centro, pre.scrollHeight - alto))
    pre.scrollTo({ top, behavior: 'smooth' })
  }, [activeLines])

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-line bg-code-bg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-code-faint">
          {titulo}
        </span>
        {extra}
        {active.size > 0 && (
          <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent">
            {rotuloDeLineas(active)}
          </span>
        )}
      </div>
      {/* Sin ligaduras: en C hay que reconocer >= y != tal cual se escriben.
          JetBrains Mono los dibuja como ≥ y ≠, que es justo lo que el alumno
          NO debe teclear en el examen. */}
      <pre
        ref={caja}
        className="overflow-auto py-1.5 text-[12px] leading-[1.55]"
        style={{ fontVariantLigatures: 'none', maxHeight }}
      >
        {lines.map((line, i) => {
          const n = i + 1
          const on = active.has(n)
          return (
            <div
              key={n}
              data-marca={on ? '1' : undefined}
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

export function DataPanel({ datos, titulo = 'Estado en vivo' }) {
  if (!datos?.length) return null
  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-line bg-surface p-3.5 shadow-soft">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          {titulo}
        </p>
        <span className="shrink-0 font-mono text-[10px] text-ink-faint">
          {datos.length} {datos.length === 1 ? 'dato' : 'datos'}
        </span>
      </div>
      <dl className="space-y-1">
        {datos.map((d, i) => (
          <div
            key={i}
            className={clsx(
              'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 min-w-0 transition-colors duration-200',
              d.activo ? 'bg-accent-soft/80 ring-1 ring-accent-line/70' : 'bg-sunk/55'
            )}
          >
            <dt className={clsx('min-w-0 flex-1 truncate font-mono text-[12px] font-medium', d.activo ? 'text-accent-ink' : 'text-ink-soft')}>
              {d.label}
            </dt>
            <dd
              title={String(d.valor)}
              className={clsx(
                'max-w-[60%] shrink-0 truncate rounded-md px-2 py-0.5 font-mono text-[11.5px] font-bold tabular-nums',
                d.activo
                  ? 'bg-accent text-white shadow-xs'
                  : 'bg-surface text-ink border border-line/80'
              )}
            >
              {d.valor}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

