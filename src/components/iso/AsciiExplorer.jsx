import { useMemo, useState } from 'react'
import IsometricStage from './IsometricStage'
import { badge, displayChar } from './scenes'

/* ─────────────────────────────────────────────────────────────────────────────
   EL PILAR 5, QUE TAMBIÉN ERA SOLO TEXTO.

   «Las letras SON números» se afirma en un párrafo y se cree a medias. Lo que
   lo asienta es ver la resta hecha y, sobre todo, verla hecha donde NO toca:
   `c - 32` sobre un dígito no da un error, da otro carácter perfectamente
   válido y absurdo. Esa es la razón de que los ejercicios lleven un `if` antes
   de la resta, y leída así deja de parecer burocracia.

   Reutiliza `IsometricStage`, el mismo escenario que dibuja las 56
   lecciones. No añade ni una dependencia.
   ──────────────────────────────────────────────────────────────────────────── */

const esMinus = (c) => c >= 'a' && c <= 'z'
const esMayus = (c) => c >= 'A' && c <= 'Z'
const esDigito = (c) => c >= '0' && c <= '9'

const REGLAS = [
  {
    id: 'subir',
    code: "c - 32",
    nombre: 'minúscula → MAYÚSCULA',
    aplica: esMinus,
    aplicar: (c) => String.fromCharCode(c.charCodeAt(0) - 32),
    guardia: "if (c >= 'a' && c <= 'z')",
    porque: "'a' es 97 y 'A' es 65: los dos bloques están a 32 de distancia, y 32 es justo el bit 5.",
  },
  {
    id: 'bajar',
    code: "c + 32",
    nombre: 'MAYÚSCULA → minúscula',
    aplica: esMayus,
    aplicar: (c) => String.fromCharCode(c.charCodeAt(0) + 32),
    guardia: "if (c >= 'A' && c <= 'Z')",
    porque: 'La misma distancia, en el otro sentido.',
  },
  {
    id: 'valor',
    code: "c - '0'",
    nombre: "dígito → su valor int",
    aplica: esDigito,
    // El resultado ya no es un carácter imprimible, es un número: se enseña
    // como número, que es exactamente la diferencia que el pilar explica.
    aplicar: (c) => String(c.charCodeAt(0) - 48),
    guardia: "if (c >= '0' && c <= '9')",
    porque: "'7' es 55 y '0' es 48: la resta devuelve el 7 de verdad, el que suma. Es el corazón de ft_atoi.",
  },
]

export default function AsciiExplorer({ inicial = 'Hola 42!' }) {
  const [texto, setTexto] = useState(inicial)
  const [reglaId, setReglaId] = useState('subir')
  const regla = REGLAS.find((r) => r.id === reglaId) ?? REGLAS[0]

  const chars = useMemo(() => [...String(texto).slice(0, 12)], [texto])
  const fuera = useMemo(() => chars.filter((c) => !regla.aplica(c)).length, [chars, regla])

  const items = useMemo(() => {
    /* UNA SOLA FILA, Y NO POR AHORRAR SITIO.
       La primera versión ponía la entrada arriba y el resultado delante, como
       `copiaEnCurso`. Allí funciona porque solo una losa lleva texto debajo;
       aquí lo llevan las ocho, y en isométrico dos filas largas con `sub` en
       cada losa se entrelazan: los números de una caían entre las losas de la
       otra y no se sabía qué número era de quién. Medido en captura, no
       supuesto. Con una fila, la cuenta entera cabe en el `sub`. */
    const tiles = chars.map((c, k) => {
      const toca = regla.aplica(c)
      const codigo = c.charCodeAt(0)
      const nuevo = toca ? regla.aplicar(c) : null
      const destino = toca && regla.id !== 'valor' ? nuevo.charCodeAt(0) : null
      return {
        key: `c${k}`,
        // De dos en dos: una losa alta tapa a su vecina pegada.
        x: k * 2, y: 0,
        h: toca ? 2 : 1,
        label: displayChar(c),
        sub: toca
          ? (regla.id === 'valor'
              ? `${codigo} − 48 = ${nuevo}`
              : `${codigo} → ${destino} ${displayChar(nuevo)}`)
          : `${codigo} · sin tocar`,
        tone: toca ? 'ok' : 'ghost',
        hatch: toca,
      }
    })
    const tocados = chars.length - fuera
    tiles.push(badge('op', 0, 0, 'operación', regla.code, { tone: 'info' }))
    tiles.push(badge('hit', 0, 0, 'cambian', `${tocados} de ${chars.length}`, { tone: tocados > 0 ? 'ok' : 'warn' }))
    return tiles
  }, [chars, fuera, regla])

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          Escribe un texto y elige la operación
        </label>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={12}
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
        motionProfile="elastic"
        caption="Cada losa: el carácter, y debajo la cuenta que la regla hace con su número."
        title="Operaciones ASCII sobre un texto"
      />

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1.5">
        <p className="text-sm text-zinc-700">{regla.porque}</p>
        {fuera > 0 && (
          <p className="text-xs text-zinc-600">
            {fuera === chars.length
              ? 'Ningún carácter de este texto cumple la condición.'
              : `${fuera} de ${chars.length} caracteres no la cumplen y se quedan igual.`}{' '}
            Por eso la resta va siempre detrás de{' '}
            <code className="font-mono text-zinc-800">{regla.guardia}</code>: sin ese
            guardián la cuenta se haría igual, sin avisar, y devolvería otro carácter
            cualquiera.
          </p>
        )}
      </div>
    </div>
  )
}
