import {
  FUNDAMENTOS_MODULOS,
  TODAS_LAS_LECCIONES_IDS,
  moduloDeLeccion,
  vecinosFundamento,
} from './curso.js'
import { fundamentosParte0 } from './lecciones_parte0.js'
import { fundamentosParte1 } from './lecciones_parte1.js'
import { fundamentosParte2 } from './lecciones_parte2.js'

export const FUNDAMENTOS_LECCIONES = {
  ...fundamentosParte0,
  ...fundamentosParte1,
  ...fundamentosParte2,
}

export function leccionFundamentoDe(id) {
  return FUNDAMENTOS_LECCIONES[id] || FUNDAMENTOS_LECCIONES[TODAS_LAS_LECCIONES_IDS[0]]
}

export const todasLasLeccionesFundamentos = TODAS_LAS_LECCIONES_IDS.map(
  (id) => FUNDAMENTOS_LECCIONES[id]
).filter(Boolean)

export {
  FUNDAMENTOS_MODULOS,
  TODAS_LAS_LECCIONES_IDS,
  moduloDeLeccion,
  vecinosFundamento,
}
