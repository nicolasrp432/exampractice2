import { isConfigured, haySesionGuardada, cargarFirebase, marcarSesionActiva } from './firebase'

/**
 * Quién ha iniciado sesión, avisando a quien quiera enterarse.
 *
 * El SDK solo se descarga cuando hace falta:
 *   - al arrancar, si el navegador tiene una sesión guardada (`haySesionGuardada()`);
 *   - en cuanto alguien abre el diálogo de acceso (`despertarSesion()`).
 */

const oyentes = new Set()
let arrancado = false
let desuscribir = null
let ultimo = null

async function arrancar() {
  if (arrancado || !isConfigured) return
  arrancado = true
  const fb = await cargarFirebase()
  if (!fb) {
    arrancado = false
    return
  }
  const { onAuthStateChanged } = await import('firebase/auth')
  desuscribir = onAuthStateChanged(fb.auth, (user) => {
    marcarSesionActiva(Boolean(user))
    ultimo = user
      ? { uid: user.uid, email: user.email, isAnonymous: user.isAnonymous }
      : null
    for (const f of oyentes) {
      try { f(ultimo) } catch (e) { console.warn('oyente de sesión:', e?.message) }
    }
  })
}

/**
 * Pide que se vigile la sesión. No descarga nada si nadie ha entrado aquí
 * todavía: en ese caso el aviso llega cuando alguien lo provoque con
 * `despertarSesion()`.
 *
 * @param {(user: {uid: string, email: string|null, isAnonymous: boolean}|null) => void} cb
 * @returns {() => void} para dejar de escuchar
 */
export function observarSesion(cb) {
  oyentes.add(cb)
  if (arrancado && ultimo !== null) {
    try { cb(ultimo) } catch {}
  }
  if (haySesionGuardada()) arrancar()
  return () => {
    oyentes.delete(cb)
    if (!oyentes.size && desuscribir) {
      desuscribir()
      desuscribir = null
      arrancado = false
    }
  }
}

/**
 * Trae el SDK ya: se llama cuando alguien abre el diálogo de entrar, para que
 * esté listo al pulsar el botón y no haya una espera rara en medio.
 */
export function despertarSesion() {
  arrancar()
  return cargarFirebase()
}
