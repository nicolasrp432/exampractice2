import { isConfigured, haySesionGuardada, cargarFirebase } from './firebase'

/**
 * Quién ha iniciado sesión, avisando a quien quiera enterarse.
 *
 * POR QUÉ NO SE LLAMA A `onAuthStateChanged` DIRECTAMENTE
 * -------------------------------------------------------
 * Porque esa función vive dentro de los 674 KB del SDK, y pedirla era lo que
 * obligaba a descargarlos en la portada. Aquí se apunta quién quiere saberlo
 * y el SDK se trae cuando de verdad hay algo que mirar:
 *
 *   - al arrancar, SOLO si este navegador guarda una sesión anterior;
 *   - en cuanto alguien abre el diálogo de entrar, aunque no la haya.
 *
 * Quien nunca inicia sesión —la mayoría de quien estudia aquí— no lo descarga
 * nunca. Quien sí, lo recibe mientras la página ya se está usando, en vez de
 * esperarlo antes de ver nada.
 */

const oyentes = new Set()
let arrancado = false
let desuscribir = null
let ultimo = null

async function arrancar() {
  if (arrancado || !isConfigured) return
  arrancado = true
  const fb = await cargarFirebase()
  if (!fb) return
  const { onAuthStateChanged } = await import('firebase/auth')
  desuscribir = onAuthStateChanged(fb.auth, (user) => {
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
  // Si ya sabemos a quién tenemos, se dice sin esperar al siguiente cambio.
  if (arrancado && ultimo !== null) { try { cb(ultimo) } catch {} }
  if (haySesionGuardada()) arrancar()
  return () => {
    oyentes.delete(cb)
    if (!oyentes.size && desuscribir) { desuscribir(); desuscribir = null; arrancado = false }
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
