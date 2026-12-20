import { useState, useEffect, useId, useMemo, lazy, Suspense } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft, ChevronRight, Play, ClipboardList,
  Gamepad2, Microscope, Shuffle, Trophy, Trash2, Copy, Check, Brain,
  Swords, Sparkles, Code2, Zap, BookOpen,
} from 'lucide-react'
import clsx from 'clsx'
import { anteriorDe, siguienteDe } from '@/data/vecinos'
import { useEjercicio } from '@/hooks/useEjercicio'
import { argumentosDe } from '@/utils/argumentosDe'
import { queRecibe, cuantosParametros } from '@/utils/queRecibe'
import { useProgressStore } from '@/store/progressStore'
import { useUserVariants } from '@/hooks/useUserVariants'
import LevelBadge from '@/components/layout/LevelBadge'
import SubjectViewer from '@/components/exercise/SubjectViewer'
import StoryCard from '@/components/exercise/StoryCard'
import CodeViewer from '@/components/exercise/CodeViewer'
import TrapsList from '@/components/exercise/TrapsList'
import ImageGenerator from '@/components/exercise/ImageGenerator'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import CampayoMethodCard from '@/components/exercise/CampayoMethodCard'
import RecorridoOficial from '@/components/trace/RecorridoOficial'
import InputPlayground from '@/components/simulator/InputPlayground'
import GdbStepper from '@/components/gdb/GdbStepper'
import DebugLab from '@/components/gdb/DebugLab'
import { cargarRecorrido, aPasos } from '@/utils/recorridoOficial'
// El Dojo es lo único de esta página donde el alumno ESCRIBE, así que es lo
// único que necesita Monaco. Importado de forma normal metía sus 2,2 MB en la
// carga de cualquier ejercicio —también en móvil, también si nunca se abre la
// pestaña—: medido sobre el build, era más de la mitad de los 4 MB que
// costaba abrir un ejercicio.
const DojoLadder = lazy(() => import('@/components/dojo/DojoLadder'))
import AlgorithmThinkingGuide from '@/components/exercise/AlgorithmThinkingGuide'
import TranslationUnit from '@/components/practice/TranslationUnit'
import AnkiFlashcardStudio from '@/components/flashcards/AnkiFlashcardStudio'
import TabStrip, { panelDePestana } from '@/components/common/TabStrip'
import Plegable from '@/components/common/Plegable'
import VideoIntroPlayer from '@/components/common/VideoIntroPlayer'

// ─── Tabs config ──────────────────────────────────────────────────────────────
// El orden es el del trabajo real sobre un ejercicio de examen: leerlo,
// entenderlo, escribirlo, ejecutarlo, comprobarlo y guardarlo en la cabeza.
// Antes iba `subject, lógica, flashcards, main, mnemotecnia, dojo…`, que
// metía el repaso en medio de la escritura.
//
// Los nombres son cortos a propósito: la tira enseña los diez, y
// «Lo que compila gcc» ocupaba el triple que `main.c` para decir lo mismo
// con menos precisión.
const TABS = [
  { id: 'logica',    icono: Sparkles,      label: 'Animación'   },
  { id: 'subject',   icono: ClipboardList, label: 'Subject'     },
  { id: 'mainlab',   icono: Code2,         label: 'main.c'      },
  { id: 'dojo',      icono: Swords,        label: 'Dojo'        },
  { id: 'gdb',       icono: Microscope,    label: 'GDB'         },
  { id: 'simulador', icono: Gamepad2,      label: 'Simulador'   },
  { id: 'pruebate',  icono: Trophy,        label: 'Pruébate'    },
  { id: 'variantes', icono: Shuffle,       label: 'Soluciones'  },
  { id: 'flashcards',icono: Zap,           label: 'Tarjetas'    },
  { id: 'historia',  icono: Brain,         label: 'Mnemotecnia' },
]

/* ─────────────────────────────────────────────────────────────────────────
   DIEZ PUERTAS IGUALES NO SON UN MAPA

   Medido sobre el panel real (`[role="tabpanel"]`, que hasta hoy no existía:
   el script anterior media la página entera y daba 8/8 en todo), con siete
   ejercicios:

     pestaña        letras  alto    dibujo
     Subject          1001   718     0/7
     Lógica           2925  1736     7/7
     main.c           1239   543     0/7
     Dojo              911  1224     0/7
     GDB              1655   758     0/7
     Simulador        1821  1651     7/7
     Pruébate         1670  1305     0/7
     Soluciones        868   732     0/7
     Tarjetas         1463   806     0/7
     Mnemotecnia      1728   898     0/7

   15.281 letras por ejercicio repartidas en diez pastillas del mismo tamaño,
   el mismo color y el mismo peso. Ocho de las diez son texto puro. La tira no
   dice qué viene antes ni para qué sirve cada una: el alumno que acaba de
   abrir `rot_13` tiene que elegir entre «Dojo», «GDB» y «Pruébate» sin saber
   en qué se diferencian.

   Lo que hace falta no es menos contenido —cada pestaña hace algo distinto y
   de verdad—, es ORDEN. Las diez caen en cuatro intenciones, y son las cuatro
   fases por las que pasa quien prepara un examen:

     entender → ejecutar → practicar → memorizar

   Así la tira de arriba son cuatro decisiones, no diez, y la de abajo nunca
   pasa de tres. Y `activeTab` sigue siendo la única fuente de verdad: el
   grupo abierto se DEDUCE de la pestaña, así que el localStorage, los enlaces
   y el estado que ya había siguen funcionando sin tocarlos.
   ───────────────────────────────────────────────────────────────────────── */
const RECORRIDO = [
  { id: 'entender',  icono: BookOpen, label: 'Entender',  tabs: ['logica', 'subject'] },
  { id: 'ejecutar',  icono: Play,     label: 'Ejecutar',  tabs: ['mainlab', 'simulador', 'gdb'] },
  { id: 'practicar', icono: Swords,   label: 'Practicar', tabs: ['dojo', 'pruebate', 'variantes'] },
  { id: 'memorizar', icono: Brain,    label: 'Memorizar', tabs: ['flashcards', 'historia'] },
]

/** Toda pestaña vive en exactamente un paso; si alguna se queda fuera, falla. */
const PASO_DE_TAB = Object.fromEntries(
  RECORRIDO.flatMap((g) => g.tabs.map((t) => [t, g.id]))
)

/* Las pestañas de cada paso, calculadas una sola vez. El orden lo manda
   RECORRIDO, no TABS: dentro de «Ejecutar» se ve el programa montado, luego
   se mira correr narrado y solo después se depura a mano. Filtrar TABS lo
   habría dejado en main.c → GDB → Simulador, que es el orden alfabético de
   otra lista, no el de aprender. */
const TABS_DEL_PASO = Object.fromEntries(
  RECORRIDO.map((g) => [g.id, g.tabs.map((id) => TABS.find((t) => t.id === id))])
)

const STATUS_CONFIG = {
  dominado:    { label: 'Dominado',    bg: 'bg-green-100',  text: 'text-green-700',  border: 'border-green-200'  },
  practicando: { label: 'Practicando', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  estudiando:  { label: 'Estudiando',  bg: 'bg-blue-100',   text: 'text-blue-700',   border: 'border-blue-200'   },
  no_iniciado: { label: 'Sin iniciar', bg: 'bg-zinc-100',   text: 'text-zinc-500',   border: 'border-zinc-200'   },
}

const parametrosDeFuncion = (ejercicio) => {
  const n = cuantosParametros(queRecibe(ejercicio))
  return n === 0 ? 'ninguno' : `${n} ${n === 1 ? 'parámetro' : 'parámetros'}`
}

// ─── Sub-componentes de tabs ──────────────────────────────────────────────────

function TabSubject({ exercise }) {
  // Subject toggle: si el ejercicio expone subjectAlternativo, ofrecemos
  // alternar entre la variante didáctica y la del examen real.
  const [variant, setVariant] = useState('default')   // 'default' | 'alternativo' | 'real'
  const hasAlt  = Boolean(exercise.subjectAlternativo)
  const hasReal = Boolean(exercise.subjectReal)
  const showSwitch = hasAlt || hasReal

  const subjectToShow =
    variant === 'alternativo' ? exercise.subjectAlternativo :
    variant === 'real'        ? exercise.subjectReal :
                                exercise.subject

  return (
    <div className="space-y-4">
      {showSwitch && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500 font-semibold uppercase tracking-wide mr-1">Subject</span>
          <button
            onClick={() => setVariant('default')}
            className={`px-2.5 py-1 rounded-md border ${
              variant === 'default'
                ? 'bg-zinc-900 text-white border-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            Explicado
          </button>
          {hasReal && (
            <button
              onClick={() => setVariant('real')}
              className={`px-2.5 py-1 rounded-md border ${
                variant === 'real'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
              }`}
              title="El enunciado tal cual lo da el examen (repo rank02, sub.txt)"
            >
              Como en el examen
            </button>
          )}
          {hasAlt && (
            <button
              onClick={() => setVariant('alternativo')}
              className={`px-2.5 py-1 rounded-md border ${
                variant === 'alternativo'
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50'
              }`}
              title="Subject didáctico anterior, conservado como variante"
            >
              Didáctico
            </button>
          )}
        </div>
      )}
      <SubjectViewer
        exercise={exercise}
        exerciseId={exercise.id}
        subject={subjectToShow}
        subjectEs={exercise.subjectEs}
        funcionesPermitidas={exercise.funcionesPermitidas}
        archivosEsperados={exercise.archivosEsperados}
      />
      <div className="card p-4 space-y-2">
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Las 5 preguntas clave</p>
        {[
          ['¿Main o función?',  exercise.tipoEntrega === 'programa' ? 'main() — programa completo' : 'función — sin main'],
          // Escrito a mano decía `argc = 2` para TODOS los programas, y es
          // falso en 11 de los 28: `do_op` recibe tres, `inter` dos,
          // `fizzbuzz` ninguno. Es justo el fallo de «está bien hecho y no
          // funciona»: con la guarda `if (argc != 2)` copiada de la ficha,
          // el programa rechaza la única forma correcta de llamarlo.
          // Para una función decía «recibe parámetros de función», que es
          // contestar «sí» a «¿cuántos?». El número sale del prototipo.
          ['¿Cuántos args?',    exercise.tipoEntrega === 'programa'
            ? argumentosDe(exercise).texto
            : parametrosDeFuncion(exercise)],
          // Decia el nombre del fichero: la ficha de `ft_strlen` contestaba
          // «ft_strlen» a «¿que recibe?». Ahora sale del prototipo que el
          // propio subject obliga a copiar, o de los argumentos de verdad.
          ['¿Qué recibe?',      queRecibe(exercise)],
          ['¿Qué transforma?',  exercise.descripcion?.split('.')[0] ?? '—'],
          ['¿Trampa especial?', exercise.trampas?.[0]?.titulo ?? 'Ver la pestaña Soluciones'],
        ].map(([q, a]) => (
          <div key={q} className="flex gap-2 text-sm">
            <span className="text-zinc-300 shrink-0">→</span>
            <span className="font-medium text-zinc-500 w-36 shrink-0 text-xs">{q}</span>
            <span className="text-zinc-800 text-xs">{a}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// El laboratorio 3D que vivía aquí se fue; quedó su `<div>` vacío pintando una
// tarjeta blanca de 90 px al final de la pestaña. El recorrido visual de verdad
// está en «Ver ejecución paso a paso», sobre el código del alumno.
function TabLogicaVisual({ exercise }) {
  return <AlgorithmThinkingGuide exercise={exercise} />
}

/* LA MITAD DE ESTA PESTAÑA ERA UN GENERADOR DE IMÁGENES VACÍO

   Medido: 1.728 letras y 898 px, de los cuales el 60 % lo ocupaba un panel
   que decía «Sin imagen generada aún» con cinco estilos, cuatro proporciones
   y un prompt editable. Lo que el alumno viene a leer —la habitación del
   palacio, las anclas, los ejercicios hermanos— iba apretado en la mitad
   izquierda.

   El generador no se va: puede valer, y guarda la imagen por ejercicio. Pero
   deja de ser lo primero. El contenido de memoria ocupa el ancho entero y la
   imagen es un desplegable, cerrado mientras no haya una ya guardada. */
function TabHistoria({ exercise }) {
  const [activeMnemonicView, setActiveMnemonicView] = useState('palacio') // 'palacio' | 'campayo'
  const yaHayImagen = Boolean(
    typeof localStorage !== 'undefined' && localStorage.getItem(`42prep-img-${exercise?.id}`)
  )

  return (
    <div className="space-y-6">
      {/* Sub-selector de Mnemotecnia */}
      <div className="flex items-center gap-2 p-1 bg-zinc-100/80 rounded-xl w-fit border border-zinc-200 text-xs">
        <button
          onClick={() => setActiveMnemonicView('palacio')}
          className={clsx(
            'px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5',
            activeMnemonicView === 'palacio'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          )}
        >
          <span>🏰</span>
          {/* Ya no se llama «& Nano Banana»: el generador dejó de ser la
              mitad de la pestaña, así que no manda en el nombre. */}
          <span>Palacio de la Memoria</span>
        </button>
        <button
          onClick={() => setActiveMnemonicView('campayo')}
          className={clsx(
            'px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5',
            activeMnemonicView === 'campayo'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          )}
        >
          <span>🧠</span>
          <span>Método Ramón Campayo (5 Pasos)</span>
        </button>
      </div>

      {activeMnemonicView === 'palacio' ? (
        <div className="space-y-4">
          <StoryCard exerciseId={exercise.id} palacio={exercise.palacio} relacionados={exercise.relacionados} />
          <Plegable
            titulo="Personalizar o regenerar imagen (Nano Banana)"
            icono={Sparkles}
            tono="fuerte"
            inicial={yaHayImagen}
          >
            <ImageGenerator exercise={exercise} />
          </Plegable>
        </div>
      ) : (
        <CampayoMethodCard exercise={exercise} />
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   QUÉ HABÍA AQUÍ Y POR QUÉ SE FUE
   -------------------------------
   Una «Animación Interactiva de la Lógica» que traía la lógica escrita a mano
   para tres ejercicios —`first_word`, `epur_str`, `expand_str`— y, para los
   otros 53, caía en una animación genérica: copiar `"  hello   world  "`
   carácter a carácter diciendo «Procesando str[0] = ' '. Avanzamos.». Medido
   ejecutando su generador: `ft_atoi`, `sort_list` y `print_bits` devolvían los
   mismos 19 pasos idénticos. Bajo un título que prometía la lógica DE ESE
   ejercicio.

   Eso no es una animación incompleta, es una respuesta equivocada con pinta de
   autoridad: el alumno que ve «copiar hello world» en `print_bits` no tiene
   cómo saber que le están enseñando otra cosa.

   En su lugar va el recorrido de la solución oficial, que no se escribe: se
   compila y se ejecuta. Son los 56, con los valores que de verdad toma ese
   código, y cada paso lleva su frase derivada de la propia traza.
   ──────────────────────────────────────────────────────────────────────────── */
function TabSimulador({ exercise }) {
  return (
    <div className="space-y-6">
      <RecorridoOficial exercise={exercise} auto />

      <div className="h-px bg-zinc-200" />

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🎮</span>
          <h3 className="font-bold text-sm text-zinc-800">Simulador de Entradas Moulinette</h3>
        </div>
        <InputPlayground exerciseId={exercise.id} tests={exercise.tests} />
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   La pestaña de depuración del ejercicio.

   QUÉ HABÍA Y POR QUÉ NO BASTABA
   ------------------------------
   Un reproductor de una traza escrita a mano. El alumno veía pasos
   precalculados y leía un tutorial de gdb aparte: nunca ponía un breakpoint,
   nunca escribía `print`, nunca se equivocaba y lo descubría. Pediste
   «desarrollar el debug de los ejercicios PARA APRENDER A USARLO», y mirar no
   es usar.

   QUÉ HAY AHORA
   ------------
   El laboratorio que ya existía en /practicar, aquí, sobre la traza REAL de la
   solución oficial de este ejercicio —la misma que graba el generador
   compilando y ejecutando el código de verdad—. Se escriben comandos de gdb y
   responden como gdb: `break 12`, `next`, `print i`, `info locals`, `bt`.

   Y existe antes de escribir una línea: el alumno que abre un ejercicio que no
   sabe hacer puede depurar la solución para entender por qué funciona. Con su
   propio código, el mismo laboratorio está en /practicar.

   LA SESIÓN COMENTADA NO SE TIRA
   ------------------------------
   Sigue a un clic, como segunda vista. Son dos cosas distintas: una explica
   con palabras lo que pasa en cada paso, la otra te deja equivocarte. Quitar
   la primera para meter la segunda habría sido cambiar un hueco por otro.
   ──────────────────────────────────────────────────────────────────────────── */
function TabGDB({ exercise }) {
  const [vista, setVista] = useState('lab')
  const [datos, setDatos] = useState(null)
  const [estado, setEstado] = useState('cargando')

  useEffect(() => {
    let vivo = true
    setEstado('cargando')
    cargarRecorrido(exercise.id).then((d) => {
      if (!vivo) return
      setDatos(d)
      setEstado(d ? 'listo' : 'nada')
    })
    return () => { vivo = false }
  }, [exercise.id])

  const pasos = useMemo(() => (datos ? aPasos(datos) : []), [datos])
  const entrada = datos?.args?.length
    ? datos.args.map((a) => (a === '' ? '""' : a)).join(' ')
    : 'sin argumentos'

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-lg border border-line bg-sunk p-0.5">
          {[
            ['lab', 'Depurar tú', 'Comandos de gdb de verdad sobre la traza real'],
            ['comentada', 'Sesión comentada', 'Los mismos pasos, explicados con palabras'],
          ].map(([id, label, ayuda]) => (
            <button
              key={id}
              type="button"
              onClick={() => setVista(id)}
              title={ayuda}
              className={clsx(
                'rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors',
                vista === id ? 'bg-surface text-ink shadow-sm' : 'text-ink-faint hover:text-ink-soft'
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {vista === 'lab' && estado === 'listo' && (
          <code
            className="rounded-md border border-line bg-sunk px-1.5 py-0.5 text-[11px] text-ink-soft"
            style={{ fontVariantLigatures: 'none' }}
          >
            ./{exercise.id} {entrada}
          </code>
        )}
      </div>

      {vista === 'comentada' ? (
        <GdbStepper
          exercise={exercise}
          steps={exercise.gdbSteps}
          caminos={exercise.gdbCaminos}
          title={`GDB — ${exercise.nombre}`}
          exerciseConceptos={exercise.conceptos || []}
        />
      ) : estado === 'cargando' ? (
        <div className="rounded-xl border border-line bg-surface p-5 text-center text-[13px] text-ink-soft">
          Cargando la traza real de la solución…
        </div>
      ) : (
        <>
          <DebugLab
            code={datos?.fuente || ''}
            steps={pasos}
            file={`${exercise.id}.c`}
            vacio="Este ejercicio todavía no tiene traza grabada. En «Sesión comentada» tienes los pasos explicados, y en /practicar puedes depurar tu propio código."
          />
          {estado === 'listo' && (
            <p className="text-[11px] leading-relaxed text-ink-faint">
              Es la solución oficial ejecutada de verdad. Las direcciones van
              anonimizadas (<code>0xa1</code>, <code>0xa2</code>…): la real cambia en
              cada ejecución y de un puntero aquí solo importa si es el mismo que
              otro o no.
            </p>
          )}
        </>
      )}
    </div>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handle = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button
      onClick={handle}
      title="Copiar código al portapapeles"
      className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-700 px-2 py-1 rounded-lg hover:bg-zinc-100 transition-colors"
    >
      {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  )
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

function TabVariantes({ exercise }) {
  const [selected, setSelected] = useState(0)
  const versiones = exercise.versiones ?? []
  const { variants, deleteVariant } = useUserVariants(exercise.id)

  if (!versiones.length && !variants.length) return <EmptyTab label="variantes" />

  const version = versiones[selected] ?? null

  return (
    <div className="space-y-6">
      {/* ── Versiones predefinidas ── */}
      {versiones.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Versiones del ejercicio</p>

          {/* Selector */}
          <div className="flex gap-2 flex-wrap">
            {versiones.map((v, i) => (
              <button key={v.id} onClick={() => setSelected(i)}
                className={clsx('px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors',
                  i === selected ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                )}
              >
                {v.nombre}
                {v.recomendada && <span className="ml-1.5 text-xs text-green-400">★</span>}
                {v.origen === 'rank02' && (
                  <span
                    className={clsx(
                      'ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wide',
                      i === selected ? 'bg-blue-400 text-white' : 'bg-blue-100 text-blue-700'
                    )}
                    title="Solución literal del repo rank02"
                  >
                    rank02
                  </span>
                )}
              </button>
            ))}
          </div>

          {version && (
            <>
              {/* Info de la versión */}
              <div className={clsx('p-3 rounded-lg border text-sm',
                version.recomendada ? 'bg-green-50 border-green-200 text-green-800' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
              )}>
                {version.recomendada && <span className="font-semibold">✓ Recomendada para el examen · </span>}
                {version.descripcion}
              </div>

              {/* Código */}
              <CodeViewer
                codigo={version.codigo}
                titulo={exercise.archivosEsperados?.[0] ?? 'solution.c'}
              />
            </>
          )}
        </div>
      )}

      {/* ── Mis variantes guardadas ── */}
      {variants.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Mis variantes guardadas</p>
            <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full font-semibold">
              {variants.length}
            </span>
          </div>

          {variants.map(v => (
            <div key={v.id} className="rounded-xl border border-blue-200 bg-blue-50/50 overflow-hidden">
              <div className="flex items-start justify-between px-4 py-3 gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-blue-900">{v.nombre}</p>
                  {v.descripcion && (
                    <p className="text-xs text-blue-600 mt-0.5">{v.descripcion}</p>
                  )}
                  <p className="text-xs text-zinc-400 mt-0.5">{formatDate(v.fechaGuardado)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <CopyButton text={v.codigo} />
                  <button
                    onClick={() => deleteVariant(v.id)}
                    title="Eliminar variante"
                    className="text-zinc-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <CodeViewer codigo={v.codigo} titulo="mi_variante.c" />
            </div>
          ))}
        </div>
      )}

      {/* Hint when no user variants yet */}
      {variants.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-5 text-center">
          <p className="text-xs text-zinc-400">
            Guarda tu propia solución desde el editor con el botón <strong>💾 Guardar variante</strong>
          </p>
        </div>
      )}
    </div>
  )
}

function TabPruebate({ exercise, navigate }) {
  const tests = exercise.tests ?? []

  return (
    <div className="space-y-4">
      {/* Active recall */}
      <div className="card p-5 text-center space-y-3">
        <p className="text-3xl">🧠</p>
        <p className="font-semibold text-zinc-800">Protocolo Active Recall</p>
        <p className="text-sm text-zinc-500">
          Sin mirar el código, intenta escribir la solución de memoria. Solo con las anclas que recuerdas.
        </p>
        <Link to={`/practicar/${exercise.id}`} className="btn-primary mx-auto w-fit">
          <Play size={14} /> Abrir editor + Moulinette
        </Link>
      </div>

      {/* Tests preview */}
      {tests.length > 0 && (
        <div className="card divide-y divide-zinc-100">
          <p className="px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wide">
            Tests de la Moulinette ({tests.length})
          </p>
          {tests.map(t => (
            <div key={t.id} className="px-4 py-3 flex items-start gap-3">
              <span className={clsx('mt-0.5 text-xs px-1.5 py-0.5 rounded font-mono shrink-0',
                t.tipo === 'edge' ? 'bg-orange-50 text-orange-700' : 'bg-zinc-100 text-zinc-500'
              )}>
                {t.tipo}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-zinc-700">{t.descripcion}</p>
                <p className="text-xs font-mono text-zinc-400 mt-0.5">
                  {t.entrada.length ? `→ args: ${JSON.stringify(t.entrada)}` : '→ sin argumentos'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {exercise.trampas?.length > 0 && <TrapsList trampas={exercise.trampas} />}
    </div>
  )
}

function EmptyTab({ label }) {
  return (
    <div className="py-16 text-center text-zinc-400">
      <p className="text-4xl mb-3">🚧</p>
      <p className="text-sm">Los datos de {label} se añadirán próximamente</p>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────
const STORAGE_KEY = 'ex-last-tab'

export default function ExerciseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  // El ejercicio se baja solo: su módulo son unos 9 KB. Antes esta página
  // importaba el barril, que trae los 56 de forma estática —504 KB— para
  // enseñar uno. Los vecinos salen del catálogo: de ellos solo se usa el `id`.
  const { ejercicio: exercise, cargando } = useEjercicio(id)
  const prev = anteriorDe(id)
  const next = siguienteDe(id)

  const progreso = useProgressStore(s => s.ejercicios[id])
  const marcarEstado = useProgressStore(s => s.marcarEstado)

  // Raíz de identificadores compartida por la tira y su panel: sin esto el
  // `aria-controls` de cada pestaña no apunta a nada.
  const uidTabs = useId().replace(/:/g, '')

  const [activeTab, setActiveTab] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY))?.[id] ?? 'logica' }
    catch { return 'logica' }
  })

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, [id]: activeTab }))
    } catch {}
  }, [id, activeTab])

  // Marcar como "estudiando" al abrir por primera vez
  useEffect(() => {
    if (progreso?.estado === 'no_iniciado') marcarEstado(id, 'estudiando')
  }, [id])

  if (cargando) {
    return (
      <div className="p-8 text-center text-sm text-ink-soft">
        <p className="animate-pulse">Cargando el ejercicio…</p>
      </div>
    )
  }

  if (!exercise) {
    return (
      <div className="p-8 text-center">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-lg font-semibold text-zinc-800">Ejercicio no encontrado</p>
        <p className="text-zinc-400 text-sm mt-1">ID: <span className="font-mono">{id}</span></p>
        <Link to="/" className="btn-primary mt-4 inline-flex">← Volver al inicio</Link>
      </div>
    )
  }

  const estado = progreso?.estado ?? 'no_iniciado'
  const statusCfg = STATUS_CONFIG[estado] ?? STATUS_CONFIG.no_iniciado

  // El paso abierto se deduce de la pestaña, nunca se guarda aparte: dos
  // estados para una sola cosa es cómo se desincronizan las interfaces.
  // Sin `useMemo`: esto va DESPUÉS de los `return` de carga y de «no existe»,
  // y un hook detrás de un return temprano es el error #310 de React. La
  // lista ya está calculada arriba, así que aquí no hay nada que memorizar.
  const pasoActivo = PASO_DE_TAB[activeTab] ?? RECORRIDO[0].id
  const tabsDelPaso = TABS_DEL_PASO[pasoActivo]

  const tabContent = {
    subject:    <TabSubject exercise={exercise} />,
    logica:     <TabLogicaVisual exercise={exercise} />,
    flashcards: <AnkiFlashcardStudio initialExerciseId={exercise.id} />,
    mainlab: (
      <TranslationUnit
        exercise={exercise}
        code={exercise.versiones?.[0]?.codigo || ''}
        args={exercise.tests?.[0]?.entrada || []}
        defaultOpen
      />
    ),
    historia:   <TabHistoria exercise={exercise} />,
    dojo: (
      <Suspense fallback={<p className="p-8 text-center text-sm text-ink-soft">Preparando el editor…</p>}>
        <DojoLadder exercise={exercise} />
      </Suspense>
    ),
    simulador: <TabSimulador exercise={exercise} />,
    gdb:       <TabGDB exercise={exercise} />,
    variantes: <TabVariantes exercise={exercise} />,
    pruebate:  <TabPruebate exercise={exercise} navigate={navigate} />,
  }

  /* `max-w-5xl` y no `4xl`. Medido contra la referencia que diste
     (byte-sized-algorithms): su lienzo mide 640x672 en TODAS sus lecciones
     —fijo— y su página mide 1000 px exactos, o sea que nunca hace scroll. El
     nuestro se quedaba en 452 px porque la ficha se cortaba en 896 px
     mientras al lado de la barra lateral había unos 960 disponibles. Con el
     ancho real el escenario sube a 505-534 px y su cuota del 10 % al 18 %
     según el ejercicio.

     Comprobado antes de quedármelo: en las diez pestañas, seis ejercicios y
     dos anchos de pantalla (1400 y 1280), CERO elementos se salen del panel
     sin un contenedor que los recorte. Lo que parecía desbordar son bloques
     de código dentro de su propio scroll horizontal. */
  return (
    <div className="max-w-6xl w-full min-w-0 mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 overflow-x-hidden">

      {/* ── Header del ejercicio ── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
          <MnemonicAvatar
            exerciseId={exercise.id}
            emoji={exercise.palacio?.emoji || '✨'}
            alt={exercise.palacio?.personaje || exercise.nombre}
            size="md"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold text-zinc-900 font-mono">{exercise.nombre}</h1>
              <LevelBadge nivel={exercise.nivel} />
              <span className={clsx('badge border', statusCfg.bg, statusCfg.text, statusCfg.border)}>
                {statusCfg.label}
              </span>
            </div>
            {exercise.descripcion && (
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5 line-clamp-2 sm:truncate">{exercise.descripcion}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link to={prev ? `/ejercicio/${prev.id}` : '#'}
            className={clsx('btn-secondary px-2 py-2', !prev && 'opacity-30 pointer-events-none')}>
            <ChevronLeft size={16} />
          </Link>
          <Link to={next ? `/ejercicio/${next.id}` : '#'}
            className={clsx('btn-secondary px-2 py-2', !next && 'opacity-30 pointer-events-none')}>
            <ChevronRight size={16} />
          </Link>
          <Link to={`/practicar/${id}`} className="btn-primary">
            <Play size={14} /> Practicar
          </Link>
        </div>
      </div>

      {/* ── Reproductor de video explicativo al inicio del ejercicio ── */}
      <VideoIntroPlayer
        category="ejercicios"
        itemId={exercise.id}
        title={exercise.nombre}
        subtitle={`Explicación inicial en video antes de estudiar la animación y escribir ${exercise.nombre}.c.`}
      />

      {/* ── El recorrido, y dentro las pestañas de ese paso ──
          Antes: diez etiquetas, 1245 px de tira en 848 px de hueco, metidas en
          un `overflow-x-auto scrollbar-none`. Tres pestañas quedaban siempre
          fuera de la vista y cuáles dependía de dónde hubiera parado el
          scroll, que además no se veía. Después caben, pero diez puertas
          iguales siguen sin ser un mapa: ver el comentario de RECORRIDO. */}
      <div className="space-y-2">
        <TabStrip
          variante="ruta"
          modo="grupo"
          etiqueta="Fases del estudio"
          tabs={RECORRIDO}
          activa={pasoActivo}
          onChange={(gid) => {
            const g = RECORRIDO.find((x) => x.id === gid)
            if (g) setActiveTab(g.tabs[0])
          }}
        />
        <TabStrip uid={uidTabs} tabs={tabsDelPaso} activa={activeTab} onChange={setActiveTab} />
      </div>

      {/* ── Contenido del tab activo ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          {...panelDePestana(uidTabs, activeTab)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {tabContent[activeTab]}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
