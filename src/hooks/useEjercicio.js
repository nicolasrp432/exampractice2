import { useEffect, useState } from 'react'
import { cargarEjercicio, cargarEjercicios } from '@/data/cargarEjercicio'

/* Carga diferida con la guarda que siempre falta: si el id cambia antes de
   que resuelva la petición anterior, la vieja se descarta. Sin eso, navegar
   rápido entre ejercicios deja en pantalla el que se pidió primero. */

export function useEjercicio(id) {
  const [estado, setEstado] = useState({ ejercicio: null, cargando: Boolean(id) })

  useEffect(() => {
    if (!id) {
      setEstado({ ejercicio: null, cargando: false })
      return undefined
    }
    let vigente = true
    setEstado((e) => ({ ejercicio: e.ejercicio, cargando: true }))
    cargarEjercicio(id).then((ejercicio) => {
      if (vigente) setEstado({ ejercicio, cargando: false })
    })
    return () => { vigente = false }
  }, [id])

  return estado
}

export function useEjercicios(ids) {
  const clave = (ids || []).join(',')
  const [estado, setEstado] = useState({ ejercicios: [], cargando: clave.length > 0 })

  useEffect(() => {
    if (!clave) {
      setEstado({ ejercicios: [], cargando: false })
      return undefined
    }
    let vigente = true
    setEstado((e) => ({ ejercicios: e.ejercicios, cargando: true }))
    cargarEjercicios(clave.split(',')).then((ejercicios) => {
      if (vigente) setEstado({ ejercicios: ejercicios.filter(Boolean), cargando: false })
    })
    return () => { vigente = false }
  }, [clave])

  return estado
}
