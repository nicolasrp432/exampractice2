/* ─────────────────────────────────────────────────────────────────────────────
   LA MÁQUINA DE ESTADOS QUE COMPARTEN NUEVE EJERCICIOS DEL EXAMEN.

   Vive aparte del componente por una razón concreta: así la prueba puede
   comparar esta simulación con la salida REAL de los programas compilados,
   que está guardada en `src/data/lecciones/`. Un cacharro didáctico que
   simule otra cosa que el programa es peor que no tenerlo, porque enseña algo
   falso con aire de autoridad. Ver `banderas.test.js`.
   ──────────────────────────────────────────────────────────────────────────── */

const esSep = (c) => c === ' ' || c === '\t'

export const REGLAS = [
  {
    id: 'capitalizar',
    code: 'int inicio = 1;',
    nombre: 'str_capitalizer',
    que: 'la bandera recuerda si vengo de un separador',
    porque: 'La decisión no depende del carácter, depende del ANTERIOR. Sin bandera habría que mirar hacia atrás en cada vuelta; con ella, el pasado cabe en un int.',
    inicial: 1,
    /** @returns {{sale: string|null, despues: number, nota: string}} */
    paso(c, bandera) {
      if (esSep(c)) return { sale: c, despues: 1, nota: 'separador → enciende' }
      const sale = bandera ? c.toUpperCase() : c.toLowerCase()
      return { sale, despues: 0, nota: bandera ? 'inicio de palabra → MAYÚS' : 'dentro → minús' }
    },
  },
  {
    id: 'epur',
    code: 'int pendiente = 0;',
    nombre: 'epur_str',
    que: 'la bandera recuerda si hay un espacio pendiente de escribir',
    porque: 'El espacio no se escribe cuando se ve, sino cuando llega la siguiente letra. Así los espacios de más desaparecen solos y los del final nunca llegan a salir.',
    inicial: 0,
    paso(c, bandera, { escrito }) {
      if (esSep(c)) {
        return { sale: null, despues: escrito ? 1 : 0, nota: escrito ? 'espacio en espera' : 'espacio inicial, se tira' }
      }
      return { sale: bandera ? ` ${c}` : c, despues: 0, nota: bandera ? 'suelta el espacio y la letra' : 'letra' }
    },
  },
  {
    id: 'seen',
    code: 'int seen[256] = {0};',
    nombre: 'union / inter',
    que: 'una bandera por carácter: ¿ya salió este?',
    porque: 'No es una bandera, son 256. La idea es la misma y el coste también: una pasada, sin bucle de búsqueda dentro del bucle.',
    inicial: 0,
    porCaracter: true,
    paso(c, _b, { vistos }) {
      const ya = vistos.has(c)
      return { sale: ya ? null : c, despues: 1, nota: ya ? `seen['${c}'] ya era 1` : `seen['${c}'] = 1` }
    },
  },
]

/** Recorre el texto una vez, igual que el programa, y guarda cada decisión. */
export function recorrer(texto, regla) {
  const vistos = new Set()
  let bandera = regla.inicial
  let salida = ''
  const pasos = []
  for (const c of texto) {
    const antes = regla.porCaracter ? (vistos.has(c) ? 1 : 0) : bandera
    const r = regla.paso(c, bandera, { escrito: salida.length > 0, vistos })
    if (r.sale !== null) salida += r.sale
    pasos.push({ c, antes, despues: r.despues, nota: r.nota, sale: r.sale })
    if (regla.porCaracter) vistos.add(c)
    else bandera = r.despues
  }
  return { pasos, salida }
}
