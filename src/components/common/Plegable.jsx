import { useId, useState } from 'react'
import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'

/* ─────────────────────────────────────────────────────────────────────────────
   UN DESPLEGABLE, UNA SOLA VEZ.

   Había tres copias del mismo gesto —cabecera con flecha que gira y cuerpo
   que aparece— escritas a mano en tres archivos distintos, cada una con sus
   propias clases y una de ellas con `aria-expanded` repetido dos veces. Lo
   que se repite se arregla en un sitio o no se arregla.

   POR QUÉ EXISTE EL GESTO
   -----------------------
   La referencia que pidió el usuario (byte-sized-algorithms) nunca hace
   scroll: cada lección cabe en una pantalla. Aquí había pestañas que apilaban
   tarjetas secundarias debajo de la principal, así que el dibujo —lo único
   que de verdad explica— quedaba arriba y el resto empujaba la página hacia
   abajo. Plegar no borra nada: deja el título a la vista y el contenido a un
   clic, que es la diferencia entre resumir y esconder.

   CUÁNDO NO USARLO
   ----------------
   Si el contenido es lo que el alumno viene a ver, no se plega. Esto es para
   lo secundario: una analogía, un cuestionario opcional, un generador de
   imágenes. Y el que llama decide si hay algo que plegar; este componente no
   puede saberlo, porque `children` es un elemento de React y siempre es
   verdadero aunque luego renderice null.

   `inicial` abre el desplegable de entrada. Se usa en un solo sitio y por una
   razón concreta: si el alumno ya generó su imagen mnemotécnica, esconderla
   detrás de un clic sería esconderle su propio trabajo.
   ──────────────────────────────────────────────────────────────────────── */
export default function Plegable({ titulo, icono: Icono, children, tono = 'discreto', inicial = false }) {
  const [abierto, setAbierto] = useState(inicial)
  const id = useId().replace(/:/g, '')

  const fuerte = tono === 'fuerte'

  return (
    <section className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls={`${id}-cuerpo`}
        className={clsx(
          'flex w-full items-center justify-between gap-3 text-left hover:bg-sunk',
          fuerte ? 'px-4 py-3 text-sm font-semibold text-ink' : 'px-3.5 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-ink-faint'
        )}
      >
        <span className="flex items-center gap-2">
          {Icono && <Icono size={fuerte ? 15 : 13} className="shrink-0 text-ink-faint" />}
          {titulo}
        </span>
        <ChevronRight
          size={fuerte ? 16 : 14}
          className={clsx('shrink-0 text-ink-faint transition-transform', abierto && 'rotate-90')}
        />
      </button>
      {abierto && (
        <div id={`${id}-cuerpo`} className="border-t border-line px-3.5 pb-3.5 pt-3">
          {children}
        </div>
      )}
    </section>
  )
}
