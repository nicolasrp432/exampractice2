"""Kit 42 Prep Studio · subtítulos y montaje de la voz. Escribe assets/voice/process_vo.py desde process_vo.base.py con las reglas de _build/guion.py:
  JOIN = [((tokens crudos de whisper...), [palabras de salida...])]   une/convierte secuencias (los tiempos se reparten)
  FIX  = {crudo: salida}                                           corrección tipográfica de una palabra
  CTX  = [(anterior_crudo, crudo, salida|None)]                    corrección según la palabra anterior (None = quitar)
  DRAMA = {palabras de salida tras las que se deja una pausa dramática}
Uso: python3 ../../_kit/vo_patch.py [TEMPO]  y luego, en assets/voice: $PY process_vo.py"""
from pathlib import Path
import sys, re, runpy
P = Path.cwd(); V = P / 'assets/voice'
G = runpy.run_path(str(P / '_build/guion.py'))
s = (Path(__file__).resolve().parent / 'assets/voice/process_vo.base.py').read_text()
TEMPO = sys.argv[1] if len(sys.argv) > 1 else '1.12'
a = s.index('# caption wording'); b = s.index('# onset refinement')
s = s[:a] + f'''# caption wording (kit: reglas de _build/guion.py)
JOIN = {G.get('JOIN', [])!r}
FIX = {G.get('FIX', {})!r}
CTX = {G.get('CTX', [])!r}
r = json.load(open('whisper-raw.json'))
raw = [(w['word'].strip(), float(w['start']), float(w['end'])) for s in r['segments'] for w in s['words']]
words = []
k = 0
while k < len(raw):
    hit = None
    for src_, out_ in JOIN:
        n_ = len(src_)
        if tuple(x[0] for x in raw[k:k + n_]) == tuple(src_):
            hit = (n_, out_); break
    if hit:
        n_, out_ = hit; s0, e0 = raw[k][1], raw[k + n_ - 1][2]; step = (e0 - s0) / len(out_)
        for j, o in enumerate(out_): words.append({{'t': o, 's': s0 + j * step, 'e': s0 + (j + 1) * step}})
        k += n_; continue
    t, s0, e0 = raw[k]; prev = raw[k - 1][0] if k else ''
    fx = FIX.get(t, t)
    for pv, tw, ow in CTX:
        if tw == t and pv == prev: fx = ow
    if fx is not None: words.append({{'t': fx, 's': s0, 'e': e0}})
    k += 1
KEEPCAP = {'A', 'C', 'CPU', 'Rosa', 'ASCII', 'NULL', 'I'}
for k in range(1, len(words)):
    if words[k - 1]['t'].endswith(':') and words[k]['t'] not in KEEPCAP and words[k]['t'][:1].isupper() and not words[k]['t'][1:2].isupper():
        words[k]['t'] = words[k]['t'][0].lower() + words[k]['t'][1:]

''' + s[b:]
a = s.index('DRAMA = '); b = s.index('\n', a)
s = s[:a] + f"DRAMA = [w['s'] for k, w in enumerate(words) if k and words[k - 1]['t'] in {set(G.get('DRAMA', ()))!r}]" + s[b:]
a = s.index('SIL = '); b = s.index('\n', a)
s = s[:a] + "SIL = []" + s[b:]
s = re.sub(r'TEMPO = [0-9.]+', f'TEMPO = {TEMPO}', s, 1)
(V / 'process_vo.py').write_text(s); print('ok', TEMPO)
