import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   Una tira de pestañas que CABE.

   EL PROBLEMA, MEDIDO
   -------------------
   Las dos tiras de la app se salían de su contenedor, y las dos lo escondían
   con `overflow-x-auto` sin barra visible: las pestañas de más no estaban
   ocultas del todo —se llegaba arrastrando—, pero nada indicaba que existieran.

     · Panel de práctica: 6 etiquetas en ~420 px → 135 px fuera, a 1280, 1500
       y 1920. `Campayo` y `Tutor AI` inalcanzables de hecho.
     · Ficha de ejercicio: 10 etiquetas, 1245 px de tira en 848 px de hueco →
       397 px fuera, a 1280, 1440, 1680 y 1920. Tres pestañas siempre fuera,
       y cuáles dependía de dónde hubiera quedado el scroll.

   LA SOLUCIÓN, Y LA CORRECCIÓN DE LA PRIMERA
   ------------------------------------------
   No encoger la letra: eso solo retrasa el problema y castiga la vista.

   El primer intento fue dejar la etiqueta SOLO en la pestaña abierta y
   reconocer las demás por el icono. Cabía, y era un error: la captura de la
   ficha de ejercicio enseñaba nueve glifos grises —un cerebro, un rayo, unas
   espadas, un mando, un microscopio, un trofeo— sin un nombre. Nadie adivina
   cuál es el depurador. Un `title` solo aparece si ya sospechas dónde posar
   el ratón, y la tira es justamente el sitio de la pantalla donde no se puede
   adivinar: es el mapa.

   Lo que sí sobraba era el ancho de los nombres, no los nombres. Así que:

     · La tira de la ficha (`pastilla`) enseña SIEMPRE la etiqueta y tiene
       `flex-wrap`: si no caben en una fila, bajan a la siguiente. Dos filas
       de pastillas se leen; diez iconos mudos, no.
     · La del panel de práctica (`panel`) no puede partirse en dos filas
       —está pegada al borde del panel—, así que ahí la etiqueta sigue solo
       en la pestaña abierta. Son seis y el contexto es más estrecho.

   El mecanismo es el mismo en los dos sitios; el aspecto no. Por eso la tira
   es una sola y el estilo entra por `variante`.
   ──────────────────────────────────────────────────────────────────────────── */

const VARIANTES = {
  /** Pastillas sobre papel: la ficha del ejercicio. */
  pastilla: {
    tira: 'flex flex-wrap gap-1',
    boton: (on) => (on ? 'tab-button-active' : 'tab-button'),
    icono: 14,
    siempreEtiqueta: true,
  },
  /** Borde inferior pegado al panel: el modo de práctica. */
  panel: {
    tira: 'flex shrink-0 select-none border-b border-zinc-200 bg-zinc-50',
    boton: (on) =>
      clsx(
        'flex items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:bg-zinc-100',
        on
          ? 'border-zinc-900 bg-white font-bold text-zinc-900'
          : 'border-transparent text-zinc-500 hover:bg-zinc-100/50 hover:text-zinc-800'
      ),
    icono: 14,
    siempreEtiqueta: false,
  },
}

/**
 * @param {object} props
 * @param {Array<{id:string, icono:Function, label:string}>} props.tabs
 * @param {string} props.activa
 * @param {(id:string) => void} props.onChange
 * @param {'pastilla'|'panel'} [props.variante]
 * @param {(id:string) => React.ReactNode} [props.insignia] distintivo opcional por pestaña
 */
export default function TabStrip({ tabs, activa, onChange, variante = 'pastilla', insignia }) {
  const estilo = VARIANTES[variante] ?? VARIANTES.pastilla
  return (
    <div className={estilo.tira} role="tablist">
      {tabs.map(({ id, icono: Icono, label }) => {
        const on = activa === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={on}
            // El nombre siempre está disponible para quien no ve el icono, y
            // como tooltip para quien no lo reconoce.
            title={label}
            aria-label={label}
            onClick={() => onChange(id)}
            className={estilo.boton(on)}
          >
            {Icono && <Icono size={estilo.icono} />}
            {(on || estilo.siempreEtiqueta) && <span>{label}</span>}
            {insignia?.(id)}
          </button>
        )
      })}
    </div>
  )
}
