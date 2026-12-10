import { useId, useRef } from 'react'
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
  /** Los cuatro pasos del recorrido, encima de sus pestañas. */
  ruta: {
    tira: 'flex flex-wrap gap-1.5',
    boton: (on) =>
      clsx(
        'flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors',
        on
          ? 'border-zinc-900 bg-zinc-900 text-white'
          : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:text-zinc-800'
      ),
    icono: 15,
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

/* LO QUE LE FALTABA AL PATRÓN DE PESTAÑAS
   ---------------------------------------
   La tira decía `role="tablist"` y cada botón `role="tab"`, pero no había
   ningún `tabpanel` ni ningún `aria-controls`: para un lector de pantalla,
   diez pestañas que no gobiernan nada. Y con el foco puesto en una, las
   flechas no hacían nada; había que tabular diez veces para llegar a la
   última, que en esta ficha es «Mnemotecnia».

   Esto cierra el patrón: cada pestaña tiene `id` y apunta a su panel, el
   recorrido con Tab entra una sola vez en la tira (tabIndex móvil) y dentro
   se navega con las flechas, Inicio y Fin, como manda WAI-ARIA. `panelProps`
   da al consumidor los atributos que su panel tiene que llevar, para que no
   haya dos sitios donde inventarse los mismos identificadores.

   @param {object} props
   @param {Array<{id:string, icono:Function, label:string}>} props.tabs
   @param {string} props.activa
   @param {(id:string) => void} props.onChange
   @param {'pastilla'|'panel'} [props.variante]
   @param {(id:string) => React.ReactNode} [props.insignia] distintivo opcional
 */
export default function TabStrip({ tabs, activa, onChange, variante = 'pastilla', insignia, uid, modo = 'pestanas', etiqueta }) {
  const estilo = VARIANTES[variante] ?? VARIANTES.pastilla
  const pestanas = modo !== 'grupo'
  const propio = useId().replace(/:/g, '')
  const raiz = uid ?? propio
  const tira = useRef(null)

  const irA = (i) => {
    const k = (i + tabs.length) % tabs.length
    const destino = tabs[k]
    if (!destino) return
    onChange(destino.id)
    // El foco acompaña a la selección: si se queda atrás, la siguiente flecha
    // se movería desde donde está el foco y no desde lo que se ve abierto.
    tira.current?.querySelectorAll('[role="tab"]')[k]?.focus()
  }

  const teclas = (e) => {
    if (!pestanas) return
    const i = tabs.findIndex((t) => t.id === activa)
    if (i < 0) return
    const salto = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (salto) { e.preventDefault(); irA(i + salto); return }
    if (e.key === 'Home') { e.preventDefault(); irA(0) }
    if (e.key === 'End') { e.preventDefault(); irA(tabs.length - 1) }
  }

  return (
    <div
      className={estilo.tira}
      ref={tira}
      onKeyDown={teclas}
      role={pestanas ? 'tablist' : 'group'}
      aria-label={etiqueta}
    >
      {tabs.map(({ id, icono: Icono, label }) => {
        const on = activa === id
        return (
          <button
            key={id}
            id={pestanas ? `${raiz}-tab-${id}` : undefined}
            type="button"
            // En modo grupo esto NO son pestañas: no gobiernan un panel
            // hermano, eligen qué pestañas se ven debajo. Decir `role="tab"`
            // ahí sería la misma mentira que la tira móvil del panel de
            // práctica. Un botón que se queda pulsado es lo que son.
            role={pestanas ? 'tab' : undefined}
            aria-selected={pestanas ? on : undefined}
            aria-pressed={pestanas ? undefined : on}
            aria-controls={pestanas ? `${raiz}-panel-${id}` : undefined}
            // Recorrido con Tab: en una tira de pestañas, una sola parada, y
            // dentro se navega con las flechas. En un grupo de botones, cada
            // botón es una parada.
            tabIndex={pestanas && !on ? -1 : 0}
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

/**
 * Los atributos que debe llevar el panel de la pestaña abierta, con los
 * mismos identificadores que la tira. La tira y el panel tienen que compartir
 * la raíz, así que el consumidor la crea una vez y la pasa a los dos:
 *
 *   const uid = useId().replace(/:/g, '')
 *   <TabStrip uid={uid} tabs={TABS} activa={activa} onChange={setActiva} />
 *   <div {...panelDePestana(uid, activa)}>…</div>
 */
export function panelDePestana(uid, activa) {
  return {
    role: 'tabpanel',
    id: `${uid}-panel-${activa}`,
    'aria-labelledby': `${uid}-tab-${activa}`,
    // Un panel que puede tener contenido desplazable necesita poder recibir
    // el foco para que el teclado llegue a él.
    tabIndex: 0,
  }
}
