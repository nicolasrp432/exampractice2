import { COCINA_SCENES } from './cocinaScenes.js'

const DIORAMA_LABELS = {
  ft_swap: 'El Sapo Mago',
  ...Object.fromEntries(
    Object.values(COCINA_SCENES).map((sc) => [sc.id, sc.character || sc.title])
  ),
}

/** IDs de todos los ejercicios con Diorama 3D Real (Blender GLB + Three.js PBR). */
export const REAL_DIORAMA_IDS = ['ft_swap', ...Object.keys(COCINA_SCENES)]

const REAL_DIORAMA_SET = new Set(REAL_DIORAMA_IDS)

/** Comprueba si el ejercicio tiene escena 3D real esculpida en Blender + Three.js PBR. */
export function hasRealDiorama(id) {
  return Boolean(id && REAL_DIORAMA_SET.has(id))
}

/** Devuelve el nombre del personaje protagonista del diorama 3D real. */
export function getDioramaLabel(id) {
  return DIORAMA_LABELS[id] || null
}
