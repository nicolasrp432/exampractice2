import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Caché global compartida de modelos GLB sin cuello de botella artificial.
 *
 * · Descarga en paralelo aprovechando HTTP/2 del navegador (carga instantánea).
 * · Reutiliza el mismo modelo ya parseado al cambiar entre una habitación
 *   individual (Cocina, Salón, Dormitorio, Garaje), dioramas y Casa Completa.
 */
const glbCache = new Map()
const sharedLoader = new GLTFLoader()

export function loadCachedGlb(url) {
  if (!glbCache.has(url)) {
    const promise = sharedLoader.loadAsync(url).catch((err) => {
      glbCache.delete(url)
      throw err
    })
    glbCache.set(url, promise)
  }
  return glbCache.get(url)
}
