/**
 * Resuelve el ID de base de datos de Firestore de forma segura.
 *
 * REGLA CRÍTICA: si el entorno (p. ej. Vercel) apunta a un proyecto Firebase
 * propio mediante `VITE_FIREBASE_PROJECT_ID` distinto al del JSON legado de
 * AI Studio, NUNCA se debe heredar el `firestoreDatabaseId` de ese otro
 * proyecto; en ese caso se usa `'(default)'` salvo que se indique
 * explícitamente `VITE_FIREBASE_FIRESTORE_DATABASE_ID`.
 */
export function resolveFirestoreDatabaseId({
  envProjectId = '',
  envDatabaseId = '',
  appletProjectId = '',
  appletDatabaseId = '',
} = {}) {
  const cleanEnvDb = String(envDatabaseId || '').trim()
  if (cleanEnvDb) return cleanEnvDb

  const cleanEnvProj = String(envProjectId || '').trim()
  const cleanAppletProj = String(appletProjectId || '').trim()
  if (cleanEnvProj && cleanEnvProj !== cleanAppletProj) {
    return '(default)'
  }

  return String(appletDatabaseId || '').trim() || '(default)'
}
