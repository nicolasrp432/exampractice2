import {
  WASI,
  WASIProcExit,
  File,
  OpenFile,
  ConsoleStdout,
} from '@bjorn3/browser_wasi_shim'
import {
  MAX_OUTPUT_BYTES,
  concatUint8Arrays,
  classifyWasiRuntimeError,
} from './wasmHelpers.js'

const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: false })

function createRawStreamCollector() {
  const chunks = []
  let total = 0

  const fd = new ConsoleStdout((buf) => {
    if (!buf || buf.byteLength === 0) return
    if (total >= MAX_OUTPUT_BYTES) return
    const remaining = MAX_OUTPUT_BYTES - total
    const slice = buf.byteLength > remaining ? buf.subarray(0, remaining) : buf
    // Copiar bytes: `buf` es una vista directa sobre la memoria lineal de WASM
    chunks.push(slice.slice())
    total += slice.byteLength
  })

  return {
    fd,
    text() {
      return decoder.decode(concatUint8Arrays(chunks))
    },
  }
}

self.onmessage = async (event) => {
  const { id, wasmBytes, args = [], stdin = '' } = event.data || {}

  const stdoutCollector = createRawStreamCollector()
  const stderrCollector = createRawStreamCollector()
  const stdinFd = new OpenFile(new File(encoder.encode(String(stdin ?? ''))))

  const argv = ['./solution', ...(Array.isArray(args) ? args.map((a) => String(a ?? '')) : [])]
  const wasi = new WASI(argv, [], [stdinFd, stdoutCollector.fd, stderrCollector.fd])

  let exitCode = 0
  let signal = null
  let runtimeErrorMessage = ''

  try {
    const { instance } = await WebAssembly.instantiate(wasmBytes, {
      wasi_snapshot_preview1: wasi.wasiImport,
    })

    const code = wasi.start(instance)
    if (typeof code === 'number' && !Number.isNaN(code)) {
      exitCode = code
    }
  } catch (err) {
    if (err instanceof WASIProcExit || (err && typeof err === 'object' && typeof err.code === 'number')) {
      exitCode = err.code
      signal = null
    } else {
      const classified = classifyWasiRuntimeError(err)
      exitCode = classified.exitCode
      signal = classified.signal
      runtimeErrorMessage = classified.message
    }
  }

  const stdout = stdoutCollector.text()
  let stderr = stderrCollector.text()
  if (runtimeErrorMessage && !stderr) {
    stderr = runtimeErrorMessage
  } else if (runtimeErrorMessage) {
    stderr = `${stderr}\n${runtimeErrorMessage}`
  }

  self.postMessage({
    id,
    stdout,
    stderr,
    exitCode,
    signal,
  })
}
