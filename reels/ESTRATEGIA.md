# Estrategia de vídeos · Prep Studio

Objetivo: **un vídeo por elemento de la plataforma** (128), para *entender qué pide* y *cómo abordarlo*, no para copiar una solución.
Catálogo, orden y bloques: `PLAN.md` / `plan.json` (generados con `python3 reels/_plan.py`).

## Regla pedagógica: el vídeo enseña a pensar, la app enseña una solución

| Sí va en el vídeo | No va en el vídeo |
|---|---|
| El subject real, subrayado: qué recibo, qué devuelvo/imprimo, funciones permitidas, casos raros | El código completo final |
| Prueba a mano con el ejemplo del subject + tarjeta **«Pausa: ¿qué sale?»** | Una única forma «correcta» |
| La herramienta que encaja (strings, ascii, bandera…) y **el plan en palabras** | Trucos que solo valen para ese tester |
| Un esqueleto con huecos (`while (____)`) o **una** línea clave por paso | |
| Si hay varios caminos, se nombran (p. ej. tabla `seen[]` vs doble bucle) | |
| Las trampas que comprueba el tester | |
| Cierre «Tu turno»: las 3 preguntas + «la animación del ejercicio te enseña una solución posible: compárala con la tuya» | Llamadas a redes (no hay CTA) |

## Estructura fija (16:9, 1920×1080, voz Orus + subtítulos + foto IA + motion)

| # | Beat | Ejercicio | Fundamento / herramienta | Libft |
|---|---|---|---|---|
| 0 | **Intro logo** (2,5 s, igual en todos) | ✔ | ✔ | ✔ |
| 1 | Gancho con el personaje / mundo | personaje del Palacio | personaje de oficio | mundo de su familia |
| 2 | Qué pide | subject real subrayado | el problema que resuelve el concepto | `man` + prototipo |
| 3 | Traducción | metáfora → términos de C | metáfora → sintaxis | igual |
| 4 | Prueba a mano + pausa | ejemplo del subject | mini-ejemplo | casos del man (0, NULL, solapes…) |
| 5 | Cómo abordarlo | herramienta + plan + esqueleto con huecos | la sintaxis animada línea a línea | plan + diferencia con la libc |
| 6 | Trampas | casos del tester | error típico | casos borde de la francinette |
| 7 | Tu turno | preguntas + dónde ver una solución | dónde aparece en el examen | qué funciones la reutilizan |

## Producción eficiente

1. **Kit compartido** `reels/_kit/`: intro logo pre-renderizada (se pega con ffmpeg, no se re-renderiza), cabecera, subtítulos, música por categoría y librería de escenas (subject subrayado, pausa-predice, plan en pasos, esqueleto con huecos, trampas, cinta de chars, bits, nodos de lista, memoria, terminal).
2. **Cada vídeo = un guion declarativo** (`guion.py`: texto de voz por beat + escenas del kit + datos). El guion parte de los datos de la app (`subjectReal`, `palacio`, `guiones/`, `lecciones/`, `libft/catalogo.js`), así vídeo y app dicen lo mismo.
3. **Mundos compartidos**: gemelos (rot_13/rotone, camel/snake, range/rrange…) y familias de Libft (aduana de caracteres, almacén de memoria, tren de listas) reutilizan personaje e imágenes.
4. **QC fijo**: `hyperframes check` sin errores, 1 hoja de contactos, transcripción del vídeo final contra el guion, −14 LUFS.
5. **Integración**: `public/videos/<categoria>/<id>.mp4` (720p) + `.vtt` + entrada en `VIDEOS_REGISTRY` de `src/data/videos.js` → `<VideoIntroPlayer>` ya lo muestra en ejercicio, fundamento, herramienta y Libft.

## Flujo con el kit (`reels/_kit/`)

Carpeta del vídeo `reels/<cat>/<id>/` con `_build/{guion.py, config.py, scenes.py, sfx.py, imagenes.py}`; assets copiados del kit (fonts, sfx-stock, gsap; sin symlinks).
```
PY=~/.hermes/cache/venvs/hyperframes-audio/bin/python; unset PYTHONPATH
python3 ../../_kit/setup_voice.py                      # guion.py → script + estilo de voz
(cd assets/voice && $PY generate_voice.py gemini-2.5-flash-preview-tts take-a.wav Orus && $PY whisper_take.py take-a.wav "glosario")
python3 ../../_kit/vo_patch.py 1.12 && (cd assets/voice && $PY process_vo.py)   # JOIN/FIX/CTX/DRAMA de guion.py
~/.hermes/hermes-agent/venv/bin/python ../../_kit/gen_img.py                    # imagenes.py (ruta Hermes → fallback openai-codex)
$PY ../../_kit/_build/assemble.py && $PY build_reel.py && $PY ../../_kit/make_bed.py
npx hyperframes check && npx hyperframes snapshot --at ... -o qc/snap1
npx hyperframes render --quality high --output renders/video.mp4
$PY ../../_kit/finalize.py     # intro + loudnorm + QC + public/videos/<cat>/<id>.{mp4,jpg,vtt} + VIDEOS_REGISTRY
```
Comprueba siempre: la toma de Gemini completa (a veces sale cortada) y palabras que Orus añade (whisper doble: toma y final).

## Bloques
3 vídeos por bloque (límite de contexto). Cada bloque: guiones → voz (1 toma por vídeo, en serie por el 429) → imágenes → escenas → check → render en serie → export → registro → entrega.
- Nunca symlinks en assets/: el render de hyperframes no los sirve (404). Copiar fonts, sfx-stock y gsap.
