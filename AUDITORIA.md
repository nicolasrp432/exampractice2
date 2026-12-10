# Auditoría profunda — 42 Exam Prep

Fecha: 2026-12-04 · 62.918 líneas · 56 ejercicios · bundle 3,45 MB (860 KB gzip)

Todo lo que sigue está **verificado ejecutando el código**, no leído por encima.
Cada hallazgo lleva la evidencia que lo demuestra.

---

## Resumen sin anestesia

El proyecto tiene una cantidad de trabajo enorme detrás y una base de contenido
valiosa. Pero ahora mismo tiene tres problemas que no son de pulido, son de fondo:

1. **La plataforma suspende código correcto.** En producción, el 39% de los tests
   fallan aunque el ejercicio esté perfecto. No es percepción tuya: es un bug.
2. **Y aprueba código roto.** Cuando los compiladores no responden, un simulador
   en JavaScript devuelve la respuesta correcta ignorando lo que escribiste.
3. **El contenido está escrito como un libro, no como una herramienta.** 1 MB de
   texto por 56 ejercicios. El usuario no lee eso. Lo salta.

Los tres se refuerzan: como los tests fallan sin motivo, no te fías del veredicto;
como no te fías, lees el texto; como el texto es inmenso, abandonas.

---

## Índice

Las secciones **1–8** son la auditoría inicial: qué estaba mal y con qué
evidencia. Las **A–Z** y **AA–AD** son cada arreglo según se fue haciendo,
en orden, con lo que se midió antes y después —incluidos los intentos que
fallaron y las veces que medí mal—. «Lo que queda pendiente», al final, es
el estado de hoy.

- [Resumen sin anestesia](#resumen-sin-anestesia)
- [1. BUG CRÍTICO — los argumentos se rompen al compilar](#1-bug-crítico--los-argumentos-se-rompen-al-compilar)
- [2. BUG CRÍTICO — el simulador aprueba código roto](#2-bug-crítico--el-simulador-aprueba-código-roto)
- [3. Está sin desarrollar lo que más falta hace: el debug](#3-está-sin-desarrollar-lo-que-más-falta-hace-el-debug)
- [4. Datos muertos y bundle desproporcionado](#4-datos-muertos-y-bundle-desproporcionado)
- [5. Cuatro subsistemas de visualización que hacen lo mismo](#5-cuatro-subsistemas-de-visualización-que-hacen-lo-mismo)
- [6. El 3D no explica nada](#6-el-3d-no-explica-nada)
- [7. Qué hace bien Algo Lab (y qué copiar exactamente)](#7-qué-hace-bien-algo-lab-y-qué-copiar-exactamente)
- [8. Otros defectos verificados](#8-otros-defectos-verificados)
- [Plan de trabajo propuesto](#plan-de-trabajo-propuesto)
- [A. Validación circular — seis ejercicios enseñaban la solución equivocada](#a-validación-circular--seis-ejercicios-enseñaban-la-solución-equivocada)
- [B. El editor se cargaba desde un CDN](#b-el-editor-se-cargaba-desde-un-cdn)
- [C. 275 KB de datos que nadie leía](#c-275-kb-de-datos-que-nadie-leía)
- [D. Un subsistema entero de animación, muerto](#d-un-subsistema-entero-de-animación-muerto)
- [E. Por qué el 3D no tenía sentido](#e-por-qué-el-3d-no-tenía-sentido)
- [F. Dos mentiras en el esqueleto del editor](#f-dos-mentiras-en-el-esqueleto-del-editor)
- [G. Dos pestañas del panel eran inalcanzables](#g-dos-pestañas-del-panel-eran-inalcanzables)
- [H. Texto invisible en el método Campayo](#h-texto-invisible-en-el-método-campayo)
- [I. El depurador no enseñaba a usarse](#i-el-depurador-no-enseñaba-a-usarse)
- [J. Los 590 KB de datos, con tres causas distintas](#j-los-590-kb-de-datos-con-tres-causas-distintas)
- [K. Lo que la auditoría de escenas midió (en vez de suponer)](#k-lo-que-la-auditoría-de-escenas-midió-en-vez-de-suponer)
- [L. Contenido inventado con pinta de autoridad](#l-contenido-inventado-con-pinta-de-autoridad)
- [M. Pestañas que no caben (medido dos veces)](#m-pestañas-que-no-caben-medido-dos-veces)
- [N. El recorrido visual de los 56, y los cuatro defectos que destapó](#n-el-recorrido-visual-de-los-56-y-los-cuatro-defectos-que-destapó)
- [O. Qué dibuja cada uno de los 56, contado](#o-qué-dibuja-cada-uno-de-los-56-contado)
- [P. Lo que solo se ve midiendo el build](#p-lo-que-solo-se-ve-midiendo-el-build)
- [Q. Cuando el mismo dato vive en tres sitios](#q-cuando-el-mismo-dato-vive-en-tres-sitios)
- [R. Lo que solo se ve mirando la pantalla](#r-lo-que-solo-se-ve-mirando-la-pantalla)
- [S. Los 14 desgloses señalados: 1 era un defecto, 13 no](#s-los-14-desgloses-señalados-1-era-un-defecto-13-no)
- [T. `/fundamentos` se quedaba en blanco, y lo rompí yo](#t-fundamentos-se-quedaba-en-blanco-y-lo-rompí-yo)
- [U. Tres pilares sin ningún apoyo visual, y un 3D que sí valía](#u-tres-pilares-sin-ningún-apoyo-visual-y-un-3d-que-sí-valía)
- [V. La animación que enseñaba otro ejercicio, y los recorridos imposibles](#v-la-animación-que-enseñaba-otro-ejercicio-y-los-recorridos-imposibles)
- [W. Medir si cada dibujo dice algo, y un intento que la prueba tumbó](#w-medir-si-cada-dibujo-dice-algo-y-un-intento-que-la-prueba-tumbó)
- [X. 2272 KB de editor en la página con cronómetro](#x-2272-kb-de-editor-en-la-página-con-cronómetro)
- [Y. 504 KB de datos para enseñar un ejercicio](#y-504-kb-de-datos-para-enseñar-un-ejercicio)
- [Z. Cincuenta y cinco pasos con la caja vacía](#z-cincuenta-y-cinco-pasos-con-la-caja-vacía)
- [Lo que queda pendiente](#lo-que-queda-pendiente)
- [AA. El botón del tutor tapaba el final de todas las páginas](#aa-el-botón-del-tutor-tapaba-el-final-de-todas-las-páginas)
- [AB. La prueba que cierra el bug número 1: los 56, por la interfaz de verdad](#ab-la-prueba-que-cierra-el-bug-número-1-los-56-por-la-interfaz-de-verdad)
- [AC. `npm start` arrancaba el servidor de DESARROLLO](#ac-npm-start-arrancaba-el-servidor-de-desarrollo)
- [AD. 5,84 MB que el service worker se bajaba por detrás](#ad-584-mb-que-el-service-worker-se-bajaba-por-detrás)

---

## 1. BUG CRÍTICO — los argumentos se rompen al compilar

**Esto es exactamente lo que notaste.** Tu diagnóstico ("parece que recibiera dos
argumentos pero es solo uno") era correcto.

### La causa

`src/utils/compiler.js:160`

```js
const judge0Args = Array.isArray(args) ? args.map(String).join(' ') : String(args || '')
```

Los argumentos se **unen con espacios** en un único string. Judge0 lo vuelve a
trocear por espacios al ejecutar. Por tanto:

| Lo que define el test | Lo que recibe tu programa | argc |
|---|---|---|
| `['abacadaba 42!']` → 1 argumento | `abacadaba` + `42!` → 2 argumentos | 3 en vez de 2 |
| `['']` → 1 argumento vacío | *(nada)* | 1 en vez de 2 |

Como casi todos los ejercicios empiezan con `if (argc != 2) return (write(1,"\n",1), 0);`,
el programa imprime un salto de línea y el test falla.

### Prueba ejecutada

Compilé un `repeat_alpha.c` de referencia **correcto** con `gcc -Wall -Wextra -Werror`:

```
--- argv como ARRAY (lo que hace el servidor local, bien) ---
./ra "abacadaba 42!"   →  abbacccaddddabba 42!$     ✓ correcto
./ra ""                →  $                          ✓ correcto

--- argv unido por espacios (lo que hace la capa Judge0, mal) ---
./ra abacadaba 42!     →  $                          ✗ FALLA
```

El mismo código correcto pasa o falla según cómo se le pasen los argumentos.

### Alcance medido

Recorriendo los 726 tests de los 56 ejercicios:

| | |
|---|---|
| Tests con un argumento que contiene **espacios** | **246** (rotos en Judge0) |
| Tests con un argumento **vacío** `''` | **38** (rotos en Judge0 **y** Wandbox) |
| **Total de tests que fallan con código correcto** | **284 / 726 = 39%** |
| Ejercicios afectados | **34 / 56** |

Y los peor parados son **justo los primeros**, como dijiste:

```
level1  first_word          15 con espacio + 2 vacíos
level1  ft_strlen           12 + 2
level1  ulstr               12 + 2
level1  ft_putstr           11 + 2
level1  ft_strcpy           12 + 1
level1  rev_print           11 + 2
level1  repeat_alpha         9 + 2
```

### Por qué solo pasa en producción

Hay 4 capas de compilación en cascada (`src/utils/compiler.js`):

1. `/api/compile-local` → `spawn(binario, args)` — **pasa el array bien**
2. Judge0 → **une con espacios: roto**
3. Wandbox → separa por `\n`, aguanta espacios pero **pierde los vacíos**
4. Simulador JS → ver problema 2

En local funciona la capa 1 y no ves el bug. En Vercel/Firebase,
`api/compile-local.js` devuelve `compilerUnavailable: true` a propósito
(no hay gcc en serverless), así que **siempre** se usa la capa 2. De ahí que
falle desplegado y no en tu máquina.

### Lo que esta auditoría NO vio la primera vez

Arriba digo «4 capas de compilación». Son cinco. La que faltaba es el terminal
de los ejercicios, `/api/terminal/exec`, y tenía el mismo fallo por otro
motivo: montaba la línea de comandos con comillas **dobles**.

```js
// server.ts, antes
const safeArgsStr = args.map((a) => `"${String(a).replace(/"/g, '\\"')}"`).join(' ')
cmdToRun = `./solution ${safeArgsStr}`
```

Dentro de comillas dobles el shell **sigue mirando**. Expande `$VAR`, ejecuta lo
que haya entre acentos graves y se come las barras invertidas. Medido:

```
— lo que hacía (comillas dobles):
./solution "`id -un`"   →  el programa recibía:  root
./solution "$HOME"      →  el programa recibía:  /root

— lo que hace ahora (comillas simples POSIX):
./solution '`id -un`'   →  el programa recibe:   `id -un`
./solution '$HOME'      →  el programa recibe:   $HOME
```

Para un alumno esto es el mismo «está bien hecho y no funciona» de la sección 1
con otra cara: probaba su `ft_strlen` con el argumento `$HOME` y la longitud que
salía no era la de los cinco caracteres que había escrito, sino la de la ruta
expandida. Su código era correcto.

Y hay una segunda cara, peor: el comando acaba en `exec()`, que lo pasa por
`/bin/sh -c`. Un argumento con acentos graves **se ejecutaba** en la máquina que
sirve la aplicación.

#### El caso de gdb era distinto

`-ex "run ARGS"` mete los argumentos dentro de una cadena que **gdb vuelve a
trocear**, así que hay dos niveles de entrecomillado y el nuestro desaparece.
Medidas las tres formas posibles con el argumento de nueve espacios de
`rostring`:

| Forma | Resultado |
|---|---|
| `-ex "run 'a b'"` | partido en nueve argumentos |
| `set args 'a b'` + `startup-with-shell off` | las comillas llegan literales a argv |
| `--args ./bin 'a b'` | **un argumento, intacto** |

Ahora usa `--args`. gdb recibe el argv de verdad por su línea de comandos y lo
protege él mismo.

#### Y una tercera vía, en la ruta principal

`/api/compile-local` pasaba los argumentos bien (`spawn` con array), por eso la
sección 1 la dio por buena. Pero la casilla de **opciones del compilador** llega
del cuerpo de la petición y se metía entera en una cadena que acababa en
`/bin/sh -c`. Reproducido con el código antiguo:

```
comando: gcc -Wall -Wextra -Werror -O2 $(touch ANTES_PWNED) "./x.c" -o "./x"
CONFIRMADO: el código antiguo ejecutaba la sustitución
```

Ahora esa llamada va por `execFile('gcc', [array])`, sin shell, y los flags
pasan por una lista blanca (`src/utils/flagsGcc.js`): tiene que parecer un flag
de gcc, no puede ser `-o` y no puede ser una ruta ni un `@fichero`. Lo que se
descarta **se le dice al alumno**; un `-fsanitize` que desaparece en silencio
sería otro «funciona mal y no sé por qué».

Y el nombre del fichero, que llegaba del cuerpo de la petición y se usaba tal
cual en un `path.join`, ahora se reduce a su nombre base: `../../../x.c` ya no
escribe fuera del directorio de la sesión.

#### La lección, que es la de siempre en este proyecto

Había **cinco** copias del mismo entrecomillado POSIX escritas a mano en sitios
distintos, y la del servidor era la que estaba mal. No es casualidad: el código
duplicado se arregla una vez y se queda roto en los otros cuatro sitios. Ahora
hay una (`src/utils/shellArgs.js`) y los demás la importan.

Lo que lo hacía invisible es que la construcción del comando vivía **dentro del
manejador de la petición**, donde no se puede probar sin levantar el servidor y
mirarlo a mano. Movida a `src/utils/comandosTerminal.js`, hay ocho tests que
compilan un C de verdad y comparan, byte a byte, el argv que recibe pasando por
el terminal contra el que recibe ejecutándolo directamente.

---

## 2. BUG CRÍTICO — el simulador aprueba código roto

`src/utils/compiler.js`, capa 4:

```js
if (exerciseId && simulators[exerciseId]) {
  const stdout = simulators[exerciseId](args)   // <-- `code` no se usa
  return { compileError: null, stdout, exitCode: 0, mode: 'mock' }
}
```

El simulador recibe **solo los argumentos**. Nunca mira el código del usuario.
Devuelve la salida correcta del ejercicio. Resultado: si los compiladores no
responden, **todos los tests pasan en verde aunque el editor esté vacío o lleno
de errores**.

En una herramienta de estudio esto es peor que un fallo técnico: enseña confianza
falsa justo antes de un examen. El badge naranja "modo simulación" no basta
—el usuario ve ✓ verde en todos los tests.

El simulador tiene valor como *previsualización offline*. No puede tener valor
como *veredicto*.

---

## 3. Está sin desarrollar lo que más falta hace: el debug

Lo que hay hoy:

| Fichero | Líneas | Qué es realmente |
|---|---|---|
| `components/gdb/GdbStepper.jsx` | 376 | Reproductor de una traza ya calculada |
| `components/gdb/ManualDebugGuide.jsx` | 484 | **Texto estático** explicando gdb |
| `utils/tracer/instrumenter.js` | 447 | Inyecta `fprintf(stderr,...)` en el código |
| `data/exercises/*` → `gdbSteps` | ~70 KB | Trazas **escritas a mano**, ejercicio por ejercicio |

El problema de diseño: **no hay un depurador, hay una película**. El usuario ve
pasos precalculados y lee un tutorial de gdb aparte. Nunca pone un breakpoint,
nunca escribe `print`, nunca se equivoca y lo descubre.

Además `gdbSteps` son 1.243 bytes por ejercicio de traza manual que **ya sabe
generar** el instrumentador automático. Es contenido duplicado y además puede
contradecir al código real del usuario.

Lo que falta: una consola de depuración donde se escriben comandos de verdad
(`break`, `next`, `print x`, `watch`) sobre **el código del propio usuario**, con
la traza real, y que enseñe el comando mientras lo usas.

---

## 4. Datos muertos y bundle desproporcionado

### 400 KB de bash que nunca se ejecutan

| Campo | Peso | % del total | Dónde se usa |
|---|---|---|---|
| **`testerReal`** | **400 KB** | **39,6 %** | **En ningún sitio** |
| `versiones` | 109 KB | 10,8 % | sí |
| `trampas` | 77 KB | 7,7 % | sí |
| `gdbSteps` | 68 KB | 6,7 % | sí (sustituible) |
| `campayoMetodo` | 59 KB | 5,8 % | sí |
| `desglose` | 52 KB | 5,1 % | sí |

`testerReal` son scripts `tester.sh` del repo rank02 incrustados en cada
ejercicio. Solo aparecen citados en `exerciseSchema.js` como validación de tipo.
**Se descargan en el navegador y no se usan jamás.**

### Bundle

```
dist/assets/index-*.js   3.446,86 kB │ gzip: 860,42 kB
```

Un único chunk de 3,45 MB. Sin `manualChunks`, sin `lazy()`, sin rutas diferidas.
Three.js, Firebase, Monaco, framer-motion y los 56 ejercicios completos se
descargan antes de pintar la primera pantalla. En móvil con 4G eso son varios
segundos de pantalla en blanco.

---

## 5. Cuatro subsistemas de visualización que hacen lo mismo

```
src/components/three/      11 ficheros  4.314 líneas   three.js
src/components/animation/  13 ficheros  ~1.800 líneas  engines + player
src/components/simulator/   6 ficheros  ~1.500 líneas  visualizadores
src/components/viz/         4 ficheros  ~800 líneas    stack/punteros
```

Cuatro familias para el mismo trabajo: *mostrar cómo avanza un algoritmo*.
Y la lógica de reproducción (play / pausa / velocidad / paso / reset) está
reescrita al menos **4 veces**:

- `GdbStepper.jsx` — 24 referencias a estado de paso
- `LogicAnimator.jsx` — 15
- `animation/useAnimationPlayer.js` — su propia versión
- `three/*3D.jsx` — 6 componentes con su bucle propio

Cualquier mejora (p. ej. atajos de teclado, scrubbing) hay que hacerla 4 veces.

---

## 6. El 3D no explica nada

`Exercise3DDojo.jsx` + `exerciseThinkingRegistry.js` mapean los **56 ejercicios a
solo 9 arquetipos** genéricos:

```
string_mutator · voxel · bitwise · linked_list · ascii_table
math_reactor · array_bars · word_scanner · memory_cells
```

Es decir: `ft_strlen`, `rot_13`, `repeat_alpha`, `ulstr`, `ft_strcpy`,
`alpha_mirror`, `ft_strrev`, `ft_strcmp` y `ft_putstr` comparten **exactamente la
misma escena 3D**. Pero `ft_strlen` *cuenta*, `rot_13` *desplaza el alfabeto*,
`repeat_alpha` *multiplica*, `ulstr` *cambia mayúsculas*. Son cuatro ideas
distintas con un solo dibujo.

El 3D con `OrbitControls` además **cuesta atención**: el usuario gira la cámara en
vez de leer el algoritmo. Y son 4.314 líneas + three.js (el paquete más pesado del
bundle) para algo que no distingue un ejercicio de otro.

> Tu instinto aquí es correcto, y la referencia que elegiste lo confirma.

---

## 7. Qué hace bien Algo Lab (y qué copiar exactamente)

Analicé `byte-sized-algorithms.vercel.app` renderizándolo. Lo importante:

### No usa 3D. Usa SVG isométrico.

```
svgCount: 138   canvasCount: 0
```

**Cero canvas, cero three.js.** Todo son SVG en proyección isométrica, con caras
crema, caras negras y tramado diagonal en terracota. Parece 3D, pesa nada, es
nítido a cualquier zoom, y **la cámara no se puede mover** — así que el usuario
mira lo que tiene que mirar.

### Una escena, N pasos, resaltado coordinado

El mecanismo central, visto comparando el paso 1 y el paso 4 de la misma lección:

- Paso 1: los 4 bloques se ven iguales, todos en negro+terracota.
- Paso 4 ("O(1): constant"): **todo se vuelve gris menos el bloque O(1)**.
  Simultáneamente se resalta la línea 1-2 del pseudocódigo y la fila `O(1)` de la
  tabla de datos.

Tres representaciones del mismo concepto, resaltadas a la vez. Eso es lo que
hace que se entienda sin leer.

### Texto mínimo

Por paso: **2 párrafos de ~40 palabras** + un aviso `NOTICE` de 2 líneas.
Nada más. El diagrama explica; el texto solo nombra.

### Anatomía de pantalla (medida)

```
1440px
├── topbar 76px — marca · Learn/Practice/Cheatsheets/Challenges/Progress · buscador · idioma · tema
├── rail izquierdo 270px — índice del curso, 14 secciones numeradas, progreso 0/4 por sección
├── tarjeta central 728px
│     ├── título + badge "01 Foundations / LESSON 1 OF 4"
│     ├── ESCENA isométrica 680×572 sobre rejilla isométrica tenue
│     └── riel de pasos: círculos 1..7 con título debajo, activo en terracota, ← →
└── rail derecho 416px
      ├── "STEP 1 / 7" + etiqueta CONCEPT
      ├── título del paso + 2 párrafos
      ├── callout NOTICE
      ├── Back / "Next: <título del siguiente paso>"
      ├── Pseudocódigo (panel oscuro, líneas numeradas, línea activa resaltada)
      └── Panel de datos ("Steps taken") con la fila activa resaltada
```

### Tokens

```
--paper  #f7f4ee   fondo crema cálido
--ink    #2a2b2f   texto
--line   #dfdbd2   bordes
accent   #e2705a   terracota
fuente   Inter Variable
```

Tema claro/oscuro resuelto **antes del primer pintado** (script inline en `<head>`),
así no hay parpadeo.

### Detalle que importa

El botón "siguiente" dice **"Next: Double the input"** — el título del paso
siguiente, no "Siguiente". El usuario sabe a dónde va antes de pulsar.

---

## 8. Otros defectos verificados

- **`vite.compiler.js` ignora `stdin`.** Recibe el campo y nunca lo escribe al
  proceso hijo. Los ejercicios con entrada estándar no se pueden probar en local.
  Tampoco devuelve `signal` ni `isTimeout`, que el cliente sí espera.
- **El tab "main" ya existe** (`MainTestingLab.jsx`) pero está enterrado como la
  cuarta pestaña y solo muestra el main para ejercicios de tipo `funcion`. Para
  `programa` muestra el código del usuario sin más. Tu petición de "ver el main
  para compilar manual" está medio hecha y mal colocada.
- **7 pestañas en PracticeMode** (`enunciado · dojo3d · moulinette · main · run ·
  mnemotecnia · tutor`) en un fichero de **1.997 líneas**. Esa página es el
  corazón de la app y es la más difícil de tocar.
- **Doble enunciado por ejercicio** (`subject` + `subjectReal`, 76 KB juntos)
  cuando el examen real solo tiene uno.

---

## Plan de trabajo propuesto

Ordenado por *daño que elimina*, no por vistosidad.

### Fase 1 — Que el veredicto sea verdad
1. Escapar correctamente los argumentos en la capa Judge0 y preservar los vacíos.
2. Que el simulador mock no pueda marcar un test como aprobado.
3. `vite.compiler.js`: soportar stdin, devolver `signal` e `isTimeout`.
4. Test de regresión que falle si alguien vuelve a unir argumentos con espacios.

### Fase 2 — Quitar peso muerto
5. Sacar `testerReal` del bundle (−400 KB).
6. Un solo `useStepPlayer` para los 4 reproductores.
7. Code-splitting por ruta + `manualChunks` (three, firebase, monaco).

### Fase 3 — El sistema visual
8. Tokens de diseño claro/oscuro sin parpadeo.
9. Primitiva `IsometricStage` en SVG (sustituye a three.js).
10. Layout lección: escena + pasos + resaltado coordinado (diagrama ↔ código ↔ datos).
11. Escenas **por ejercicio**, no por arquetipo.

### Fase 4 — El depurador de verdad
12. Consola con comandos reales de gdb sobre el código del usuario.
13. Breakpoints en el editor, `print`/`watch` de variables, traza real.

### Fase 5 — Menos texto
14. Recortar a ~40 palabras por paso; lo demás, plegado o fuera.
15. El main siempre visible y copiable, para `programa` y para `funcion`.

---

# Addendum — hallazgos aparecidos durante el trabajo

Lo que sigue no estaba en la auditoría inicial: apareció al arreglar lo anterior.
Lo dejo por escrito porque dos de ellos son más graves que casi todo lo de arriba.

## A. Validación circular — seis ejercicios enseñaban la solución equivocada

**El más grave de todos los hallazgos.**

Había 146 KB de `testsRank02` en los datos de ejercicio: 422 casos derivados del
`tester.sh` oficial de 42, que viajaban al navegador sin que ninguna vista los
leyera. Antes de borrarlos por muertos, los puse a correr.

De los 28 ejercicios de tipo `programa` (los únicos comparables: en los de tipo
`funcion` la salida esperada lleva el formato del main *del tester*), fallaban 8
casos. Seis eran bugs reales:

| ejercicio | lo que hacía | lo que dice el enunciado |
|---|---|---|
| `fizzbuzz` | `Fizz` / `Buzz` / `FizzBuzz` | `fizz` / `buzz` / `fizzbuzz` |
| `hidenp` | índices invertidos; fallaba **los dos ejemplos del propio enunciado** | 1 cuando s1 se agota recorriendo s2 |
| `wdmatch` | mismo error, y además imprimía `argv[2]` | muestra la **primera** cadena |
| `expand_str` | 3 espacios antes de la primera palabra; ignoraba tabuladores | "no spaces or tabs at the beginning" |
| `do_op` | `Error` sin argumentos | "just displays a newline" |
| `tab_mult` | rechazaba todo lo que no fuera un dígito 1–9 | "a strictly positive number that fits in an int" |

La causa de que nadie lo notara importa más que los bugs: **la misma lógica
equivocada estaba en tres sitios y los tres coincidían** — el código de las
versiones, el simulador JS de respaldo y los datos de test. Los tests no se
escribieron desde el enunciado: se escribieron para que el código pasara.

La prueba está en las propias descripciones de los tests:

```js
{ id: 'test_bar', descripcion: '"bar" es subsecuencia', entrada: ['foobar', 'bar'], salida: 'bar\n' }
```

La descripción dice una cosa y la `entrada` exactamente la contraria.

**La lección, para que no vuelva a pasar:** un test que se escribe mirando al
código no prueba nada; prueba que el código es igual a sí mismo. Ahora los
ejemplos literales de cada enunciado son tests, y `--rank02` compara contra el
tester oficial. Si vuelven a discrepar, gana el enunciado.

## B. El editor se cargaba desde un CDN

`@monaco-editor/react` carga Monaco de jsdelivr en tiempo de ejecución, y
`monaco-editor` no estaba en las dependencias. El editor — el centro de la
aplicación — no arrancaba sin internet, detrás de un firewall o con el CDN caído,
por mucho que esto sea una PWA que dice funcionar offline. Ahora va en el bundle.

## C. 275 KB de datos que nadie leía

Cuatro campos marcados como **obligatorios** en `exerciseSchema.js` sin que
ninguna vista los mostrara: `testsRank02` (146 KB), `bajoCelCapot` (17 KB),
`razonEstrategia` (8 KB), `animacion` (8 KB), más 245 KB de `testerReal`
(scripts bash). No solo pesaban: obligaban a escribirlos en cada ejercicio nuevo.
Ahí es donde se institucionaliza la saturación de la que hablabas.

## D. Un subsistema entero de animación, muerto

`ExerciseAnimation`, once motores y sus controles: no los importaba nadie. Con
`BitVisualizer`, `StepTracer`, `FormulaVisualizer`, `FlagVisualizer` y
`testRunner`, 96 KB de componentes inalcanzables desde la app.

## E. Por qué el 3D no tenía sentido

No era el 3D: era cómo elegía qué dibujar. `Exercise3DDojo` deducía el arquetipo
por palabras clave del `id` del ejercicio, así que los 56 caían en 8 escenas y
solo 7 tenían una escrita a mano. Los otros 49 heredaban la que les tocara.

La sustitución no es "2D en vez de 3D": es que **el dibujo ahora sale de la traza
real del código del alumno**, y la forma la deciden los datos capturados, no el
nombre del ejercicio. Un 3D genérico sigue estando bien para un concepto genérico
(memoria, bits, pila, lista) y por eso los cuatro de Fundamentos se quedan.

## F. Dos mentiras en el esqueleto del editor

`exercise.funcionesPermitidas?.join(', ') || 'write'`: una lista vacía se une en
`''`, que es falsy. Los **19 ejercicios que no autorizan ninguna función**
anunciaban `write` y arrancaban con un `#include <unistd.h>` que sobra. Quien se
fiara del esqueleto suspendía la moulinette.

Peor: el simulador de examen tenía su **propia copia** de la función, que
ignoraba el ejercicio y siempre plantaba un `int main(...)`. Como la plataforma
añade su main de pruebas al compilar, los **28 ejercicios de tipo `funcion`**
fallaban ahí con `redefinition of 'main'` aunque estuvieran bien hechos. Esto
explica literalmente «los primeros ejercicios al compilar no funcionan aunque
estén bien hechos».

→ `src/utils/placeholder.js`, uno solo para las dos páginas.

## G. Dos pestañas del panel eran inalcanzables

Seis etiquetas de texto en un panel de ~420 px se salían del contenedor unos
135 px **a cualquier anchura** (medido a 1280, 1500 y 1920). `Campayo` y
`Tutor AI` quedaban fuera de la vista, accesibles solo arrastrando una barra de
scroll que en escritorio no se dibuja. Y las seis pestañas estaban escritas dos
veces, 165 líneas, con los colores ya divergidos entre escritorio y móvil.

## H. Texto invisible en el método Campayo

En «datos puros», `<code className="shrink-0">` dentro de un flex se negaba a
encoger, empujaba la nota fuera del panel y dejaba un recuadro de 200 px de alto
con todo su contenido invisible a la derecha.

## I. El depurador no enseñaba a usarse

Tenía la herramienta entera y una chuleta de veinte comandos como única puerta
de entrada. Una chuleta es referencia: sirve cuando ya sabes qué buscar. Lo que
faltaba no era la lista de comandos sino el **orden** en que se usan.

Y un fallo del motor: un breakpoint en una línea que la traza nunca recorrió no
saltaba, y el programa decía «[El programa terminó normalmente]» sin más. El
alumno concluye que el depurador está roto.

## J. Los 590 KB de datos, con tres causas distintas

1. La barra lateral y la portada importaban `@/data/index` estáticamente.
2. El cajón del tutor también, y estaba montado en el Layout. Envolverlo en
   `lazy()` **no arregla nada**: `lazy()` descarga cuando el componente se
   renderiza, y se renderizaba en toda página aunque estuviera cerrado.
3. Aun con el grafo de arranque limpio, Rollup sube un módulo compartido entre
   varias rutas perezosas al chunk de **entrada**.

Las tres hacen falta. Arreglar una sola no mueve el número.

Medido en el navegador sobre el build: portada 1,83 → 1,16 MB; lista por nivel
1,86 → 1,20 MB; palacio 1,71 → 1,23 MB. `/practicar` sigue en 4,40 MB, y es
correcto: ahí sí hace falta el ejercicio entero.

## K. Lo que la auditoría de escenas midió (en vez de suponer)

Suponer que «la escena sale de la traza real, así que cada ejercicio tiene la
suya» era cómodo y falso. `scripts/audit-escenas.mjs` compila la solución
oficial de los 56, la ejecuta, y le pregunta al planificador qué dibujaría.
Medirlo sacó cinco defectos invisibles desde fuera:

1. **`argc` y `argv` se dibujaban como el algoritmo.** `argc` vale 2 de
   principio a fin y competía por el sitio con los números que sí se mueven.
2. **El filtro de carriles cortos corría después de repartir los cursores**, así
   que `i` y `n` se marcaban como cursores de un carril que luego se borraba y
   acababan sin fila Y sin barra. `tab_mult` dibujaba una sola barra: `argc`.
3. **El pie de cada bloque caía dentro del bloque vecino.** `pgcd` amontonaba
   `tmp` y `b` en el mismo punto; `tab_mult` enseñaba dos barras y un nombre.
4. **La sonda arrancaba en la declaración**, así que una local sin inicializar
   entraba en la traza con lo que hubiera en esa memoria —leerla es
   comportamiento indefinido en C—. Ese `i = -1077454712` fijaba la escala y
   dejaba `n = 9` aplastada 222 pasos.
5. **El reparto agrupaba por nombre sin mirar la función**: la `n` de `main` (9)
   y el parámetro `n` de `ft_putnbr` (hasta 81) eran la misma entrada.

El criterio también cambió a medias: de «¿tiene carril y cursor?» —que suspendía
injustamente a la aritmética tipo Euclides— a **«¿cambia el dibujo entre
pasos?»**, muestreando 12 escenas y contando cuántas salen distintas. Y se
separó «dibujo quieto» de «programa quieto»: `swap_bits` es una sola expresión y
ninguna variable cambia en toda la traza, así que ahí el dibujo quieto es fiel y
exigirle movimiento empujaría a inventarlo.

Resultado: **55 de 56 con dibujo que cambia, 1 justificadamente quieto**, fijado
por `src/utils/trace/escenas.test.js`.

## L. Contenido inventado con pinta de autoridad

Dos sitios enseñaban cosas falsas con cara de verdad. No es lo mismo que una
pantalla fea: el alumno no tiene cómo saber que le están mintiendo.

- **El terminal de gdb** de «Aprende a Debugear» se inventaba la salida.
  `break` contestaba siempre «Breakpoint 1 at 0x11e9: file X.c, line 14»,
  `print` siempre «$1 = 42», `info locals` cuatro variables fijas. Lo mismo en
  los 56, sin mirar el código del alumno. Entrena la expectativa de que gdb
  responde igual pase lo que pase. **Borrado**; la guía lleva al depurador real.
- **La pestaña Lógica** daba a 48 de 56 una plantilla genérica presentada como
  análisis propio, con `while (str[i] != '\0')` como «su» bucle principal —a
  `pgcd`, que no toca una cadena—. **Reconstruida** con `formulaClave`,
  `desglose` y `trampas`, que los 56 ya tenían escritos a mano y sin usar.

Y uno que resultó NO ser mentira: los `gdbSteps` son ejemplos resueltos
correctos y propios de cada ejercicio. Lo que fallaba era el nombre —«traza de
ejecución», «pasos simulados»—, que hacía creer que el depurador había corrido.

## M. Pestañas que no caben (medido dos veces)

Las dos tiras de la app se salían de su contenedor y lo tapaban con
`overflow-x-auto` sin barra visible:

| Tira | Ancho real | Hueco | Fuera |
|---|---|---|---|
| Panel de práctica (6) | 555 px | 420 px | 135 px |
| Ficha del ejercicio (10) | 1245 px | 848 px | **397 px** |

En la ficha eran tres pestañas siempre ocultas, y cuáles dependía de dónde
hubiera parado un scroll que no se ve. La solución no es encoger la letra: la
etiqueta solo hace falta en la pestaña abierta; las demás se reconocen por el
icono y conservan su nombre en `title` y `aria-label`. Ahora ambas usan
`TabStrip`. Medido otra vez a 1280, 1440, 1680 y 1920: **0 px fuera**.

## N. El recorrido visual de los 56, y los cuatro defectos que destapó

El pedido pedía apoyo visual propio por ejercicio, al estilo de
byte-sized-algorithms. Había una lección escrita a mano (`repeat_alpha`, 209
líneas) y faltaban 55. Escribirlas deprisa habría repetido el error que este
mismo documento señala en las secciones L y M: plantilla genérica con pinta de
contenido propio.

Así que no se escribe: se ejecuta. `scripts/gen-lecciones.mjs` compila la
solución oficial de cada ejercicio, la corre y guarda la traza; el navegador la
pinta con el mismo `TraceScene` que el alumno usa sobre su propio código.

**Medir eso encontró cuatro defectos que llevaban ahí desde siempre**, tres de
ellos en el trazador que el alumno usa con SU código:

| Defecto | Qué veía el alumno |
|---|---|
| El parser perdía el `[]` de un array | `tab = 140732949456368`, la dirección en decimal. Un `char buf[64]`: un byte de basura |
| Se sondeaba un puntero tras `free` | En `ft_itoa`, su cadena convertida en basura. La herramienta hacía uso después de liberar |
| El sondeo arrancaba en la primera escritura del *texto* | En `sort_int_tab`, `temp = 22020`: memoria sin inicializar, distinta en cada ejecución |
| El caso de prueba era «el primero de tipo normal» | `sort_int_tab` con `1 2 3` → `1 2 3`: una ordenación que no intercambia nada |

El tercero enseña algo general: **una posición en el código no dice cuándo se
ejecuta**. Lo que sí dice, y se puede comprobar sin ejecutar nada, es en qué
bloque está. El sondeo vive del `;` de la escritura al `}` que la encierra.

### Lo que el recorrido destapó en el contenido

Poner el plan y la ejecución lado a lado hizo visible que en `sort_int_tab` el
desglose describía un **algoritmo distinto** del de la solución (dos bucles
anidados con `j`, cuando la solución usa un índice y lo reinicia). Se reescribió
contra el código real y se añadió `scripts/audit-desglose.mjs`, que mide una
sola cosa comprobable: entradas del desglose que nombran una variable que la
solución no tiene. Da **14 de 56**, y deliberadamente *no* dice «error»: de los
cuatro verificados a mano, dos eran nombre distinto (`ft_swap` explica `temp`,
la solución usa `tmp`), uno era abstracción legítima (`wdmatch` llama `s1`/`s2`
a `argv[1]`/`argv[2]`) y uno era el defecto real. Un informe que clasificara
solo acertaría dos de cada tres presentándolos con la misma autoridad, que es
justo el problema que este documento describe en L.

### Dos fallos de pintado que solo se ven con datos reales

- **Dos entradas con el mismo texto se encendían a la vez.** El panel indexaba
  las anclas por el texto del código, y `sort_int_tab` escribe `i = 0;` dos
  veces. Ahora se indexa por la entrada.
- **El plan hablaba de código que no se estaba ejecutando.** «Heredar la última
  nota anterior» encendía la explicación de la última línea de la solución
  mientras el programa corría el `main` del arnés. Acotarlo por número de línea
  no valía —el `main` empieza tres líneas después—; se acota por función.

Ese segundo arreglo falló en silencio en su primera versión: una llamada mal
hecha al analizador, un `catch` que se la tragaba, y los 126 tests pasando con
el filtro convertido en un no-op. Hay un test que lo fija precisamente por eso.

### Los arrays de enteros: el hueco que quedaba, y que ya no está

Durante un rato esta sección decía que los arrays de enteros no se podían
dibujar sin marcar la inicialización en tiempo de ejecución. Era pesimista de
más, y conviene dejar escrito por qué, porque el razonamiento que lo
desbloqueó sirve para otras cosas.

El problema es real: de un `int tab[1024]` solo hay escritos los primeros
elementos y los otros 1021 son basura de la pila, distinta en cada ejecución.
Lo que faltaba no era una técnica nueva, era darse cuenta de que **el dato ya
está en el programa**: C no lleva la longitud dentro del array, la lleva al
lado, y los ejercicios de examen siguen esa convención sin excepción.

Así que se enseña el contenido cuando hay una longitud que lo acote, con tres
puertas que se cerraron por fallos reales durante la implementación:

| Puerta | El fallo que la justifica |
|---|---|
| Un solo nivel de indirección | `char **tab` se leyó como array de bytes: direcciones disfrazadas de datos |
| La longitud tiene que ser entera | El `t_point size` de `flood_fill` pasó por longitud y el archivo dejó de compilar |
| El array tiene que indexarse en el cuerpo | Un `int *` que nadie recorre es un escalar por referencia, no un array |

Y un tope duro de 16 elementos: si la longitud mintiera, el daño está acotado,
y aun entonces no se inventa nada —son los bytes que ese mismo programa está a
punto de leer—. En un array LOCAL sale aún más barato, porque el tamaño
declarado se conoce estáticamente y se corta con `min(largo, N)`: ahí es
imposible salirse.

Dos defectos más cayeron al probarlo con datos de verdad: la longitud se leía
antes de su primera escritura (misma clase de error que el de `temp`), y los
escalares se dibujaban en `x=0, y=0`, que es la misma celda que el primer
elemento del array: dos cubos en el mismo sitio, uno tapando al otro.

**Cobertura real: 2 de 56.** No es poco, es todo lo que hay. De los 11
ejercicios con punteros a entero, `ft_swap` son dos escalares por referencia,
`inter` y `union` son tablas de 256 banderas —dibujar 16 de 256 sería ruido—,
`ft_list_*` y `sort_list` son valores sueltos de nodo, y `ft_range`/`ft_rrange`
devuelven memoria reservada cuyo tamaño no viaja al lado. Los arrays de datos
de verdad son `max` y `sort_int_tab`, y los dos se dibujan.

En `sort_int_tab` eso hace visible algo que antes no se veía de ninguna
manera: `[3,2,1]` → `[2,2,1]` → `[2,3,1]`. Ese estado intermedio con el 2
duplicado es exactamente **por qué** hace falta la variable `temp`.

## O. Qué dibuja cada uno de los 56, contado

«Apoyo visual para todos los ejercicios» no es una casilla que se marque: es
una distribución. Medida sobre los 56 recorridos, preguntándole al
planificador qué pintaría en el marco de pila con más contenido:

| Lo que se dibuja | Cuántos |
|---|---|
| Cadena con cursor | 34 |
| Solo contadores (barras de magnitud) | 10 |
| Lista enlazada (nodos encadenados hasta NULL) | 4 |
| Bits | 3 |
| Array de enteros con cursor | 2 |
| Cadena con puntero que avanza | 2 |
| Nada | 1 |

De los 10 «solo contadores» está bien en todos: `pgcd`, `lcm`, `fizzbuzz`,
`do_op`, `is_power_of_2`, `tab_mult`, `add_prime_sum`, `ft_swap`, `ft_range` y
`ft_rrange` SON aritmética, y entre números lo que se compara es la magnitud.

El único «nada» es `paramsum`, y es honesto: su `main` tiene tres líneas
(`put_nbr(argc - 1)`), `argc` no cambia en toda la ejecución y la traza entera
son 9 pasos. Inventarle un dibujo sería ruido con pinta de apoyo.

### Las listas enlazadas

Eran los cuatro que solo dibujaban contadores, y la estructura más visual que
hay en todo el conjunto. Ya se recorren. Lo que costó no fue recorrerlas:

1. **La carga no tiene tipo.** `void *data` guarda `char *` en `ft_list_size`
   y `int *` en los otros tres. Adivinarlo en ejecución —«si los bytes parecen
   imprimibles, es texto»— sería volver a inventar con pinta de autoridad. Se
   lee del cast que el propio ejercicio hace (`*(int *)node->data`), y de los
   campos de su `typedef`, que tampoco se dan por supuestos: se buscan el que
   apunta a sí mismo y el `void *`, y su posición se calcula con `offsetof`.

2. **Anidar JSON dentro de JSON no funciona.** La primera versión metía los
   textos como un array JSON dentro del valor JSON del paso. Tres niveles de
   escapado y una comilla sin escapar rompía el paso entero: salía
   `"head":"["`. Ahora los nodos van separados por un byte `0x01`, que no
   aparece en texto, y ese separador delante del primero es lo que marca que
   el valor es una lista.

3. **Una lista no se indexa.** El primer dibujo reaprovechaba el carril de
   barras de los arrays, y con él venía el cursor: le ponía un `i = 2` encima
   al `i` que contaba argumentos en `main`. En C no existe `lst[2]`; al tercer
   nodo se llega siguiendo dos punteros, y ese es justo el modelo mental que
   el ejercicio tiene que corregir. Las listas tienen carril propio, sin
   cursor, y acaban en la celda `NULL` que es la condición de parada del
   `while (lst)`. La posición del puntero ya se ve: su fila empieza en el nodo
   al que apunta.

4. **Un bloque que libera deja de dibujar.** El arnés termina con
   `free(cur->data); free(cur);`. Después de eso `cur` apunta a un nodo vivo
   con carga muerta, y `tail` —que pasa por el mismo nodo— lee lo mismo:
   salían enteros como `-1463779232` disfrazados de datos del alumno. No hay
   forma de saber desde el texto qué nombre es alias de qué nodo, y una
   posición en el código no dice en qué iteración vamos: el `free` de la
   primera vuelta ya había ensuciado la línea de arriba en la segunda. Así que
   la regla es de bloque, no de variable: si un bloque libera, en ese bloque
   no se dibuja ninguna lista. Se pierde el desmontaje del arnés, que no
   enseña nada.

En `sort_list` el resultado es el mismo hallazgo que en `sort_int_tab` con
`temp`: en el paso 34 se ven los dos nodos con un `3` cada uno, justo después
de `ptr->data = ptr->next->data;`. El `5` ya no está en ningún sitio salvo en
`tmp`, y ahí se entiende de una vez por qué hace falta.

### Dos defectos que solo salen en el navegador

Ninguno de los 138 tests los habría visto, porque los dos viven en el render:

- **Claves de React repetidas.** Tres filas de nodos empujaban cada una un
  cursor con la clave `pn_i`. React avisa y puede omitir elementos. La clave
  ahora lleva el nombre de la fila.
- **La tabla de Estado pintaba el separador.** `lst` salía como `␁3␁3`. Ahora
  se lee `3 → 3 → NULL`, igual que se dice en voz alta.

### Un ejercicio de bits sin un solo operador de bits

`reverse_bits` no usa `<<` ni `&`: hace `bit = bit * 2 + octet % 2` y
`octet = octet / 2`, que es desplazar y leer el bit bajo escrito con
aritmética. Se quedaba sin dibujo. Lo sigue decidiendo el código y no el
nombre del ejercicio —`print_hex` hace lo mismo en base 16 y no es de bits—;
el `2` es lo que los distingue.

### Quien acaba en NULL no perdía su fila por casualidad

El reparto se decidía por el **último** valor de cada variable. `begin_list`
recorre la lista hasta `NULL`, así que en su último paso ya no parecía una
lista sino un puntero nulo, y `ft_list_size` se quedaba dibujando solo el
contador. Ahora decide el último valor que dice algo: un nombre que alguna vez
llevó una lista es una lista, aunque termine vacía. El mismo fallo afectaba a
cualquier `char *` que terminase en `NULL`.

### El puntero que avanza

`ft_atoi` no lleva índice: recorre con `str++`. El carril redibujaba una
cadena más corta en cada paso —`-42`, `42`, `2`— y funcionaba, pero el alumno
perdía de vista dónde empezó. Si cada valor es un sufijo del más largo, el
puntero solo ha avanzado, así que se dibuja la cadena entera y quieta con un
cursor en la posición. Si alguno no es sufijo, la cadena se modificó (`ulstr`:
`Hello` → `hEllo`) y se dibuja la de ahora.

### Las analogías y los cuestionarios de los 8

Estaban escritos a mano y sin pintar. El argumento para dejarlos ocultos era
que enseñárselos solo a 8 dejaría a los otros 48 en segunda. Es un mal
argumento, y por eso ya no está: la respuesta a que falte contenido en 48
sitios no es esconder el bueno de los otros 8. Se pintan, y donde no hay no se
pone nada —ni hueco, ni «próximamente», ni versión genérica—. El cuestionario
es interactivo y la explicación solo aparece **después** de contestar: puesta
antes, es otro párrafo que se salta.

## P. Lo que solo se ve midiendo el build

Hasta aquí la auditoría miraba el contenido. Esto mira lo que el navegador
descarga de verdad, medido sobre `npm run build` y servido con `vite preview`,
contando el peso transferido por ruta:

| Ruta | Antes | Después |
|---|---|---|
| `/ejercicio/<id>` | 4021 KB | **1727 KB** |
| `/practicar/<id>` | 4061 KB | 4061 KB |
| `/fundamentos` | 2174 KB | 2174 KB |
| `/` | 1038 KB | 1038 KB |

Mi sospecha antes de medir era three.js y Firebase, que es lo que la auditoría
llevaba apuntado como pendiente. Los dos estaban muy por debajo del verdadero
culpable: **Monaco, 2,2 MB, en todas las páginas de ejercicio, también en
móvil**. Lo metían dos cosas:

- `CodeViewer`, que mostraba las soluciones con Monaco en **modo solo-lectura**:
  un editor completo para pintar de colores veinte líneas que nadie puede
  tocar. Ahora reutiliza el mismo `CodePanel` que ya usaban la lección y el
  recorrido generado desde la traza, con un resaltador de C de 120 líneas
  escrito aquí. Un solo renderizador de código en toda la aplicación.
- `DojoLadder`, el único sitio de la página donde el alumno SÍ escribe, que
  estaba importado de forma normal y por tanto entraba en la carga aunque no
  se abriera nunca su pestaña. Ahora es `lazy()`.

Monaco sigue en `/practicar` y en el simulador, que es donde se escribe.

El resaltador prefiere no colorear a colorear mal: reconoce comentario,
cadena, preprocesador, palabra reservada y número, y deja lo demás en el color
del texto. Un `ft_strlen` sin color solo es sobrio; pintado como palabra del
lenguaje enseñaría C que no existe. El test que importa no es el de los
colores, es el que comprueba que el texto se reconstruye carácter a carácter
en las 56 soluciones: un resaltador que se come un `*` enseña código que no
compila, y nadie lo mira dos veces porque los colores distraen.

### El código de las soluciones era invisible

Al enchufar el panel compartido salió un fallo que llevaba tiempo ahí y que
ningún test podía ver. Los colores del tema están declarados en
`tailwind.config.js` como `'var(--code-ink)'`. Con esa forma, **Tailwind no
genera la clase cuando se le pide opacidad**: ante un `text-code-ink/75` no
emite nada, sin aviso y sin error de build. El elemento se queda con el color
que herede, que en el panel de código era `rgb(24,24,27)` sobre un fondo
`rgb(27,29,33)`: contraste 1,01:1.

No era un sitio: eran **13 clases en 8 ficheros**. Las de fondo simplemente no
hacían nada; las de texto son las peligrosas, porque dejan el texto del color
equivocado y parece una decisión de diseño.

El arreglo es de raíz, no de parche: los 24 tokens se declaran ahora como
función, que devuelve el `var()` de siempre sin modificador y un `color-mix`
con él. Dos tests lo vigilan —uno comprueba que cada token responde a la
opacidad, otro que no quede ninguna clase pidiéndosela a un token que no la
admita—, porque el modo de fallar de este error es ser silencioso.

### Dónde está el texto, contado

497 KB de datos para 56 ejercicios: 9 KB de prosa por ejercicio. Repartido:

| Campo | Peso | % |
|---|---|---|
| `versiones` (código) | 107,5 KB | 21% |
| `trampas` | 71,5 KB | 14% |
| `gdbSteps` | 61,4 KB | 12% |
| `campayoMetodo` | 54,9 KB | 11% |
| `tests` | 38,6 KB | 8% |
| `desglose` | 38,0 KB | 7% |
| `subjectReal` | 37,5 KB | 7% |
| `palacio` | 35,9 KB | 7% |
| `subject` | 30,3 KB | 6% |

`subject` y `subjectReal` conviven: 68 KB entre los dos. Al medirlos di por
hecho que uno era paráfrasis del otro y los apunté como el candidato más claro
a recortar. **Me equivoqué, y lo dejo escrito porque el error es instructivo**:
al leerlos se ve que hacen cosas distintas. El real de `ft_strcmp` dice
«Reproduce the behavior of the function strcmp (man strcmp)», que es lo que el
examen pone de verdad; el otro explica qué significa devolver menor, igual o
mayor que cero. Uno es el enunciado y el otro es el enunciado entendido. Dos
campos con contenido parecido no son duplicación hasta que los lees.

Lo que sí había era algo peor que duplicación: **se contradecían**.

## Q. Cuando el mismo dato vive en tres sitios

### Las funciones permitidas no coincidían

Cada ejercicio lleva la lista de funciones autorizadas escrita **tres veces**:
en `subject`, en `subjectReal` y en `funcionesPermitidas`, que es la que la
plataforma aplica al compilar. Discrepaban en cuatro, y siempre en el mismo
sentido: el enunciado que se ve por defecto era el restrictivo.

| Ejercicio | Lo que se veía | Lo que el examen permite |
|---|---|---|
| `pgcd` | ninguna | `printf, atoi, malloc, free` |
| `camel_to_snake` | `write` | `malloc, free, realloc, write` |
| `fprime` | `write` | `printf, atoi` |
| `add_prime_sum` | `write` | `write, exit` |

Usar una función prohibida es un cero en el examen; creer que una permitida
está prohibida cuesta tiempo que no hay. En `pgcd` el alumno se ponía a leer
argv a mano sin necesidad, y en `camel_to_snake` se ocultaba `malloc`, que
cambia la solución entera. Corregidas contra el enunciado real y el campo que
se aplica, que coincidían entre sí en los cuatro casos, y con un test que los
mantiene de acuerdo mientras el dato siga viviendo en tres sitios.

### «argc = 2» para los veintiocho programas

La ficha «Las 5 preguntas clave» respondía `argc = 2 (programa + 1 arg)` para
todos los programas, escrito a mano. Es **falso en 11 de los 28**:

| Argumentos | Ejercicios |
|---|---|
| 0 | `fizzbuzz` |
| 2 | `inter`, `union`, `wdmatch`, `hidenp` |
| 3 | `do_op`, `search_and_replace` |
| variable | `paramsum` |

Esto no es cosmética: **es exactamente el fallo de «compilo el ejercicio, está
bien hecho y no funciona»**. Con la guarda `if (argc != 2)` copiada de la
ficha, `do_op 3 + 5` rechaza la única forma correcta de llamarlo. Ahora el
número sale de los casos de prueba, que son los que de verdad se ejecutan, y
los casos de cero argumentos se reconocen como la prueba de la guarda y no
como uso normal.

### `pgcd` se practicaba como lo que no es

Su enunciado dice «Write a program», sus funciones autorizadas son las de un
programa (`printf`, `atoi`) y **su propia solución de referencia rank02 es un
programa con `main`**. Pero `tipoEntrega` decía `funcion` y las dos versiones
que el alumno estudia eran funciones puras: en el examen habría tenido que
escribir el `main`, leer argv con `atoi` e imprimir, que es justo lo que no
había practicado nunca.

Convertido a programa, con Euclides dentro, que es lo que se aprende. Sus seis
casos de prueba ya tenían forma de programa (`entrada: ["3","6"]`,
`salida: "3\n"`) y siguen pasando. Comprobado que es el único de los 56:
cruzar «Write a program / Write a function» del enunciado con `tipoEntrega`
da un solo desalineado.

Verificado con `scripts/verify-solutions.mjs`: **56/56 ejercicios, 314/314
casos**, compilando y ejecutando de verdad.

### La etiqueta decía lo contrario de lo que pasa

El selector de enunciado ofrecía «Vigente» y «Examen real (rank02)». «Vigente»
da a entender que el del examen está caducado, y es al revés: el de rank02 es
el texto literal del examen. Ahora son «Explicado» y «Como en el examen», que
es lo que son.

## R. Lo que solo se ve mirando la pantalla

Las secciones anteriores se apoyan en guiones de medida. Las cuatro cosas de
esta salieron de abrir el navegador y hacer una captura: ningún test las veía,
y dos de ellas eran mías.

### El modo bits dibujaba el byte equivocado

`swap_bits` era el único de los 56 que no dibujaba nada —su única variable es
un `unsigned char` y el modo bits solo miraba enteros—. Al arreglarlo y mirar
la captura aparecieron dos defectos más:

- `print_bits` pintaba **dos** bytes. El segundo era `c`, el carácter `'0'` o
  `'1'` que la función imprime: su fila decía `00110000`, el ASCII del cero,
  compitiendo por la pantalla con el octeto. Cierto —un char es un byte— y
  ruido: el alumno no tiene cómo saber cuál mirar. Las filas se acotan ahora a
  las variables que el código toca bit a bit, leídas del fuente igual que ya se
  decidía si el ejercicio es de bits. El `&c` de `write(1, &c, 1)` es coger la
  dirección, no un *and*, y no cuenta.
- `reverse_bits` sí tiene dos filas de verdad (el octeto que se vacía y el bit
  que se llena) y se montaban una encima de otra: cada celda lleva su `2^n`
  debajo y solo había dos de separación.

### 24 de los 56 abrían el escenario en blanco

Una traza empieza en `main`, y en `main` todavía no hay nada que dibujar:
`argc` no cambia nunca, `argv` lo captura el instrumentador como dirección, y
`tab` o `len` no existen hasta el bucle. El alumno pulsaba «ver la solución
oficial ejecutándose» y se encontraba el lienzo vacío.

Dos cambios, ninguno recorta la traza: el recorrido abre en el primer paso que
dibuja, y un marco que no tiene *nada* que dibujar enseña los argumentos del
programa, una caja por cada uno. Quedan 1 de 56 (`fizzbuzz`, que no recibe
argumentos; su segundo paso ya dibuja).

La segunda regla se probó primero más suelta y en pantalla salieron las dos
cosas que precisamente venía a quitar: en `first_word`, el mismo texto dos
veces, porque ya había un carril de `argv[1]`; en `max`, la barra de `tab`
—que son esos mismos tres números— montada encima de las cajas.

### Diez iconos mudos

Fue una decisión mía de la sección M, y estaba mal. Para que cupieran diez
pestañas en 848 px dejé la etiqueta solo en la abierta. La captura enseña el
resultado: un cerebro, un rayo, unas espadas, un mando, un microscopio, un
trofeo, en gris y sin nombre. Nadie adivina cuál es el depurador. Un `title`
solo aparece si ya sospechas dónde posar el ratón, y la tira es justamente el
sitio de la pantalla donde no se puede adivinar: es el mapa.

Lo que sobraba era el ancho de los nombres, no los nombres. Salen los diez, en
dos filas —la tira ya tenía `flex-wrap`—, con los nombres cortos y en el orden
del trabajo real: leerlo, entenderlo, escribirlo, ejecutarlo, comprobarlo,
guardarlo en la cabeza. La del panel de práctica no puede partirse en dos
filas, así que ahí sigue como estaba.

### Dos datos falsos en la misma tarjeta

En la misma captura, la tarjeta de «las 5 preguntas clave»:

| Pregunta | Decía | Dice |
|---|---|---|
| ¿Qué recibe? | `ft_strlen` (el nombre del fichero) | `char *str` |
| ¿Cuántos args? | «recibe parámetros de función» | `1 parámetro` |

Y la cabecera marcaba `0/30` con 56 ejercicios en disco: el contador iba al
187 % y la barra se llenaba en el ejercicio 30. Es el **tercer** sitio con un
total escrito a mano, después de la portada y la barra lateral (sección Q); el
test que lo prohibía ahora mira también la cabecera.

La respuesta de «¿qué recibe?» sale del prototipo que el propio subject obliga
a copiar, contando paréntesis y no con `[^)]*`: los tres ejercicios de listas
reciben un puntero a función y una expresión regular que para en el primer `)`
devolvía `t_list *lst, int (*cmp`, justo donde saber que llega un comparador es
la mitad del ejercicio. Medido: 56/56 contestan, 0 contestan con su nombre.

## S. Los 14 desgloses señalados: 1 era un defecto, 13 no

El guion `audit-desglose` marcaba 14 ejercicios cuyo plan nombra una variable
que su solución no tiene, y decía «no son 14 errores: hay que mirarlos». Mirados
uno a uno, salen tres clases.

**Clase A — pseudocódigo a propósito (7).** `sort_list` dice «recorre la lista
comparando nodo con nodo->next»; `str_capitalizer`, «recorre la cadena con una
bandera inicio de palabra». No es código y no pretende serlo: el plan se lee
*antes* de escribir, y darle el código literal sería darle la respuesta.
Describen bien el algoritmo de su solución. No hay nada que arreglar.

**Clase B — misma idea, otros nombres (6).** `pgcd` explica Euclides con
`r = a % b` y la solución lo escribe con `tmp`; `ft_atoi` indexa `str[i]` donde
la solución avanza `*str++`; `swap_bits` parte el `return` de una línea en
`alto` y `bajo`, que se entiende mejor que el original. Son equivalentes, y en
el caso de `swap_bits` el plan es *mejor* que la solución.

**Clase C — otro algoritmo (1).** `ft_strrev`. El plan decía dos índices `i` y
`j` cruzándose en el centro; la solución calcula `len` y recorre con uno solo
hasta `len / 2`. Las dos invierten la cadena, pero el alumno leía un plan con
una variable `j` que no está en el código de al lado. Y no era la solución la
que iba por libre: `formulaClave` y el nombre de la versión («Con len calculado
y dos variables») ya decían `len`. Reescrito, y de paso pasa de 0 a 6 líneas
ancladas.

### Lo que sí destapó mirarlo: solo el 43 % del plan se enciende

El panel «El plan» promete encender la entrada que corresponde a la línea en
curso. Medido sobre los 56:

| | |
|---|---|
| Líneas de plan ancladas | **107 de 249 (43 %)** |
| Ejercicios con menos de la mitad anclada | **35 de 56** |

El emparejador no tiene la culpa: con un desglose escrito sobre el código de su
solución acierta entero (`ft_strlen` 5/5, `ft_strrev` 6/6 tras reescribirlo).
Lo que pasa es que los planes se escribieron como pseudocódigo, y el
pseudocódigo no se puede anclar a una línea.

Y ahí hay una tensión real que no se resuelve midiendo: **un plan en
pseudocódigo sirve mejor para leer antes de escribir; uno en código literal
sirve mejor para seguir la traza**. Reescribir los 35 subiría el anclaje y
empeoraría el primer uso. Las entradas sin anclar siguen leyéndose —solo no se
encienden—, así que hoy el coste es que la mitad del panel está quieta, no que
mienta. Es una decisión de producto.

## T. `/fundamentos` se quedaba en blanco, y lo rompí yo

`ReferenceError: scenario is not defined`. El visor de Stack Frames no dejaba
un hueco: se llevaba por delante la página entera —React desmonta el árbol y el
alumno ve blanco— en el pilar «Stack y Heap» y en la pestaña Laboratorio 3D.

La causa es una línea que borré al unificar los cinco reproductores en
`useStepPlayer` (`9aa4688`):

```diff
- const scenario = SCENARIOS.find((s) => s.id === activeScenarioId) || SCENARIOS[0]
```

El comentario que dejé justo encima —«Quinta copia del mismo reproductor. Ahora
es el hook común»— quedó presidiendo un componente que ya no arrancaba.

### Lo que importa más que la línea: por qué no lo vio nadie

| Guardián | Por qué no lo vio |
|---|---|
| `vite build` | No resuelve identificadores. Compila sin rechistar. |
| `npm run validate` | Mira los datos, no el código. |
| `npm test` | Prueba funciones puras. No renderiza un solo componente. |
| eslint | **No existe en el proyecto.** Es quien habría cantado `no-undef`. |

Un error que tumba una ruta principal pasó por los cuatro. `scripts/smoke.mjs`
es la red que faltaba y no añade dependencias —Playwright ya está en la
máquina—: abre cada ruta, cada pestaña de la ficha y cada botón de Fundamentos,
más seis recorridos de dos clics, porque este fallo vivía *dentro* de una
pestaña y un barrido de un nivel no lo habría pillado.

Comprobado que la red funciona, que es la parte que suele saltarse: borrada
otra vez la línea, `npm run smoke` falla nombrando el error y el camino exacto;
restaurada, pasa. No está en `npm test` porque necesita el build servido.

## U. Tres pilares sin ningún apoyo visual, y un 3D que sí valía

### Lo que faltaba

De los ocho pilares, **tres no tenían nada**: `interactive3D: 'none'` y punto
—ASCII, argc/argv y banderas de estado eran ocho párrafos y un cuestionario—.
Y los pilares 1 y 2 compartían el mismo visor abierto en la misma vista,
teniendo el componente las dos hechas (`'pointers'` y `'string'`).

No hacía falta inventar un visor para cada uno: hay 56 recorridos generados
ejecutando las soluciones de verdad, y para cada concepto hay un ejercicio del
examen que lo enseña mejor que un ejemplo de juguete.

| Pilar | Ejercicio | Qué se ve |
|---|---|---|
| ASCII | `rot_13` | el estado dice `c = r (114)`: la letra y su número a la vez |
| argc/argv | `do_op` | recibe **tres** argumentos: argv no es «el argumento» sino una fila |
| banderas | `str_capitalizer` | `capitalize` se enciende y se apaga recorriendo la frase |

Mismo componente que la ficha, mismo código: cero contenido nuevo que mantener.
Va a lo ancho de las doce columnas porque, medido, encajado en los 653 px del
detalle el dibujo quedaba del tamaño de un sello con media pantalla en blanco.

### Y una corrección a lo que dije antes

Había planteado sustituir los cuatro visores 3D «con datos a mano». Mirados en
el navegador, **no son «3D sin sentido»**: el de memoria enseña «42 C School»
como fila de chars con índices, direcciones, un cursor `*ptr` que la recorre y
el `'\0'` en rojo; el de stack, un marco etiquetado con `int a = 42 [0x1000]` y
seis pasos narrados. El 3D que no tenía sentido era el de la **ficha del
ejercicio**, que elegía escena entre ocho arquetipos por palabras del `id` —ver
la sección E—, y ese ya está sustituido. Cambiar estos habría sido tirar algo
que explica bien porque el dato sea ilustrativo, y en una página de
*fundamentos* un dato ilustrativo es lo correcto.

### De paso: una cadena corta de verdad se dibuja

`do_op 6 + 7` llama a `ft_atoi("6")`, y descartar ese carril por medir un solo
carácter dejaba el marco en blanco tres pasos seguidos. El descarte era para el
`argv[1]` inventado —el de `tab_mult 9`, una celda quieta mientras los cursores
iban por fuera—, no para un parámetro. Los pasos sin dibujo bajan de 56 a 49 de
1709; en `do_op`, de 11 a 5.

## V. La animación que enseñaba otro ejercicio, y los recorridos imposibles

Esta tanda sale de una pregunta: el recorrido visual dibuja el estado y resalta
la línea, pero **¿dice en algún momento lo que acaba de pasar?** No lo decía. Y
tirando de ahí aparecieron dos fallos más grandes que el que buscaba.

### V.1. «Animación Interactiva de la Lógica»: 53 de 56 animaban otra cosa

`LogicAnimator` traía la lógica escrita a mano para **tres** ejercicios
—`first_word`, `epur_str`, `expand_str`—. Para los **53 restantes** caía en una
animación genérica que copia `"  hello   world  "` carácter a carácter diciendo
«Procesando str[0] = ' '. Avanzamos.».

Medido ejecutando su propio generador fuera de React:

| ejercicio | pasos | primera nota |
|---|---|---|
| `ft_atoi` | 19 | `Procesando str[0] = ' '. Avanzamos.` |
| `sort_list` | 19 | `Procesando str[0] = ' '. Avanzamos.` |
| `print_bits` | 19 | `Procesando str[0] = ' '. Avanzamos.` |

Tres ejercicios que no se parecen en nada, la misma animación idéntica, bajo un
título que promete la lógica **de ese** ejercicio. Eso no es contenido
incompleto: es una respuesta equivocada con pinta de autoridad. El alumno que ve
«copiar hello world» en `print_bits` no tiene cómo saber que le enseñan otra
cosa — y `print_bits` es justo donde más perdido está.

**Lo que había al lado sin usar:** 56 recorridos reales, generados compilando y
ejecutando la solución oficial de cada ejercicio. Estaban enchufados solo en
tres pilares de `/fundamentos`. **53 de los 56 no se podían ver desde ninguna
parte.** Ahora la pestaña Simulador abre el recorrido del ejercicio que estás
mirando, y `LogicAnimator` (457 líneas) se ha ido.

### V.2. Trece recorridos enseñaban un programa que no puede existir

El generador submuestreaba: por encima de 48 pasos repartía los «interesantes» a
lo largo de la traza. Suena razonable. Y como **un retorno no cambia ninguna
variable**, el submuestreo se los comía. Resultado en `fizzbuzz`:

```
Entra en `ft_putnbr` con `n` = 7
Entra en `ft_putnbr` con `n` = 11     ← sin haber vuelto de la anterior
Entra en `ft_putnbr` con `n` = 13     ← ni de esa
`i`: 1 → 4 … `i`: 19 → 21             ← una `i++` que sube de tres en tres
```

No era una traza recortada: era un programa imposible. Pasaba en **13 de los 56**
y precisamente en los difíciles: `ft_split`, `flood_fill`, `sort_list`, `union`,
`inter`. En `sort_list` el submuestreo tiraba **5 pasos de 53**: destrozaba la
coherencia a cambio de nada.

Ahora se guarda un **tramo contiguo** (los primeros 47 pasos y el último). Un
tramo contiguo siempre es coherente. Se pierde el medio, y **se dice**: cada
recorrido guarda cuántos pasos omite y el hueco sale rotulado en pantalla. Un
hueco declarado en vez de cuarenta escondidos.

`src/data/lecciones.test.js` lo vigila: mostrados + omitidos tiene que dar la
traza entera. Es un fallo que no se ve compilando ni mirando la pantalla un
rato; hay que seguir la traza paso a paso para notarlo.

### V.3. El pie de foto de cada paso

El `desglose` escrito a mano da el POR QUÉ, pero solo engancha en el **43 %** de
los pasos: está redactado en pseudocódigo y bajar el listón del emparejador
ataría explicaciones a líneas que no son. En 6 de cada 10 pasos el alumno veía
un dibujo moviéndose **sin una palabra**.

`narrarPaso.js` da el QUÉ, y no se escribe: se deriva de comparar el paso con el
anterior. **1546 de 1709 pasos (90 %)** llevan frase:

```
Entra en `ft_atoi` con `str` = "-42"
`sign`: 1 → -1
`str` avanza a "42"            ← no «"-42" → "42"»: el puntero anda, la cadena no
`result`: 0 → 4
Escribe `fizz↵`                ← leído del propio `write(1, "fizz", 4)`
```

El valor **anterior** es lo único que no estaba en ninguna otra parte de la
pantalla: la tabla dice `result = 42`, no dice que hace un instante valía 4.

Los 163 pasos restantes se quedan mudos a propósito. `write(1, &argv[1][i], 1)`
se podría narrar indexando el argumento guardado, pero algunos ejercicios
modifican `argv[1]` en el sitio y entonces diría el carácter original: una frase
plausible y falsa. **Se para donde empieza la conjetura.**

Dos fallos propios encontrados al construirlo:

- **La condición nunca se narraba.** Escribí la rama que dice «la condición ya
  no se cumple: sale del bucle», con su contador de llaves. **Cero** de los 1709
  pasos cae en una línea de control: el instrumentador solo pone sonda en
  sentencias. Código muerto con un comentario que presumía de resolver el
  momento clave. Fuera.
- **La recursión se narraba como una variable nacida sola.** Detectaba el marco
  nuevo por el cambio de nombre de función, y `ft_putnbr` llamándose a sí misma
  sigue llamándose `ft_putnbr`. **36 entradas reales** en las 56 trazas. Ahora el
  marco se reconoce por la línea de la llave de apertura, y cada marco cuenta sus
  propias vueltas.

### V.4. Dos rótulos que enseñaban el error

- **`str = 1`.** La flecha de un puntero que anda se rotulaba como un índice.
  `str` no vale 1: vale una dirección, y el 1 es lo que ha avanzado. Quien lee
  `str = 1` aprende justo el malentendido que arruina los ejercicios de
  punteros. Ahora pone `*str`, que es lo que de verdad hay en la casilla
  señalada y la notación que tiene que aprender a leer.
- **Un cubo de 380 px para enseñar un número.** El lienzo medía 380 px de alto
  siempre y el encuadre estiraba el dibujo hasta llenarlo: `fizzbuzz`, que no
  tiene más que su `i`, salía como un cubo gigante con un 12 dentro y media
  pantalla en blanco debajo. Nada se entiende mejor por estar más grande. El
  dibujo ya no pasa de su tamaño natural y `height` es un techo, no una medida.

---

## W. Medir si cada dibujo dice algo, y un intento que la prueba tumbó

Con el recorrido ya en los 56 ejercicios, la pregunta siguiente es si el dibujo
**se mueve**. Métrica: cuántas imágenes distintas ve el alumno a lo largo de la
traza (firma de cajas: posición, etiqueta y tono).

Ninguno sale con una sola imagen. Cuatro salían con tres o menos:

| ejercicio | pasos | imágenes distintas |
|---|---|---|
| `print_bits` | 34 | **2** |
| `swap_bits` | 5 | 2 |
| `is_power_of_2` | 7 | 3 |
| `fprime` | 35 | **3** |

### W.1. `print_bits`: 34 pasos, dos dibujos

El byte se dibujaba bien y el bit en curso salía en una flecha debajo, pero
`bitRow` no recibía `toneOf`: el tono de cada casilla lo fijaba **el valor del
bit**, no cuál se estaba mirando. Las ocho casillas no cambiaban en toda la
traza. Y es el ejercicio donde el dibujo es *todo* el contenido.

Ahora se enciende la casilla que señala `i`. Que el 1 siga distinguiéndose no
dependía del color —lleva trama y lleva su etiqueta—, así que el color quedaba
libre para lo único que se mueve.

De paso, `octet` salía en la tabla de Estado como un cuadradito: `./print_bits 2`
guarda un `unsigned char` que vale 2, y 2 es STX. Ahora `\x02 (2)`.

### W.2. El intento que la prueba tumbó, y hacía bien

`fprime` dibuja `argv[1]` = `"12"`, quieta, 35 pasos, mientras `n` baja
12 → 6 → 3 → 1 sin que se vea. Medí cuántos marcos tienen un carril **y además**
contadores que no sirven de cursor: **19**, y son los que llevan el algoritmo
(`result` y `sign` de `ft_atoi`, `words` de `ft_split`, `swapped` de
`sort_list`, `capitalize` de `str_capitalizer`). Parecía un hallazgo claro.

Lo implementé —el acumulador dibujado junto al carril— y falló una prueba que ya
estaba escrita: *«con carril, los escalares no se dibujan: ya están en la
tabla»*, razonada así: **un número dentro de un cubo es una tabla con pasos de
más**. Tenía razón, y además es literalmente el defecto que este encargo pedía
quitar: la misma variable dos veces.

Lo revertí entero, incluido el código auxiliar que había añadido para sostenerlo
(`señalados`, el parámetro `y0` de `valueBars`). Deja escrito en el sitio por
qué no se hace, para que no se vuelva a intentar.

**La métrica medía mal.** `fprime` tiene tres dibujos porque `fprime` no recorre
ninguna estructura: es aritmética pura. Un diagrama no puede añadir ahí nada que
la tabla no dé ya. Lo que de verdad le faltaba era la frase por paso, y eso está
desde la tanda anterior.

Dos intentos de colocación fallaron antes de llegar ahí, y los dos los vi en una
captura, no razonándolos: apartar las barras a la derecha tapaba el `\0` de la
cadena, y mandarlas al fondo tapaba el rótulo `argv[1]`. En esta proyección
`sy = (x+y)·24 − z·26`, así que una barra de altura 6 se levanta 156 px y se mete
en la fila de arriba **haga lo que haga** con `x` y con `y`.

---

## X. 2272 KB de editor en la página con cronómetro

Medido con el navegador, no con el listado de `dist/`: cuánto JavaScript carga
de verdad cada ruta hasta quedarse quieta.

| ruta | antes | ahora |
|---|---:|---:|
| `/examen` | **3201 KB** | **929 KB** |
| `/ejercicio/*` | 1174 KB | 1174 KB |
| `/fundamentos` (portátil) | 1510 KB | 1510 KB |
| `/` | 366 KB | 366 KB |

De los 3201 KB de `/examen`, **2272 eran Monaco**. Entraban por importación
estática desde cuatro archivos que repetían las mismas dos líneas:

```js
import Editor from '@monaco-editor/react'
import '@/lib/monacoSetup'
```

`ExerciseDetail` ya había resuelto esto para el Dojo con un `lazy`, pero solo
ahí. Ahora hay **una sola puerta** —`EditorDeCodigo`— con su `lazy`, su
`Suspense` y su hueco reservado del alto exacto para que nada salte al llegar.
Cuatro copias menos, y el editor se baja cuando se va a usar.

Importa en `/examen` más que en ninguna otra: es la página con cronómetro. Lo
primero que el alumno necesita es leer el subject y que el reloj arranque, no
un editor que todavía no va a tocar.

Comprobado en los cuatro sitios con el navegador, porque un `Suspense` que no
resuelve no da ningún error: `/examen` monta el editor y acepta lo que se
escribe, `/practicar/ft_atoi` lo monta, el peldaño «Modifica» del Dojo lo monta
y el Decodificador de Subjects de `/herramientas` lo monta.

`EditorDeCodigo.test.js` vigila que no vuelva a colarse: ningún archivo fuera
de la puerta puede importar Monaco de forma estática, y dentro de la puerta
`monacoSetup` tiene que resolverse antes que `@monaco-editor/react` —al revés,
la primera carga saldría de jsdelivr y la PWA dejaría de arrancar sin red—. Es
un fallo que no se nota programando: la página funciona igual, solo tarda.

### Lo que NO se ha tocado, y por qué

- **`ejercicios` son 498 KB en tres rutas** para enseñar un ejercicio. Medido
  por campo: `versiones` 108 KB, `trampas` 71, `gdbSteps` 61, `campayoMetodo`
  55, `palacio` 36 — **331 KB (65 %) que usa una sola pestaña cada uno**.
  Partirlos en trozos perezosos como ya se hace con los recorridos es el
  siguiente ahorro grande, pero mueve contenido que cinco pruebas de datos y
  `validate` leen directamente de los módulos, así que no es un cambio de
  importaciones: hay que llevarse las pruebas detrás.
- **three.js son 512 KB en `/fundamentos`, solo en portátil**, porque el visor
  del primer pilar cae dentro del pliegue y `CuandoSeVe` no llega a ahorrarlo.
  Cargarlo con un clic en vez de al verse haría la página más ligera y el
  pilar peor: el visor ES el contenido de ese pilar.

## Y. 504 KB de datos para enseñar un ejercicio

La sección anterior dejaba esto apuntado como «el siguiente ahorro grande» y
con una excusa: que mover los datos obligaba a mover cinco pruebas detrás.

La excusa era falsa. Las pruebas leen `src/data/index.js` desde **Node**, no
desde el navegador. El problema nunca fue el barril; fue **quién lo importaba
en el navegador**.

### Lo medido

`src/data/index.js` importa los 56 ejercicios de forma estática. Rollup, al
ver un `import` estático, mete todo el subárbol en el chunk de quien importa.
Seis módulos de navegador lo importaban:

| Módulo | Lo que usaba del barril |
|---|---|
| `SubjectDecoderStudio` | **nada**: import muerto |
| `GlobalAiTutorDrawer` | la lista del selector, y un ejercicio |
| `ExamSimulator` | el conjunto del que sortea 3 |
| `Fundamentos` | tres ejercicios de ejemplo |
| `ExerciseDetail` | **uno**, y el `id` de sus dos vecinos |
| `PracticeMode` | **uno**, y el `nombre` del siguiente |

Ninguno necesitaba los 56. Cinco necesitaban uno o tres; uno no necesitaba
nada. Y mientras uno solo lo importara, el chunk no se podía partir: por eso
el intento anterior de diferir `/fundamentos` no movió la aguja ni un KB.

### Lo que se hizo

- **`src/data/cargarEjercicio.js`** — un `import.meta.glob` en modo perezoso
  sobre `./exercises/*/*.js` y un `Map` de memoria. `cargarEjercicio(id)`
  devuelve una promesa del módulo de ESE ejercicio. Un chunk de ~9 KB.
- **`src/hooks/useEjercicio.js`** — el hook, con guarda de obsolescencia: si
  el usuario salta de ejercicio mientras uno está bajando, la respuesta que
  llega tarde no pisa la pantalla.
- **`src/data/vecinos.js`** — `anteriorDe` / `siguienteDe` sobre el catálogo.
  Dos flechas necesitan dos `id`, no dos ejercicios enteros. Vive aparte de
  `cargarEjercicio.js` justo porque ese usa `import.meta.glob`, que solo
  existe dentro de Vite: importarlo desde `node:test` revienta, y estos sí se
  prueban.
- El import muerto de `SubjectDecoderStudio`, fuera.
- La regla de `manualChunks` que agrupaba `/src/data/exercises/` en un único
  chunk `ejercicios`, fuera: era ella la que impedía el troceo incluso cuando
  las importaciones ya eran dinámicas.

### El peso, medido en el navegador con la build de producción

| Ruta | Antes | Ahora |
|---|---|---|
| `/` | 366 KB | 366 KB |
| `/fundamentos` (móvil) | 999 KB | **506 KB** |
| `/fundamentos` (portátil) | 1510 KB | **1030 KB** |
| `/ejercicio/ft_atoi` | 1180 KB | **691 KB** |
| `/examen` | 929 KB | **436 KB** |

El chunk `ejercicios` de 504 KB ya no existe: hay 56 chunks de 8–10 KB y se
baja el del ejercicio que se está mirando.

`vecinos.test.js` vigila dos cosas. Que los vecinos encadenen el catálogo
entero y que un `id` inexistente no invente vecinos. Y una tercera, la que
importa de verdad: que **ninguna vista bajo `pages/`, `components/`, `hooks/`
o `store/` importe `@/data/index`**. Es la regla que hay que defender; sin
ella, un `import` de una línea devuelve los 504 KB a tres rutas y nadie se
entera, porque la página sigue funcionando igual.

### El fallo que apareció al diferir: `PracticeMode` con `key`

`PracticeMode` arranca tres estados con inicializadores perezosos que leen el
ejercicio: el código del editor, los tests y los argumentos. Un
`useState(() => ...)` corre **una vez, al montar**. Diferir el ejercicio lo
habría roto: llegaría después y los tres se quedarían vacíos para siempre.

Al partir la página en envoltorio (carga) y cuerpo (render) con `key={id}`
apareció un defecto que ya estaba y no tenía que ver con esto:

React Router reutiliza el componente cuando solo cambia el parámetro de la
ruta. `/practicar/ft_swap` → `/practicar/ft_putstr` **no desmontaba nada**. Los
tres inicializadores no volvían a correr, y no hay ningún efecto que los
reponga. El editor seguía mostrando el código del ejercicio anterior —y el
autoguardado, que escribe `code` en `42prep-code-${id}` en cuanto cambia la
clave, lo grababa encima del borrador del nuevo—. Es decir: pasar al siguiente
ejercicio **borraba lo que tuvieras escrito en él**. El `key={id}` lo arregla
de paso.

### Una ruta que nadie puede alcanzar, y una medición mal hecha

Al recorrer la navegación con el navegador para comprobar esto salió otra
cosa: en `/ejercicio/ft_strlen` recién cargado,
`document.querySelectorAll('a[href*="/practicar/"]')` devuelve **0**.

Escribí que la página de practicar estaba «enterrada tres niveles». **Era
falso, y el error fue mío al medir.** Hay un botón «Practicar» bien visible en
la cabecera del ejercicio; lo que pasa es que es un `<button onClick={() =>
navigate(...)}>`, no un `<a>`, así que mi consulta por anclas no lo veía. Se
llega a `/practicar/:id` desde cinco sitios: la cabecera global, la portada,
dos botones del detalle y el final de la práctica anterior.

Lo que sí es un defecto, mucho menor: un `onClick` que navega **no es un
enlace**. No se puede abrir en otra pestaña con el botón central ni con
`Cmd`+clic, no se puede copiar la dirección, y un lector de pantalla lo anuncia
como botón y no como enlace. Cambiados los dos del detalle a `<Link>`, que
navega igual del lado del cliente y además es una dirección.

Lo que sí está roto de verdad:

- **`/leccion/:id` no tiene un solo enlace ni una sola llamada a `navigate` en
  toda la aplicación.** Comprobado con `grep` sobre `src/`: solo aparece en la
  línea de `App.jsx` que registra la ruta. Una página entera inalcanzable.

Y al abrirla a mano, lo segundo: `src/data/lessons/index.js` tiene **una**
lección, `repeat_alpha`. Los otros 55 ejercicios responden «No hay lección
visual para X todavía».

La lección que existe no es relleno. Son seis pasos conceptuales —GUARDA,
BUCLE, FÓRMULA, RAMAS, ESCRITURA, CIERRE—, cada uno con su escena isométrica,
sus líneas de código resaltadas, su tabla de datos y su aviso de trampa
(«Olvidar el `else` deja `repeat` con el valor de la vuelta anterior»). Es
exactamente el modelo de byte-sized-algorithms, y es algo que la traza
automática **no puede** derivar: la traza enseña lo que pasa, esto enseña por
qué.

Así que no se borra: se enseña. `LessonView` entra en la pestaña **Lógica**
cuando el ejercicio tiene lección, encima de los bloques que se construyen
solos a partir de `formulaClave` / `desglose` / `trampas`. Sin pestaña nueva
—ya son diez— y sin ruta aparte: `LessonPage.jsx` y `/leccion/:id` se van,
porque su único trabajo era alojar algo que pertenece a una pestaña. Lo dice
el comentario del propio registro de lecciones, escrito antes que yo: «Un
ejercicio sin lección simplemente no muestra la pestaña».

Quedan 55 lecciones por escribir a mano. Eso es trabajo de contenido, no de
código, y conviene saber el coste: la de `repeat_alpha` son 209 líneas.

### La prueba que queda detrás

`src/rutas.test.js` lee las rutas de `App.jsx` y, para cada una, busca en el
resto de `src/` una dirección que lleve a ella. Si no hay ninguna, falla con
el nombre de la ruta huérfana.

Comprobado que detecta el defecto real: volviendo a meter `/leccion/:id` en
`App.jsx`, falla y la nombra.

Y la primera versión de esa prueba **pasaba cuando no debía**. Buscaba el
prefijo con un `includes` sobre el fichero entero, así que daba por enlazada
la ruta porque un comentario mío —el que explica en
`LeccionDelEjercicio.jsx` por qué se quitó— la nombraba. Un comentario no es
una puerta. Ahora quita los comentarios antes de buscar, y hay una segunda
prueba que vigila justo eso.

### De paso: el riel de pasos se pisaba a sí mismo

Al ver la lección dentro de la pestaña salió un defecto de maquetación que en
su página ancha no se notaba: los siete rótulos de «En esta lección» se
superponían y no se leía ninguno.

La causa: cada `<li>` era `flex-1 min-w-0` y el botón de dentro `min-w-[84px]`.
El `li` encogía por debajo de 84 px —`min-w-0` se lo permite— y el botón se
salía por encima del vecino. **El ancho mínimo tiene que estar en el elemento
flexible, no en su hijo.** Ahora el riel envuelve en dos filas en vez de hacer
scroll horizontal. Medido con Playwright: 7 rótulos, 0 pares que se pisen.

## Z. Cincuenta y cinco pasos con la caja vacía

La sección W medía si cada ejercicio **dibuja algo**: ninguno se quedaba sin
apoyo visual. Esa medida era demasiado generosa, y se me pasó por cómo la
escribí: `pasos.some(...)`. Con que UN paso de los 48 dibujara algo, el
ejercicio contaba como resuelto.

La pregunta buena no es si el ejercicio dibuja algo. Es **si al alumno le
aparece una caja vacía al pulsar «siguiente»**.

Medido paso a paso sobre las 56 trazas: **55 pasos de 1709 abrían el
escenario en blanco, repartidos en 13 ejercicios**. Y no en cualquier sitio:

| ejercicio | en blanco | de |
|---|---|---|
| `max` | 6 | 20 |
| `print_bits` | 6 | 34 |
| `sort_int_tab` | 6 | 34 |
| `ft_swap` | 5 | 13 |
| `ft_range` / `ft_rrange` | 5 | 33 |
| `do_op` | 5 | 35 |

En `max` los seis son los **seis primeros**. El alumno pulsa «ver la solución
oficial ejecutándose», y lo que ve es un rectángulo vacío; tiene que avanzar
seis veces para que aparezca algo. Es exactamente el fallo que esta sección
del proyecto venía a arreglar, sobreviviendo dentro del arreglo.

### Por qué

Ya existía una regla para esto —el bloque `0bis` de `sceneAt`, que dibuja la
línea de comandos cuando el marco de `main` no tiene nada más— y estaba
escrita **por marco**: `argumentos: vacio ? args : []`. `max` dibuja su array
`tab` durante catorce de sus veinte pasos, así que su marco no es «vacío», así
que no recibía los argumentos **en ningún paso**, incluidos los seis en los que
no había absolutamente nada más que enseñar.

La regla era estricta a propósito, y por buenas razones medidas en su momento:
con una más suelta, `first_word` enseñaba el mismo texto dos veces y en `max`
la barra de `tab` se montaba encima de las cajas de `argv`.

### El arreglo

Por **paso**, no por marco, y como último recurso: si un paso no dibuja nada,
y en ese paso existe `argv` —o sea, estamos en `main`—, se pinta la línea de
comandos. Los dos problemas de la regla suelta desaparecen solos: donde el
array ya se dibuja, el paso no está vacío y la fila no se añade.

Y va **envolviendo** a la función, no dentro: `sceneAt` tenía un `return`
temprano para el modo bits que se saltaba cualquier cosa puesta al final.
Metido dentro, los blancos bajaban de 55 a 10 y `print_bits` conservaba los
seis suyos justamente por ese `return`. Envolviendo quedan **4**.

Los cuatro que quedan no tienen arreglo por esta vía, y da igual cuánto se
insista:

- **`ft_swap`, 2**: son la llave y `int tmp;` dentro de `ft_swap`, donde no hay
  `argv` ni ninguna variable con valor. Pintar ahí los argumentos del programa
  sería enseñar el estado de otro marco de pila.
- **`fizzbuzz`, 2**: no recibe argumentos, así que no hay línea de comandos que
  pintar, y en esas dos líneas no vive ninguna variable.

`sceneFromTrace.test.js` vigila ahora los **pasos**, no los ejercicios, con
esos dos ejercicios declarados por nombre: cualquier paso nuevo que salga en
blanco rompe la prueba.

---

## Lo que queda pendiente

- **Las tablas de banderas de `inter` y `union`** (`int visto[256]`) y los
  arrays devueltos por `ft_range`/`ft_rrange` siguen sin dibujarse. Son lo
  único que queda de la cuenta de la sección AG: 35 compases de 314 con dos
  piezas o menos, y la mayoría de esos 35 es porque no hay más que enseñar. Las
  primeras porque 16 de 256 celdas no enseñan nada; los segundos porque su
  tamaño no viaja al lado y no hay forma de acotarlos sin suponer.
- ~~**Los 56 ejercicios en un solo trozo**~~ — **hecho**, sección Y. Y la
  excusa que hay escrita arriba era falsa: «varios de ellos los necesitan
  todos de verdad». Ninguno los necesitaba. Lo que necesitaban era el
  **catálogo** —id, nombre, nivel— que ya existía, y el ejercicio concreto que
  se está mirando.
- **Decidir qué es el desglose**: pseudocódigo para leer antes de escribir, o
  el código literal de la solución para que el panel «El plan» se encienda con
  la traza. Hoy es lo primero. Medido sobre los 56: de las **249 líneas de
  desglose, solo 60 (24 %) casan literalmente** con alguna línea de
  `versiones[0].codigo`, y 55 de los 56 ejercicios tienen al menos una que no
  casa. No es desorden: es que el desglose está escrito para leerse —`if
  minúscula: n = c - 'a' + 1;`, `else if (i % 15 == 0) ...fizzbuzz`— y, cuando
  sí es código, la **Norma 42 prohíbe declarar e inicializar en la misma
  línea**, así que el desglose dice `int i = 0;` donde la solución tiene `int
  i;` y, cuatro líneas más abajo, `i = 0;`. Cualquier anclaje automático sobre
  esto acertaría en una parte y señalaría la línea equivocada en el resto, que
  es peor que no señalar ninguna.
- ~~**Lecciones visuales escritas a mano**: faltan 55~~ — **hecho**, sección
  AE. Y la estimación de arriba («unas 11 000 líneas») era falsa: multiplicaba
  las 209 líneas de `repeat_alpha` por 55 sin ver que **170 de esas 209 son la
  escena**, y las escenas ya estaban hechas desde la sección Z. Costaron
  **1 412 líneas**, 25,7 por ejercicio. El límite de `flood_fill` que esa
  sección daba por pendiente también está hecho, y lo que destapó al hacerlo
  —cuatro defectos más, dos de ellos míos— está en la sección AF.
- **Firebase en el navegador**: los 674 KB ya no se descargan sin sesión (la
  portada pasó de 1122 a 450 KB). Lo que no se ha podido probar aquí es el
  camino con cuenta: entrar, sincronizar y volver a entrar pide un proyecto de
  Firebase real.
- **Sin eslint**: el proyecto no tiene ninguno, y por eso un `no-undef` llegó a
  publicarse (sección T). `npm run smoke` cubre ahora lo que se ve al abrir la
  página, pero un linter lo habría parado antes de compilar. Instalarlo
  requiere permiso para añadir una dependencia de desarrollo.
- **El 3D en portátil**: `CuandoSeVe` ahorra los 512 KB de three.js en móvil,
  pero no en portátil, donde el visor del pilar 1 cae en el pliegue. Medido,
  `/fundamentos` pasa de 1651 KB en móvil a 2174 KB en portátil. Es real, pero
  es el tercer problema de peso, no el primero: ver la sección P.
- **`firebase-applet-config.json`** lleva la clave web commiteada. Es pública por
  diseño, pero conviene revisar las reglas de Firestore para `users/{uid}`:
  ahí es donde está el control real.

---

## AA. El botón del tutor tapaba el final de todas las páginas

Visto en una captura de móvil de la portada, no en ninguna prueba: el botón
flotante «Profesor 42 IA» se comía la frase de la tarjeta «Próximos a
repasar». «No tienes ejercicios pen…» y ahí acababa.

No era un fallo de esa tarjeta. El botón es `fixed bottom-5 right-5`, mide
**160 px de ancho** porque lleva el rótulo al lado del icono, y el contenedor
de scroll no dejaba hueco al final. Así que en móvil tapaba la esquina
inferior derecha de **cualquier** página, y lo que cayera ahí no se podía
sacar de debajo: no hay scroll que lo rescate si no hay sitio al que
desplazarse.

Dos cosas, porque una sola no basta:

- **El rótulo, solo cuando hay sitio** (`hidden sm:inline`). En móvil el botón
  pasa de 160×46 a **46×46**: un círculo, que es lo que tapa un dedo de todas
  formas. Medido en los dos anchos.
- **`pb-24` en el `<main>`**, para que lo último de cada página pueda subir por
  encima del botón al desplazarse.

Y el nombre pasa a `aria-label` en vez de un `<span class="sr-only">`: con el
span, en escritorio un lector de pantalla anunciaba el botón dos veces —el
rótulo visible y la copia oculta—.

## AB. La prueba que cierra el bug número 1: los 56, por la interfaz de verdad

El resumen de arriba dice, de la versión que había: *«En producción, el 39% de
los tests fallan aunque el ejercicio esté perfecto»*. Toca demostrar que ya no.

No bastaba con compilar los 56 por línea de comandos —eso ya lo hace
`scripts/gen-lecciones.mjs`—, porque el fallo **no estaba en gcc, estaba en el
camino**: en cómo la página le entregaba los argumentos. Así que la prueba
tiene que pasar por la página.

Con Playwright, uno por uno, los 56: abrir `/practicar/<id>`, dejar en el
editor la solución canónica del propio ejercicio (`versiones[0].codigo`),
pulsar **Compilar**, y leer el marcador.

```
ejercicios probados:              56
con todos los tests en verde:     56
con algún fallo:                   0
errores de compilación:            0
errores de JavaScript:             0
tests ejecutados y pasados:      314
```

Corrido **dos veces**. La primera vuelta iba contra el servidor que, sin yo
saberlo, servía el build de desarrollo: ese es el defecto de la sección AC, y
lo descubrí mientras comprobaba otra cosa. El código de la aplicación es el
mismo en los dos casos y el resultado salió idéntico, pero una afirmación de
este peso no vale apoyada en una medición que no era lo que yo creía. La tabla
de arriba es la segunda vuelta, contra `npm start` con la build de producción
servida de verdad.

Y dentro de esos 314 están justamente los que rompía el defecto que
describiste. `first_word` tiene siete, y sus entradas son:

| entrada | lo que la hace difícil |
|---|---|
| `"hello world"` | **un** argumento con un espacio dentro |
| `"  hello"` | espacios por delante |
| `"\thello there"` | tabulador y espacio |
| *(ninguna)* | `argc == 1` |
| `""` | cadena vacía |
| `"   "` | solo espacios |

`"hello world"` es literalmente tu frase: *«parece que recibiera dos argumentos
pero es solo uno»*. Pasa, y pasan las siete.

## AC. `npm start` arrancaba el servidor de DESARROLLO

Esto salió comprobando lo de la sección siguiente, y es más gordo que lo que
iba buscando.

`server.ts` decide así:

```js
if (process.env.NODE_ENV !== 'production') {   // ← servidor de desarrollo
```

Y **ninguno de los dos scripts ponía la variable**: `"dev": "tsx server.ts"`,
`"start": "node dist/server.cjs"`. Así que `npm start` —el arranque de
producción, el que corre sobre `dist/server.cjs`, un fichero que solo existe
después de compilar— se metía por la rama de desarrollo, levantaba Vite en
modo middleware y servía el `index.html` del proyecto. **`dist/` entero se
ignoraba.**

Se ve pidiendo la raíz:

```
$ curl -s http://localhost:3000/ | grep -c registerSW
0
$ curl -s http://localhost:3000/ | grep -c react-refresh
1
```

Consecuencias, por orden de gravedad:

1. **La PWA no existía en producción.** El `<script src="/registerSW.js">` lo
   inyecta `vite-plugin-pwa` en `dist/index.html`, y ese HTML no se servía
   nunca. El service worker no se registraba; `navigator.serviceWorker
   .getRegistrations()` devolvía `[]`. Sin modo sin conexión, sin instalación
   en la pantalla de inicio, sin caché.
2. El navegador recibía módulos sin minificar y compilados al vuelo.
3. `npm run build` producía 176 ficheros que no los leía nadie.

Arreglado al revés: el desarrollo se pide explícitamente
(`NODE_ENV === 'development'`) y lo demás es producción, que es lo que
corresponde a un binario que solo existe tras compilar. Y los dos scripts
ponen la variable, por si alguien lanza el fichero a mano.

Comprobado después: la raíz trae `registerSW`, no trae `react-refresh`, el
service worker se registra en `/sw.js` y deja **181 entradas** en
`workbox-precache-v2`. El `/api/compile-local` sigue respondiendo.

> Y por honestidad: las pruebas de la sección AB las había corrido contra
> este servidor, o sea **contra el build de desarrollo sin saberlo**. El
> código de la aplicación es el mismo y el resultado no cambia, pero la
> afirmación no valía hasta repetirlas contra producción de verdad.
> Repetidas, con la build servida de verdad: 56 de 56, 314 tests, idéntico.

## AD. 5,84 MB que el service worker se bajaba por detrás

Las secciones P, X e Y sacaron Monaco, Firebase y los 56 ejercicios de la
carga inicial de cada ruta. Medido el `dist` después de todo eso, el service
worker **precacheaba 5,84 MB en la primera visita**:

| | KB |
|---|---|
| Monaco | 2340 |
| resto de js (los 56 ejercicios, las rutas, React) | 2137 |
| Firebase | 892 |
| three.js | 512 |
| css, iconos, fuentes, html | 103 |

O sea: el trabajo de no descargar el editor hasta usarlo servía medio segundo,
hasta que el SW se lo bajaba igual por detrás. `globPatterns: ['**/*.js']` se
lleva todo lo que haya en `dist`.

Lo que decide el caso no es el peso, es **para qué sirve** precachear cada uno:

- **Monaco** son 2340 KB de editor, y sin conexión **el editor no puede
  compilar**: `compileAndRun` va contra `/api/compile-local`, Judge0 o
  Wandbox, y los tres son red. Precachearlo «para el modo sin conexión» es
  guardar un editor que ahí no hace su trabajo.
- **Firebase** son 892 KB para sincronizar contra Firestore, que es red por
  definición.
- **three.js** sí se queda: el visor de `/fundamentos` dibuja igual sin red.

Fuera del precacheo los dos primeros, con `CacheFirst` en `runtimeCaching`
para que se guarden la primera vez que se usan de verdad. Medido en el build:
**5,84 → 2,75 MB**, y no se pierde nada que antes funcionara sin conexión.

---

## AE. Las 55 lecciones que iban a costar 11 000 líneas, y costaron 1 400

En «Lo que queda pendiente» yo mismo había escrito esto:

> Faltan **55**, y el coste real es el de `repeat_alpha`: 209 líneas, siete
> pasos, cada uno con su escena, su texto de 40 palabras, sus líneas de código
> y su trampa. [...] unas 11 000 líneas escritas a mano, ejercicio por
> ejercicio.

Esa cuenta era correcta y la conclusión era falsa. Multiplicaba el coste de
`repeat_alpha` por 55 sin preguntarse de dónde salían sus 209 líneas. Al
mirarlo: **de las 209, unas 170 son la escena**. Funciones que colocan las
cajas, calculan qué carácter va encendido, componen la salida parcial. Solo
unas 40 son la lección: los siete textos, las líneas a resaltar, los pies.

Y las escenas ya estaban hechas. `sceneFromTrace` dibuja los 56 ejercicios
desde su traza —lo que hay en memoria en cada paso— desde la sección Z. Lo que
faltaba no era dibujar: era **decir qué paso mirar y por qué**.

### El guion: veinte líneas en vez de doscientas

Un guion no dibuja nada. Señala:

```js
{
  tag: 'ENTRADA',
  titulo: 'Llega un puntero, no una cadena',
  cuerpo: '...',              // 40 palabras
  aviso: '...',               // la trampa del examen, opcional
  lineas: [1, 14],            // qué encender en el panel de código
  en: { linea: 12, vez: 1 },  // de qué paso de la traza sale la escena
  pie: 'Lo que se escribió en el terminal.',
}
```

`en: { linea, vez }` es la bisagra. `leccionDesdeGuion` lo resuelve contra la
traza real: busca los pasos que ejecutaron esa línea, coge la vez que se pide,
y de ahí saca la escena, el panel de variables y el resaltado. Si la línea es
de control y no dejó paso propio, cae en el primero que la pasa. Si se piden
más vueltas de las que hubo, se queda en la última.

Resultado medido: **55 guiones, 1 412 líneas**, 25,7 por ejercicio. Frente a
las 11 000 estimadas. La diferencia entera es reutilización, que es
exactamente lo que se pidió al principio de todo esto.

### Lo que el test caza, y que yo no habría visto

`src/data/guiones.test.js` comprueba por cada compás de cada guion que la línea
cae en un paso real, que la escena no sale en blanco, que las líneas a
resaltar existen, y que **los compases avanzan en el tiempo**.

La última no es cosmética y no se me ocurrió a priori: salió de una lección mal
escrita. El instrumentador apunta la línea de una llamada **cuando ya ha
vuelto**, así que anclar un compás ahí lo coloca después de todo el cuerpo de
la función. En `ft_swap` el compás «PUNTEROS» estaba en la línea 18 de `main`
—la llamada—, y el panel de datos **ya mostraba los valores intercambiados**
tres pasos antes de que la lección contara el intercambio. Destripaba el final.

La comprobación de orden encontró **siete más** del mismo tipo: `fizzbuzz`
imprimía `i=1` después de haber contado hasta 3, `do_op` enseñaba el error
después de imprimir el resultado, `ft_strdup` el fallo de `malloc` después de
haber copiado, `lcm`, `add_prime_sum`, `print_hex`, `ft_itoa`,
`ft_list_foreach`, `ft_list_remove_if`, `rev_wstr`. Dos hubo que reescribirlos
enteros.

El test caza también lo que se rompa en el futuro, que es su razón de ser: si
una solución cambia y se regeneran las trazas, un ancla puede apuntar a un paso
que ya no existe. Sin el test, ese compás se queda en blanco y nadie se entera.

### Tres arreglos que salieron de escribir las lecciones

**`ft_swap` dibujaba dos pasos en blanco.** Sus variables son `a = 0xa2` y
`b = 0xa3`: direcciones. Ninguna de las formas de `sceneFromTrace` sabe qué
hacer con una dirección, así que no dibujaba nada —en el único ejercicio cuyo
tema *es* que una variable sea un sitio y no un número—. Ahora, cuando no hay
otra escena, se dibuja una caja por puntero con la dirección dentro y el nombre
debajo. No hay flecha: el instrumentador no sabe a qué apunta, así que no se
inventa. Se dibuja que **es** una dirección. Pasos en blanco en los 56: de 4 a 2
—los dos que quedan son el `{` y el `int i;` de `fizzbuzz`, donde no hay nada
honesto que dibujar—.

**`is_power_of_2` dibujaba su `n` como una barra de altura 1.** El detector de
«esto es un ejercicio de bits» buscaba `<<`, `>>`, `& 1`... pero no `n & (n - 1)`,
que es *todo* el truco de ese ejercicio. Añadido el patrón, con un operando
exigido a la izquierda del `&` para no confundirlo con el `&` de coger una
dirección, que nunca lo lleva. Medido sobre los 56: el único que cambia de
criterio es ese. Ahora dibuja los ocho bits con el `2^0` encendido.

**`inter` gastaba 42 de sus 48 pasos poniendo a cero un array.** El generador
guardaba un tramo contiguo de la traza, así que un `while (i < 256) visto[i++] = 0;`
se comía el presupuesto entero antes de llegar al algoritmo. Ahora se colapsan
las vueltas repetidas de una misma línea: se guardan las dos primeras y la
última, y el aviso de la pantalla dice cuántas se omitieron. `inter` traza el
algoritmo de verdad. En total: **1 685 pasos guardados de 3 407 ejecutados**,
30,1 por ejercicio.

### `flood_fill`: el límite que había aquí, y la cadena que destapó

> **Esta sección decía otra cosa, y se ha reescrito.** Lo que ponía era que la
> lección de `flood_fill` «ancla donde hay escena —la rejilla de `make_area`—»
> y que el arreglo de verdad, un presupuesto por función, «no está hecho». Las
> dos frases eran falsas: no había ninguna rejilla en pantalla, y el arreglo sí
> se hizo. Lo que pasó al hacerlo está en la sección AF, porque destapó cuatro
> defectos más que no tenían nada que ver con `flood_fill`.

Sus 48 pasos estaban **todos** dentro de `make_area`, el copiador de rejilla del
arnés. `fill`, `flood_fill`, `print_area` y `free_area` no aparecían en la
traza. Era el único de los 56 al que le pasaba.

Se podría haber arreglado generalizando el colapso a ciclos de varias líneas, y
lo probé. **Lo descarté**: un límite de tres ciclos destroza los bucles que sí
enseñan. El guion de `print_bits` ancla en la vuelta 7 y la vuelta 8 de sus ocho
bits, porque el sentido del ejercicio está precisamente en ver los ocho. Cambiar
un ejercicio roto por diez empobrecidos es un mal cambio.

El que sí sirve es un presupuesto **por función**, y está en AF.

### Comprobado

- `npm test`: **224 pasan, 0 fallan**.
- Los **56** recorridos por el navegador sobre la build de producción: todos los
  compases dibujan, el panel de código enciende línea en todos, cero errores de
  consola.
- Y una corrección a una medición mía anterior: el primer verificador que
  escribí decía «sin resalte» en **todas** las lecciones, incluida
  `repeat_alpha`, que yo sabía buena. Eso no delataba la app: delataba el
  selector. `CodePanel` marca la línea con un `boxShadow` en el estilo en línea,
  no con una clase. Peor: buscaba el contador de pasos como `Paso N / M` cuando
  la pantalla pone `N / M`, así que el bucle por pasos **no se ejecutaba
  ninguna vez** y el «ninguno vacío» de antes no medía nada. Arreglado, vuelto a
  medir. Si una comprobación acusa a todo por igual, lo primero que hay que
  dudar es de la comprobación.

---

## AF. Tirando del hilo de `flood_fill`: cinco defectos, y dos eran míos

La sección AE dejaba `flood_fill` como «honesto y peor que las otras 55». Al ir
a arreglarlo salieron cuatro cosas más, ninguna suya. Van en orden de
aparición, porque cada una solo se ve después de arreglar la anterior.

### AF.1. El presupuesto de pasos era global

Si lo primero que hace el programa es un bucle largo, se come los 48 pasos
antes de llegar al algoritmo. Medido sobre los 56, le pasaba a uno:
`flood_fill` los gastaba dentro de `make_area`.

El arreglo no es un caso especial. La regla es **«toda función que se ejecuta
sale en la lección»**, y hay una función nueva que se aplica exactamente cuando
esa regla se incumple: reparte el presupuesto por llenado de agua, sirviendo
primero a las funciones con menos pasos —que caben enteras— para que lo que no
gastan engorde la cuota de las demás. Blast radius medido antes de tocar nada:
de los 11 ejercicios que agotan los 48 pasos, **solo `flood_fill` dejaba alguna
función sin visitar**, y al regenerar las 56 trazas **cambió un solo fichero**.

El test de los guiones lo cazó al instante, que es para lo que está: `flood_fill
/ MARCAR ANTES: cae en el paso 0, anterior al 15 del compás de antes`.

### AF.2. El escenario dibujaba un argumento que el marco no tiene

Y aquí está lo que de verdad le pasaba a `flood_fill`, que no era lo que yo
había escrito. Sus pasos dentro de `make_area` **no dibujaban una rejilla**.
Dibujaban las letras `s a m p l e` —el token que el arnés le pasa por la línea
de órdenes— mientras los pies de foto que yo mismo había escrito decían «la
rejilla, celda a celda» y «el array de filas, recién reservado».

No es un dibujo pobre. Es un dibujo de otra cosa con un rótulo que afirma lo que
no se ve, que es el defecto que este proyecto arrastraba en dos sitios más y el
peor de todos: el alumno no tiene cómo saber que le engañan.

La causa: un marco que no dibuja nada heredaba los argumentos del terminal. Para
`main` eso es bueno y está razonado en el código —une lo que escribes en
`./solution "hola"` con lo que entra en la función—, pero se aplicaba a todos los
marcos. Y había un segundo camino, peor: si el marco tiene una `i` que se mueve,
se le inventaba un carril `argv[1]` para que la `i` tuviera algo a lo que apuntar.
`make_area` tiene una `i` y una `j`.

**Medido: 149 pasos de 12 ejercicios** pintaban el argumento donde no está.

Ahora hacen falta dos condiciones, y las dos son comprobables: que el marco
tenga `argv`/`argc` entre sus variables, o que su firma reciba un `char *` de
**una** estrella. `ft_atoi(char *str)` sigue dibujando su cadena;
`make_area(t_point size, char **zone)` y `cmp_int(int *a, int *b)` ya no. El
tipo trazado no sirve para decidirlo —el instrumentador aplana `char *`, `char
**` e `int *` a la palabra «puntero»—, pero la firma sí, y la fuente ya viajaba
hasta ahí para el detector de bits.

Quedan 85 pasos marcados por mi detector. Los he mirado uno a uno y son cadenas
de verdad: `iter` tiene `s=hello` en ámbito, `ft_itoa` dibuja el resultado que
construye. El detector se equivoca porque compara el dibujo con el argumento del
programa, y en esos casos coinciden. Pasos en blanco sobre los 56: siguen siendo
**2 de 1685**, los mismos de antes.

### AF.3. La rejilla sí se puede dibujar, pero no desde la traza

El instrumentador guarda `zone` y `tab` como dirección, y eso no tiene arreglo
razonable. Pero el dato existe y está a la vista del alumno: es el literal `char
*zone[]` del código, en el mismo panel, dos dedos a la izquierda del dibujo. Y
la salida real está en `stdout`.

Un compás puede traer ahora su propia `escena`. No es una puerta para inventar:
la lección escrita a mano de `repeat_alpha` ya construía las suyas así, y lo
único que se hace es dejar que el formato corto llegue donde llega el largo.
Quien use el hueco tiene que poder señalar de dónde sale cada caja.

Los seis compases de `flood_fill` dibujan la rejilla de verdad, y comprobado por
programa, no por lectura: el literal del guion coincide con el del código, el
resultado coincide con `stdout`, y el relleno calculado desde `begin = {7,4}` da
exactamente esa salida —**22 unos a F, 18 ceros intactos**—.

Esa comprobación encontró **una afirmación mía falsa**: había escrito que «los
unos del interior rodeados de ceros tampoco se rellenan», y en este mapa se
rellenan los 22. Reescrito por lo que sí es cierto, y la regla general —el
relleno no cruza en diagonal— puesta como aviso, sin decir que el dibujo la
enseñe.

### AF.4. El panel de código señalaba una línea y enseñaba otra

Al mirar la pantalla: la cabecera decía «líneas 75–81» y solo se veía la 75,
pegada al borde de abajo. El literal del que habla el texto quedaba fuera.

La causa era `scrollIntoView({ block: 'nearest' })` sobre la primera línea
encendida. Con un rango, el navegador la sube hasta el borde más cercano y las
demás se quedan fuera.

Ahora se busca la ventana del alto del panel donde caben **más** líneas
encendidas y se centra lo que haya dentro. Medido en pantalla: `sort_list` pasó
de enseñar 1 de 5 a **4 de 5**, `ft_list_foreach` de 1 de 4 a **3 de 4**,
`ft_list_size` y `print_bits` a 3 de 4. Los que siguen incompletos piden líneas
separadas por más de lo que cabe —`sort_list` pide la 2 y la 60— y ahí no hay
desplazamiento que valga.

Se calcula sobre la caja en vez de llamar a `scrollIntoView` porque ese mueve
**todos** los contenedores con desplazamiento, la página incluida, y centrar
dentro de un panel no debe dar un salto a la página.

**Y aquí me metí un fallo yo**, que es la parte que importa de esta sección: la
primera versión medía con `offsetTop`, que se cuenta contra el ancestro
*posicionado* más cercano, y el `<pre>` no lo es. El panel saltaba a un sitio
donde no había nada encendido. **17 pasos de seis ejercicios se quedaban sin una
sola línea resaltada a la vista** y los tests seguían en verde.

Lo vio el navegador, no el razonamiento. Y casi no lo ve: mi verificador contaba
las marcas **presentes en el DOM**, que es como no medir nada, porque el panel
tiene su propio desplazamiento. Reforzado para medir visibilidad real, y ahí
aparecieron los 17.

### AF.5. La insignia de la cabecera mentía

Ponía siempre `líneas <mínima>–<máxima>`, y eso solo es cierto si el tramo es
seguido. **Medido: 160 de 314 compases** resaltan líneas sueltas, así que más de
la mitad de las veces nombraba un rango lleno de líneas apagadas. En `flood_fill`
ponía «líneas 19–74» para tres líneas.

Un rótulo que no coincide con lo que se ve enseña a no fiarse de los rótulos.
Ahora dice las líneas cuando son pocas y cuántas hay cuando son muchas.

### Lo que esto deja dicho

Dos de los cinco defectos los metí yo en esta misma sesión, y los dos se vieron
solo mirando la pantalla. El patrón que se repite en toda esta auditoría:
**cuando una comprobación da verde en algo que no has mirado, dudar primero de
la comprobación.** El verificador que contaba marcas en el DOM daba verde sobre
17 pasos rotos, igual que el que buscaba el contador como `Paso N / M` —sección
AE— daba verde sin ejecutar ni una vuelta.

Comprobado: **224 tests pasan**; los 56 por el navegador sobre el build de
producción con el verificador reforzado; y el recorrido paso a paso de tres
ejercicios pulsado hasta el final, con la línea marcada a la vista en todos los
pasos.

---

## AG. Las cuatro lecciones que no dibujaban nada

Con las 56 lecciones escritas, la pregunta que faltaba por medir es la del
encargo: «hay mucho texto y debe ser más visual todo». Medida con
`construirLeccion` —el camino real de la app— sobre los 314 compases:

| | compases con ≤2 piezas |
|---|---|
| antes | **54 de 314**, y cuatro lecciones enteras sin dibujar nada |
| ahora | **35 de 314**, ninguna lección entera |

Dos piezas o menos no es apoyo visual: es un número con marco.

### `paramsum` no tenía un dibujo pobre: tenía un caso mal elegido

Suma `argc - 1`. El generador ejecuta todos sus tests y se queda con el que
más líneas distintas toca; a igualdad, el más cercano a 24 pasos. Pero
`paramsum` **no tiene bucle**, así que `./a.out a` y `./a.out 1 2 3 4 5` tocan
exactamente las mismas líneas y dan los mismos nueve pasos. Empatado todo,
ganaba el primero de la lista: un argumento, en un ejercicio cuyo tema es
contar argumentos.

Desempate nuevo, y general: a igualdad de cobertura y de longitud, gana el que
trae más argumentos. Los argumentos se dibujan, así que más argumentos es
literalmente más dibujo, y donde esto se aplica suele ser además el tema. Al
regenerar las 56 trazas cambió **un solo fichero**.

### Las otras tres

**`fizzbuzz`** —una caja con un número en los seis compases— dibuja ahora la
tira de salida real, `1 2 fizz 4 buzz fizz 7 8 fizz buzz 11 fizz 13 14
fizzbuzz`, con lo ya escrito en firme, lo que falta en gris y la posición en
curso encendida. Así el compás del orden de los `if` se explica solo: el
«fizzbuzz» de la posición 15 está a la vista mientras el texto cuenta por qué
hay que preguntar por el 15 primero. De paso, su compás de recursión decía
«ft_putnbr(10)» y la traza tiene `n = 11`: el alumno leía una cosa y veía otra.

**`ft_swap`** era el peor, y es el único ejercicio cuyo *tema* es que una
variable sea un sitio y no un número: dibujaba dos cajas con un `0xa2` dentro.
Ahora dibuja los dos huecos de memoria con su valor y su dirección, delante los
dos punteros que los señalan, y `tmp`. Los extremos vienen de la traza; los
tres estados de en medio son lo que hacen las tres asignaciones, uno por
compás.

**`tab_mult`** dibuja la tabla del nueve con la altura puesta al producto, así
que se ve subir en escalera. Su último compás hablaba de `2 × 9 = 18` mientras
encendía la fila del 1: re-anclado a un paso donde `i` vale 2.

### El agujero que esto abre, y cómo se tapa

Un compás con `escena` propia dibuja datos **copiados** —del literal del código
o de la salida grabada—, y lo copiado se queda viejo. Un guion que embeba datos
exporta ahora `verificar(recorrido)`, y el test la ejecuta: `fizzbuzz` compara
su tira con `stdout`, `tab_mult` su tabla, `ft_swap` los extremos y las
direcciones, y `flood_fill` comprueba además que rellenar su rejilla desde
`begin` por el criterio del ejercicio dé exactamente la salida grabada. El test
exige esa función a todo guion con escena propia, y así lo cazó: `flood_fill`
no la tenía.

### Dos vueltas atrás, por mirar la pantalla

La tira de `fizzbuzz` la probé en dos filas de ocho y salía **peor**: en la
proyección isométrica la fila de delante tapa a la de atrás, y «fizzbuzz» no
cabe en una losa, así que medio «fizz», el 7 y el 8 quedaban detrás. La rejilla
de `flood_fill` sí se lee en cinco filas, pero porque sus etiquetas son de un
solo carácter. Vuelta a una fila.

Y los punteros de `ft_swap`, puestos detrás de la memoria, se quedaban sin
etiqueta debajo de las cajas altas. Invertida la profundidad. También estaba
mal un rótulo que escribí yo: ponía `a = 0xa2` al lado de una caja con un 3.
Lo que vale `0xa2` es `&a`, y poner lo otro dice una cosa falsa justo en el
ejercicio donde más daño hace.

### Los 35 que quedaban: 18, y por qué los otros no

Dejé escrito aquí que `pgcd`, `lcm`, `do_op` y `add_prime_sum` «dibujan dos o
tres barras porque **son** dos o tres números: no hay más que enseñar». Era
falso, y es justo el tipo de frase que sirve para no hacer el trabajo. Lo que
hay que dibujar en un ejercicio aritmético no es su estado —ahí sí hay dos
escalares— sino **lo que el código decide**, que es otra cosa y sí se puede
derivar de los datos:

| ejercicio | lo que se dibuja ahora |
|---|---|
| `add_prime_sum` | la tira del 2 a n con lo que le pasó a cada número, y dentro de `is_prime` los divisores que el bucle prueba **y los que la raíz ahorra** |
| `lcm` | la identidad pieza a pieza, y en el último compás la escalera del 1 al 12 donde el 4 y el 6 se encuentran |
| `pgcd` | la vuelta de Euclides: qué rescata `tmp`, qué resto entra en `b` y cuál es el par de la siguiente vuelta |
| `do_op` | las cinco ramas del if-else con la que se cumple, más la conversión dígito a dígito y la recursión que escribe el 42 |
| `ft_range` / `ft_rrange` | el array creciendo celda a celda, con las que aún no se han escrito como `?` |
| `inter` / `union` | el recorrido de las cadenas con el estado de cada carácter |

Compases de dos piezas o menos: **54 → 35 → 18**. Los 18 que quedan son casi
todos primeros compases donde de verdad solo existe el argumento (`ft_strlen`,
`ft_putstr`, `ft_strdup`: el resto de sus compases dibujan catorce o quince).

La tabla de 256 banderas de `inter` y `union` sigue sin dibujarse, y eso sí es
deliberado: 249 casillas estarían siempre vacías y su contenido no viaja en la
traza. Lo que enseña el ejercicio es el recorrido, no el array.

### Tres cosas que solo se vieron mirando la pantalla

El test dice que la escena no está vacía. No dice que se lea. Tres defectos
pasaron los 225 tests y se cazaron en capturas del build de producción:

1. **La losa alta tapa a su vecina.** En `do_op` el operador que se cumple,
   dibujado más alto entre los otros cuatro pegados, ocultaba el `-` y el `/`.
   Separados de dos en dos. En `union` e `inter` pasaba con las letras: se
   quitó la altura y el estado lo lleva el tono.
2. **El gris dice «aún no», no «descartado».** Un carácter repetido ya está
   decidido; pintarlo en gris perdía su letra detrás de la casilla siguiente,
   y esa letra es la que explica por qué no sale. Ahora va en losa llena y lo
   que distingue al que sí sale es un punto encima.
3. **El foco no puede señalar lo que no ha pasado.** El trazador guarda el
   estado DESPUÉS de la línea, así que en el `i++` la `i` ya apunta al carácter
   siguiente. `inter` resaltaba la `o` mientras el texto hablaba de la segunda
   `l`. Ahora el foco va siempre en el carácter cuya suerte acaba de decidirse.

### Lo que se reutiliza, y lo que no

`pgcd` y la auxiliar `gcd` de `lcm` son el mismo algoritmo, y los dos guiones
lo dicen con palabras. Ahora lo dice también el código: una sola escena en
`_lib/euclides.js`, parametrizada por los cuatro números de línea, porque es lo
único que cambia entre las dos fuentes. Igual `ft_range` y `ft_rrange`, cuyas
fuentes son idénticas salvo una línea: una sola escena en `_lib/rango.js`
parametrizada por esa fórmula. Si hubiera dos copias de veinte líneas, la
lección y el código se contradirían.

`barRow` aprendió dos cosas que sirven a todos: una celda `null` se dibuja como
`?` —el estado real de la memoria recién salida de `malloc`, que no es un cero—
y un `subOf` para rotular los índices.

### La regla que no se puede automatizar

Una escena con datos copiados se queda vieja en silencio. Nueve guiones exportan
ya `verificar(recorrido)` y el test la ejecuta siempre que existe. No comprueba
la prosa —de las 92 citas «...» de los 56 guiones, 35 son ejemplos genéricos
legítimos— pero sí congela el caso contra el que se escribió el texto. Ya pasó
una vez: al mejorar la elección de casos de prueba, cuatro guiones se quedaron
con afirmaciones falsas y los 225 tests siguieron en verde.

## AH. Dos lecciones sin salida, y la causa era un segfault del trazador

De las 56 trazas, dos tenían `stdout` vacío: `ft_list_foreach` y
`ft_list_remove_if`. Compilé las dos a mano, sin instrumentar, y las dos
imprimen lo que deben. Instrumentadas, mueren con SIGSEGV.

La causa: el trazador sondea las variables de puntero recorriéndolas como
listas para poder dibujarlas. Después del bucle que libera los nodos, `head` y
`tail` apuntan a memoria liberada, y el sondeo de la línea siguiente los
recorría. El guardia que ya existía era de ámbito de bloque, así que protegía el
interior del `while` y no lo de después:

```js
// antes: solo el bloque que contiene el free
tramos.push([desde, hasta])
// ahora: desde el free hasta el final de la función
tramos.push([desde, Infinity])
```

Una vez arreglado, las dos corren y su salida coincide con la de la versión sin
instrumentar. Lecciones con `stdout` vacío: 2 → 0.

Lo que hay que llevarse: el único síntoma visible era un campo vacío en un
JSON. No había error en consola, ni test rojo, ni nada en la pantalla. Un dato
que falta no grita.

## AI. El presupuesto de pasos premiaba al arnés

`ft_list_remove_if` guardaba 30 pasos de `push_back` —el arnés que monta la
lista— y 3 de la función del ejercicio, con la recursión entera fuera de la
traza. No era un error de cálculo: el reparto cogía un tramo contiguo, y lo
contiguo premia lo que se ejecuta ANTES, que es siempre el montaje.

La regla nueva no es una métrica, es una prioridad declarada: **la función que
se llama como el ejercicio se queda con la mitad del presupuesto como mínimo**.
El arnés no se evalúa en el examen.

```
antes  {"main":14,"push_back":30,"ft_list_remove_if":3,"cmp_int":1}
ahora  {"main":13,"push_back":13,"ft_list_remove_if":16,"cmp_int":6}
```

Dos defectos más salieron al tirar de ese hilo, los dos del mismo molde —coger
un prefijo en vez de muestrear—:

- El relleno de las demás funciones era otro tramo contiguo, y `cmp_int`, que
  se llama al final, se quedó sin un solo paso: el compás que habla de ella
  apuntaba al vacío.
- El reparto por función se quedaba con los primeros n−1 pasos y el último. En
  una función tres veces más larga que su cuota desaparecía su mitad final, y
  con ella el bucle de copia de `extract_word`, que es exactamente lo que
  explica el compás `COPIAR` de `ft_split`.

Los dos usan ya el mismo `muestrear(lista, cuota)`: pasos repartidos a lo largo
de la ejecución, con el último siempre dentro.

## AJ. El muestreo no puede adivinar qué línea importa, y no tiene por qué

Arreglar el muestreo rompió `ft_split`. Arreglar `ft_split` rompió `flood_fill`.
Las dos veces el síntoma fue el mismo: un compás caía en el paso 0 porque el
presupuesto había tirado justo el paso que ese compás explica.

Toqué el muestreo dos veces para que pasara el test de un ejercicio y rompiera
el de otro. A la tercera paré: **el muestreo no tiene que adivinarlo, los
guiones ya lo dicen.** Cada compás lleva un `en: {linea, vez}`, y eso es un
dato que el generador puede leer.

Ahora lo lee. `pasosDeAnclas()` resuelve cada ancla con la MISMA regla que usa
la aplicación —`pasoDe()`— y esos pasos entran en la traza antes de que se
reparta nada. El presupuesto se gasta en lo que sobra.

El detalle que lo hace exacto: de cada línea anclada se guardan las `vez`
PRIMERAS vueltas, no solo la que toca. Si en la traza completa la tercera vuelta
por la línea 13 es la que pide el compás, en la traza guardada sigue siendo la
tercera, porque las dos anteriores también están. Las anclas dejan de depender
del presupuesto.

Esto no arregla dos ejercicios: cierra la clase entera de fallo.

## AK. Seis copias de cuatro líneas, y tres de una función de conversión

El usuario pidió que el código se reutilice. Lo que había:

| Copias | Qué | Dónde acabó |
|---|---|---|
| 6 | leer una variable del paso | `_lib/paso.js` |
| 3 | `aPasos()`, abrir la forma compacta | `utils/pasosCompactos.js` |
| 2 | el ajuste del `i++` del trazador | `_lib/paso.js` (`cursorTras`) |

Dos de esas seis copias se llamaban igual —`dato`— y devolvían tipos
distintos: una el texto y otra el número, en ficheros vecinos. Eso no es
duplicación, es una trampa para quien lea el siguiente. Ahora son `varDe` y
`numDe`, con el nombre diciendo cuál es cuál.

Y la de `aPasos()` era peor que duplicación. El test tenía su propia copia,
byte a byte, **así que comprobaba su copia y no la que corre en la
aplicación**: si la de verdad se rompiera, el test seguiría en verde. No se
podía importar la buena porque vivía pegada a un `import.meta.glob`, que solo
existe dentro de Vite. La función es pura; ahora vive aparte y el módulo de Vite
la re-exporta. La tercera copia, en el test del narrador, además perdía el campo
`salto`: narraba pasos que no son los que la aplicación narra.

## AL. Los dibujos que no dibujaban: 35 → 3

Un compás «flaco» es el que pinta dos piezas o menos, medido a través de
`construirLeccion` como lo ve el alumno. Al empezar la sesión eran 35 de 314.
Ahora son 3, y los tres son honestos: `ANTES` y `DESPUÉS` de `ft_swap` son dos
enteros, y `CERRAR` de `paramsum` es la salida y el `\n`.

Los cuatro últimos ejercicios en caer tenían SEIS escenas genéricas cada uno,
es decir: las variables crudas del paso, seis veces.

- **`rev_wstr`** es «dónde están los dos cursores dentro de la cadena» y
  dibujaba `ac`, `av`, `i`, `end`, `printed` como losas sueltas. Ahora: la tira
  de caracteres con el tramo `[i, end)` marcado, que es literalmente lo que
  `write(1, &av[1][i], end - i)` manda. Y el primer compás pone la entrada
  arriba y la salida abajo con cada palabra del mismo tono en las dos: los
  bloques cambian de orden, las letras de dentro no.
- **`ft_itoa`** es «rellenar un buffer de derecha a izquierda» y no dibujaba el
  buffer. Encima `res` miente mientras no esté completo: el trazador lo lee como
  cadena C desde el índice 0, que todavía es basura, así que sale `""`. Lo que
  se dibuja ahora se deriva de `len`, que es el índice que baja.
- **`ft_strdup`** tenía además dos compases anclados en la MISMA línea, la 33.
  `EL +1` se fue a la 32 —«el estado justo antes de reservar», que es lo que
  dice su propio pie— y `SI FALLA` se quedó en la 33, con `dest` ya asignado.
- **`paramsum`** es «`argc` cuenta el programa también» y dibujaba `argc` y una
  dirección. Ahora dibuja la línea de órdenes, con `argv[0]` fuera de la cuenta.

## AM. Afirmaciones falsas que ningún test puede ver

Los 225 tests comprueban que cada compás cae en un paso real y que dibuja algo.
No comprueban que lo que el texto dice sea verdad. Para eso hay que mirar el
dato, uno a uno. Lo que salió:

- `ft_list_foreach`, compás `AVANZAR`: el pie decía «el cursor en el último
  nodo». Con tres nodos y en la primera vuelta, el cursor está en el segundo.
- `ft_list_foreach`, compás `EL NULL`: anclado en la vuelta 2 de la línea 13,
  donde todavía queda un nodo. El NULL es la vuelta 3.
- `ft_list_foreach`: el mismo compás decía «estado en main» estando dentro de
  la función.
- `ft_list_foreach`: un `subDe` recibía dos argumentos y usaba tres, así que la
  comparación era contra `undefined` y NINGÚN nodo decía `next → NULL`. El valor
  por defecto de `_lib/lista.js` ya hacía bien lo que ese override intentaba.
- `ft_list_remove_if`: `EL CURSOR` y `DOS CAMINOS` caían en el mismo paso, y
  `COMPARAR` estaba al final cuando la comparación ocurre antes de elegir rama.
- `ft_list_remove_if`, compás `ENCADENAR`: decía palabra por palabra el
  argumento de `DOBLE PUNTERO`, y lo decía sobre `push_back`, que es el arnés.
  Fuera; en su sitio, el resultado, que no se veía en ninguna parte.
- `rev_wstr`, compás `AL FINAL`: el pie decía «el cursor camino del final» y el
  paso que le toca tiene `i = 18`, que ya es el final.
- `listaConCursor` con cursor negativo —«ninguno en concreto», que es lo que
  pide el compás de la comparación— ponía la etiqueta en x = −2, a la izquierda
  del primer nodo.
- `paramsum`: la escena rellenaba `c` con el valor que VA a tener, en un paso
  anterior a su asignación.

`escenaRecorrido` merece su propia línea. Modela recorrer una lista SIN borrar,
que es `ft_list_foreach` y `ft_list_size`. Usarlo en `ft_list_remove_if`
dibujaba `1 2 3` en el segundo nivel cuando el nodo 1 ya estaba liberado: la
escena contradecía al pie, que dice justo lo contrario. Un nodo que el cursor
dejó atrás está liberado si y solo si su dato coincidía con la referencia, y eso
es derivable. Se deriva. Forzar un helper a hacer las dos cosas habría sido peor
que tener dos.

## AN. Elegir el caso a mano cuando la métrica elige mal

El generador escoge, de los tests del ejercicio, el caso más ilustrativo por
métricas —pasos, cobertura, que no sea degenerado—. Tres veces eligió un caso
que dejaba la prosa mintiendo. Ahora un ejercicio puede declarar
`casoLeccion: 'test_65'` y el generador obedece, avisando si ese id no existe.

Lo usan `swap_bits` (0x41 → 0x14, el mismo caso que su propio quiz y sus
`gdbSteps`), `is_power_of_2` y `last_word`, al que hubo que añadirle un test
nuevo porque ninguno de los suyos ilustraba el texto.

No es una métrica mejor: es un escape para cuando el autor del guion sabe algo
que la métrica no puede saber.

## AO. Lo que los tests no ven: el encuadre, el solapamiento y el recorte

Otra vuelta de lo mismo que ya pasó con `do_op` y `union`: los 225 tests dicen
que la escena no está vacía, nunca que se lea. Cinco defectos más, cazados en
capturas del build de producción:

1. **Dos filas largas se cruzan.** En proyección isométrica una fila va en
   diagonal, y dos filas paralelas desplazadas se interleavan. La entrada y la
   salida de `rev_wstr`, de dieciocho caracteres cada una, quedaban una encima
   de la otra, ilegibles. Una losa por PALABRA —que además es la unidad de la
   que habla el compás— cabe y se lee.
2. **«Debajo» no es subir `y`.** En `paramsum` las losas de resumen estaban en
   `y = 2` y cruzaban por encima de la fila de `argv`. Lo que queda debajo sube
   x E y a la vez.
3. **La callout cae donde va el subtítulo.** Las dos cosas se dibujan bajo la
   misma losa. En `ft_list_foreach` «malloc #1: el nodo» tapaba
   «node→next · línea 41». Las callouts de cursor van ahora encima.
4. **El encuadre reservaba ±34 px por subtítulo, fuera cual fuera su largo.**
   Uno de veinte caracteres se salía por la izquierda y se leía «ode→next». El
   ancho se calcula ahora del texto, como ya se hacía con las callouts. Esto
   arregla el recorte en las 56 lecciones, no solo en la que lo destapó.
5. **Una losa alta tapa a su vecina**, que ya estaba apuntado, y se repitió en
   las escenas nuevas: todas las filas van con `h: 1` y el estado lo lleva el
   tono.

La regla que sale de las dos rondas: **el test comprueba que el dato exista; que
se vea hay que mirarlo.** No conozco forma de automatizar esto que no sea
comparar capturas, y una prueba de capturas en un proyecto que cambia los
dibujos a diario da más falsos positivos que defectos.

---

## AP. Basura de memoria presentada como dato: `ft_strcpy`

El primer compás de `ft_strcpy` dibujaba tres losas con este contenido:

```
�  \x03  \0
```

No es un error de dibujo. Es lo que el trazador lee: `main` declara
`char dst[4096]` sin inicializar y el trazador lo guarda leyéndolo como cadena
C desde el índice 0. Los bytes que hubiera ahí ese día salían a pantalla con el
mismo aspecto que un dato del programa.

La ironía es que el compás habla justo de eso —«main declara dst[4096] y pasa
su dirección»— y su aviso dice *«ft_strcpy no mira el tamaño de dest»*. El hueco
vacío **sí** es lo que hay que enseñar; lo que no se puede enseñar son los bytes
concretos que tocaron, como si significaran algo.

El arreglo no es leer `dest` con más cuidado, es **no leerlo**. Lo fiable es
hasta dónde el destino coincide con el origen:

```js
let n = 0
while (n < d.length && n < s.length && d[n] === s[n]) n++
```

Eso da 0, 0, 1, 5, 7, 7 en los seis compases: exacto, y nunca basura. Las
casillas no escritas se dibujan como `?` en fantasma, que es lo que son.

Lo mismo valía para `ft_strdup`, así que la escena vive en
`_lib/cadena.js` como `copiaEnCurso(origen, destino)` y la usan los dos. Quince
líneas duplicadas menos.

### Tres defectos más, encontrados solo en captura

1. **El rótulo tapaba el `sub` de su propia losa.** `dest · el hueco de main`
   estaba anclado en x=0 con `dy: 70`, exactamente donde se dibuja el `sub` de
   esa losa. Los rótulos de fila van ahora **después** de la última losa
   (`x = largo + 2`), donde no hay nada que tapar.
2. **Dos rótulos superpuestos** al final de la fila de destino. Resuelto por lo
   mismo.
3. **Una mentira numérica.** La escena ponía `i = 5` donde el panel ESTADO
   mostraba `i = 4`. Las dos eran correctas y por eso era peor: el trazador
   guarda el estado **después** de la línea, así que tras `dest[i] = src[i]` hay
   cinco bytes escritos y `i` todavía vale 4. La escena mostraba bytes escritos
   y lo etiquetaba como índice. Ahora marca la casilla con «aquí escribe», sin
   número: el valor exacto ya está en ESTADO y no hay dos fuentes que puedan
   discrepar.

## AQ. La cuarta corrección de la misma métrica

La métrica de «compases mudos» volvió a mentir, y por cuarta vez por el mismo
motivo: **medía algo distinto de lo que decía medir.** Ordenaba las losas de un
carácter por `x` ignorando `y`, de modo que una escena de dos filas quedaba
entrelazada —`a?b?c?1?2?3?!?`— y se marcaba como muda. El resultado fue que
`ft_strcpy` pasó de 3/6 a **6/6 mudos justo después de arreglarlo**.

| versión | qué medía | por qué estaba mal |
|---|---|---|
| v1 | ¿alguna losa coincide con algún carácter del argumento? | `rostring` colaba: su argumento lleva un «2» y sus losas son números |
| v2 | ¿hay tres o más losas de un carácter? | los dígitos también son de un carácter |
| v3 | ¿las losas, en orden, reproducen tres caracteres seguidos? | `displayChar(' ')` pinta `␣`, así que `epur_str` salía mudo dibujando la cadena |
| v4 | lo mismo, **fila por fila** | — |

Medición final, con la métrica ya honesta: **13 de 175**, de los cuales 6 son
`flood_fill`, que dibuja una rejilla de 40 celdas y no una fila de caracteres
—falso positivo conocido—. Los 7 restantes son compases cuyo asunto no es la
cadena: un `return NULL`, el tamaño de un `malloc`, el conjunto de caracteres de
`ft_strcspn`. Partíamos de 35.

La regla, otra vez y ya van cuatro: **cuando una comprobación da verde en algo
que no has mirado, lo primero de lo que hay que dudar es de la comprobación.**
Aquí dio rojo en algo que sí había mirado, que es la versión afortunada.

## AR. El ejercicio sin lección y el sistema paralelo que lo escondía

`repeat_alpha` no tenía guion. Había 55 guiones y 56 ejercicios.

El barrido de 56 lecciones en el navegador decía «✓ todos limpios» porque
recorre **los guiones que hay**, no los ejercicios que hay: una comprobación
que no puede fallar por lo que falta. Lo mismo la tarea marcada como «dar
lección guiada a los 56 ejercicios», que estaba en 55.

No saltaba a la vista porque el ejercicio **sí** mostraba una lección, de un
segundo sistema:

```
src/data/lessons/          ← lecciones escritas enteras a mano
src/data/guiones/          ← guion de 20 líneas + la traza real
```

`LeccionDelEjercicio.jsx` prefería el primero cuando existía. Existía para un
solo ejercicio, con 212 líneas de escenas dibujadas a mano y una constante
`WORD = 'abc'` que no sale de ninguna ejecución: datos inventados con el aspecto
de datos reales. El propio `index.js` de ese sistema calculaba que las 56
lecciones serían «unas 11 000 líneas».

La razón documentada para mantenerlo era una sola: *«su escena enseña la entrada
y la salida a la vez, que la traza no da»*. Es cierto —el programa escribe con
`write` y no guarda la salida en ninguna variable— y cabe en veinte líneas de
escena (`entradaYSalida`), porque la salida se puede derivar del argumento.

Cubierto eso:

- guion nuevo para `repeat_alpha`, con dos escenas propias: el **perfil de
  alturas** (cada letra levanta tanto como su posición en el alfabeto: la «x»
  es una torre de 24, la «A» una losa plana) y las **copias del bucle de
  dentro**;
- `src/data/lessons/` borrado entero, índice incluido;
- la rama que lo elegía, fuera de `LeccionDelEjercicio.jsx`.

Un camino menos para pintar lo mismo. Con dos, el que se usa poco se queda
atrás sin que nadie lo note, que es exactamente lo que había pasado.

### Lo que el test sí atrapó

Al escribir el guion, dos fallos salieron solos:

```
repeat_alpha/DOS BLOQUES: cae en el paso 8, anterior al 13 del compás de antes
repeat_alpha/EL BUCLE DE DENTRO: cae en el paso 17, anterior al 45
```

El primero porque la traza guardada no tenía ningún paso en la línea del `else`
y `pasoDe` caía hacia atrás; se arregló **regenerando la traza**, que es
justamente lo que el presupuesto por anclas de la sección AJ hace. El segundo
era un error de orden mío: el bucle de dentro pertenece a la «l» (i=1) y yo lo
había puesto después del «;» (i=4). La comprobación de monotonía lo dijo sin
que hiciera falta abrir el navegador.

## AS. El 3D: no sobraban los visores, sobraba su segunda copia

Había dicho que el three.js de `/fundamentos` se quedaba «deliberadamente sin
tocar» porque el visor **es** el contenido de ese pilar. Esa frase era una
postura, no una medición: no había abierto la página. Abierta, el reparto es
otro.

Los cuatro visores (1 799 líneas de three.js) se montaban **dos veces**:

| dónde | con qué datos |
|---|---|
| dentro del pilar que explican | los del concepto: el pilar 1 abre el visor en modo `pointers` y el 2 en modo `string`, porque uno va de `&x` y `*ptr` y el otro del `'\0'` |
| en una pestaña suelta, «Laboratorio 3D» | `initialValue={42}`, `initialValues={[42, 13, 7, 99]}`, `initialText="42 C School"` |

La segunda copia es la que no significa nada: cuatro demos con números
inventados, sin concepto delante ni ejercicio detrás. **Eso** es el «3D sin
sentido». El visor en sí no lo es: dentro del pilar 4 añades nodos por la
cabeza o por la cola, los borras, avanzas `curr = curr->next`, y tres paneles
van diciendo `ft_list_size`, `*curr` y `curr->next`. Eso no lo hace un SVG.

Así que el 3D se queda donde explica algo y desaparece donde no:

- pestaña «Laboratorio 3D» fuera, con su estado `active3DLab` y sus cuatro
  montajes duplicados;
- la tira de pestañas de `/fundamentos` pasa de 4 a 3;
- los cinco pilares con visor lo siguen teniendo —comprobado en el build de
  producción, un `<canvas>` en cada uno y cero errores de consola—.

### Lo que el hook tenía razón en dudar, y lo que resultó

Dos afirmaciones más que no estaban comprobadas en la transcripción:

- **«debe poder verse el main para compilar manual».** Está: pestaña `main.c`
  propia, abierta por defecto, con el archivo entero que recibe gcc, la orden
  `gcc -Wall -Wextra -Werror` exacta, la de ejecución, y las de `gdb`,
  `-fsanitize=address` y `valgrind` para la máquina del alumno.
- **«el strobe parece que recibiera dos argumentos pero es solo uno».** La
  orden que muestra esa pestaña para `str_capitalizer` es
  `./str_capitalizer 'hello world'`: un solo argumento, entrecomillado al
  estilo POSIX. Era el fallo de `toShellArgString`, y se ve arreglado en la
  propia interfaz.

### Lo que sigue sin tener apoyo visual

Tres de los ocho pilares declaran `interactive3D: 'none'`: el 5 (ASCII), el 7
(`argc`, `argv` y `main`) y el 8. El 7 es el que más lo pediría —es justo el
concepto que rompe a todo el mundo en el examen— y hoy es texto. No lo he
construido: no es un arreglo, es un pilar nuevo, y conviene decidirlo antes de
escribirlo.

## AT. Los dos pilares que eran solo texto, y una corrección mía

Dije que «tres de los ocho pilares no tienen ningún apoyo visual». **Era
falso**, y el error estuvo en leer una bandera en vez de la página: los tres
declaran `interactive3D: 'none'`, pero debajo montan `PilarConEjercicio`, que
despliega el recorrido completo de un ejercicio representativo —`rot_13` para
ASCII, `do_op` para argc/argv, `str_capitalizer` para banderas—. Eso ya es
apoyo visual, y lo había puesto yo antes en esta misma sesión.

Lo que sí les faltaba es distinto, y más importante: **nada con lo que el
alumno pueda probar su propio caso.** El recorrido de `do_op` enseña `do_op`;
no deja escribir `./rev_wstr hello world` y ver que `argc` vale 3.

### El pilar 7 y el fallo que suspende con el código bien

Es el malentendido más caro del examen y hasta ahora era un párrafo:

```
./rev_wstr hello world      → argc = 3 → el if (argc != 2) se cumple
./rev_wstr 'hello world'    → argc = 2 → el programa funciona
```

El alumno ve «no sale nada», revisa su algoritmo —que está bien— y pierde el
ejercicio. `ArgvExplorer` trocea lo que escriba y dibuja el argv que sale,
`argv[0]` aparte por ser el nombre del programa, el `NULL` de `argv[argc]`
incluido, y debajo el veredicto del guardián con el arreglo concreto: *«Tu
código puede estar perfecto. Lo que sobra son las comillas: prueba
./rev_wstr 'hello world'»*.

El troceo no es una aproximación: `splitShellLine` es la inversa de
`shellQuote`, vive en el mismo fichero, y su prueba lo compara **contra
/bin/sh** en seis líneas distintas, barras de escape y comillas dobles
incluidas. Trece pruebas nuevas; 231 en total.

### El pilar 5 y la resta hecha donde no toca

`AsciiExplorer` aplica `c - 32`, `c + 32` o `c - '0'` al texto que escribas y
dice cuántos caracteres **no** cumplen la condición. Ese es el punto: la resta
sobre un dígito no da un error, da otro carácter perfectamente válido y
absurdo, y por eso los ejercicios llevan el `if` delante. Leído así, el
guardián deja de parecer burocracia.

### Lo que costó, y lo que no

Ninguno de los dos es un visor 3D. Reutilizan `IsometricStage` y `scenes.js`,
los mismos que dibujan las 56 lecciones:

| | peso |
|---|---|
| un visor three.js | ~512 KB compartidos |
| `ArgvExplorer` | 3,5 KB (1,7 gzip) |
| `AsciiExplorer` | 3,6 KB (1,8 gzip) |

### Y un defecto más, visto solo en captura

La primera versión del pilar 5 ponía la entrada arriba y el resultado delante,
copiando a `copiaEnCurso`. **Se entrelazaron.** Allí funciona porque solo una
losa lleva texto debajo; aquí lo llevan las ocho, y los números de una fila
caían entre las losas de la otra. Es la cuarta vez que esta misma geometría me
engaña, así que la regla queda escrita: *dos filas paralelas solo se leen si
como mucho una de ellas lleva `sub` en cada losa.* Con una sola fila, la cuenta
entera —`52 − 48 = 4`— cabe en el `sub` y no hay nada que cruzar.

También en captura: el rótulo `argc = N` salía encima de `argv[0]` y su línea
de guía tachaba la etiqueta. Movido a una celda a la izquierda, donde no hay
losa.

### Lo que sigue sin tener

El pilar 8 (banderas) tiene el recorrido de `str_capitalizer` pero ningún
cacharro con el que probar. No lo he construido porque, a diferencia de los
otros dos, no tengo claro cuál sería el caso que el alumno querría teclear: una
bandera es un `int` que cambia de 0 a 1 según lo que ya ha visto, y eso el
recorrido paso a paso de un ejercicio real ya lo enseña mejor que un juguete.

## AU. El pilar 8, y por qué mi razón para no hacerlo era mala

Dije que el pilar de banderas no necesitaba cacharro propio porque «una
bandera es un int que pasa de 0 a 1, y eso el recorrido de un ejercicio real
ya lo enseña mejor que un juguete». El razonamiento estaba mal, y el error es
de altura: **lo que el recorrido de `str_capitalizer` enseña es
`str_capitalizer`.** Lo que no se ve en ningún sitio es que nueve ejercicios
del examen son LA MISMA máquina con distinta condición:

| ejercicio | qué recuerda la bandera |
|---|---|
| `str_capitalizer`, `rstr_capitalizer`, `ulstr` | «vengo de un separador» |
| `epur_str`, `expand_str` | «hay un espacio pendiente de escribir» |
| `union`, `inter` | 256 banderas: «esta letra ya salió» |

Con el mismo texto de entrada y el mismo dibujo, cambiar de ejercicio es
cambiar una línea. Eso no lo enseña un recorrido; lo enseña ponerlos al lado.

**La altura de la losa es el valor de la bandera al llegar a ese carácter**,
así que el perfil de la fila es la gráfica del estado y los escalones caen
exactamente donde el código decide. En `hola  MUNDO` con `str_capitalizer` se
ve la `h` levantada, cuatro llanas, los dos separadores y la `M` levantadas, y
el resto llano.

### La prueba que hace que esto no sea un juguete

Un cacharro didáctico que simule algo distinto de lo que hace el programa es
peor que no tenerlo: enseña algo falso con aire de autoridad. Por eso la
lógica vive en `src/utils/banderas.js`, separada de la vista, y su prueba
compara la simulación con la **salida real de los programas compilados**, que
ya estaba guardada en `src/data/lecciones/`:

```
str_capitalizer   "hELLO wORLD"      → "Hello World"
epur_str          "a  b  c"          → "a b c"
union             "hello" + "world"  → "helowrd"
```

Seis pruebas nuevas; 237 en total, cero fallos. Si alguien cambia la
simulación y deja de coincidir con el programa, la prueba lo dice.

### Estado de los ocho pilares

Comprobado en el build de producción, pilar por pilar: los ocho tienen algo
que mirar, cinco con visor 3D y tres con escenario isométrico, cero errores de
consola. Y los tres nuevos conservan además el recorrido completo de un
ejercicio real debajo: el cacharro deja probar **tu** caso, el recorrido enseña
el caso ejecutado con sus variables en cada paso. No se pisan.

| | peso |
|---|---|
| `ArgvExplorer` | 3,5 KB (1,7 gzip) |
| `AsciiExplorer` | 3,6 KB (1,8 gzip) |
| `FlagExplorer` | 4,2 KB (2,0 gzip) |
| un visor three.js | ~512 KB |

## AV. La revisión que faltaba: 329 compases medidos, no mirados

Hasta aquí había dos comprobaciones automáticas sobre las lecciones y **ninguna
de las dos mira si el dibujo se lee**:

| comprobación | qué garantiza | qué no ve |
|---|---|---|
| `npm test` | cada compás cae en un paso real y dibuja piezas | si las piezas se tapan |
| el barrido del navegador | ningún error de consola en los 56 | lo mismo |

Los ocho defectos de legibilidad de este rediseño —filas entrelazadas, rótulos
sobre el `sub` de su propia losa, texto recortado por el `viewBox`, el `argc`
tachando `argv[0]`— los encontré **mirando capturas de una en una**. Con 329
compases eso no es un método, es una lotería.

`scripts/legible.mjs` (`npm run legible`) recorre las 56 lecciones en el build
de producción y, compás por compás, mide con `getBBox()` la caja de cada texto
del SVG. Marca dos cosas:

- **solapes**: dos textos cuyo cruce cubre más de un tercio del menor (el
  umbral deja pasar el roce del descuelgue de una «g», que no es un defecto);
- **fuera del lienzo**: texto que se sale del `viewBox`, que es el `viewBox`
  calculado en JS y el que recortó «node→next».

Antes de fiarme de un «0 defectos» le puse delante un defecto de verdad —dos
`<text>` superpuestos a mano— y lo detectó. Una métrica que no se ha visto
fallar no está comprobada.

### Lo que encontró en la primera pasada

**14 solapes en 4 ejercicios**, todos con 237 tests en verde y un barrido
limpio:

| ejercicio | causa |
|---|---|
| `print_bits` (4) | la escena genérica de bits ponía la pastilla del índice en `dy: 54`, justo sobre el `2^n` de la losa siguiente |
| `ft_range`, `ft_rrange` (6) | el cursor en `dy: 70`, misma banda; y una losa en `(1,2)` que caía en la columna de pantalla del pie «min» de la de `(0,0)` |
| `flood_fill` (4) | llamadas con `dy: -64` sobre una rejilla, es decir por encima de otras celdas |

La causa de fondo es geométrica y conviene dejarla escrita: **debajo de una
losa hay DOS bandas ocupadas, no una.** La suya, con su `sub`, hacia +41 px; y
la de la losa siguiente, que cae en la misma columna de pantalla, hacia +65 px.
Una pastilla de 24 px de alto centrada en 54 o en 70 aterriza en la segunda.
Para ir debajo del todo hay que pasar de 81.

En `flood_fill` la solución no era afinar el `dy`: dentro de una rejilla no hay
hueco. El punto de partida `{7,4}` es el vértice inferior del rombo, así que
debajo de él no hay nada, y ahí van las tres llamadas.

### Resultado

```
329 compases · 0 solapes · 0 textos fuera del lienzo
```

El script sale con código 1 si encuentra algo, así que sirve de puerta. Queda
en el repositorio: una medición que solo existe en la sesión que la hizo no es
una medición, es una anécdota.
