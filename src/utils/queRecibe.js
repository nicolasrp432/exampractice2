/* ─────────────────────────────────────────────────────────────────────────────
   «¿Qué recibe?», una de las cinco preguntas clave de la ficha.

   QUÉ DECÍA ANTES
   ---------------
     ['¿Qué recibe?', exercise.archivosEsperados?.[0]?.replace('.c', '')]

   Es decir: el nombre del fichero. En `ft_strlen` la ficha contestaba
   «ft_strlen» a la pregunta de qué recibe la función. No era una respuesta
   mala, era la pregunta de al lado —«¿cómo se llama?»— respondida dos veces,
   y en los 56 ejercicios igual.

   La respuesta de verdad está en el subject, en el prototipo que el examen
   obliga a copiar tal cual:

     int   ft_strlen(char *str);           → char *str
     int   do_op(int a, char op, int b);   → tres parámetros

   Un ejercicio de tipo `programa` no tiene prototipo: recibe lo que se le
   escriba en el terminal. Ahí la respuesta es el ejemplo real, el mismo que
   usa el trazador para grabar el recorrido.
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * El prototipo que el subject pide escribir, si lo hay.
 * @returns {string|null} la lista de parámetros, p.ej. `char *str`
 */
export function parametrosDelPrototipo(subject, nombre) {
  const src = String(subject || '')
  if (!nombre) return null
  // El nombre seguido de su paréntesis, en una línea que acaba en `;`. Se
  // escapa el nombre porque algunos llevan `_` y ninguno lleva metacaracteres,
  // pero componer una expresión regular con texto de datos sin escapar es la
  // clase de descuido que luego explota con otro ejercicio.
  const escapado = String(nombre).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = src.match(new RegExp(`\\b${escapado}\\s*\\(`))
  if (!m) return null

  // A mano y contando parentesis, no con `[^)]*`: tres de los 56 reciben un
  // puntero a funcion —`int (*cmp)(void *, void *)`— y una expresion regular
  // que para en el primer `)` devolvia `t_list *lst, int (*cmp`. Son justo los
  // ejercicios de listas, donde saber que llega un comparador es la mitad del
  // ejercicio.
  const abre = m.index + m[0].length - 1
  let prof = 0
  let cierra = -1
  for (let i = abre; i < src.length; i++) {
    if (src[i] === '(') prof++
    else if (src[i] === ')') { prof--; if (prof === 0) { cierra = i; break } }
    else if (src[i] === ';' && prof === 0) break
  }
  if (cierra < 0) return null
  const dentro = src.slice(abre + 1, cierra).replace(/\s+/g, ' ').trim()
  if (!dentro || dentro === 'void') return 'nada (void)'
  return dentro
}

/** Lo que se escribe en el terminal, tal y como se escribiría. */
export function ejemploDeArgumentos(exercise) {
  const entrada = exercise?.tests?.find((t) => (t.entrada || []).length)?.entrada
  if (!entrada?.length) return null
  const citado = entrada.map((a) => (/^[\w./-]+$/.test(String(a)) ? String(a) : `"${a}"`))
  return `argv: ${citado.join(' ')}`
}

export function queRecibe(exercise) {
  if (!exercise) return '—'
  if (exercise.tipoEntrega === 'programa') {
    return ejemploDeArgumentos(exercise) ?? 'nada: se ejecuta sin argumentos'
  }
  const nombre = exercise.archivosEsperados?.[0]?.replace(/\.c$/, '') || exercise.id
  return (
    parametrosDelPrototipo(exercise.subject, nombre) ??
    parametrosDelPrototipo(exercise.subjectReal, nombre) ??
    '—'
  )
}

/**
 * Cuantos parametros, contando por comas de primer nivel.
 *
 * La ficha contestaba «recibe parametros de funcion» a «¿cuantos args?», que
 * es decir «si» a «¿cuantos?». El numero esta en el mismo prototipo.
 */
export function cuantosParametros(lista) {
  const txt = String(lista || '').trim()
  if (!txt || txt === 'nada (void)' || txt === 'void') return 0
  let prof = 0
  let n = 1
  for (const ch of txt) {
    if (ch === '(' || ch === '[') prof++
    else if (ch === ')' || ch === ']') prof--
    else if (ch === ',' && prof === 0) n++
  }
  return n
}
