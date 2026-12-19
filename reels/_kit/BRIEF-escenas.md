# Brief · escenas de un vídeo de 42 Prep Studio (para ayudantes)

Proyecto: `~/Documents/exampractice2/exampractice2` (app «42 · Prep Studio», enseña C para el Exam Rank 02 de 42).
Cada vídeo vive en `reels/fundamentos/<id>/` y se construye con el kit `reels/_kit/`. Vídeo 16:9 1920×1080, HyperFrames (HTML + GSAP renderizado a MP4).
Idioma de todo lo que sale en pantalla: **español** (el código C, en C).

## Lo que YA está hecho (no lo rehagas)
- `_build/guion.py` con `S` (frases de la voz, intocables) y `PRON`.
- Voz generada: `assets/voice/take-a.wav` + `assets/voice/whisper-raw.json` (tiempos palabra a palabra).
- Imágenes en `assets/escenas/*.png` (3:2, sin texto). Míralas con vision antes de usarlas para saber dónde queda el hueco.

## Lo que tienes que hacer (en este orden, desde la carpeta del vídeo)
```
PY=~/.hermes/cache/venvs/hyperframes-audio/bin/python; unset PYTHONPATH
```
1. **Subtítulos.** Lee las palabras de whisper (`python3 -c "import json;r=json.load(open('assets/voice/whisper-raw.json'));print(' | '.join(w['word'].strip() for s in r['segments'] for w in s['words']))"`) y añade al final de `_build/guion.py` `JOIN`, `FIX`, `CTX`, `DRAMA` (formato en la cabecera de `reels/_kit/vo_patch.py`; ejemplo real en `reels/fundamentos/value-vs-pointer/_build/guion.py`). Objetivo: que el subtítulo diga lo mismo que `S`, con el código escrito como código (`argv[1]`, `s[i]`, `'\0'`, `ft_strlen`, `c - 'a'`, `48`, `-32`…), números en cifras cuando son valores de C, nombres de ejercicio con guion bajo. Luego:
   `python3 ../../_kit/vo_patch.py 1.12 && (cd assets/voice && ffmpeg -y -v error -i take-a.wav -ar 48000 -ac 1 vo-original.wav && $PY process_vo.py)` y comprueba `assets/voice/vo-final.words.json` (imprime las palabras `t` unidas) hasta que esté limpio. Si la toma tiene palabras que NO están en `S` o falta un trozo, **para y avísalo en tu resumen** (no regeneres la voz: hay límite de API).
2. **`_build/config.py`** (copia la forma de `value-vs-pointer/_build/config.py`): id, cat='fundamentos', titulo, accent='blue', doc, crumb, pill (`Módulo 02 · lección N`), `BEATS` (un beat por frase o grupo de frases, 11–13), `SPEC` = ancla de inicio de cada beat 2..N: `(palabra_normalizada, ocurrencia_en_TODO_el_guion, palabras_hacia_atrás)` — la palabra se normaliza sin tildes ni signos y en minúscula; si un frame sale con duración negativa, la ocurrencia está mal. `KEY` (palabras que se resaltan en el subtítulo), `music=dict(entra, corte, vuelve, lp)`, `CAPS` (capítulos: título corto + tipo `historia|entender|construir|metodo|trampa|codigo`).
3. **`_build/scenes.py`**: una escena `F = Frame(k, 'app')` por beat, en orden. Copia el estilo de `reels/fundamentos/value-vs-pointer/_build/scenes.py` y `arrays-indices/_build/scenes.py` (léelos enteros primero). Piezas disponibles: `reels/_kit/_build/scenelib.py` (bgh, title, kicker, piece_tile, jar, note, arrow, subcard+mark, qcard, pausa+pausa_run, steps, endcard, mem, sp, code1, resumen) y `reels/_kit/_build/helpers.py` (codeblock+hl/unhl, tape+ptr_to, table, outbar, pcard, tile, whip, cf, open_stage/close_stage, blur_filter, colores GR/OKG/RD/Z*/CT). Puedes definir helpers locales en scenes.py.
   - Sincroniza con la voz: `cf(F, 'palabra', n)` = segundo en que se dice la n-ésima aparición de la palabra dentro de ESA escena. Cada elemento entra cuando se nombra.
   - Escena 1 = gancho con la foto (`bgh`) + kicker `Módulo 02 · lección N` + título grande. Última = `resumen(...)` con la foto y «siguiente lección · X».
   - Entre escenas: `wipe_in(F, F.t0)` al principio y `whip(F, F.t1 - .26, 1, out=True)` al final (menos en la última).
4. **`_build/sfx.py`** (forma de `value-vs-pointer/_build/sfx.py`): `sfx(nombre, t, vol)` con `FS[beat]` y `_cl(beat, palabra, n)`. Nombres disponibles: bass-impact blip-high blip-mid boom buzzer chime coin deep-whoosh denied ding-dong error-signal glitch-short hit-impact key-enter key-press key-stroke menu-select notification page-flip paper-crumple-short plop pop-a pop-b pop-c powerup riser shutter stamp swipe-whoosh typing ui-click ui-click2 unlock whoosh-air whoosh-clean whoosh-fast whoosh-low. Volúmenes 0.06–0.14; pocos y con sentido.
5. Construye y revisa:
   `$PY ../../_kit/_build/assemble.py && $PY build_reel.py && $PY ../../_kit/make_bed.py && npx hyperframes check 2>&1 | grep "⚠\|✗\|error(s)" | grep -v line_unread`
   Objetivo **0 errores**. Los avisos de contraste del subtítulo («line_unread») son esperados.
   `npx hyperframes snapshot --at <12 tiempos, uno en mitad de cada escena, cuando ya están los elementos> --no-end -o qc/snap1` y mira `qc/snap1/contact-sheet-*.jpg` con vision_analyze. Corrige solapes, texto cortado, choques con la tarjeta de subtítulos (y > 900 prohibido para contenido), elementos fuera de lienzo, código mal. Repite (`qc/snap2`…) hasta que esté limpio.
6. **NO renderices** (`hyperframes render`) ni ejecutes `finalize.py`: eso lo hace el coordinador.

## Reglas de estilo y pedagogía (obligatorias)
- Estilo de la app: fondo `#FAFAFA`, tarjetas blancas, zinc, Inter + JetBrains Mono, terminal `#1E1E2E` (Catppuccin). Acento azul `GR` (Fundamentos). Verde `OKG` solo para «correcto».
- Lienzo: cabecera de la app y 26–102 (la pone el kit); **contenido entre y 130 y 900**; subtítulos y 928–1048 (los pone el kit). Texto ≥ 28 px. Código con `white-space:pre` (code1 ya lo hace).
- Rigor técnico ante todo: todo código en pantalla debe ser C correcto y compilable en su contexto; los números (ASCII, bytes, índices) exactos.
- **Nunca la solución completa de un ejercicio**: como mucho un esqueleto con huecos (`while (____)`) o una línea clave. La solución vive en la animación de la app.
- Toda lección tiene: la escena «Pausa» (`pausa` + `pausa_run` con la pregunta, sin la respuesta visible) y la respuesta en la escena siguiente; una trampa en rojo (`RD`, kicker `#B91C1C`); el subject real cuando se cite (`subcard` con `[[id|texto]]` subrayado con `mark`).
- Animación: entra lo que la voz nombra, cuando lo nombra (`F.ft(... cf(F,'palabra') - .1 ...)`), con `expo.out`/`back.out`. Que siempre haya algo moviéndose suave pero sin ruido. Nada de emojis.
- No toques nada fuera de la carpeta de tu vídeo (el kit es compartido; si necesitas un helper, defínelo en tu scenes.py).

## Entrega (tu resumen final)
- Carpeta, nº de escenas, duración (`round(W[-1]['e'],1)` de vo-final.words.json), resultado de `check` (errores/avisos), rutas de las contact sheets finales, y cualquier duda o problema (palabras de más en la voz, datos dudosos).
