import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, Lightbulb, Play, Pause, RotateCcw } from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import useStepPlayer from '@/hooks/useStepPlayer'
import { CodePanel, DataPanel } from './panels'

/* ─────────────────────────────────────────────────────────────────────────────
   Vista de lección.

   La idea de fondo, tomada de Algo Lab: UNA escena y N pasos. Cada paso no
   dibuja algo nuevo, sino que APAGA todo menos lo que explica — y lo hace a la
   vez en las tres representaciones: el diagrama, la línea de código y la fila
   de datos. Ver lo mismo señalado en tres sitios es lo que hace que se entienda
   sin leer un párrafo largo.

   De ahí la otra regla: el texto de un paso cabe en unas 40 palabras. Si hace
   falta más, es que el paso son dos pasos.
   ──────────────────────────────────────────────────────────────────────────── */

function StepRail({ steps, index, onPick, player }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          En esta lección
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={player.toggle}
            className="rounded-md border border-line px-1.5 py-1 text-ink-soft transition-colors hover:bg-sunk"
            title="Reproducir / pausa (espacio)"
            aria-label={player.playing ? 'Pausa' : 'Reproducir'}
          >
            {player.playing ? <Pause size={12} /> : <Play size={12} />}
          </button>
          <button
            onClick={player.reset}
            className="rounded-md border border-line px-1.5 py-1 text-ink-soft transition-colors hover:bg-sunk"
            title="Volver al inicio (Inicio)"
            aria-label="Volver al inicio"
          >
            <RotateCcw size={12} />
          </button>
          <span className="ml-1 text-[11px] tabular-nums text-ink-soft">
            {index + 1} / {steps.length}
          </span>
        </div>
      </div>

      {/* Envuelve, no hace scroll. Antes: `flex` con `overflow-x-auto`, cada
          `li` en `flex-1 min-w-0` y el botón de dentro en `min-w-[84px]`. El
          `li` encogía por debajo de 84 px y el botón se salía por encima del
          vecino: con siete pasos en una columna de 480 px los rótulos se
          pisaban y no se leía ninguno. El ancho mínimo tiene que estar en el
          elemento flexible, no en su hijo. */}
      <ol className="flex flex-wrap gap-x-2 gap-y-2.5">
        {steps.map((s, i) => {
          const done = i < index
          const on = i === index
          return (
            <li key={i} className="min-w-[88px] flex-1 basis-[88px]">
              <button
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                className="group flex w-full flex-col items-start gap-1.5 text-left"
              >
                <span
                  className={clsx(
                    'h-1 w-full rounded-full transition-colors duration-200',
                    on ? 'bg-accent' : done ? 'bg-accent/40' : 'bg-line'
                  )}
                />
                <span
                  className={clsx(
                    'line-clamp-2 text-[11px] leading-tight transition-colors',
                    on ? 'font-semibold text-ink' : 'text-ink-faint group-hover:text-ink-soft'
                  )}
                >
                  {s.titulo}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function LessonView({ lesson, onFinish = null }) {
  const steps = lesson?.steps ?? []
  const player = useStepPlayer(steps.length, { baseDelayMs: 2600 })
  const step = steps[player.index] ?? null

  const items = useMemo(() => (step?.scene ? step.scene() : []), [step])

  if (!step) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-soft">
        Esta lección todavía no tiene pasos.
      </div>
    )
  }

  const siguiente = steps[player.index + 1]

  return (
    /* EL CÓDIGO, ANCHO; EL DIBUJO, SIN HUECO.

       Medido en los 56 ejercicios con el build de producción: el <pre> del
       código medía 372 px y en 39 de 56 lecciones las líneas se salían por la
       derecha —hasta 327 px escondidos, que son unos cuarenta caracteres. En
       un ejercicio de C, el código escondido es contenido escondido, y no hay
       barra visible que diga que hay más.

       Era culpa del sitio, no del panel: el código estaba en la columna
       estrecha. Y esa misma columna, al ser la alta, estiraba la fila y
       dejaba un hueco blanco dentro de la caja del dibujo en 55 de 56
       lecciones (mediana 155 px, peor 298).

       Antes intenté arreglar el hueco bajando el alto del código a 255 px.
       Eso igualaba las columnas sin tocar la causa, y encima recortaba
       líneas. La causa es el ancho.

       Ahora el código va debajo, a todo lo ancho, y arriba quedan las dos
       cosas que se miran a la vez: el dibujo y el texto del paso. */
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        {/* ── Escena + riel de pasos ── */}
        <div className="flex flex-col gap-4">
          {/* `flex-1`: el escenario se come el sobrante de la columna en vez
              de dejarlo en blanco. CSS grid estira las dos celdas a la misma
              altura, así que manda la más alta. El dibujo no se estira con
              ella: se centra en un marco más alto, como hace la referencia
              —un lienzo grande con la escena dentro—, y lo que sobra se ve
              como hueco.

              Por eso importa qué hay en la otra columna. Con el código ahí,
              el hueco era de 155 px de mediana y 298 en el peor caso, en 55
              de 56 lecciones. Con el código debajo, la otra columna es solo
              el texto del paso. */}
          <div className="flex flex-1 items-center justify-center rounded-xl border border-line bg-surface p-3">
            <IsometricStage
              items={items}
              focus={step.focus}
              caption={step.caption}
              gridCols={0}
              gridRows={0}
              height={340}
              title={`${lesson.titulo}: ${step.titulo}`}
              className="w-full"
            />
          </div>
        </div>

        {/* ── Texto del paso + código + datos ── */}
        <div className="flex flex-col gap-3">
          {/* `flex-1`: la tarjeta del paso mide menos que el dibujo —medido,
              128 px menos de mediana en 55 de 56—, y ese sobrante se veía
              como un trozo de papel en blanco entre tarjetas. Creciendo la
              tarjeta, el hueco queda dentro de algo que parece una tarjeta.
              No es más contenido; es que el vacío deje de parecer un fallo. */}
          <div className="flex-1 rounded-xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Paso {player.index + 1} / {steps.length}
              </span>
              {step.tag && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-ink">
                  {step.tag}
                </span>
              )}
            </div>

            <h3 className="text-[1.25rem] font-bold leading-tight text-ink">{step.titulo}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{step.cuerpo}</p>

            {step.aviso && (
              <div className="mt-3 flex gap-2 rounded-lg border border-accent-line bg-accent-soft px-3 py-2.5">
                <Lightbulb size={14} className="mt-0.5 shrink-0 text-accent" />
                <p className="text-[12px] leading-relaxed text-accent-ink">{step.aviso}</p>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={player.prev}
                disabled={player.isFirst}
                className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-sunk disabled:opacity-40"
              >
                <ArrowLeft size={13} /> Atrás
              </button>
              {player.isLast ? (
                <button
                  onClick={onFinish ?? undefined}
                  disabled={!onFinish}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                >
                  Ir a escribir el código <ArrowRight size={13} />
                </button>
              ) : (
                <button
                  onClick={player.next}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  {/* Decir a dónde lleva, no sólo "siguiente": el lector sabe
                      qué viene antes de pulsar. */}
                  <span className="truncate">Siguiente: {siguiente.titulo}</span>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
              )}
            </div>
          </div>

          <DataPanel datos={step.datos} />
        </div>
      </div>

      {/* EL RIEL, FUERA DE LA COLUMNA.

          Estaba debajo del escenario, y como el riel más el escenario medían
          más que la tarjeta del paso, la fila se estiraba y dejaba el hueco
          blanco debajo del texto: el hueco no se había ido, se había mudado.
          Encima, en 530 px los cinco rótulos se cortaban («Un tabulador antes
          de la…»). A todo lo ancho caben enteros y la fila de arriba la marca
          el dibujo, que es lo que debe marcarla. */}
      <StepRail steps={steps} index={player.index} onPick={player.setIndex} player={player} />

      {/* El panel se desplaza solo hasta las líneas del compás, así que el
          alto no esconde nada: lo que escondía era el ancho. */}
      <CodePanel code={lesson.code} activeLines={step.lines} maxHeight={255} />
    </div>
  )
}
