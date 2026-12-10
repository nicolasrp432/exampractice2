import { useEffect, useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ChevronUp, ChevronDown, RotateCcw, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'

// Baraja de forma determinista-suficiente (Fisher-Yates) evitando el orden correcto.
function shuffle(arr) {
  const a = arr.map((line, i) => ({ line, correct: i }))
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  // Si por azar quedó ordenado, empuja el primero al final.
  if (a.every((item, idx) => item.correct === idx) && a.length > 1) {
    a.push(a.shift())
  }
  return a
}

/* Reparte el código en tres: lo de antes, el trozo que se reordena y lo de
   después. Con pocas líneas se baraja todo, como siempre.

   POR QUÉ HAY VENTANA
   -------------------
   Estas fichas se mueven de una en una con flechas, así que colocar n líneas
   cuesta del orden de n² clics. Con las 4 frases de pseudocódigo que había
   antes daba igual; con el código de verdad no: la mediana de los 56 son 17
   líneas y `ft_split` tiene 56. Reordenar 56 fichas a golpe de flecha son
   cientos de clics, y nadie termina eso.

   La ventana empieza en la primera línea con sangría —o sea, dentro de la
   función, saltándose `#include` y la firma— y coge como mucho TOPE líneas.
   El resto no desaparece: se resume en una fila gris, para que se vea dónde
   encaja lo que se está ordenando. */
const TOPE = 12

/** Una llave sola no es una instrucción: no se baraja, estorba. */
const esLlaveSuelta = (l) => /^[{}]$/.test(l.trim())

export function repartir(todas) {
  // Las llaves sueltas salen del puzle entero, antes de nada: colocarlas no
  // enseña nada y en `ft_split` se comían 2 de las 12 fichas.
  const lineas = todas.filter((l) => !esLlaveSuelta(l))
  if (lineas.length <= TOPE + 2) return { antes: [], ventana: lineas, despues: [], total: lineas.length }
  const primeraDentro = lineas.findIndex((l) => /^\s/.test(l))
  const inicio = primeraDentro < 0 ? 0 : primeraDentro
  const fin = Math.min(lineas.length, inicio + TOPE)
  return {
    antes: lineas.slice(0, inicio),
    ventana: lineas.slice(inicio, fin),
    despues: lineas.slice(fin),
    total: lineas.length,
  }
}

function Contexto({ lineas, donde }) {
  if (!lineas.length) return null
  const vecina = (donde === 'antes' ? lineas[lineas.length - 1] : lineas[0]).trim()
  return (
    <p className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] text-zinc-500">
      {lineas.length} {lineas.length === 1 ? 'línea' : 'líneas'} {donde}, ya en su sitio
      {vecina && (
        <>
          {' · '}
          <code className="font-mono text-zinc-400">{vecina}</code>
        </>
      )}
    </p>
  )
}

/**
 * Problema de Parsons: el usuario reordena las líneas barajadas hasta
 * reconstruir el orden correcto. Valida y resalta líneas fuera de sitio.
 */
export default function ParsonsBlock({ lineas = [], onSolved }) {
  const { antes, ventana, despues, total } = useMemo(() => repartir(lineas), [lineas])
  const [items, setItems] = useState(() => shuffle(ventana))
  const [checked, setChecked] = useState(false)

  // Al cambiar de ejercicio sin desmontar, `useState` se quedaba con las
  // fichas del anterior: se reordenaba el código de otro programa.
  useEffect(() => {
    setItems(shuffle(ventana))
    setChecked(false)
  }, [ventana])

  const reshuffle = useCallback(() => {
    setItems(shuffle(ventana))
    setChecked(false)
  }, [ventana])

  const move = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= items.length) return
    const next = items.slice()
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setItems(next)
    setChecked(false)
  }

  const solved = useMemo(() => items.every((item, idx) => item.correct === idx), [items])

  const handleCheck = () => {
    setChecked(true)
    if (solved) onSolved?.()
  }

  if (!lineas.length) {
    return (
      <p className="text-sm text-zinc-400 text-center py-6">
        Este ejercicio aún no tiene líneas para reconstruir.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-[11px] text-zinc-500">
        Ordena <strong className="text-zinc-700">{ventana.length}</strong>
        {ventana.length === total ? ' instrucciones' : ` de las ${total} instrucciones`} de la
        solución. Las llaves sueltas no entran: colocarlas no enseña nada.
      </p>
      <Contexto lineas={antes} donde="antes" />
      <div className="space-y-1.5">
        {items.map((item, idx) => {
          const wrong = checked && item.correct !== idx
          const right = checked && item.correct === idx
          return (
            <motion.div
              key={item.correct}
              layout
              transition={{ duration: 0.2 }}
              className={clsx(
                'flex items-center gap-2 rounded-lg border px-2 py-1.5',
                right
                  ? 'border-emerald-300 bg-emerald-50'
                  : wrong
                  ? 'border-red-300 bg-red-50'
                  : 'border-zinc-200 bg-white'
              )}
            >
              <div className="flex flex-col">
                <button
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className={clsx('text-zinc-400 hover:text-zinc-700', idx === 0 && 'opacity-20')}
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  className={clsx(
                    'text-zinc-400 hover:text-zinc-700',
                    idx === items.length - 1 && 'opacity-20'
                  )}
                >
                  <ChevronDown size={14} />
                </button>
              </div>
              <span className="text-[10px] font-mono text-zinc-300 w-5 text-right shrink-0">
                {idx}
              </span>
              <code className="flex-1 font-mono text-xs text-zinc-800 whitespace-pre-wrap break-all">
                {item.line}
              </code>
            </motion.div>
          )
        })}
      </div>
      <Contexto lineas={despues} donde="después" />

      <div className="flex items-center gap-2">
        <button onClick={handleCheck} className="btn-primary">
          <CheckCircle2 size={14} /> Comprobar orden
        </button>
        <button onClick={reshuffle} className="btn-secondary">
          <RotateCcw size={14} /> Rebarajar
        </button>
        {checked && (
          <span
            className={clsx(
              'text-sm font-semibold',
              solved ? 'text-emerald-600' : 'text-red-500'
            )}
          >
            {solved ? '¡Orden correcto! 🎉' : 'Aún hay líneas fuera de sitio'}
          </span>
        )}
      </div>
    </div>
  )
}
