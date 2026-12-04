import clsx from 'clsx'
import { ClipboardList, Brain, Trophy, Terminal, BookOpen, Sparkles } from 'lucide-react'

/* ─────────────────────────────────────────────────────────────────────────────
   Las pestañas del panel de práctica, definidas una sola vez.

   POR QUÉ
   -------
   Estaban escritas a mano dos veces —90 líneas en escritorio y 75 en móvil—
   con las mismas seis entradas y clases casi idénticas. Añadir o quitar una
   obligaba a tocar los dos sitios, y los colores ya habían divergido: `Lógica`
   era índigo en ambos, `Tutor AI` morado solo en móvil.

   Y no cabían. Seis etiquetas de texto en un panel de ~420 px se salían del
   contenedor unos 135 px a cualquier anchura (medido a 1280, 1500 y 1920), así
   que `Campayo` y `Tutor AI` quedaban fuera de la vista, accesibles solo
   arrastrando una barra de scroll que no se ve en escritorio.

   La solución no es encoger la letra: es que el icono baste para las que no
   están abiertas y la etiqueta acompañe solo a la activa. Seis iconos más una
   etiqueta caben de sobra, y la pestaña abierta se lee de un vistazo.
   ──────────────────────────────────────────────────────────────────────────── */

export const PANEL_TABS = [
  { id: 'enunciado', icono: ClipboardList, label: 'Enunciado' },
  { id: 'dojo3d', icono: Brain, label: 'Lógica' },
  { id: 'moulinette', icono: Trophy, label: 'Moulinette', labelMovil: 'Tests' },
  { id: 'run', icono: Terminal, label: 'Params' },
  { id: 'mnemotecnia', icono: BookOpen, label: 'Campayo' },
  { id: 'tutor', icono: Sparkles, label: 'Tutor AI' },
]

/**
 * La tira de pestañas de escritorio.
 *
 * @param {{activa: string, onChange: (id: string) => void, insignia?: (id: string) => React.ReactNode}} props
 */
export function PanelTabs({ activa, onChange, insignia }) {
  return (
    <div className="flex shrink-0 select-none border-b border-zinc-200 bg-zinc-50" role="tablist">
      {PANEL_TABS.map(({ id, icono: Icono, label }) => {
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
            className={clsx(
              'flex items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:bg-zinc-100',
              on
                ? 'border-zinc-900 bg-white font-bold text-zinc-900'
                : 'border-transparent text-zinc-500 hover:bg-zinc-100/50 hover:text-zinc-800'
            )}
          >
            <Icono size={14} />
            {on && <span>{label}</span>}
            {insignia?.(id)}
          </button>
        )
      })}
    </div>
  )
}

/** La misma lista abajo en móvil, donde sí cabe la etiqueta porque va debajo. */
export function PanelTabsMovil({ activa, onChange, insignia }) {
  return (
    <div className="flex items-center justify-around bg-white px-1 py-1.5" role="tablist">
      {PANEL_TABS.map(({ id, icono: Icono, label, labelMovil }) => {
        const on = activa === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={on}
            // En móvil la pestaña abierta se cierra al volver a tocarla: el
            // panel es un cajón que tapa el editor, no una vista fija.
            onClick={() => onChange(on ? null : id)}
            className={clsx(
              'relative flex min-w-[50px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-semibold transition-colors',
              on ? 'bg-zinc-100 font-bold text-zinc-900' : 'text-zinc-500'
            )}
          >
            <Icono size={15} />
            <span>{labelMovil || label}</span>
            {insignia?.(id)}
          </button>
        )
      })}
    </div>
  )
}
