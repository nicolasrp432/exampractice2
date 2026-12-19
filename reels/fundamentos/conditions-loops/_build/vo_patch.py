"""Parchea assets/voice/process_vo.py (desde process_vo.base.py) con la tipografía de subtítulos de «Fundamentos #0 · Primitivas». Uso: python3 _build/vo_patch.py [TEMPO]"""
from pathlib import Path
import sys, re
V = Path(__file__).resolve().parent.parent / 'assets/voice'
s = (V / 'process_vo.base.py').read_text()
TEMPO = sys.argv[1] if len(sys.argv) > 1 else '1.12'
a = s.index('# caption wording'); b = s.index('# onset refinement')
s = s[:a] + '''# caption wording (recording wins; only typography fixes, merges and splits)
r = json.load(open('whisper-raw.json'))
raw = [(w['word'].strip(), float(w['start']), float(w['end'])) for s in r['segments'] for w in s['words']]
words = []
k = 0
JOIN = {('ft', '-split,'): 'ft_split,', ('ARC', '-C'): 'argc', ('ARC', '-B.'): 'argv.'}
while k < len(raw):
    t, s0, e0 = raw[k]
    prev = raw[k - 1][0] if k else ''
    nxt = raw[k + 1][0] if k + 1 < len(raw) else ''
    if (t, nxt) in JOIN:
        words.append({'t': JOIN[(t, nxt)], 's': s0, 'e': raw[k + 1][2]}); k += 2; continue
    if t == 'FT' and nxt == '-STRENT':
        words.append({'t': 'ft_strlen', 's': s0, 'e': raw[k + 1][2]}); k += 2; continue
    if t == 'FT' and nxt == '-PUT':
        words.append({'t': 'ft_putstr.', 's': s0, 'e': raw[k + 2][2]}); k += 3; continue
    if t == 'pasa' and prev == 'empieza':
        k += 1; continue
    M = {'pieza,': 'pieza:', 'mañana,': 'mañana.', 'Int': 'int', 'tamaño,': 'tamaño:', 'Masas': 'masas', 'c,': 'C:', 'mismo.': 'mismo:', 'Ojo,': 'Ojo:',
         'rosa': 'Rosa', 'FISBAS': 'fizzbuzz', 'FISBAS.': 'fizzbuzz.', 'FISBAS,': 'fizzbuzz,', 'FIS.': 'fizz.', 'BAS.': 'buzz.', 'Practicalas': 'Practícalas',
         'fundamento,': 'fundamento:', 'While': 'while', 'cero,': 'cero:', 'contador': 'contador:', 'pregunta.': 'pregunta:', '100.': '100:', 'contador.': 'contador.',
         '2.': '2:', 'módulo.': 'módulo.', 'actual.': 'actual:', '3,': '3:', '5,': '5:', 'else.': 'else.'}
    fx = M.get(t, t)
    if t == 'y' and prev in ('contador', 'vuelta'): fx = 'i' if prev == 'contador' else 'i'
    if t == 'y' and prev == 'contador' : fx = 'i'
    if t == 'y' and prev == 'mañana,': fx = 'Y'
    if t == 'Masas' and prev == 'mismo.': fx = 'masas'
    if t == '2.' and nxt == 'Un': fx = '2:'
    if t == '2.' and nxt == 'FISBAS.': fx = '2:'
    if t == '3,' and prev in ('el', 'de'): fx = '3,'
    if t in ('Un', 'Una') and prev.endswith(('100.', '2.', 'actual.')): fx = t.lower()
    if t == 'contador.' : fx = 'contador.'
    if t == 'mismo.' and nxt == 'Masas': fx = 'mismo:'
    words.append({'t': fx, 's': s0, 'e': e0}); k += 1

''' + s[b:]
a = s.index('DRAMA = '); b = s.index('\n', a)
s = s[:a] + "DRAMA = [w['s'] for k, w in enumerate(words) if k and words[k - 1]['t'] in {'piezas.', 'panadería.', 'programa.', 'once.', 'espera.', 'else.', 'termina.', 'infinito.', 'más.', 'variable.', 'fizzbuzz.'}]" + s[b:]
a = s.index('SIL = '); b = s.index('\n', a)
s = s[:a] + "SIL = []" + s[b:]
s = re.sub(r'para el reel «[^»]*»', 'para el vídeo «Fundamentos #0 · Primitivas»', s, 1)
s = re.sub(r'TEMPO = [0-9.]+', f'TEMPO = {TEMPO}', s, 1)
(V / 'process_vo.py').write_text(s); print('ok', TEMPO)
