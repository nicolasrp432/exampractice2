import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * Reproductor de secuencias paso a paso.
 *
 * POR QUÉ EXISTE
 * --------------
 * La misma lógica (índice actual, siguiente, anterior, reinicio, play/pausa,
 * velocidad, atajos de teclado) estaba reescrita al menos cuatro veces:
 * GdbStepper, LogicAnimator, useAnimationPlayer y varios visualizadores 3D.
 * Cada mejora había que hacerla cuatro veces y nunca quedaban iguales: unos
 * tenían atajos y otros no, unos reiniciaban al cambiar de datos y otros se
 * quedaban con un índice fuera de rango.
 *
 * Este hook es el único sitio donde vive esa lógica.
 *
 * @param {number} total          número de pasos de la secuencia
 * @param {object} [options]
 * @param {boolean} [options.loop=false]       volver al principio al acabar
 * @param {number}  [options.baseDelayMs=800]  duración de un paso a velocidad 1×
 * @param {boolean} [options.keyboard=true]    atajos ← → espacio Inicio Fin
 * @param {number}  [options.initialSpeed=1]
 * @param {number}  [options.inicio=0]         paso en el que abrir y al que
 *                                             vuelve «volver al principio»
 * @param {(i:number)=>void} [options.onStep]  aviso al cambiar de paso
 */
export function useStepPlayer(total, options = {}) {
  const {
    loop = false,
    baseDelayMs = 800,
    keyboard = true,
    initialSpeed = 1,
    inicio = 0,
    onStep = null,
  } = options

  const count = Math.max(0, Number(total) || 0)
  const last = Math.max(0, count - 1)
  // Una traza empieza en `main`, y `main` casi siempre tarda unos pasos en
  // tener algo que ensenar. Abrir ahi dejaba el escenario en blanco hasta que
  // el alumno avanzaba a mano. `inicio` no recorta nada: la barra sigue
  // llegando al paso 0 y el boton de atras tambien.
  const arranque = Math.min(Math.max(0, Number(inicio) || 0), last)

  const [index, setIndexRaw] = useState(arranque)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const onStepRef = useRef(onStep)
  onStepRef.current = onStep

  const setIndex = useCallback(
    (next) => {
      setIndexRaw((current) => {
        const value = typeof next === 'function' ? next(current) : next
        const clamped = Math.min(last, Math.max(0, Number(value) || 0))
        if (clamped !== current) onStepRef.current?.(clamped)
        return clamped
      })
    },
    [last]
  )

  // Si la secuencia cambia de longitud, no dejar el índice fuera de rango.
  // (Era un fallo real: al cambiar de camino de GDB se quedaba apuntando a un
  // paso inexistente y el panel se quedaba en blanco.)
  useEffect(() => {
    setIndexRaw((i) => Math.min(i, last))
  }, [last])

  // Al cambiar de secuencia, abrir donde toca.
  useEffect(() => {
    setIndexRaw(arranque)
  }, [arranque])

  const next = useCallback(() => {
    setIndexRaw((i) => (i >= last ? (loop ? 0 : last) : i + 1))
  }, [last, loop])

  const prev = useCallback(() => {
    setIndexRaw((i) => (i <= 0 ? (loop ? last : 0) : i - 1))
  }, [last, loop])

  const reset = useCallback(() => {
    setIndexRaw(arranque)
    setPlaying(false)
  }, [arranque])

  const toEnd = useCallback(() => setIndexRaw(last), [last])

  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (p) return false
      // Pulsar play al final reinicia en lugar de no hacer nada.
      setIndexRaw((i) => (i >= last ? arranque : i))
      return last > 0
    })
  }, [last, arranque])

  // Avance automático
  useEffect(() => {
    if (!playing || count === 0) return
    if (index >= last && !loop) {
      setPlaying(false)
      return
    }
    const delay = Math.max(60, baseDelayMs / (speed || 1))
    const timer = setTimeout(next, delay)
    return () => clearTimeout(timer)
  }, [playing, index, last, count, loop, speed, baseDelayMs, next])

  // Atajos de teclado. Se ignoran mientras se escribe en un campo o editor.
  useEffect(() => {
    if (!keyboard) return
    const isTyping = (el) =>
      !!el &&
      (el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.isContentEditable ||
        el.closest?.('.monaco-editor'))

    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      if (event.key === 'ArrowRight') { event.preventDefault(); next() }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); prev() }
      else if (event.key === 'Home') { event.preventDefault(); reset() }
      else if (event.key === 'End') { event.preventDefault(); toEnd() }
      else if (event.key === ' ') { event.preventDefault(); toggle() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [keyboard, next, prev, reset, toEnd, toggle])

  return useMemo(
    () => ({
      index,
      setIndex,
      total: count,
      isFirst: index <= 0,
      isLast: index >= last,
      progress: count > 1 ? index / last : 0,
      next,
      prev,
      reset,
      toEnd,
      playing,
      setPlaying,
      toggle,
      speed,
      setSpeed,
    }),
    [index, setIndex, count, last, next, prev, reset, toEnd, playing, toggle, speed]
  )
}

export default useStepPlayer
