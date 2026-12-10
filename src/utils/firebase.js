import firebaseAppletConfig from '../../firebase-applet-config.json'

/**
 * Firebase, cargado solo cuando hace falta.
 *
 * POR QUÉ
 * -------
 * Medido sobre el build de producción: `firebase-*.js` son 674 KB y se
 * descargaban en TODAS las rutas, la portada incluida. Es el mayor coste del
 * proyecto y lo pagaba todo el mundo antes de ver nada —también el alumno que
 * nunca inicia sesión, que son casi todos—. Para comparar: la portada entera
 * sin Firebase son 448 KB.
 *
 * Se podía porque todos los sitios que escriben en Firestore ya empezaban con
 * la misma guarda: `if (!isConfigured || !db || !user) return`. Es decir, el
 * SDK solo hace falta cuando hay sesión. Antes se cargaba siempre para
 * comprobar que no hacía falta.
 *
 * QUÉ NO CAMBIA
 * -------------
 * Ni una llamada a Firestore ni al sistema de sesiones. Solo CUÁNDO se trae el
 * SDK. Las funciones se piden con `import()` dentro de cada función asíncrona;
 * la segunda vez sale de la caché del navegador, que es el mismo trozo.
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseAppletConfig?.apiKey || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig?.authDomain || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig?.projectId || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig?.storageBucket || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig?.messagingSenderId || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseAppletConfig?.appId || '',
}

export const firestoreDatabaseId =
  import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ||
  firebaseAppletConfig?.firestoreDatabaseId ||
  '(default)'

/** ¿Hay credenciales? Se sabe sin descargar el SDK: son datos de un JSON. */
export const isConfigured = Boolean(firebaseConfig.apiKey)

/**
 * ¿Ha iniciado sesión alguien alguna vez en este navegador?
 *
 * Firebase guarda la sesión bajo una clave `firebase:authUser:…`. Si no hay
 * ninguna, no hay nada que restaurar y no hace falta traer el SDK todavía.
 * Si el navegador no deja mirar (modo privado estricto), se asume que sí:
 * equivocarse hacia «cargar» solo cuesta tiempo; hacia «no cargar» perdería
 * la sesión de alguien.
 */
export function haySesionGuardada() {
  try {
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
 * El SDK y la sesión, SOLO si ya están cargados.
 *
 * Nunca provoca la descarga de los 674 KB: devuelve null si nadie ha iniciado
 * sesión en este navegador. Es exactamente lo que hacía la guarda que había en
 * cada store —`auth?.currentUser` era null sin sesión y la función se iba—,
 * pero ahora sin traer el SDK para averiguarlo.
 *
 * Está aquí y no copiado en cada store a propósito: tres copias de la misma
 * guarda son tres sitios donde arreglarla, y en este proyecto eso ya ha
 * fallado antes.
 *
 * @returns {Promise<{db: any, auth: any, uid: string, fs: any} | null>}
 */
export async function nubeSiHaySesion() {
  if (!isConfigured || !promesa) return null
  const fb = await promesa
  if (!fb?.db || !fb.auth?.currentUser?.uid) return null
  return { db: fb.db, auth: fb.auth, uid: fb.auth.currentUser.uid, fs: await import('firebase/firestore') }
}
