import { normalizeArgs } from '../shellArgs.js'
import { buildWasmClangArgs, makeWasmCacheKey } from './wasmHelpers.js'

const MAX_CACHE_ENTRIES = 10
const DOWNLOAD_INACTIVITY_TIMEOUT_MS = 60000
const COMPILE_TIMEOUT_MS = 15000

let compilerWorker = null
let runnerWorker = null
let compilerQueue = Promise.resolve()
let runnerQueue = Promise.resolve()
let nextMsgId = 1

let activeProgressReset = null

const wasmCache = new Map()
const statusListeners = new Set()
let compilerStatus = {
  state: 'idle',
  percent: 0,
  message: '',
}

function setStatus(next) {
  compilerStatus = { ...compilerStatus, ...next }
  for (const listener of statusListeners) {
    try {
      listener(compilerStatus)
    } catch {
      // Ignorar errores de suscriptores de UI
    }
  }
}

export function isWasmCompilerSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof Worker !== 'undefined' &&
    typeof WebAssembly !== 'undefined'
  )
}

export function getWasmCompilerStatus() {
  return { ...compilerStatus }
}

export function subscribeWasmCompilerStatus(listener) {
  if (typeof listener !== 'function') return () => {}
  statusListeners.add(listener)
  try {
    listener(compilerStatus)
  } catch {
    // noop
  }
  return () => {
    statusListeners.delete(listener)
  }
}

function getCompilerWorker() {
  if (!compilerWorker) {
    compilerWorker = new Worker(
      new URL('./clangCompiler.worker.js', import.meta.url),
      { type: 'module' },
    )
    compilerWorker.addEventListener('message', (event) => {
      const data = event.data
      if (data && data.type === 'progress') {
        const pct = Math.max(0, Math.min(100, Number(data.percent) || 0))
        if (pct >= 100) {
          setStatus({
            state: 'ready',
            percent: 100,
            message: 'Compilador Clang listo',
          })
        } else {
          setStatus({
            state: 'downloading',
            percent: pct,
            message: `Descargando compilador Clang… ${pct}%`,
          })
        }
        if (activeProgressReset) activeProgressReset()
      }
    })
    compilerWorker.addEventListener('error', () => {
      terminateCompilerWorker()
      setStatus({
        state: 'error',
        message: 'Error al iniciar el compilador WebAssembly',
      })
    })
  }
  return compilerWorker
}

function terminateCompilerWorker() {
  if (compilerWorker) {
    try {
      compilerWorker.terminate()
    } catch {
      // noop
    }
    compilerWorker = null
  }
}

function getRunnerWorker() {
  if (!runnerWorker) {
    runnerWorker = new Worker(
      new URL('./wasiRunner.worker.js', import.meta.url),
      { type: 'module' },
    )
    runnerWorker.addEventListener('error', () => {
      terminateRunnerWorker()
    })
  }
  return runnerWorker
}

function terminateRunnerWorker() {
  if (runnerWorker) {
    try {
      runnerWorker.terminate()
    } catch {
      // noop
    }
    runnerWorker = null
  }
}

function cacheGet(key) {
  if (!wasmCache.has(key)) return null
  const entry = wasmCache.get(key)
  // Refrescar orden LRU
  wasmCache.delete(key)
  wasmCache.set(key, entry)
  return entry
}

function cacheSet(key, entry) {
  if (wasmCache.has(key)) {
    wasmCache.delete(key)
  }
  wasmCache.set(key, entry)
  while (wasmCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = wasmCache.keys().next().value
    wasmCache.delete(oldestKey)
  }
}

function runOnCompilerQueue(fn) {
  const next = compilerQueue.then(fn, fn)
  compilerQueue = next.catch(() => {})
  return next
}

function runOnRunnerQueue(fn) {
  const next = runnerQueue.then(fn, fn)
  runnerQueue = next.catch(() => {})
  return next
}

function sendCompileRequest(code, clangArgs) {
  return runOnCompilerQueue(() => new Promise((resolve) => {
    const worker = getCompilerWorker()
    const id = nextMsgId++
    let settled = false
    let timer = null

    const finish = (result) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (activeProgressReset === resetTimer) activeProgressReset = null
      worker.removeEventListener('message', onMessage)
      worker.removeEventListener('error', onError)
      resolve(result)
    }

    const getTimeoutMs = () => (
      compilerStatus.state === 'ready'
        ? COMPILE_TIMEOUT_MS
        : DOWNLOAD_INACTIVITY_TIMEOUT_MS
    )

    const resetTimer = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        terminateCompilerWorker()
        setStatus({
          state: 'error',
          message: 'Timeout compilando en WebAssembly',
        })
        finish({
          ok: false,
          unavailable: true,
          error: 'Timeout compilando en WebAssembly',
        })
      }, getTimeoutMs())
    }

    const onMessage = (event) => {
      const data = event.data
      if (!data || data.type !== 'compileResult' || data.id !== id) return
      if (data.unavailable) {
        setStatus({
          state: 'error',
          message: data.error || 'No se pudo cargar el compilador WebAssembly',
        })
      } else if (compilerStatus.state !== 'ready') {
        setStatus({
          state: 'ready',
          percent: 100,
          message: 'Compilador Clang listo',
        })
      }
      finish(data)
    }

    const onError = (err) => {
      terminateCompilerWorker()
      setStatus({
        state: 'error',
        message: err?.message || 'Error en el worker del compilador Clang',
      })
      finish({
        ok: false,
        unavailable: true,
        error: err?.message || 'Error en el worker del compilador Clang',
      })
    }

    if (compilerStatus.state !== 'ready') {
      setStatus({
        state: 'downloading',
        percent: compilerStatus.percent || 0,
        message: 'Descargando compilador Clang…',
      })
    }

    activeProgressReset = resetTimer
    worker.addEventListener('message', onMessage)
    worker.addEventListener('error', onError)
    resetTimer()
    worker.postMessage({ type: 'compile', id, code, clangArgs })
  }))
}

function sendRunRequest(wasmBytes, args, stdin, timeoutMs) {
  const clampedTimeout = Math.max(500, Math.min(Number(timeoutMs) || 3000, 6000))

  return runOnRunnerQueue(() => new Promise((resolve) => {
    const worker = getRunnerWorker()
    const id = nextMsgId++
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      worker.removeEventListener('message', onMessage)
      worker.removeEventListener('error', onError)
      resolve(result)
    }

    const timer = setTimeout(() => {
      // Terminar solo el worker de ejecución: el compilador Clang sigue vivo y cacheado
      terminateRunnerWorker()
      finish({
        isTimeout: true,
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
      })
    }, clampedTimeout)

    const onMessage = (event) => {
      const data = event.data
      if (!data || data.id !== id) return
      finish({
        isTimeout: false,
        stdout: data.stdout ?? '',
        stderr: data.stderr ?? '',
        exitCode: data.exitCode ?? 0,
        signal: data.signal ?? null,
      })
    }

    const onError = (err) => {
      terminateRunnerWorker()
      finish({
        isTimeout: false,
        stdout: '',
        stderr: err?.message || 'Error ejecutando el binario WebAssembly',
        exitCode: -1,
        signal: null,
      })
    }

    worker.addEventListener('message', onMessage)
    worker.addEventListener('error', onError)
    // NO transferir wasmBytes.buffer para mantener intacta la entrada en la caché LRU
    worker.postMessage({
      id,
      wasmBytes,
      args: normalizeArgs(args),
      stdin: String(stdin ?? ''),
    })
  }))
}

export async function preloadWasmCompiler() {
  if (!isWasmCompilerSupported()) return false
  if (compilerStatus.state === 'ready') return true

  return runOnCompilerQueue(() => new Promise((resolve) => {
    const worker = getCompilerWorker()
    const id = nextMsgId++
    let settled = false
    let timer = null

    const finish = (ok) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (activeProgressReset === resetTimer) activeProgressReset = null
      worker.removeEventListener('message', onMessage)
      worker.removeEventListener('error', onError)
      resolve(ok)
    }

    const resetTimer = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        terminateCompilerWorker()
        setStatus({
          state: 'error',
          message: 'Timeout precargando el compilador WebAssembly',
        })
        finish(false)
      }, DOWNLOAD_INACTIVITY_TIMEOUT_MS)
    }

    const onMessage = (event) => {
      const data = event.data
      if (!data || data.type !== 'preloadResult' || data.id !== id) return
      if (data.ok) {
        setStatus({
          state: 'ready',
          percent: 100,
          message: 'Compilador Clang listo',
        })
        finish(true)
      } else {
        setStatus({
          state: 'error',
          message: data.error || 'No se pudo precargar el compilador WebAssembly',
        })
        finish(false)
      }
    }

    const onError = () => {
      terminateCompilerWorker()
      setStatus({
        state: 'error',
        message: 'Error precargando el compilador WebAssembly',
      })
      finish(false)
    }

    setStatus({
      state: 'downloading',
      percent: compilerStatus.percent || 0,
      message: 'Descargando compilador Clang…',
    })

    activeProgressReset = resetTimer
    worker.addEventListener('message', onMessage)
    worker.addEventListener('error', onError)
    resetTimer()
    worker.postMessage({ type: 'preload', id })
  }))
}

export async function compileAndRunWasm(code, args = [], options = {}) {
  if (!isWasmCompilerSupported()) {
    return { unavailable: true, error: 'WebAssembly/Workers no soportados en este entorno.' }
  }

  const {
    stdin = '',
    compilerOptionRaw = '',
    strictMoulinette = true,
    timeoutMs = 3000,
  } = options

  const {
    args: clangArgs,
    flagsIgnorados,
    strippedSanitizer,
  } = buildWasmClangArgs({ strictMoulinette, compilerOptionRaw })

  const avisoFlags = flagsIgnorados.length
    ? `[Opciones del compilador ignoradas en WebAssembly: ${flagsIgnorados.join(' ')}]`
    : ''

  const cacheKey = makeWasmCacheKey(code, clangArgs)
  let cached = cacheGet(cacheKey)

  if (!cached) {
    const compiled = await sendCompileRequest(code, clangArgs)

    if (compiled.unavailable) {
      return {
        unavailable: true,
        error: compiled.error || 'Compilador WebAssembly no disponible.',
      }
    }

    if (!compiled.ok) {
      return {
        compileError: [avisoFlags, compiled.compileError || 'Error de compilación'].filter(Boolean).join('\n'),
        compileDiagnostics: [],
        stdout: '',
        stderr: '',
        exitCode: 1,
        signal: null,
        isTimeout: false,
        flagsIgnorados,
        strippedSanitizer,
        mode: 'wasm',
        verified: true,
      }
    }

    cached = {
      wasmBytes: compiled.wasmBytes,
      flagsIgnorados,
      strippedSanitizer,
      compilerStderr: compiled.compilerStderr || '',
    }
    cacheSet(cacheKey, cached)
  }

  const runResult = await sendRunRequest(cached.wasmBytes, args, stdin, timeoutMs)

  if (runResult.isTimeout) {
    return {
      compileError: 'Ejecución cancelada: tiempo excedido (posible bucle infinito).',
      compileDiagnostics: [],
      stdout: '',
      stderr: '',
      exitCode: -1,
      signal: null,
      isTimeout: true,
      flagsIgnorados: cached.flagsIgnorados,
      strippedSanitizer: cached.strippedSanitizer,
      mode: 'wasm',
      verified: true,
    }
  }

  return {
    compileError: null,
    compileDiagnostics: [],
    stdout: runResult.stdout ?? '',
    stderr: [avisoFlags, runResult.stderr].filter(Boolean).join('\n'),
    exitCode: runResult.exitCode ?? 0,
    signal: runResult.signal ?? null,
    isTimeout: false,
    flagsIgnorados: cached.flagsIgnorados,
    strippedSanitizer: cached.strippedSanitizer,
    mode: 'wasm',
    verified: true,
  }
}
