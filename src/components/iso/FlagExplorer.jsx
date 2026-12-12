import { useMemo, useState } from 'react'
import IsometricStage from './IsometricStage'
import { arc, badge, displayChar } from './scenes'
import { recorrer, REGLAS } from '@/utils/banderas'

/* ─────────────────────────────────────────────────────────────────────────────
   EL PILAR 8: UNA BANDERA ES UNA MÁQUINA DE ESTADOS DE UNA SOLA PASADA.

   Dudé de si merecía un cacharro propio —«una bandera es un int que pasa de 0
   a 1, eso el recorrido de un ejercicio ya lo enseña»— y el razonamiento
   estaba mal. Lo que el recorrido de `str_capitalizer` enseña es
   `str_capitalizer`. Lo que falta ver es que nueve ejercicios del examen son
   LA MISMA máquina con distinta condición:

     str_capitalizer   la bandera recuerda «vengo de un separador»
     epur_str          la bandera recuerda «hay un espacio pendiente»
     union / inter     256 banderas recuerdan «esta letra ya salió»

   Puestas una al lado de otra, con el mismo dibujo y el mismo texto de
   entrada, se ve que cambiar de ejercicio es cambiar una línea.

   LA ALTURA ES EL ESTADO
   ----------------------
   La losa se levanta cuando la bandera vale 1. El perfil de la fila es,
   literalmente, la gráfica de la bandera a lo largo del recorrido, y los
   saltos caen justo donde el código decide algo.
   ──────────────────────────────────────────────────────────────────────────── */

export default function FlagExplorer({ inicial = 'hola  MUNDO' }) {
  const [texto, setTexto] = useState(inicial)
  const [reglaId, setReglaId] = useState('capitalizar')
  const regla = REGLAS.find((r) => r.id === reglaId) ?? REGLAS[0]
  const recorte = useMemo(() => String(texto).slice(0, 11), [texto])
  const { pasos, salida } = useMemo(() => recorrer(recorte, regla), [recorte, regla])

  const items = useMemo(() => {
    const tiles = pasos.map((p, k) => ({
      key: `f${k}`,
      // De dos en dos: con la bandera levantando losas, una pegada taparía
      // a su vecina y el perfil dejaría de leerse.
      x: k * 2, y: 0,
      // La altura ES el valor de la bandera al llegar a este carácter.
      h: p.antes ? 2 : 1,
      label: displayChar(p.c),
      sub: p.nota,
      tone: p.sale === null ? 'ghost' : p.antes ? 'ok' : 'base',
      hatch: p.antes === 1,
    }))
    const cambio = pasos.findIndex((p, k) => k > 0 && p.antes !== pasos[k - 1].antes)
    if (cambio > 0) {
      tiles.push(
        arc('flip', { x: (cambio - 1) * 2, y: 0 }, { x: cambio * 2, y: 0 }, `flag → ${pasos[cambio].antes}`, {
          tone: pasos[cambio].antes ? 'ok' : 'warn',
          lift: 68,
        })
      )
    }
    tiles.push(badge('rule', 0, 0, 'patrón', regla.code, { tone: 'info' }))
    tiles.push(badge('out', 0, 0, 'salida', salida || '(nada)', { tone: 'ok' }))
    return tiles
  }, [pasos, regla.code, salida])

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          Escribe un texto y elige qué ejercicio lo recorre
        </label>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={11}
          spellCheck={false}
          aria-label="Texto de entrada"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-zinc-400"
          style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
        />
        <div className="flex flex-wrap gap-1.5">
          {REGLAS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setReglaId(r.id)}
              className={
                r.id === reglaId
                  ? 'rounded-lg bg-zinc-900 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-all active:scale-[0.97]'
                  : 'rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] text-zinc-600 transition-all hover:bg-zinc-50 active:scale-[0.97]'
              }
            >
              <code className="font-mono">{r.code}</code>
              <span className="ml-1.5 opacity-70">{r.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      <IsometricStage
        items={items}
        height={290}
        motionProfile="rhythm"
        caption="La losa se levanta cuando la bandera vale 1 al llegar ese carácter."
        title="La bandera a lo largo del recorrido"
      />

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1.5">
        <p className="text-sm text-zinc-700">
          <span className="font-semibold">{regla.nombre}:</span> {regla.que}.
        </p>
        <p className="text-xs text-zinc-600">{regla.porque}</p>
        <p className="pt-1 font-mono text-xs text-zinc-800">
          sale → <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-zinc-200">{salida || '(nada)'}</span>
        </p>
      </div>
    </div>
  )
}
