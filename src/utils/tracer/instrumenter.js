// Pragmatic C instrumenter for the 42 exam subset. Given a complete C source
// (user code + harness) it returns:
//   - `instrumented`  : a transformed source with trace probes injected
//   - `lineMap`       : maps instrumented line numbers back to original lines
//   - `functions`     : list of instrumented functions with their locals
//
// The transformation never reorders or deletes user statements, only inserts
// braced `{ __TR_BEGIN(...); ... __TR_END(); }` blocks after each `;` at the
// top statement level of every function body, plus a probe at the entry of
// the body and one right before each `return`.
//
// If a function can't be parsed safely it is left untouched. Code that the
// parser doesn't understand (preprocessor macros, function pointers, ...)
// just becomes "uninstrumented" — the rest of the file is still usable.

import { classifyRegions, isInsideSkip } from './tokens.js'
import { findFunctions, parseParams, findLocalDeclarations } from './parser.js'

const RUNTIME_HEADER = `
/* ===== __tracer runtime — injected ===== */
#include <stdio.h>
#include <stddef.h>
#define __TR_PREFIX "__TR__"
#define __TR_SUFFIX "__/TR__"
static int __attribute__((unused)) __tr_first_field = 0;
static unsigned long __attribute__((unused)) __tr_steps_emitted = 0;
static const unsigned long __attribute__((unused)) __TR_MAX_STEPS = 8000;
static void __attribute__((unused)) __tr_begin(int line, const char *fn) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    fprintf(stderr, __TR_PREFIX "{\\"line\\":%d,\\"fn\\":\\"%s\\",\\"vars\\":{", line, fn);
    __tr_first_field = 1;
}
static void __attribute__((unused)) __tr_sep(const char *name) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    if (!__tr_first_field) fputc(',', stderr);
    __tr_first_field = 0;
    fprintf(stderr, "\\"%s\\":", name);
}
static void __attribute__((unused)) __tr_int(const char *name, long long v) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    fprintf(stderr, "%lld", v);
}
static void __attribute__((unused)) __tr_uint(const char *name, unsigned long long v) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    fprintf(stderr, "%llu", v);
}
static void __attribute__((unused)) __tr_char(const char *name, int v) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    unsigned char c = (unsigned char)v;
    if (c >= 0x20 && c < 0x7f && c != '"' && c != '\\\\') {
        fprintf(stderr, "\\"%c (%d)\\"", c, (int)c);
    } else {
        /* u00XX y no xXX: JSON no admite la escapada \\x, asi que JSON.parse
           lanzaba y el parser descartaba EN SILENCIO todo paso con un char no
           imprimible (un cero, un salto de linea, un byte de bits). */
        fprintf(stderr, "\\"\\\\u%04x (%d)\\"", c, (int)c);
    }
}
static void __attribute__((unused)) __tr_ptr(const char *name, const void *v) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    if (!v) fputs("\\"NULL\\"", stderr);
    else fprintf(stderr, "\\"%p\\"", v);
}
static void __attribute__((unused)) __tr_str(const char *name, const char *v) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    if (!v) { fputs("null", stderr); return; }
    fputc('"', stderr);
    size_t n = 0;
    while (v[n] && n < 256) {
        unsigned char c = (unsigned char)v[n++];
        if (c == '"') fputs("\\\\\\"", stderr);
        else if (c == '\\\\') fputs("\\\\\\\\", stderr);
        else if (c == '\\n') fputs("\\\\n", stderr);
        else if (c == '\\t') fputs("\\\\t", stderr);
        else if (c == '\\r') fputs("\\\\r", stderr);
        else if (c < 0x20 || c == 0x7f) fprintf(stderr, "\\\\u%04x", c);
        else fputc(c, stderr);
    }
    if (v[n]) fputs("\\\\u2026", stderr);
    fputc('"', stderr);
}
static void __attribute__((unused)) __tr_list(const char *name, const void *head,
        size_t offNext, size_t offData, int tipo, int cap) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    /* Una lista vacia ES un puntero nulo en C, y asi se dice. Escribir [] o ""
       en su sitio haria creer que hay un contenedor donde no hay nada. */
    if (!head) { fputs("\\"NULL\\"", stderr); return; }
    const char *p = (const char *)head;
    int k = 0, corte = 0;
    /* UN solo formato para las listas, con cualquier carga. Antes los enteros
       salian con el mismo formato que un array para reaprovechar su carril de
       barras, y eso tenia dos costes: una lista era indistinguible de un
       array, asi que el dibujo le ponia un cursor numerico encima —y en C una
       lista no se indexa, no hay lst de subindice 2: justo el modelo mental
       que el ejercicio tiene que corregir—, y ademas se perdia el NULL del
       final, que es la condicion de parada del bucle.

       Los nodos NO se meten en un JSON dentro de otro JSON: son tres niveles
       de escapado y una comilla sin escapar rompe el valor entero, que es
       justo lo que paso. Van como una cadena normal con los nodos separados
       por un byte 0x01, que no aparece en texto, y ese separador delante del
       primero es lo que marca que esto es una lista. */
    fputc('"', stderr);
    while (p && k < cap) {
        const void *d = *(const void *const *)(p + offData);
        /* Carga nula: no hay nada honesto que escribir en su sitio, asi que
           se para y se marca que habia mas. Inventar un 0 seria peor. */
        if (!d) { corte = 1; break; }
        fputs("\\\\u0001", stderr);
        if (tipo == 1) {
            fprintf(stderr, "%d", *(const int *)d);
        } else {
            const char *t = (const char *)d;
            size_t n = 0;
            while (t[n] && n < 48) {
                unsigned char c = (unsigned char)t[n++];
                if (c == '"') fputs("\\\\\\"", stderr);
                else if (c == '\\\\') fputs("\\\\\\\\", stderr);
                else if (c < 0x20 || c == 0x7f) fprintf(stderr, "\\\\u%04x", c);
                else fputc(c, stderr);
            }
        }
        p = *(const char *const *)(p + offNext);
        k++;
    }
    if (p || corte) fputs("\\\\u0001\\\\u2026", stderr);
    fputc('"', stderr);
}
static void __attribute__((unused)) __tr_arr(const char *name, const long long *v, long long n, long long cap, int ancho) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    if (!v || n < 0) { fputs("\\"NULL\\"", stderr); return; }
    long long m = n < cap ? n : cap;
    fputs("\\"[", stderr);
    for (long long k = 0; k < m; k++) {
        long long e;
        if (ancho == 1) e = (long long)((const signed char *)v)[k];
        else if (ancho == 2) e = (long long)((const short *)v)[k];
        else if (ancho == 4) e = (long long)((const int *)v)[k];
        else e = v[k];
        fprintf(stderr, k ? ",%lld" : "%lld", e);
    }
    if (n > m) fputs(",\\u2026", stderr);
    fputs("]\\"", stderr);
}
static void __attribute__((unused)) __tr_strn(const char *name, const char *v, size_t cap) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) return;
    __tr_sep(name);
    fputc('"', stderr);
    size_t n = 0;
    while (n < cap && n < 256 && v[n]) {
        unsigned char c = (unsigned char)v[n++];
        if (c == '"') fputs("\\\\\\"", stderr);
        else if (c == '\\\\') fputs("\\\\\\\\", stderr);
        else if (c == '\\n') fputs("\\\\n", stderr);
        else if (c == '\\t') fputs("\\\\t", stderr);
        else if (c == '\\r') fputs("\\\\r", stderr);
        else if (c < 0x20 || c == 0x7f) fprintf(stderr, "\\\\u%04x", c);
        else fputc(c, stderr);
    }
    if (n >= cap || (n < 256 && v[n])) fputs("\\\\u2026", stderr);
    fputc('"', stderr);
}
static void __attribute__((unused)) __tr_end(void) {
    if (__tr_steps_emitted >= __TR_MAX_STEPS) {
        if (__tr_steps_emitted == __TR_MAX_STEPS) {
            fprintf(stderr, __TR_PREFIX "{\\"truncated\\":true}" __TR_SUFFIX "\\n");
            __tr_steps_emitted++;
        }
        return;
    }
    fputs("}}" __TR_SUFFIX "\\n", stderr);
    __tr_steps_emitted++;
}
/* ===== end __tracer runtime ===== */

`

// Classifies a local declaration into one of the runtime helpers.
function classifyVar(decl) {
  // `const char *str` es una cadena igual que `char *str`: sin quitar los
  // cualificadores el tipo no casaba con 'char' y la cadena se sondeaba como
  // puntero, es decir, como una dirección. El dibujo perdía su carril y el
  // alumno de `ft_atoi` veía 0x7fff... en vez del texto que está leyendo.
  const t = (decl.baseType || '')
    .replace(/\b(const|volatile|register|restrict|__restrict__?)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const ptr = (decl.pointers || 0) + (decl.arraySuffix ? 1 : 0)

  // Un `char buf[N]` es un array, no un puntero: leerlo con `__tr_str` buscaría
  // el NUL hasta 256 bytes, y mientras se está llenando carácter a carácter
  // todavía no hay NUL, así que la lectura se saldría del array. `strn` lee
  // como mucho los N bytes que el array tiene, que es lo que sí es suyo.
  if (!decl.pointers && decl.arraySuffix && /^\d+$/.test(decl.arraySuffix) &&
      (t === 'char' || t === 'signed char' || t === 'unsigned char')) {
    return 'strn'
  }

  if (ptr === 0) {
    if (t === 'char' || t === 'signed char' || t === 'unsigned char') return 'char'
    if (t.includes('unsigned')) return 'uint'
    if (
      t === 'int' || t === 'long' || t === 'long long' ||
      t === 'short' || t.endsWith('int8_t') || t.endsWith('int16_t') ||
      t.endsWith('int32_t') || t.endsWith('int64_t') || t === 'size_t' ||
      t === 'ssize_t'
    ) return 'int'
    // Unknown scalar — skip rather than risk a type mismatch.
    return null
  }
  if (ptr === 1 && t === 'char') return 'str'
  return 'ptr'
}

/**
 * Cuántos elementos de un array se enseñan como mucho.
 *
 * No es solo por el peso: el dibujo isométrico de 16 barras ya llena el ancho,
 * y una traza con 300 enteros por paso no se lee. Si hay más, se marca con un
 * puntos suspensivos en vez de callarlo.
 */
const TOPE_ARRAY = 16
/**
 * Cuántos nodos de una lista se recorren como mucho.
 *
 * Además de por legibilidad, por seguridad: una lista con un ciclo —que es un
 * error clásico y uno de los que el alumno viene a depurar— colgaría el
 * trazador para siempre. Con tope, se dibuja lo que hay y se marca que sigue.
 */
const TOPE_NODOS = 12

/**
 * ¿Hay un nodo de lista enlazada en este archivo, y qué guarda dentro?
 *
 * POR QUÉ ESTO NO SE ADIVINA EN EJECUCIÓN
 * ---------------------------------------
 * La carga de un `t_list` es `void *`: el tipo no está en los datos. Mirar
 * los bytes y decidir «si parecen imprimibles es texto» acertaría casi
 * siempre y mentiría el resto de las veces, con toda la pinta de autoridad.
 * Un `int` que valga 0x41414141 son cuatro aes.
 *
 * Pero el tipo SÍ está escrito, solo que en el código y no en los datos: el
 * ejercicio que guarda enteros los lee con `*(int *)nodo->data`, porque en C
 * no hay otra forma de leerlos. Así que se lee de ahí. Si el código nunca lo
 * dice, no se dibuja la carga: no saber es un resultado válido.
 *
 * Devuelve `null` si no hay nodo, o si no se puede decidir qué guarda.
 */
function nodoDeLista(src) {
  // typedef struct s_list { struct s_list *next; void *data; } t_list;
  const td = /typedef\s+struct\s+(\w+)\s*\{([^}]*)\}\s*(\w+)\s*;/.exec(src)
  if (!td) return null
  const [, etiqueta, cuerpo, nombre] = td

  const siguiente = new RegExp(`struct\\s+${etiqueta}\\s*\\*\\s*(\\w+)`).exec(cuerpo)
  const carga = /void\s*\*\s*(\w+)/.exec(cuerpo)
  if (!siguiente || !carga) return null

  // 1 = entero, 2 = cadena. El cast que hace el propio ejercicio manda.
  const campo = carga[1]
  const tipoCarga =
    new RegExp(`\\(\\s*int\\s*\\*\\s*\\)`).test(src) ? 1
    : new RegExp(`\\(\\s*char\\s*\\*\\s*\\)`).test(src) ? 2
    // Sin cast: si la carga se llena desde `argv`, es una cadena y lo dice
    // el tipo de `argv`, no una corazonada.
    : new RegExp(`->\\s*${campo}\\s*=\\s*argv\\s*\\[`).test(src) ? 2
    : 0
  if (!tipoCarga) return null

  return { nombre, campoNext: siguiente[1], campoData: campo, tipoCarga }
}

function helperFor(kind) {
  switch (kind) {
    case 'int': return '__tr_int'
    case 'uint': return '__tr_uint'
    case 'char': return '__tr_char'
    case 'str': return '__tr_str'
    case 'strn': return '__tr_strn'
    case 'arr': return '__tr_arr'
    case 'lista': return '__tr_list'
    case 'ptr': return '__tr_ptr'
    default: return null
  }
}

function buildProbe(line, fnName, scopedVars) {
  const parts = [`__tr_begin(${line}, ${JSON.stringify(fnName)});`]
  for (const v of scopedVars) {
    const helper = helperFor(v.kind)
    if (!helper) continue
    // `strn` necesita saber cuánto del array es suyo; `arr`, además, cuántos
    // elementos tiene escritos y de qué ancho son. Los demás, nada.
    const extra =
      v.kind === 'strn' ? `, ${v.cap}`
      : v.kind === 'arr' ? `, (long long)(${v.largo}), ${TOPE_ARRAY}, ${v.ancho}`
      : v.kind === 'lista'
        ? `, offsetof(${v.nodo}, ${v.campoNext}), offsetof(${v.nodo}, ${v.campoData}), ${v.tipoCarga}, ${TOPE_NODOS}`
        : ''
    parts.push(`${helper}("${v.name}", (${v.expr})${extra});`)
  }
  parts.push('__tr_end();')
  return `{ ${parts.join(' ')} }`
}

// Picks the variables that are *in scope* at a given source offset, given
// the list of declarations and the declaration end positions.
function scopeAt(allVars, offset) {
  return allVars.filter(
    (v) =>
      v.declEnd <= offset &&
      !(v.muertos || []).some(([desde, hasta]) => offset >= desde && offset < hasta)
  )
}

// Finds candidate insertion points in a function body: positions right after
// a `;` that's not inside a parenthesized expression (so we never break a
// `for(init; cond; step)` header). Returns an array of insertion offsets
// inside braced blocks of arbitrary nesting depth.
function findInsertPoints(src, regions, body) {
  const points = []
  let i = body.bodyStart + 1
  let braceDepth = 0
  let parenDepth = 0
  while (i < body.bodyEnd) {
    if (isInsideSkip(regions, i)) { i++; continue }
    const c = src[i]
    if (c === '{') { braceDepth++; i++; continue }
    if (c === '}') { braceDepth--; i++; continue }
    if (c === '(') { parenDepth++; i++; continue }
    if (c === ')') { parenDepth--; i++; continue }
    if (c === ';' && parenDepth === 0) {
      // Skip the `else` follow-up which would split an `if ... ; else ...`.
      let j = i + 1
      while (j < body.bodyEnd && /\s/.test(src[j])) j++
      const peek = src.slice(j, j + 4)
      if (peek.startsWith('else') && !/[A-Za-z0-9_]/.test(src[j + 4] || '')) {
        i = j
        continue
      }
      // Don't inject after a `;` that's the end of a single-statement loop
      // or if body without braces — the probe would land outside the loop.
      // Detection: walk backwards over the current statement and check if
      // the enclosing controller (while/for/if/else) had no `{` after its
      // condition. We handle this by wrapping bodyless controllers in
      // wrapBodylessControllers() instead, so by the time this runs every
      // controlled body is wrapped in braces and the probe lands correctly.
      points.push(i + 1)
      i++
      continue
    }
    i++
  }
  return points
}

// Detects control statements with a bodyless single-statement body
// (`if (c) stmt;`, `while (c) stmt;`, `for (a;b;c) stmt;`, `else stmt;`)
// at any depth inside the function body and returns the offsets at which
// braces need to be inserted: one open right after the `)` (or `else`) and
// one close right after the terminating `;`.
function findBodylessWraps(src, regions, body) {
  const wraps = []
  const keywords = ['if', 'while', 'for']
  let i = body.bodyStart + 1
  while (i < body.bodyEnd) {
    if (isInsideSkip(regions, i)) { i++; continue }
    const c = src[i]
    if (!/[A-Za-z_]/.test(c)) { i++; continue }
    let matched = null
    for (const kw of keywords) {
      if (src.slice(i, i + kw.length) === kw && !/[A-Za-z0-9_]/.test(src[i + kw.length] || '')) {
        matched = kw
        break
      }
    }
    if (!matched) {
      // Maybe `else`.
      if (src.slice(i, i + 4) === 'else' && !/[A-Za-z0-9_]/.test(src[i + 4] || '')) {
        // Find the start of the else body.
        let j = i + 4
        while (j < body.bodyEnd && /\s/.test(src[j])) j++
        // `else if` — let the next iteration handle the `if`.
        if (src.slice(j, j + 2) === 'if' && !/[A-Za-z0-9_]/.test(src[j + 2] || '')) {
          i = j
          continue
        }
        if (src[j] !== '{') {
          // Wrap from j to end-of-statement.
          const stmtEnd = scanStatementEnd(src, regions, j, body.bodyEnd)
          if (stmtEnd > j) wraps.push({ open: j, close: stmtEnd })
        }
        i = j
        continue
      }
      // Skip identifier so we don't re-scan inside it.
      while (i < body.bodyEnd && /[A-Za-z0-9_]/.test(src[i])) i++
      continue
    }
    // Match the condition parens.
    let j = i + matched.length
    while (j < body.bodyEnd && /\s/.test(src[j])) j++
    if (src[j] !== '(') {
      i = j
      continue
    }
    const close = matchParenAt(src, regions, j)
    if (close === -1) { i = j; continue }
    let k = close + 1
    while (k < body.bodyEnd && /\s/.test(src[k])) k++
    if (src[k] === '{') {
      // Already braced.
      i = k + 1
      continue
    }
    if (src[k] === ';') {
      // Empty body — skip.
      i = k + 1
      continue
    }
    const stmtEnd = scanStatementEnd(src, regions, k, body.bodyEnd)
    if (stmtEnd > k) wraps.push({ open: k, close: stmtEnd })
    i = stmtEnd
  }
  return wraps
}

function matchParenAt(src, regions, open) {
  let depth = 0
  let i = open
  while (i < src.length) {
    if (isInsideSkip(regions, i)) { i++; continue }
    if (src[i] === '(') depth++
    else if (src[i] === ')') { depth--; if (depth === 0) return i }
    i++
  }
  return -1
}

// Scans from `start` (positioned at the first character of a statement) and
// returns the offset right after the `;` that ends it, respecting nested
// braces and parens.
function scanStatementEnd(src, regions, start, limit) {
  let i = start
  let brace = 0
  let paren = 0
  while (i < limit) {
    if (isInsideSkip(regions, i)) { i++; continue }
    const c = src[i]
    if (c === '{') { brace++; i++; continue }
    if (c === '}') {
      brace--
      i++
      if (brace <= 0) return i
      continue
    }
    if (c === '(') { paren++; i++; continue }
    if (c === ')') { paren--; i++; continue }
    if (c === ';' && brace === 0 && paren === 0) return i + 1
    i++
  }
  return i
}

// Finds `return` keywords at the top depth of the body. For each, returns
// `{ keywordStart }`. We insert the probe right before the keyword.
function findReturnPoints(src, regions, body) {
  const points = []
  let i = body.bodyStart + 1
  let braceDepth = 0
  let parenDepth = 0
  while (i < body.bodyEnd) {
    if (isInsideSkip(regions, i)) { i++; continue }
    const c = src[i]
    if (c === '{') { braceDepth++; i++; continue }
    if (c === '}') { braceDepth--; i++; continue }
    if (c === '(') { parenDepth++; i++; continue }
    if (c === ')') { parenDepth--; i++; continue }
    if (braceDepth === 0 && parenDepth === 0 && c === 'r') {
      const slice = src.slice(i, i + 6)
      if (slice === 'return' && !/[A-Za-z0-9_]/.test(src[i + 6] || '')) {
        // Make sure we are at a statement boundary: previous non-space code
        // char should be `;`, `{`, or nothing (start of body).
        let p = i - 1
        while (p > body.bodyStart && /\s/.test(src[p])) p--
        const prev = src[p]
        if (prev === ';' || prev === '{' || prev === '}') {
          points.push(i)
        }
        i += 6
        continue
      }
    }
    i++
  }
  return points
}

function lineOfOffset(src, offset) {
  let line = 1
  for (let i = 0; i < offset; i++) if (src[i] === '\n') line++
  return line
}

function safeFunctionName(name) {
  return name.replace(/[^A-Za-z0-9_]/g, '_')
}

export function instrument(source) {
  if (!source || typeof source !== 'string') {
    return { instrumented: source ?? '', lineMap: [], functions: [], runtime: false }
  }

  // Step 1: wrap any bodyless control statements so probes land inside the
  // controlled block. We do this in a separate pre-pass that produces a new
  // source string, then re-parse it.
  let prepared = source
  {
    const { functions: fns0, regions: regs0 } = findFunctions(prepared)
    const wraps = []
    for (const fn of fns0) {
      for (const w of findBodylessWraps(prepared, regs0, fn)) {
        wraps.push(w)
      }
    }
    // Sort right-to-left so offsets stay valid as we splice.
    wraps.sort((a, b) => b.close - a.close)
    for (const w of wraps) {
      prepared = prepared.slice(0, w.close) + ' }' + prepared.slice(w.close)
      prepared = prepared.slice(0, w.open) + '{ ' + prepared.slice(w.open)
    }
  }

  const { functions, regions } = findFunctions(prepared)
  if (!functions.length) {
    return { instrumented: prepared, lineMap: [], functions: [], runtime: false }
  }

  /* ─────────────────────────────────────────────────────────────────────────
   Una variable declarada sin inicializar no tiene valor: tiene lo que hubiera
   en esa memoria. Leerla es comportamiento indefinido en C, y el numero que
   sale no es un dato del programa.

   La sonda arrancaba en la DECLARACION, asi que esos bytes salian en la traza
   como si fueran estado. En `tab_mult`, `int i;` se declara en la linea 26 y
   se asigna en la 34: entremedias la traza daba `i = -1077454712`, ese valor
   mandaba en la escala del dibujo y dejaba la barra de `n = 9` aplastada
   contra el suelo durante los 222 pasos siguientes.

   Ahora cada local sin inicializador se sonda desde que el codigo la escribe
   por primera vez. Es textual, no semantica: si la unica escritura esta dentro
   de un `if` que no se ejecuta, la variable aparecera igualmente a partir de
   ahi. Y si no se encuentra ninguna escritura se deja la declaracion como
   estaba: ensenar basura es malo, perder la variable del todo es peor.
   ───────────────────────────────────────────────────────────────────────── */

/** El cuerpo con comentarios y cadenas en blanco: una regex no debe leerlos. */
function cuerpoSinTexto(src, regions, fn) {
  let out = ''
  for (let i = fn.bodyStart; i < fn.bodyEnd; i++) out += isInsideSkip(regions, i) ? ' ' : src[i]
  return out
}

/** `x =` (no `==`), `x[i] =`, `x +=`, `x++`, `++x`, `&x` (salida por puntero). */
function reEscritura(nombre) {
  return new RegExp(
    `\\b${nombre}\\s*(?:\\[[^\\]]*\\])?\\s*(?:=(?!=)|\\+\\+|--|[+\\-*/%&|^]=|<<=|>>=)` +
    `|(?:\\+\\+|--)\\s*${nombre}\\b` +
    `|&\\s*${nombre}\\b`
  )
}

/** ¿Esta variable traía `= algo` en su propia declaración? */
function traeInicializador(texto, nombre) {
  return new RegExp(`\\b${nombre}\\s*(?:\\[[^\\]]*\\])?\\s*=(?!=)`).test(texto)
}

/** El offset tras la primera sentencia que escribe `nombre`, o null. */
/**
 * Los tramos en los que un puntero está liberado.
 *
 * `free(s);` no borra `s`: deja una dirección que ya no es nuestra. El
 * trazador seguía sondeándola, así que en `ft_itoa` el alumno veía su cadena
 * convertirse en basura justo después de `free` —y, peor, la herramienta que
 * le enseña a programar hacía ella misma un uso después de liberar.
 *
 * Se devuelve un tramo `[desde, hasta)` por cada `free(nombre)`: desde el
 * `free` hasta la siguiente escritura del nombre (que lo vuelve a apuntar a
 * algo válido), o hasta el final si no hay ninguna. Los sondeos que caen en un
 * tramo muerto no se emiten.
 *
 * Como son posiciones del código y no instantes de ejecución, un `free` dentro
 * de un bucle no estropea nada: los sondeos de la propia iteración están ANTES
 * del `free` en el texto, así que siguen vivos en todas las vueltas.
 */
/**
 * Hasta dónde vale una primera escritura que está dentro de una rama.
 *
 * Arrancar el sondeo en la primera escritura del TEXTO no basta: en
 * `sort_int_tab` la única escritura de `temp` vive dentro del `if` del
 * intercambio, y los sondeos de después del `if` están a una posición mayor,
 * así que se emitían aunque la rama no hubiera entrado nunca. Resultado: un
 * `temp = 22020` distinto en cada ejecución, que es memoria sin inicializar.
 *
 * Una posición del código no dice cuándo se ejecuta, pero sí dice algo que se
 * puede comprobar sin ejecutar nada: si la escritura está en un bloque, dentro
 * de ese bloque y por detrás de ella la variable YA está escrita. Fuera, no se
 * sabe. Así que el sondeo vive del `;` de la escritura al `}` que la encierra.
 *
 * En el caso corriente —`int i;` arriba, `i = 0;` en el cuerpo— el bloque que
 * la encierra es la función entera y no cambia nada. Y en `temp` se consigue
 * justo lo que interesa: se ve durante el intercambio, que es cuando significa
 * algo, y no se ve nunca con basura.
 */
function finDelBloque(cuerpo, base, posicion) {
  let nivel = 0
  const corte = Math.min(posicion - base, cuerpo.length)
  for (let i = 0; i < corte; i++) {
    if (cuerpo[i] === '{') nivel++
    else if (cuerpo[i] === '}') nivel--
  }
  // `cuerpo` empieza en la llave de la propia función, así que nivel 1 es el
  // cuerpo entero: ahí la escritura no está en ninguna rama y vale hasta el fin.
  if (nivel <= 1) return Infinity
  const fuera = nivel - 1
  for (let i = corte; i < cuerpo.length; i++) {
    if (cuerpo[i] === '{') nivel++
    else if (cuerpo[i] === '}' && --nivel === fuera) return base + i
  }
  return Infinity
}

// Los bloques que liberan memoria de la lista. Un `free(node->data)` deja
// `node` apuntando a un nodo vivo con carga muerta, y cualquier OTRA variable
// que pase por ese nodo —`tail`, `head`— lee lo mismo: no hay forma de saber
// desde el texto qué nombres son alias de qué nodo. `tramosMuertos` no sirve
// aquí porque una posición en el texto no dice en qué iteración vamos: el
// `free` de la primera vuelta ya ha ensuciado la línea de arriba en la
// segunda. Así que la regla empieza en el bloque: si un bloque libera, en ese
// bloque no se dibuja ninguna lista.
//
// Y NO TERMINA CON EL BLOQUE, que es lo que faltaba. El bucle de desmontaje de
// `ft_list_foreach` y de `ft_list_remove_if` libera TODOS los nodos, así que
// al salir de él `head` y `tail` siguen apuntando a memoria devuelta. El
// sondeo de la primera línea de después recorría esa cadena y el programa
// instrumentado **moría de un segfault**: la traza de los dos ejercicios se
// cortaba a la mitad y su `stdout` quedaba vacío, mientras el mismo programa
// sin instrumentar imprimía su salida sin problemas.
//
// Una vez que se ha liberado algo, el texto ya no permite saber qué nombres
// apuntan todavía a nodos vivos. Así que desde el bloque que libera hasta el
// final de la función no se dibuja ninguna lista. Lo que se pierde es el
// desmontaje del arnés, que no enseña nada; lo que se gana es que la
// herramienta que enseña a programar deje de hacer uso después de liberar.
function bloquesQueLiberan(cuerpo, base) {
  const tramos = []
  const libera = /\bfree\s*\(/g
  let m
  while ((m = libera.exec(cuerpo)) !== null) {
    const [desde] = bloqueDe(cuerpo, base, base + m.index)
    tramos.push([desde, Infinity])
  }
  return tramos
}

// El bloque más interno que encierra `posicion`, como [inicio, fin).
function bloqueDe(cuerpo, base, posicion) {
  const pila = []
  const corte = Math.min(posicion - base, cuerpo.length)
  for (let i = 0; i < corte; i++) {
    if (cuerpo[i] === '{') pila.push(i)
    else if (cuerpo[i] === '}') pila.pop()
  }
  // La pila con un solo elemento es la llave de la propia función: el bloque
  // es el cuerpo entero.
  if (pila.length <= 1) return [base, Infinity]
  return [base + pila[pila.length - 1], finDelBloque(cuerpo, base, posicion)]
}

function tramosMuertos(cuerpo, base, nombre) {
  const tramos = []
  const libera = new RegExp(`\\bfree\\s*\\(\\s*${nombre}\\s*\\)`, 'g')
  let m
  while ((m = libera.exec(cuerpo)) !== null) {
    const desde = base + m.index
    const resucita = trasPrimeraEscritura(cuerpo, base, nombre, base + libera.lastIndex)
    tramos.push([desde, resucita ?? Infinity])
  }
  return tramos
}

function trasPrimeraEscritura(cuerpo, base, nombre, desde) {
  const trozo = cuerpo.slice(Math.max(0, desde - base))
  const m = reEscritura(nombre).exec(trozo)
  if (!m) return null
  const pc = trozo.indexOf(';', m.index)
  return pc === -1 ? null : desde + pc + 1
}

// Pre-compute insertion edits. Each edit: { at, text }.
  const edits = []
  const instrumentedFunctions = []

  // El nodo de lista, si lo hay, es del archivo entero: se calcula una vez.
  const nodo = nodoDeLista(prepared)

  for (const fn of functions) {
    const paramText = prepared.slice(fn.paramsStart, fn.paramsEnd)
    // Los parámetros se clasifican con `classifyVar`, igual que las locales.
    // Tenían su propia versión que, ante un tipo que no reconocía, caía a
    // `int`: un `t_point` pasado por valor se sondeaba con `__tr_int(long long)`
    // y el archivo instrumentado NO COMPILABA, así que «ver ejecución paso a
    // paso» estaba muerto en todo ejercicio con structs por valor. La de las
    // locales ya devolvía `null` ante lo desconocido, que es lo correcto.
    // El cuerpo sin literales ni comentarios: lo usan tanto los parámetros
    // como las locales para buscar escrituras y `free`.
    const cuerpo = cuerpoSinTexto(prepared, regions, fn)

    // ¿Hay un par (array, longitud) entre los parámetros?
    //
    // POR QUÉ ESTO Y NO LEER EL ARRAY ENTERO
    // --------------------------------------
    // Hasta ahora un `int *tab` se enseñaba como dirección, así que en
    // `sort_int_tab` el alumno veía animarse los contadores y no el array,
    // que es lo único que importa en una ordenación. Leerlo entero no se
    // puede: de un `int tab[1024]` solo hay escritos los primeros, y los
    // otros 1021 son basura de la pila, distinta en cada ejecución.
    //
    // Pero C tiene una convención para esto y los ejercicios de examen la
    // usan sin excepción: la longitud viaja en el parámetro de al lado. Esa
    // sí la garantiza quien llama, y es exactamente lo que la propia función
    // va a recorrer.
    //
    // El riesgo es que el par no sea tal: alguien con `void f(int *tab, int
    // flag)` leería `flag` elementos. Por eso se exige que el entero se LLAME
    // como una longitud, y el helper corta en 16 pase lo que pase. Y aun en
    // el caso malo no se inventa nada: son los bytes que ese mismo programa
    // está a punto de leer.
    const NOMBRE_DE_LARGO = /^(?:n|m|size|len|length|count|cnt|nb|num|total|size_t)$/i
    const ANCHOS = { char: 1, short: 2, int: 4, 'long long': 8, long: 8, 'unsigned char': 1, 'unsigned short': 2, 'unsigned int': 4, 'unsigned long': 8 }
    const crudos = parseParams(paramText)
    // La longitud tiene que ser un ENTERO, no solo llamarse como uno: en
    // `flood_fill` hay un `t_point size` pasado por valor, y darlo por bueno
    // convertía `char **tab` en un array de bytes leído a través de punteros.
    const largo = crudos.find(
      (p) =>
        !p.pointers && NOMBRE_DE_LARGO.test(p.name) &&
        ['int', 'uint'].includes(classifyVar({ ...p, arraySuffix: '' }))
    )
    const anchoDe = (p) => ANCHOS[(p.baseType || '').replace(/\b(const|volatile|restrict)\b/g, ' ').replace(/\s+/g, ' ').trim()]

    const liberan = nodo ? bloquesQueLiberan(cuerpo, fn.bodyStart) : []

    const params = parseParams(paramText)
      .map((p) => {
        // `parseParams` ya sumó el `[]` dentro de `pointers`; `classifyVar`
        // lo volvería a sumar, y entonces un `char s[]` deja de ser cadena y
        // pasa a puntero genérico: se queda sin su carril en el dibujo.
        const kind = classifyVar({ ...p, arraySuffix: '' })
        if (!kind) return null
        // Un `t_list *` o `t_list **`: se recorre la cadena y se enseña lo
        // que guarda cada nodo, no la dirección del primero.
        if (nodo && (p.baseType || '').trim() === nodo.nombre && p.pointers >= 1) {
          return {
            name: p.name, kind: 'lista',
            expr: p.pointers === 1 ? p.name : `(${p.name}) ? *(${p.name}) : 0`,
            nodo: nodo.nombre, campoNext: nodo.campoNext,
            campoData: nodo.campoData, tipoCarga: nodo.tipoCarga,
            declEnd: fn.bodyStart + 1,
            muertos: [...tramosMuertos(cuerpo, fn.bodyStart, p.name), ...liberan],
          }
        }
        const ancho = anchoDe(p)
        // Un puntero a escalar con una longitud al lado y un `p[` en el
        // cuerpo: eso es un array recorrido, no un puntero suelto.
        // Un solo nivel de indirección: `char **tab` es una tabla de
        // punteros, y leerla como enteros sería leer direcciones.
        if (
          kind === 'ptr' && p.pointers === 1 && largo && ancho && p !== largo &&
          new RegExp(`\\b${p.name}\\s*\\[`).test(cuerpo)
        ) {
          return {
            name: p.name, kind: 'arr', expr: p.name, largo: largo.name, ancho,
            declEnd: fn.bodyStart + 1,
            muertos: tramosMuertos(cuerpo, fn.bodyStart, p.name),
          }
        }
        return {
          name: p.name, kind, expr: p.name, cap: p.arraySuffix,
          declEnd: fn.bodyStart + 1,
          muertos: tramosMuertos(cuerpo, fn.bodyStart, p.name),
        }
      })
      .filter(Boolean)

    const localDecls = findLocalDeclarations(prepared, regions, fn)

    // La misma convención, aplicada a los arrays LOCALES. Y aquí sale más
    // barato en riesgo: del `int tab[1024]` conozco el tamaño declarado, así
    // que el número de elementos que se leen se corta con `min(largo, 1024)`
    // y no hay forma de salirse del array ni aunque la longitud mienta.
    const largoLocal =
      localDecls.find(
        (d) => !d.pointers && !d.arraySuffix && NOMBRE_DE_LARGO.test(d.name) &&
          ['int', 'uint'].includes(classifyVar(d))
      ) || crudos.find(
        (p) => !p.pointers && NOMBRE_DE_LARGO.test(p.name) &&
          ['int', 'uint'].includes(classifyVar({ ...p, arraySuffix: '' }))
      )

    // Desde cuándo se puede usar esa longitud.
    //
    // Dos razones, y las dos rompían algo: en el arnés `len` se declara
    // DESPUÉS de `tab`, así que sondear el array en su propia declaración ni
    // compila; y `len` nace sin inicializar, así que leerla antes de su
    // primera escritura daría un número de basura y con él se leerían
    // elementos que nadie escribió.
    const desdeLargo = !largoLocal
      ? null
      : largoLocal.declEnd === undefined
        ? fn.bodyStart + 1
        : (traeInicializador(
            cuerpo.slice(
              Math.max(0, (largoLocal.declStart ?? largoLocal.declEnd) - fn.bodyStart),
              Math.max(0, largoLocal.declEnd - fn.bodyStart)
            ),
            largoLocal.name
          )
            ? largoLocal.declEnd
            : trasPrimeraEscritura(cuerpo, fn.bodyStart, largoLocal.name, largoLocal.declEnd) ??
              largoLocal.declEnd)

    const locals = localDecls
      .map((d) => {
        const kind = classifyVar(d)
        if (!kind) return null
        const sentencia = cuerpo.slice(
          Math.max(0, (d.declStart ?? d.declEnd) - fn.bodyStart),
          Math.max(0, d.declEnd - fn.bodyStart)
        )
        // Un array local de escalares, con una longitud a mano: se enseña su
        // contenido en vez de su dirección. Se sondea desde la llave de la
        // función porque el array existe desde que se declara —no hay valor
        // indeterminado que esperar, solo elementos aún sin escribir, y de
        // esos solo se leen los que la longitud dice que hay.
        if (nodo && (d.baseType || '').trim() === nodo.nombre && d.pointers >= 1) {
          return {
            name: d.name, kind: 'lista',
            expr: d.pointers === 1 ? d.name : `(${d.name}) ? *(${d.name}) : 0`,
            nodo: nodo.nombre, campoNext: nodo.campoNext,
            campoData: nodo.campoData, tipoCarga: nodo.tipoCarga,
            // Un puntero a nodo nace sin inicializar igual que cualquier otro:
            // recorrer una dirección de basura sería un paseo por la pila.
            declEnd: traeInicializador(sentencia, d.name)
              ? d.declEnd
              : (trasPrimeraEscritura(cuerpo, fn.bodyStart, d.name, d.declEnd) ?? d.declEnd),
            muertos: [...tramosMuertos(cuerpo, fn.bodyStart, d.name), ...liberan],
          }
        }
        const anchoLocal = ANCHOS[(d.baseType || '').replace(/\b(const|volatile|restrict)\b/g, ' ').replace(/\s+/g, ' ').trim()]
        if (
          kind === 'ptr' && !d.pointers && /^\d+$/.test(d.arraySuffix || '') &&
          anchoLocal && largoLocal && largoLocal.name !== d.name
        ) {
          return {
            name: d.name, kind: 'arr', expr: d.name, ancho: anchoLocal,
            largo: `(${largoLocal.name}) < ${d.arraySuffix} ? (${largoLocal.name}) : ${d.arraySuffix}`,
            declEnd: Math.max(d.declEnd, desdeLargo ?? d.declEnd),
            muertos: tramosMuertos(cuerpo, fn.bodyStart, d.name),
          }
        }
        const propia = traeInicializador(sentencia, d.name)
        const desde = propia
          ? d.declEnd
          : (trasPrimeraEscritura(cuerpo, fn.bodyStart, d.name, d.declEnd) ?? d.declEnd)
        const muertos = tramosMuertos(cuerpo, fn.bodyStart, d.name)
        // Si la primera escritura estaba anidada, el sondeo muere con su bloque.
        const hasta = propia ? Infinity : finDelBloque(cuerpo, fn.bodyStart, desde)
        if (hasta !== Infinity) muertos.push([hasta, Infinity])
        return { name: d.name, kind, expr: d.name, cap: d.arraySuffix, declEnd: desde, muertos }
      })
      .filter(Boolean)

    // Merge params (always in scope) + locals (in scope after their decl).
    const allVars = [...params, ...locals]

    // Skip if everything is unknown — no useful trace.
    if (params.length === 0 && locals.length === 0) {
      // Still emit a line probe so the user sees execution flow.
    }

    // Entry probe — just after `{`.
    const entryLine = lineOfOffset(prepared, fn.bodyStart)
    const entryProbe = buildProbe(entryLine, fn.name, scopeAt(allVars, fn.bodyStart + 1))
    edits.push({ at: fn.bodyStart + 1, text: '\n' + entryProbe + '\n' })

    // After every `;` (any depth, but not inside parens).
    const insertPoints = findInsertPoints(prepared, regions, fn)
    for (const offset of insertPoints) {
      const line = lineOfOffset(prepared, offset - 1)
      const probe = buildProbe(line, fn.name, scopeAt(allVars, offset))
      edits.push({ at: offset, text: ' ' + probe })
    }

    // Before each `return` at depth 0.
    const returnPoints = findReturnPoints(prepared, regions, fn)
    for (const offset of returnPoints) {
      const line = lineOfOffset(prepared, offset)
      const probe = buildProbe(line, fn.name, scopeAt(allVars, offset))
      edits.push({ at: offset, text: probe + ' ' })
    }

    instrumentedFunctions.push({
      name: fn.name,
      params,
      locals,
    })
  }

  // Apply edits from right to left so offsets remain valid.
  edits.sort((a, b) => b.at - a.at)
  let body = prepared
  for (const e of edits) {
    body = body.slice(0, e.at) + e.text + body.slice(e.at)
  }

  const instrumented = RUNTIME_HEADER + body

  return {
    instrumented,
    functions: instrumentedFunctions,
    runtime: true,
    runtimeLineOffset: RUNTIME_HEADER.split('\n').length - 1,
  }
}
