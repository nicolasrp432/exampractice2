/* ─────────────────────────────────────────────────────────────────────────────
   Constructores de escena.

   Cada función devuelve `items` para <IsometricStage>. Son piezas, no escenas
   cerradas: una lección compone las que necesite y decide qué se resalta en
   cada paso.

   Regla de oro que viene de pelearse con la oclusión: **mantener h = 1 salvo
   que la ALTURA sea el significado** (un array de enteros que se ordena). Para
   todo lo demás, la cantidad se expresa con `pips`, que no tapan nada.
   Y cuando se usa altura, los elementos altos van detrás.
   ──────────────────────────────────────────────────────────────────────────── */

/** Carácter imprimible para mostrar dentro de una celda. */
export function displayChar(ch) {
  if (ch === ' ') return '␣'
  if (ch === '\t') return '⇥'
  if (ch === '\n') return '↵'
  if (ch === '\0' || ch === undefined) return '\\0'
  // Cualquier otro carácter de control, por su código. `print_bits 2` guarda
  // un `unsigned char` que vale 2, y 2 es STX: la tabla de Estado enseñaba el
  // glifo crudo, que no se lee ni dice nada. `\x02` sí.
  const cod = String(ch).charCodeAt(0)
  if (cod < 32 || cod === 127) return '\\x' + cod.toString(16).padStart(2, '0')
  return ch
}

/**
 * Una fila de celdas de carácter, el elemento más común del examen:
 * un `char *` es exactamente esto.
 *
 * @param {string} str
 * @param {object} [opts]
 * @param {number} [opts.y=0]        carril (profundidad) donde se dibuja
 * @param {string} [opts.prefix='c'] prefijo de las claves: c0, c1, …
 * @param {boolean}[opts.terminator=true] añadir la celda del \0
 * @param {(ch:string,i:number)=>('base'|'accent'|'ghost')} [opts.toneOf]
 * @param {(ch:string,i:number)=>number} [opts.pipsOf]
 * @param {(ch:string,i:number)=>string} [opts.subOf]
 */
export function charRow(str, opts = {}) {
  const {
    y = 0, prefix = 'c', terminator = true,
    toneOf = null, pipsOf = null, subOf = null, rimOf = null,
  } = opts
  const chars = Array.isArray(str) ? str : String(str ?? '').split('')
  const items = chars.map((ch, i) => ({
    key: `${prefix}${i}`,
    x: i, y, h: 1,
    label: displayChar(ch),
    rim: rimOf ? rimOf(ch, i) : undefined,
    tone: toneOf ? toneOf(ch, i) : 'base',
    hatch: toneOf ? toneOf(ch, i) === 'accent' : false,
    pips: pipsOf ? pipsOf(ch, i) : 0,
    sub: subOf ? subOf(ch, i) : undefined,
  }))
  if (terminator) {
    items.push({
      key: `${prefix}end`,
      x: chars.length, y, h: 1,
      label: '\\0',
      rim: rimOf ? rimOf('\0', chars.length) : undefined,
      tone: 'ghost',
    })
  }
  return items
}

/**
 * Una fila de nodos encadenados: una lista enlazada.
 *
 * Se parece a `charRow` pero cada celda lleva un texto entero, no un
 * carácter, porque un nodo guarda un dato y no una letra. Lo que distingue
 * esto de un array es el final: un array acaba donde dice su longitud, una
 * lista acaba en NULL, y ese NULL se dibuja. Es la condición de parada del
 * `while (lst)` que escriben los cuatro ejercicios de lista, así que verla
 * ahí es la mitad de entenderlos.
 */
export function nodeRow(textos, opts = {}) {
  const { y = 0, prefix = 'nd', toneOf = null, hayMas = false } = opts
  const items = (textos || []).map((t, i) => ({
    key: `${prefix}${i}`,
    x: i, y, h: 1,
    label: t === '' ? '""' : String(t),
    tone: toneOf ? toneOf(t, i) : 'base',
    hatch: toneOf ? toneOf(t, i) === 'accent' : false,
  }))
  items.push({
    key: `${prefix}fin`,
    x: (textos || []).length, y, h: 1,
    label: hayMas ? '…' : 'NULL',
    tone: 'ghost',
  })
  return items
}

/**
 * Una fila de barras: el contenido de un array de enteros.
 *
 * `valueBars` apila las barras en profundidad (una por fila), que vale para
 * comparar dos o tres escalares sueltos. Un array necesita lo contrario: ir en
 * línea a lo largo de x, como `charRow`, para que el cursor pueda señalar una
 * posición concreta debajo y se vea QUÉ celda se está comparando.
 *
 * La altura dice el valor y la etiqueta lo repite: el dibujo da la forma de un
 * vistazo —qué sobresale, qué está ordenado— y el número da el dato exacto.
 * Una de las dos cosas sola no basta.
 */
export function barRow(values, opts = {}) {
  const {
    y = 0, prefix = 'a', maxHeight = 5, peak: dado = null,
    toneOf = null, subOf = null, hayMas = false,
  } = opts
  // `null` = celda que existe pero no se ha escrito. Es el estado real de la
  // memoria justo después de un malloc, y hay media docena de ejercicios cuyo
  // bucle consiste precisamente en pasar de eso a un valor. Dibujarla con un
  // cero sería mentir: el cero es un valor, la basura no.
  const nums = (values || []).map((v) => (v === null || v === undefined ? null : Number(v) || 0))
  const conValor = nums.filter((v) => v !== null)
  const peak = dado && dado > 0 ? dado : Math.max(1, ...conValor.map(Math.abs))
  const items = nums.map((v, i) => ({
    key: `${prefix}${i}`,
    x: i, y,
    h: v === null ? 1 : Math.min(maxHeight, Math.max(1, Math.round((Math.abs(v) / peak) * maxHeight))),
    label: v === null ? '?' : String(v),
    tone: v === null ? 'ghost' : toneOf ? toneOf(v, i) : 'base',
    hatch: v !== null && toneOf ? toneOf(v, i) === 'accent' : false,
    sub: subOf ? subOf(v, i) : undefined,
  }))
  if (hayMas) {
    // Había más elementos de los que caben. Decirlo con una celda fantasma y
    // no callarlo: si no, el alumno cuenta cinco y cree que el array tiene cinco.
    items.push({ key: `${prefix}mas`, x: nums.length, y, h: 1, label: '…', tone: 'ghost' })
  }
  return items
}

/**
 * Barras de altura proporcional al valor. Aquí la altura SÍ es el significado,
 * así que los índices crecen hacia el fondo para que una barra alta nunca tape
 * a la de detrás.
 */
export function valueBars(values, opts = {}) {
  const { x = 0, prefix = 'v', maxHeight = 6, toneOf = null, peak: dada = null } = opts
  const nums = (values || []).map((v) => Number(v) || 0)
  // La escala puede venir dada desde fuera para que no cambie entre pasos.
  const peak = dada && dada > 0 ? dada : Math.max(1, ...nums.map(Math.abs))
  return nums.map((v, i) => ({
    key: `${prefix}${i}`,
    // y creciente = más al fondo: las barras posteriores no ocultan a las previas
    x, y: nums.length - 1 - i,
    // Con escala dada, un valor fuera de rango (basura sin inicializar) se
    // recorta en vez de estirar el dibujo hasta reventarlo.
    h: Math.min(maxHeight, Math.max(1, Math.round((Math.abs(v) / peak) * maxHeight))),
    // Las barras ocupan el eje `y`, así que su nombre sale por `x`: hacia
    // delante caería dentro de la barra vecina y no se leería ninguno.
    subCell: { dx: 1, dy: 0 },
    label: String(v),
    tone: toneOf ? toneOf(v, i) : 'base',
    hatch: toneOf ? toneOf(v, i) === 'accent' : false,
  }))
}

/** Los 8 bits de un byte, de bit 7 a bit 0 (como se imprimen).
 *  Los bits en 0 se dibujan como ranuras planas rebajadas (`flat: true`) y los
 *  bits en 1 como cubos elevados, con las potencias 128..1 impresas en el borde
 *  oscuro de la bandeja: la forma física muestra el binario de un vistazo. */
export function bitRow(value, opts = {}) {
  const { y = 0, prefix = 'b', bits = 8, toneOf = null, subOf = null, flatZeros = true } = opts
  const n = Number(value) || 0
  const out = []
  for (let i = bits - 1, col = 0; i >= 0; i--, col++) {
    const bit = (n >> i) & 1
    const isFlat = flatZeros && bit === 0
    out.push({
      key: `${prefix}${i}`,
      x: col, y, h: 1,
      label: String(bit),
      rim: String(1 << i),
      flat: isFlat,
      hideLabel: isFlat,
      // Si no se pide `subOf`, el borde oscuro ya enseña 128..1 sin ruido extra.
      sub: subOf ? subOf(bit, i) : undefined,
      tone: toneOf ? toneOf(bit, i) : bit ? 'accent' : 'base',
      hatch: bit === 1,
    })
  }
  return out
}

/** Nodos de lista enlazada: cada nodo es una losa y el enlace una llamada. */
export function listNodes(values, opts = {}) {
  const { y = 0, prefix = 'n', gap = 2, toneOf = null } = opts
  const items = (values || []).map((v, i) => ({
    key: `${prefix}${i}`,
    x: i * gap, y, h: 1,
    label: String(v),
    sub: i === (values.length - 1) ? 'next → NULL' : 'next →',
    tone: toneOf ? toneOf(v, i) : 'base',
    hatch: toneOf ? toneOf(v, i) === 'accent' : false,
  }))
  return items
}

/** Matriz 2D (flood_fill): una losa por celda. */
export function grid2d(rows, opts = {}) {
  const { prefix = 'g', toneOf = null } = opts
  const out = []
  ;(rows || []).forEach((row, ry) => {
    String(row).split('').forEach((ch, rx) => {
      out.push({
        key: `${prefix}${ry}_${rx}`,
        x: rx, y: ry, h: 1,
        label: displayChar(ch),
        tone: toneOf ? toneOf(ch, rx, ry) : 'base',
        hatch: toneOf ? toneOf(ch, rx, ry) === 'accent' : false,
      })
    })
  })
  return out
}

/** Pastilla con línea guía anclada a una celda. */
export function callout(key, x, y, text, opts = {}) {
  const { z = 1, dx = 96, dy = -58, tone = 'accent' } = opts
  return { type: 'callout', key, x, y, z, text, dx, dy, tone }
}

/** Índice visual de un puntero sobre una fila (i, j, start, end…). */
export function pointer(key, x, y, name, opts = {}) {
  const { dx = 0, dy = 62, tone = 'accent' } = opts
  return { type: 'callout', key, x, y, z: 0, text: name, dx, dy, tone, isPointer: true }
}

/**
 * Arco animado curvo (Launch Motion) que conecta una celda de origen con una
 * celda de destino y muestra la operación en la cúspide (+13, ±32, swap, etc.).
 *
 * Permite entender la transformación de un ejercicio EN MEDIO SEGUNDO sin leer
 * un solo párrafo: se ve literalmente de dónde sale el dato y en qué se convierte.
 */
export function arc(key, from, to, text = '', opts = {}) {
  const {
    tone = 'accent',
    lift = 46,
    bidi = false,
    dashed = false,
  } = opts
  return {
    type: 'arc',
    key,
    from: { x: from.x ?? 0, y: from.y ?? 0, z: from.z ?? 1 },
    to: { x: to.x ?? 0, y: to.y ?? 0, z: to.z ?? 1 },
    text,
    tone,
    lift,
    bidi,
    dashed,
  }
}

/**
 * Ventana / banda isométrica sobre un rango contiguo de celdas [x0..x1] en el carril `y`.
 * Muestra capacidad, solapamiento o subcadenas activas en el suelo del escenario.
 */
export function rangeWindow(key, x0, x1, y = 0, text = '', opts = {}) {
  const { tone = 'accent', z = 0 } = opts
  return {
    type: 'window',
    key,
    x0: Math.min(x0, x1),
    x1: Math.max(x0, x1),
    y,
    z,
    text,
    tone,
  }
}

/** Conector curvo compacto entre celdas o nodos (útil para punteros `next`). */
export function linkArrow(key, from, to, text = '', opts = {}) {
  return arc(key, from, to, text, { lift: 28, ...opts })
}

/**
 * Tarjeta HUD flotante en el escenario para variables clave que gobiernan el
 * algoritmo: bandera k, signo, acumulador result, divisor, máximo, etc.
 */
export function badge(key, x, y, label, value, opts = {}) {
  const { z = 0, dx = 0, dy = -44, tone = 'warn' } = opts
  return {
    type: 'badge',
    key,
    x,
    y,
    z,
    label: String(label ?? ''),
    value: value !== undefined && value !== null ? String(value) : '',
    dx,
    dy,
    tone,
  }
}

/* ── Nuevos arquetipos visuales (Pila vertical, RAM, Grafos, Dos punteros) ──*/

/**
 * Arista recta dirigida (o bidireccional) entre dos celdas o nodos espaciales.
 * Ideal para grafos ponderados, árboles y flechas de puntero a dirección.
 */
export function graphEdge(key, from, to, text = '', opts = {}) {
  const { tone = 'base', bidi = false, dashed = false } = opts
  return {
    type: 'edge',
    key,
    from: { x: from.x ?? 0, y: from.y ?? 0, z: from.z ?? 1 },
    to: { x: to.x ?? 0, y: to.y ?? 0, z: to.z ?? 1 },
    text,
    tone,
    bidi,
    dashed,
  }
}

/** Nodo espacial aislado (grafo / árbol) sin bandeja rectangular debajo. */
export function graphNode(key, x, y, label, opts = {}) {
  const { z = 0, h = 1, tone = 'base', hatch = false, sub = undefined } = opts
  return {
    key,
    x,
    y,
    z,
    h,
    label: String(label ?? ''),
    sub,
    tone,
    hatch,
    noTray: true,
  }
}

/**
 * Torre vertical de pila de llamadas (Recursión / LIFO Stack).
 * Dibuja el pedestal ("PILA DE LLAMADAS"), la jaula punteada de capacidad,
 * los marcos apilados en eje Z y etiquetas laterales limpias sin solapes.
 *
 * @param {Array<{key?:string, label:string, note?:string, tone?:string, hatch?:boolean, noteTone?:string}>} frames
 * @param {object} [opts]
 */
export function stackFrames(frames = [], opts = {}) {
  const {
    x = 0,
    y = 0,
    title = 'PILA DE LLAMADAS',
    capacity = 0,
    capacityLabel = '',
    prefix = 'fr',
  } = opts
  const items = [
    {
      type: 'stackBase',
      key: `${prefix}_base`,
      x,
      y,
      title,
      capacity,
      capacityLabel,
    },
  ]
  frames.forEach((f, idx) => {
    const isTop = idx === frames.length - 1
    const tone = f.tone || (isTop ? 'accent' : 'base')
    items.push({
      key: f.key || `${prefix}_${idx}`,
      x,
      y,
      z: idx,
      h: 1,
      label: String(f.label ?? ''),
      tone,
      hatch: f.hatch ?? isTop,
      noTray: true,
    })
    if (f.note) {
      items.push(
        callout(`${prefix}_n_${idx}`, x, y, f.note, {
          z: idx + 0.5,
          dx: 132,
          dy: 0,
          tone: f.noteTone || (isTop ? tone : 'base'),
        })
      )
    }
  })
  return items
}

/**
 * Banda de memoria RAM con direcciones impresas en el borde oscuro, casillas
 * vacías rebajadas (`flat: true`) y celdas ocupadas como cubos elevados.
 *
 * @param {Array<{addr:string, val?:string|number|null, tone?:string, hatch?:boolean, tag?:string, tagTone?:string}>} slots
 * @param {object} [opts]
 */
export function memorySlab(slots = [], opts = {}) {
  const { y = 0, prefix = 'm' } = opts
  const items = []
  slots.forEach((sl, i) => {
    const empty = sl.val === null || sl.val === undefined || sl.val === ''
    items.push({
      key: sl.key || `${prefix}${i}`,
      x: i,
      y,
      h: 1,
      label: empty ? '' : String(sl.val),
      rim: sl.addr !== undefined ? String(sl.addr) : String(i),
      flat: empty,
      hideLabel: empty,
      tone: sl.tone || (empty ? 'ghost' : 'base'),
      hatch: Boolean(sl.hatch),
    })
    if (sl.tag) {
      items.push(
        pointer(sl.tagKey || `${prefix}_t_${i}`, i, y, sl.tag, {
          dy: 68,
          tone: sl.tagTone || 'base',
        })
      )
    }
  })
  return items
}

/**
 * Array numerado sobre bandeja arquitectónica con índices impresos en el borde
 * oscuro (ideal para Dos Punteros, Ventana Deslizante y Búsqueda Binaria).
 */
export function indexedArray(values = [], opts = {}) {
  const { y = 0, prefix = 'idx', toneOf = null, rimOf = null } = opts
  return values.map((v, i) => {
    const tone = toneOf ? toneOf(v, i) : 'base'
    return {
      key: `${prefix}${i}`,
      x: i,
      y,
      h: 1,
      label: String(v),
      rim: rimOf ? rimOf(v, i) : String(i),
      tone,
      hatch: tone === 'accent',
    }
  })
}
