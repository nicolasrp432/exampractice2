import { useMemo, useState } from 'react'
import IsometricStage from './IsometricStage'
import { callout } from './scenes'
import { splitShellLine } from '@/utils/shellArgs'

/* ─────────────────────────────────────────────────────────────────────────────
   EL PILAR 7, QUE ERA SOLO TEXTO.

   Siete de los ocho pilares tenían algo que tocar; este —`argc`, `argv` y
   `main`— tenía tres párrafos y una lista de tres líneas de código. Y es el
   que más falta hacía, porque es el malentendido que suspende el examen con
   el código bien escrito:

       ./rev_wstr hello world      → argc = 3 → el if (argc != 2) se cumple
       ./rev_wstr 'hello world'    → argc = 2 → el programa funciona

   El alumno ve «no sale nada» y revisa su algoritmo, que está bien. Lo que
   está mal es la orden que escribió. Un párrafo explicándolo no lo arregla;
   verlo trocear sí.

   NO ES UN VISOR 3D MÁS
   ---------------------
   Reutiliza `IsometricStage`, el mismo escenario que dibuja las 56 lecciones,
   y `splitShellLine`, el mismo troceo que ya estaba probado contra /bin/sh.
   Cero dependencias nuevas y cero kilobytes de three.js.
   ──────────────────────────────────────────────────────────────────────────── */

const EJEMPLOS = [
  { linea: './rev_wstr hello world', nota: 'dos palabras sueltas' },
  { linea: "./rev_wstr 'hello world'", nota: 'una sola, entrecomillada' },
  { linea: './ft_strlen', nota: 'sin argumentos' },
  { linea: "./do_op 3 '+' 5", nota: 'tres argumentos' },
]

/** Lo que cabe en el `sub` de una losa sin romper el dibujo. */
const recortar = (s) => {
  const t = String(s)
  if (!t.length) return '(vacío)'
  return t.length > 13 ? `${t.slice(0, 12)}…` : t
}

export default function ArgvExplorer({ inicial = './rev_wstr hello world' }) {
  const [linea, setLinea] = useState(inicial)
  const { args, abierta } = useMemo(() => splitShellLine(linea), [linea])
  const argc = args.length

  const items = useMemo(() => {
    const fuera = []
    args.forEach((a, k) => {
      fuera.push({
        key: `a${k}`,
        // Hueco de dos en x: una losa alta tapa a su vecina pegada.
        x: k * 2, y: 0,
        h: k === 0 ? 2 : 1,
        label: `argv[${k}]`,
        sub: recortar(a),
        // argv[0] es el nombre del programa, no un argumento del usuario:
        // confundirlos es la mitad del malentendido.
        tone: k === 0 ? 'base' : 'accent',
        hatch: k > 0,
      })
    })
    /* argv[argc] es NULL de verdad, lo dice el estándar. Dibujarlo evita la
       otra creencia habitual: que argv acaba donde acaba argc y punto. */
    fuera.push({
      key: 'nul', x: argc * 2, y: 0, h: 1,
      label: 'NULL', sub: `argv[${argc}]`, tone: 'ghost',
    })
    /* El rótulo va a la IZQUIERDA de la fila, en una celda donde no hay losa:
       encima de argv[0] su línea de guía cruzaba por encima de la etiqueta
       de esa misma losa y se leían las dos a la vez. */
    fuera.push(callout('argc', -2, 0, `argc = ${argc}`, { dx: 0, dy: -10, tone: 'base' }))
    return fuera
  }, [args, argc])

  /* El veredicto del guardián que llevan casi todos los ejercicios del examen. */
  const pasaElGuardia = argc === 2

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          Escribe la orden como la escribirías en tu terminal
        </label>
        <div className="flex items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2">
          <span className="select-none text-sm text-zinc-500">$</span>
          <input
            value={linea}
            onChange={(e) => setLinea(e.target.value)}
            spellCheck={false}
            aria-label="Línea de órdenes"
            className="flex-1 bg-transparent text-sm text-zinc-100 outline-none"
            style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EJEMPLOS.map((e) => (
            <button
              key={e.linea}
              type="button"
              onClick={() => setLinea(e.linea)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] text-zinc-600 transition-colors hover:bg-zinc-50"
            >
              <code className="font-mono">{e.linea}</code>
              <span className="ml-1.5 text-zinc-400">{e.nota}</span>
            </button>
          ))}
        </div>
      </div>

      {abierta && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Falta cerrar una comilla <code className="font-mono">{abierta}</code>. Tu shell
          no ejecutaría nada todavía: te pediría el resto de la línea.
        </p>
      )}

      <IsometricStage
        items={items}
        height={300}
        caption="Cada losa es un puntero de argv; debajo, el texto al que apunta."
        title="argc y argv a partir de la línea de órdenes"
      />

      <div
        className={
          pasaElGuardia
            ? 'rounded-xl border border-emerald-200 bg-emerald-50 p-3'
            : 'rounded-xl border border-rose-200 bg-rose-50 p-3'
        }
      >
        <p className="font-mono text-xs text-zinc-700">if (argc != 2)</p>
        <p className={`mt-1 text-sm font-semibold ${pasaElGuardia ? 'text-emerald-800' : 'text-rose-800'}`}>
          {pasaElGuardia
            ? `argc vale 2: la condición es falsa y el programa sigue con argv[1] = "${recortar(args[1])}".`
            : `argc vale ${argc}: la condición se cumple, se escribe un \\n y return (0).`}
        </p>
        {!pasaElGuardia && argc > 2 && (
          <p className="mt-1 text-xs text-rose-700">
            Tu código puede estar perfecto. Lo que sobra son las comillas: prueba{' '}
            <code className="font-mono">
              {args[0]} &apos;{args.slice(1).join(' ')}&apos;
            </code>
          </p>
        )}
      </div>
    </div>
  )
}
