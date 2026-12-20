import firebaseAppletConfig from '../../firebase-applet-config.json'
import { resolveFirestoreDatabaseId } from './firebaseConfigHelper.js'

export { resolveFirestoreDatabaseId }

/**
 * Firebase, cargado solo cuando hace falta.
 *
 * POR QUÉ
 * -------
 * Medido sobre el build de producción: `firebase-*.js` pesa ~900 KB y antes se
 * descargaba en TODAS las rutas, la portada incluida. Solo se descarga cuando:
 *   1. el navegador recuerda una sesión activa previa (en IndexedDB o localStorage);
 *   2. el usuario abre el diálogo de acceso o envía una sugerencia.
 */

export const AUTH_SESSION_HINT_KEY = '42prep-firebase-session'

const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY || ''
const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || ''
const envDatabaseId = import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || ''

const firebaseConfig = {
  apiKey: envApiKey || firebaseAppletConfig?.apiKey || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig?.authDomain || '',
  projectId: envProjectId || firebaseAppletConfig?.projectId || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig?.storageBucket || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig?.messagingSenderId || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseAppletConfig?.appId || '',
}

export const firestoreDatabaseId = resolveFirestoreDatabaseId({
  envProjectId,
  envDatabaseId,
  appletProjectId: firebaseAppletConfig?.projectId,
  appletDatabaseId: firebaseAppletConfig?.firestoreDatabaseId,
})

/** ¿Hay credenciales? Se sabe sin descargar el SDK: son datos de un JSON o env. */
export const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

/**
 * Guarda una pista ligera de sesión activa en localStorage.
 *
 * POR QUÉ HACE FALTA: Firebase Web SDK v9+ guarda las sesiones en IndexedDB
 * (`firebaseLocalStorageDb`), no en `localStorage`. Comprobar solo claves
 * `firebase:authUser:*` hacía que al recargar la página pareciese que nadie
 * había iniciado sesión y el SDK nunca se despertaba.
 */
export function marcarSesionActiva(activa) {
  if (typeof localStorage === 'undefined') return
  try {
    if (activa) localStorage.setItem(AUTH_SESSION_HINT_KEY, '1')
    else localStorage.removeItem(AUTH_SESSION_HINT_KEY)
  } catch {
    /* ignore storage restrictions */
  }
}

/**
 * ¿Ha iniciado sesión alguien en este navegador?
 * Comprueba nuestra pista ligera + compatibilidad con claves legacy de Firebase.
 */
export function haySesionGuardada() {
  if (typeof localStorage === 'undefined') return false
  try {
    if (localStorage.getItem(AUTH_SESSION_HINT_KEY) === '1') return true
    for (let i = 0; i < localStorage.length; i++) {
      if (String(localStorage.key(i)).startsWith('firebase:authUser:')) return true
    }
    return false
  } catch {
    return true
  }
}

let promesa = null

/**
 * El SDK, inicializado una sola vez.
 * @returns {Promise<{app: any, auth: any, db: any} | null>} null si no hay config o si falla.
 */
export function cargarFirebase() {
  if (!isConfigured) return Promise.resolve(null)
  if (promesa) return promesa
  promesa = (async () => {
    try {
      const [{ initializeApp, getApps, getApp }, { getAuth }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ])
      const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
      const auth = getAuth(app)
      const db =
        firestoreDatabaseId && firestoreDatabaseId !== '(default)'
          ? getFirestore(app, firestoreDatabaseId)
          : getFirestore(app)
      return { app, auth, db }
    } catch (error) {
      console.warn('Firebase Firestore/Auth init notice:', error?.message)
      promesa = null
      return null
    }
  })()
  return promesa
}

/** El SDK si YA está cargado, sin provocar la descarga. */
export function firebaseYaCargado() {
  return promesa
}

/**
 * El SDK y la sesión, SOLO si ya están cargados y hay un usuario autenticado.
 *
 * @returns {Promise<{db: any, auth: any, uid: string, fs: any} | null>}
 */
export async function nubeSiHaySesion() {
  if (!isConfigured || !promesa) return null
  const fb = await promesa
  if (!fb?.db || !fb.auth?.currentUser?.uid) return null
  return {
    db: fb.db,
    auth: fb.auth,
    uid: fb.auth.currentUser.uid,
    fs: await import('firebase/firestore'),
  }
}
