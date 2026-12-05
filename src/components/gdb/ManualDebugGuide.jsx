import { Link } from 'react-router-dom'
import { HELP } from '@/utils/gdbEngine'

/* ─────────────────────────────────────────────────────────────────────────────
   Cómo se depura un ejercicio.

   QUÉ SE QUITÓ Y POR QUÉ
   ----------------------
   Esta pestaña tenía un terminal de gdb INVENTADO. Escribieras lo que
   escribieras, `break` contestaba siempre «Breakpoint 1 at 0x11e9: file X.c,
   line 14», `next` contestaba «15  while (str[i] != '\0')», `print` contestaba
   «$1 = 42» y `info locals` soltaba cuatro variables fijas. Lo mismo en los 56
   ejercicios, sin mirar una sola línea del código del alumno.

   Eso no enseña a depurar: enseña a teclear. Peor, entrena una expectativa
   falsa —que gdb responde igual pase lo que pase— que el alumno se lleva al
   examen. Y es la misma mentira que ya se quitó del simulador de tests.

   El depurador de verdad existe y corre sobre el código del alumno: está en el
   modo de práctica, botón «Ver ejecución paso a paso» → pestaña «Depurar».
   Tiene misiones que enseñan el orden de los comandos. Así que aquí no se
   imita: se señala.

   Lo que SÍ se queda es lo que es cierto sin ejecutar nada: la técnica de
   printf —que en el examen es la única herramienta garantizada— y la
   referencia de comandos, importada de `gdbEngine` para que sea exactamente la
   lista que el motor implementa y no pueda desviarse de ella.
   ──────────────────────────────────────────────────────────────────────────── */

const MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }

function Bloque({ titulo, children }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-3.5">
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{titulo}</h3>
      {children}
    </section>
  )
}

function Codigo({ children }) {
  return (
    <pre
      className="overflow-x-auto rounded-lg border border-line bg-code-bg px-3 py-2.5 text-[11px] leading-relaxed text-code-ink"
      style={MONO}
    >
      {children}
    </pre>
  )
}

/** La plantilla de printf depende solo de si entregas un programa o una función. */
function plantillaPrintf(esFuncion) {
  if (esFuncion) {
    return [
      '#include <stdio.h>',
      '',
      'int main(void)',
      '{',
      '\tchar\t*s;',
      '',
      '\ts = "hola";',
      '\tprintf("[1] entra: \\"%s\\"\\n", s);',
      '\tfflush(stdout);',
      '\tprintf("[2] sale: %d\\n", mi_funcion(s));',
      '\treturn (0);',
      '}',
    ].join('\n')
  }
  return [
    '#include <stdio.h>',
    '',
    'int main(int ac, char **av)',
    '{',
    '\tint\ti;',
    '',
    '\tprintf("[1] ac = %d\\n", ac);',
    '\ti = 0;',
    '\twhile (i < ac)',
    '\t{',
    '\t\tprintf("[2] av[%d] = \\"%s\\"\\n", i, av[i]);',
    '\t\ti++;',
    '\t}',
    '\tfflush(stdout);',
    '\treturn (0);',
    '}',
  ].join('\n')
}

export default function ManualDebugGuide({ exercise }) {
  if (!exercise) return null
  const esFuncion = exercise.tipoEntrega === 'funcion'

  return (
    <div className="space-y-2.5">
      <Bloque titulo="Depura tu código, no un ejemplo">
        <p className="text-[13px] leading-relaxed text-ink">
          Los comandos de gdb se aprenden usándolos sobre un programa que falla de verdad.
          En el modo de práctica, compila y pulsa <strong>Ver ejecución paso a paso</strong>;
          la pestaña <strong>Depurar</strong> te da breakpoints, <code style={MONO}>next</code>,{' '}
          <code style={MONO}>print</code> y <code style={MONO}>watch</code> sobre tus propias
          líneas, con seis misiones que te llevan por el orden correcto.
        </p>
        <Link
          to={`/practicar/${exercise.id}`}
          className="mt-2.5 inline-block rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Abrir {exercise.id} en el depurador →
        </Link>
      </Bloque>

      <Bloque titulo="Sin depurador: printf y fflush">
        <p className="mb-2 text-[13px] leading-relaxed text-ink">
          En el examen no siempre tendrás gdb a mano, pero siempre tendrás{' '}
          <code style={MONO}>printf</code>. La regla que casi nadie sigue:{' '}
          <strong>
            <code style={MONO}>fflush(stdout)</code> después de imprimir
          </strong>
          . Si el programa revienta antes de vaciar el búfer, tus mensajes se pierden
          justo cuando más los necesitas, y parece que el fallo está antes de donde está.
        </p>
        <Codigo>{plantillaPrintf(esFuncion)}</Codigo>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
          Numera los mensajes (<code style={MONO}>[1]</code>, <code style={MONO}>[2]</code>…): así
          sabes hasta dónde llegó. El último número que veas es la última línea que se ejecutó.
        </p>
      </Bloque>

      <details className="group rounded-xl border border-line bg-sunk px-3.5 py-2.5">
        <summary className="cursor-pointer list-none text-[11px] font-semibold uppercase tracking-wide text-ink-faint outline-none">
          Referencia de comandos
          <span className="ml-1 inline-block transition-transform group-open:rotate-90">&rsaquo;</span>
        </summary>
        <pre
          className="mt-2 whitespace-pre-wrap text-[10.5px] leading-relaxed text-ink-soft"
          style={MONO}
        >
          {HELP.split('\n').slice(1).join('\n').trim()}
        </pre>
      </details>
    </div>
  )
}
