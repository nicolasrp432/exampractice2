import { lazy } from 'react'

const RELOAD_GUARD_KEY = '42prep-chunk-reload-ts'
const RELOAD_COOLDOWN_MS = 15_000

/**
 * Detecta errores de carga de chunks dinámicos (típicos tras un nuevo deploy
 * cuando el navegador o la PWA aún referencia hashes de archivos anteriores).
 */
export function isChunkLoadError(error) {
  if (!error) return false
  const msg = String(error?.message || error || '').toLowerCase()
  const name = String(error?.name || '').toLowerCase()
  return (
    name.includes('chunkloaderror') ||
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk') ||
    msg.includes('unable to preload css') ||
    msg.includes('expected a javascript-or-wasm module script')
  )
}

/**
 * Recarga la página UNA sola vez (con enfriamiento de 15 s en sessionStorage)
 * para recuperar los nuevos chunks tras un despliegue sin entrar en bucles.
 *
 * @returns {boolean} true si inició la recarga, false si ya se intentó hace poco.
 */
export function reloadOnceForChunkError() {
  if (typeof window === 'undefined') return false
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0)
    const now = Date.now()
    if (last && now - last < RELOAD_COOLDOWN_MS) {
      return false
    }
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(now))
  } catch {
    /* sessionStorage restringido: intentar recargar igualmente */
  }
  window.location.reload()
  return true
}

/**
 * Envuelve `React.lazy` con un reintento rápido y recuperación automática ante
 * chunks obsoletos tras despliegues, evitando pantallas en blanco permanentes.
 */
export function lazyWithRetry(importer) {
  return lazy(async () => {
    try {
      return await importer()
    } catch (firstErr) {
      if (isChunkLoadError(firstErr)) {
        // Pequeña espera y reintento único por si fue un corte de red momentáneo
        await new Promise((r) => setTimeout(r, 250))
        try {
          return await importer()
        } catch (secondErr) {
          if (reloadOnceForChunkError()) {
            // Mantiene el Suspense mientras el navegador recarga
            return new Promise(() => {})
          }
          throw secondErr
        }
      }
      throw firstErr
    }
  })
}
