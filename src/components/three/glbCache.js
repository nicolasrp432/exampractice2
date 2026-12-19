import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Caché global compartida de modelos GLB con cola de concurrencia controlada.
 *
 * · Evita redescargar los mismos modelos al cambiar entre una habitación
 *   individual (Cocina, Salón, Dormitorio, Garaje) y la Casa Completa.
 * · Limita descargas simultáneas (por defecto 6) para no saturar los sockets
 *   del navegador y priorizar las arquitecturas de salas (priority: true).
 */
const glbCache = new Map()
const sharedLoader = new GLTFLoader()
const MAX_CONCURRENT = 6
let activeDownloads = 0
const queue = []

function pumpQueue() {
  while (activeDownloads < MAX_CONCURRENT && queue.length > 0) {
    const job = queue.shift()
    activeDownloads += 1
    sharedLoader.load(
      job.url,
      (gltf) => {
        activeDownloads -= 1
        job.resolve(gltf)
        pumpQueue()
      },
      undefined,
      (err) => {
        activeDownloads -= 1
        glbCache.delete(job.url)
        job.reject(err)
        pumpQueue()
      }
    )
  }
}

export function loadCachedGlb(url, { priority = false } = {}) {
  if (!glbCache.has(url)) {
    const promise = new Promise((resolve, reject) => {
      const job = { url, resolve, reject }
      if (priority) queue.unshift(job)
      else queue.push(job)
      pumpQueue()
    })
    glbCache.set(url, promise)
  }
  return glbCache.get(url)
}
