import {
  YOWASP_CLANG_CDN_URLS,
  MAX_OUTPUT_BYTES,
  concatUint8Arrays,
} from './wasmHelpers.js'

let clangModulePromise = null
let isReady = false
let lastProgressSentAt = 0
let lastProgressPercent = -1

const decoder = new TextDecoder('utf-8', { fatal: false })

function reportProgress({ totalLength = 0, doneLength = 0 } = {}) {
  const now = Date.now()
  const percent = totalLength > 0
    ? Math.min(100, Math.round((doneLength / totalLength) * 100))
    : 0

  if (
    percent !== 100 &&
    percent === lastProgressPercent &&
    now - lastProgressSentAt < 100
  ) {
    return
  }

  lastProgressSentAt = now
  lastProgressPercent = percent
  self.postMessage({
    type: 'progress',
    percent,
    doneLength,
    totalLength,
  })
}

async function loadClangModule() {
  if (!clangModulePromise) {
    clangModulePromise = (async () => {
      let lastError = null
      for (const url of YOWASP_CLANG_CDN_URLS) {
        try {
          const mod = await import(/* @vite-ignore */ url)
          if (mod && typeof mod.runClang === 'function') {
            return mod
          }
          lastError = new Error(`El módulo ${url} no exporta runClang`)
        } catch (err) {
          lastError = err
        }
      }
      clangModulePromise = null
      throw lastError || new Error('No se pudo cargar @yowasp/clang desde CDN')
    })()
  }
  return clangModulePromise
}

function createByteCollector() {
  const chunks = []
  let total = 0
  return {
    push(bytes) {
      if (!bytes || bytes.byteLength === 0) return
      if (total >= MAX_OUTPUT_BYTES) return
      const remaining = MAX_OUTPUT_BYTES - total
      const slice = bytes.byteLength > remaining ? bytes.subarray(0, remaining) : bytes
      // Copiar porque YoWASP puede reutilizar el buffer subyacente de memoria WASM
      chunks.push(new Uint8Array(slice))
      total += slice.byteLength
    },
    text() {
      return decoder.decode(concatUint8Arrays(chunks))
    },
  }
}

self.onmessage = async (event) => {
  const data = event.data || {}
  const { type, id } = data

  if (type === 'preload') {
    try {
      const mod = await loadClangModule()
      if (!isReady) {
        await mod.runClang(null, {}, { fetchProgress: reportProgress })
        isReady = true
        reportProgress({ totalLength: 1, doneLength: 1 })
      }
      self.postMessage({ type: 'preloadResult', id, ok: true })
    } catch (err) {
      clangModulePromise = null
      self.postMessage({
        type: 'preloadResult',
        id,
        ok: false,
        error: err?.message || String(err),
      })
    }
    return
  }

  if (type === 'compile') {
    const { code = '', clangArgs = [] } = data
    let mod
    try {
      mod = await loadClangModule()
    } catch (err) {
      clangModulePromise = null
      self.postMessage({
        type: 'compileResult',
        id,
        ok: false,
        unavailable: true,
        error: err?.message || String(err),
      })
      return
    }

    const stderrCollector = createByteCollector()

    try {
      const filesOut = await mod.runClang(
        clangArgs,
        { 'main.c': String(code ?? '') },
        {
          stdout: (bytes) => stderrCollector.push(bytes),
          stderr: (bytes) => stderrCollector.push(bytes),
          decodeASCII: false,
          fetchProgress: reportProgress,
        },
      )

      if (!isReady) {
        isReady = true
        reportProgress({ totalLength: 1, doneLength: 1 })
      }

      const rawWasm = filesOut?.['program.wasm']
      const compilerStderr = stderrCollector.text()

      if (!(rawWasm instanceof Uint8Array) || rawWasm.byteLength === 0) {
        self.postMessage({
          type: 'compileResult',
          id,
          ok: false,
          unavailable: false,
          compileError: compilerStderr.trim() || 'Clang no generó el binario WebAssembly.',
        })
        return
      }

      const wasmBytes =
        rawWasm.byteOffset === 0 && rawWasm.byteLength === rawWasm.buffer.byteLength
          ? rawWasm
          : new Uint8Array(rawWasm)

      self.postMessage(
        {
          type: 'compileResult',
          id,
          ok: true,
          wasmBytes,
          compilerStderr,
        },
        [wasmBytes.buffer],
      )
    } catch (err) {
      const isClangExit =
        (mod.Exit && err instanceof mod.Exit) ||
        (err && typeof err === 'object' && 'code' in err && 'files' in err)

      if (isClangExit) {
        if (!isReady) {
          isReady = true
          reportProgress({ totalLength: 1, doneLength: 1 })
        }
        const compilerStderr = stderrCollector.text().trim()
        self.postMessage({
          type: 'compileResult',
          id,
          ok: false,
          unavailable: false,
          compileError: compilerStderr || 'Error de compilación',
        })
      } else {
        // Error de red/carga o fallo interno del toolchain WASM -> permitir fallback
        clangModulePromise = null
        self.postMessage({
          type: 'compileResult',
          id,
          ok: false,
          unavailable: true,
          error: err?.message || String(err),
        })
      }
    }
  }
}
