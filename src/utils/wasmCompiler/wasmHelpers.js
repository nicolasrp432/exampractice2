import { filtrarFlagsGcc } from '../flagsGcc.js'

export const YOWASP_CLANG_VERSION = '22.0.0-git20695-13'
export const YOWASP_CLANG_CDN_URLS = [
  `https://cdn.jsdelivr.net/npm/@yowasp/clang@${YOWASP_CLANG_VERSION}/gen/bundle.js`,
  `https://unpkg.com/@yowasp/clang@${YOWASP_CLANG_VERSION}/gen/bundle.js`,
]
export const MAX_OUTPUT_BYTES = 256 * 1024

// Flags que GCC/Clang nativos aceptan pero no son soportados en el target wasm32-wasi
const UNSUPPORTED_WASM_FLAGS = [
  /^-fsanitize(?:=|$)/,
  /^-fstack-protector(?:=|-|$)/,
  /^-m32$/,
  /^-m64$/,
  /^-march=/,
  /^-mtune=/,
]

/**
 * Construye los argumentos de invocación para @yowasp/clang (wasm32-wasi).
 * Reutiliza `filtrarFlagsGcc` para validar flags del usuario y descarta además
 * opciones específicas de arquitectura/sanitizadores que no existen en WASI.
 *
 * @param {{ strictMoulinette?: boolean, compilerOptionRaw?: string }} [options]
 * @returns {{ args: string[], flagsIgnorados: string[], strippedSanitizer: boolean }}
 */
export function buildWasmClangArgs({ strictMoulinette = true, compilerOptionRaw = '' } = {}) {
  const baseFlags = strictMoulinette
    ? ['-std=c99', '-Wall', '-Wextra', '-Werror']
    : ['-std=c99']

  const { flags: extraFlags, ignorados } = filtrarFlagsGcc(compilerOptionRaw, baseFlags)
  const flagsIgnorados = [...ignorados]
  const safeExtraFlags = []
  let strippedSanitizer = false

  for (const flag of extraFlags) {
    if (UNSUPPORTED_WASM_FLAGS.some((re) => re.test(flag))) {
      flagsIgnorados.push(flag)
      if (/^-fsanitize(?:=|$)/.test(flag)) {
        strippedSanitizer = true
      }
      continue
    }
    safeExtraFlags.push(flag)
  }

  return {
    args: ['clang', '-fno-color-diagnostics', ...baseFlags, ...safeExtraFlags, 'main.c', '-o', 'program.wasm'],
    flagsIgnorados,
    strippedSanitizer,
  }
}

/**
 * Clave determinista para cachear el binario `.wasm` compilado según el código
 * y las flags exactas usadas.
 *
 * @param {string} code
 * @param {string[]} clangArgs
 * @returns {string}
 */
export function makeWasmCacheKey(code, clangArgs = []) {
  return `${clangArgs.join('\0')}\0\0${String(code ?? '')}`
}

/**
 * Concatena una lista de Uint8Array preservando cada byte exacto (sin tocar
 * saltos de línea ni líneas parciales, crítico para ejercicios con `write`).
 *
 * @param {Uint8Array[]} chunks
 * @returns {Uint8Array}
 */
export function concatUint8Arrays(chunks) {
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return new Uint8Array(0)
  }
  if (chunks.length === 1) {
    return chunks[0]
  }
  let total = 0
  for (const chunk of chunks) {
    total += chunk.byteLength
  }
  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return merged
}

/**
 * Clasifica errores/trampas en tiempo de ejecución de WebAssembly en señales
 * equivalentes de POSIX para mantener la experiencia de depuración de 42.
 *
 * @param {unknown} err
 * @returns {{ signal: number | null, exitCode: number, message: string }}
 */
export function classifyWasiRuntimeError(err) {
  const raw = err && typeof err === 'object' && 'message' in err
    ? String(err.message)
    : String(err ?? '')

  if (/divide by zero|remainder by zero/i.test(raw)) {
    return {
      signal: 8,
      exitCode: -1,
      message: 'Floating point exception (SIGFPE): división por cero',
    }
  }

  if (/memory access out of bounds|unreachable|call stack|maximum call stack|indirect call|table/i.test(raw)) {
    return {
      signal: 11,
      exitCode: -1,
      message: 'Segmentation fault (SIGSEGV): acceso a memoria fuera de límites o trampa de ejecución',
    }
  }

  return {
    signal: null,
    exitCode: 1,
    message: raw || 'Error en tiempo de ejecución de WebAssembly',
  }
}
