import { Link } from 'react-router-dom'
import clsx from 'clsx'
import MnemonicAvatar from './MnemonicAvatar'

/* ─────────────────────────────────────────────────────────────────────────────
   El método Campayo aplicado a un ejercicio.

   QUÉ SE ARREGLÓ
   --------------
   1. El texto se perdía. `datosPuros` se pintaba como
      `<code className="shrink-0">` dentro de un flex: el código se negaba a
      encoger, empujaba la nota fuera del panel y el recuadro crecía 200 px de
      alto con todo su contenido invisible a la derecha. Ahora cada dato es un
      bloque: el código arriba, la nota debajo, los dos con salto de línea.

   2. Cinco acentos compitiendo. Azul, ámbar, rosa, el color de la habitación y
      verde, uno por paso. El color no decía nada —ningún paso es más urgente
      que otro—, solo hacía ruido. Un solo acento, y el número distingue.

   3. Mucho texto que no era de este ejercicio. El paso 5 entero y el pie del
      paso 1 son consejo genérico, idéntico en los 56 ejercicios: ocupaban casi
      la mitad del panel repitiendo lo mismo. Bajan a un desplegable que se abre
      cuando hace falta. Lo que queda arriba es lo que cambia de un ejercicio a
      otro.
   ──────────────────────────────────────────────────────────────────────────── */

function Paso({ n, titulo, children }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-3.5">
      <div className="mb-2 flex items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-black text-white">
          {n}
        </span>
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{titulo}</h3>
      </div>
      {children}
    </section>
  )
}

const MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }

/** Un trozo de código citado: envuelve, nunca se sale del panel. */
function Codigo({ children, className }) {
  return (
    <code className={clsx('block break-words text-[11px] text-accent-ink', className)} style={MONO}>
      {children}
    </code>
  )
}

function Fichas({ items }) {
  if (!items?.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((a, i) => (
        <span
          key={i}
          className="rounded-md border border-line bg-sunk px-2 py-0.5 text-[11px] text-ink-soft"
          style={MONO}
        >
          {a}
        </span>
      ))}
    </div>
  )
}

/** El consejo que es igual en los 56 ejercicios, plegado y fuera del camino. */
function ComoSeUsa() {
  return (
    <details className="group rounded-xl border border-line bg-sunk px-3.5 py-2.5">
      <summary className="cursor-pointer list-none text-[11px] font-semibold text-ink-soft outline-none">
        Cómo se usa este método
        <span className="ml-1 inline-block text-ink-faint transition-transform group-open:rotate-90">›</span>
      </summary>
      <ul className="mt-2.5 space-y-1.5 text-[11px] leading-relaxed text-ink-soft">
        <li>Explica el paso 1 en voz alta como a un niño de 5 años. Si no puedes, aún no lo entiendes.</li>
        <li>Escribe el código a mano mientras lo dices en voz alta.</li>
        <li>Visualiza la imagen absurda justo antes de escribir cada línea clave.</li>
        <li>Repasa hoy, mañana, en una semana y en un mes.</li>
      </ul>
      <Link
        to="/progreso"
        className="mt-2.5 inline-block text-[11px] font-semibold text-accent-ink underline underline-offset-2"
      >
        Ver mi calendario de repasos →
      </Link>
    </details>
  )
}

export default function CampayoMethodCard({ exercise }) {
  const { campayoMetodo, palacio, relacionados = [] } = exercise || {}

  if (!campayoMetodo) {
    return (
      <p className="py-12 text-center text-sm text-ink-faint">
        Este ejercicio aún no tiene método Campayo.
      </p>
    )
  }

  const { feynman, datosPuros = [], asociaciones = [] } = campayoMetodo

  return (
    <div className="space-y-2.5">
      {feynman && (
        <Paso n={1} titulo="La lógica, en tus palabras">
          <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink">{feynman}</p>
        </Paso>
      )}

      {datosPuros.length > 0 && (
        <Paso n={2} titulo="Lo que hay que memorizar tal cual">
          <div className="space-y-1.5">
            {datosPuros.map((d, i) => (
              <div key={i} className="rounded-lg border border-line bg-paper px-2.5 py-1.5">
                <Codigo>{d.elemento}</Codigo>
                {d.nota && <p className="mt-0.5 text-[11px] leading-snug text-ink-faint">{d.nota}</p>}
              </div>
            ))}
          </div>
        </Paso>
      )}

      {asociaciones.length > 0 && (
        <Paso n={3} titulo="La imagen absurda que lo fija">
          <div className="space-y-1.5">
            {asociaciones.map((a, i) => (
              <div key={i} className="rounded-lg border border-line bg-paper px-2.5 py-1.5">
                <Codigo>{a.dato}</Codigo>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">{a.imagen}</p>
              </div>
            ))}
          </div>
        </Paso>
      )}

      {palacio?.historia && (
        <Paso n={4} titulo="Dónde vive en tu palacio">
          <div className="flex items-start gap-3">
            <MnemonicAvatar
              exerciseId={exercise?.id}
              emoji={palacio.emoji || '✨'}
              alt={palacio.personaje || exercise?.nombre}
              size="lg"
              variant="photo"
            />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[13px] font-semibold text-ink">{palacio.personaje}</p>
              <p className="text-[11px] text-ink-faint">
                {palacio.habitacion}
                {palacio.mueble ? ` · ${palacio.mueble}` : ''}
              </p>
              <p className="whitespace-pre-line pt-0.5 text-[12px] leading-relaxed text-ink-soft">
                {palacio.historia}
              </p>
            </div>
          </div>
          {palacio.anclas?.length > 0 && (
            <div className="mt-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Anclas</p>
              <Fichas items={palacio.anclas} />
            </div>
          )}
        </Paso>
      )}

      <ComoSeUsa />

      {relacionados.length > 0 && (
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
            Se parece a
          </p>
          <div className="flex flex-wrap gap-1.5">
            {relacionados.map((id) => (
              <Link
                key={id}
                to={`/ejercicio/${id}`}
                className="rounded-md border border-line px-2 py-0.5 text-[11px] text-ink-soft transition-colors hover:border-accent-line hover:text-accent-ink"
                style={MONO}
              >
                {id}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
