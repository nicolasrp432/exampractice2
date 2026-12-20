import { useEffect, useState } from 'react'
import { cargarEjercicio, cargarEjercicios } from '@/data/cargarEjercicio'

/* Carga diferida con guarda de identidad: si `id` cambia (p. ej. al pulsar
   «Aleatorio» o «Siguiente ejercicio»), el estado anterior NO se entrega ni
   un solo frame al nuevo `id`; hasta que resuelva el nuevo ejercicio se
   devuelve `{ ejercicio: null, cargando: true }`. */

export function useEjercicio(id) {
  const [estado, setEstado] = useState({ id: null, ejercicio: null, cargando: Boolean(id) })

  useEffect(() => {
    if (!id) {
      setEstado({ id: null, ejercicio: null, cargando: false })
      return undefined
    }
    let vigente = true
    setEstado({ id, ejercicio: null, cargando: true })
    cargarEjercicio(id)
      .then((ejercicio) => {
        if (vigente) setEstado({ id, ejercicio, cargando: false })
      })
      .catch(() => {
        if (vigente) setEstado({ id, ejercicio: null, cargando: false })
      })
    return () => { vigente = false }
  }, [id])

  if (!id) return { ejercicio: null, cargando: false }
  if (estado.id !== id) return { ejercicio: null, cargando: true }
  return { ejercicio: estado.ejercicio, cargando: estado.cargando }
}

export function useEjercicios(ids) {
  const clave = (ids || []).join(',')
  const [estado, setEstado] = useState({ clave: '', ejercicios: [], cargando: clave.length > 0 })

  useEffect(() => {
    if (!clave) {
      setEstado({ clave: '', ejercicios: [], cargando: false })
      return undefined
    }
    let vigente = true
    setEstado((e) => ({ clave, ejercicios: e.clave === clave ? e.ejercicios : [], cargando: true }))
    cargarEjercicios(clave.split(','))
      .then((ejercicios) => {
        if (vigente) setEstado({ clave, ejercicios: ejercicios.filter(Boolean), cargando: false })
      })
      .catch(() => {
        if (vigente) setEstado({ clave, ejercicios: [], cargando: false })
      })
    return () => { vigente = false }
  }, [clave])

  if (!clave) return { ejercicios: [], cargando: false }
  if (estado.clave !== clave) return { ejercicios: [], cargando: true }
  return { ejercicios: estado.ejercicios, cargando: estado.cargando }
}
