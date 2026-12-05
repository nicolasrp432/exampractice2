import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { CodePanel } from '@/components/lesson/panels'

/* ─────────────────────────────────────────────────────────────────────────────
   Enseñar una solución que no se edita.

   Esto montaba Monaco en modo solo-lectura. Medido sobre el build, abrir un
   ejercicio costaba 4 MB y 2,2 MB eran el editor —también en móvil, también
   si el alumno no abría nunca la pestaña del código—. Un editor completo para
   pintar de colores veinte líneas que nadie puede tocar.

   Ahora reutiliza el MISMO panel que usan la lección y el recorrido generado
   desde la traza real: un solo renderizador de código en toda la aplicación,
   con sus números de línea y su resaltado ligado. Monaco sigue donde hace
   falta —/practicar y el simulador—, donde el alumno SÍ escribe.
   ──────────────────────────────────────────────────────────────────────────── */

export default function CodeViewer({ codigo = '', titulo = 'Código', maxHeight = 500 }) {
  const [copiado, setCopiado] = useState(false)

  const copiar = () => {
    navigator.clipboard.writeText(codigo).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    })
  }

  const lineas = codigo ? codigo.split('\n').length : 1

  return (
    <CodePanel
      code={codigo}
      titulo={titulo}
      maxHeight={maxHeight}
      extra={
        <span className="ml-auto flex items-center gap-3">
          <span className="text-[11px] text-code-faint">{lineas} líneas</span>
          <button
            onClick={copiar}
            className="flex items-center gap-1 text-[11px] text-code-faint transition-colors hover:text-code-ink"
          >
            {copiado ? <><Check size={12} /> Copiado</> : <><Copy size={12} /> Copiar</>}
          </button>
        </span>
      }
    />
  )
}
