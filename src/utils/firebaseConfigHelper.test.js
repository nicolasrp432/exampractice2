import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveFirestoreDatabaseId } from './firebaseConfigHelper.js'

test('usa (default) cuando VITE_FIREBASE_PROJECT_ID apunta a otro proyecto distinto del applet', () => {
  const dbId = resolveFirestoreDatabaseId({
    envProjectId: 'exampractice-5aa3a',
    envDatabaseId: '',
    appletProjectId: 'gen-lang-client-0593895065',
    appletDatabaseId: 'ai-studio-exampractice-167a4d8d-8da3-45ce-b300-3ad6e635704c',
  })
  assert.equal(dbId, '(default)')
})

test('respeta VITE_FIREBASE_FIRESTORE_DATABASE_ID cuando se especifica explícitamente', () => {
  const dbId = resolveFirestoreDatabaseId({
    envProjectId: 'exampractice-5aa3a',
    envDatabaseId: 'custom-prod-db',
    appletProjectId: 'gen-lang-client-0593895065',
    appletDatabaseId: 'ai-studio-exampractice-167a4d8d-8da3-45ce-b300-3ad6e635704c',
  })
  assert.equal(dbId, 'custom-prod-db')
})

test('conserva el databaseId del applet solo cuando no hay otro proyecto en env', () => {
  const dbId = resolveFirestoreDatabaseId({
    envProjectId: '',
    envDatabaseId: '',
    appletProjectId: 'gen-lang-client-0593895065',
    appletDatabaseId: 'ai-studio-exampractice-167a4d8d-8da3-45ce-b300-3ad6e635704c',
  })
  assert.equal(dbId, 'ai-studio-exampractice-167a4d8d-8da3-45ce-b300-3ad6e635704c')
})
