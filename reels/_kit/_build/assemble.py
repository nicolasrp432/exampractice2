"""Kit «42 Prep Studio» · ensambla build_reel.py de un vídeo 16:9 a partir de su _build/config.py + scenes.py + sfx.py.
Uso (desde la carpeta del vídeo):  $PY ../../_kit/_build/assemble.py
config.py define CFG = dict(
    id, cat ('fundamentos'|'herramientas'|'ejercicios'|'libft'), titulo, doc, crumb (html del breadcrumb), pill (texto de la pastilla),
    accent ('blue'|'purple'|'green'|'orange'|'red'|'amber'|'teal'), BEATS [..], SPEC [(palabra, ocurrencia, atrás) por beat 2..N],
    KEY {palabras normalizadas que se iluminan en subtítulos}, FORCE (palabras tras las que se corta la línea del subtítulo),
    CAPS {beat: (título de capítulo, tipo)}, meta {extra para el JSON de la app})"""
from pathlib import Path
import json, runpy
K = Path(__file__).resolve().parent            # _kit/_build
P = Path.cwd()                                 # carpeta del vídeo
CFG = runpy.run_path(str(P / '_build/config.py'))['CFG']
ACC = {'blue': ('#2563EB', '#1D4ED8', '#EFF6FF', '#BFDBFE'), 'purple': ('#7C3AED', '#6D28D9', '#F5F3FF', '#DDD6FE'),
       'green': ('#16A34A', '#15803D', '#F0FDF4', '#BBF7D0'), 'orange': ('#EA580C', '#C2410C', '#FFF7ED', '#FED7AA'),
       'red': ('#DC2626', '#B91C1C', '#FEF2F2', '#FECACA'), 'amber': ('#D97706', '#B45309', '#FFFBEB', '#FDE68A'),
       'teal': ('#0D9488', '#0F766E', '#F0FDFA', '#99F6E4')}[CFG['accent']]
src = (K / 'template_build_reel.py').read_text()
helpers = (K / 'helpers.py').read_text().replace("GR, GRD, GR50, GR200 = BL, BL7, BL50, BL200", f"GR, GRD, GR50, GR200 = {ACC!r}")
frames = helpers + '\n' + (K / 'scenelib.py').read_text() + '\n' + (P / '_build/scenes.py').read_text()
head = src[:src.index('# ======================================================================== helpers (Botón')]
tail = src[src.index('# ======================================================================== CAPTIONS'):]
head = head[head.index('from pathlib import Path'):]
head = f'"""42 Prep Studio · {CFG["titulo"].replace(chr(92), "/").replace(chr(0), "/0")} (16:9, estilo app). {CFG.get("doc", "")}\nVoz: Gemini TTS «Orus» (IA). Imágenes generadas con IA. Reloj = assets/voice/vo-final.words.json."""\n' + head
head = head.replace("D = round(W[-1]['e'] + 1.4, 2)", "D = round(W[-1]['e'] + 1.6, 2)").replace('H = 1920', 'H = 1080')
a = head.index('BEATS = '); b = head.index('ends = ')
head = head[:a] + (f"BEATS = {CFG['BEATS']!r}\nSPEC = {CFG['SPEC']!r}\n"
                   "def _anchor(word, occ, back):\n"
                   "    idx = [i for i, w in enumerate(W) if norm(w['t']) == norm(word)][occ - 1]\n"
                   "    return W[idx - back]['s']\n"
                   "starts = [0.0] + [round(_anchor(*s_) - .10, 3) for s_ in SPEC]\n") + head[b:]
W = json.loads((P / 'assets/voice/vo-final.words.json').read_text())
FORCE = set(CFG.get('FORCE', ()))
import math
CAP, sent = [], []
def emit(ws):
    """una frase → líneas equilibradas de ≤ 42 caracteres (sin huérfanas)"""
    txt = ' '.join(ws)
    if len(txt) <= 42: CAP.append(txt); return
    n = math.ceil(len(txt) / 42)
    while True:
        target = len(txt) / n; lines, cur = [], []
        for w in ws:
            if cur and len(' '.join(cur + [w])) > target + 6 and len(lines) < n - 1: lines.append(cur); cur = []
            cur.append(w)
        lines.append(cur)
        if all(len(' '.join(l)) <= 42 for l in lines) or n > 6: break
        n += 1
    CAP.extend(' '.join(l) for l in lines)
for w in W:
    t = w['t']; sent.append(t)
    if t[-1] in '.?!' or (t[-1] == ':' and len(' '.join(sent)) >= 30) or t in FORCE or t.endswith('...'): emit(sent); sent = []
if sent: emit(sent)
a = tail.index('CAP_TXT = '); b = tail.index('assert sum(')
tail = tail[:a] + 'CAP_TXT = ' + repr(CAP) + '\n' + tail[b:]
a = tail.index('KEY = '); b = tail.index('\n', a)
tail = tail[:a] + f"KEY = {set(CFG['KEY'])!r}" + tail[b:]
a = tail.index("FS = {b: starts[i] for i, b in enumerate(BEATS)}\n"); a = tail.index('\n', a) + 1; b = tail.index('AUD = [')
tail = tail[:a] + "def _cl(beat, word, n=1):\n    k = 0\n    for x in W:\n        if x['s'] >= FS[beat] - .2 and norm(x['t']) == norm(word):\n            k += 1\n            if k == n: return x['s']\n    raise KeyError((beat, word, n))\n" + (P / '_build/sfx.py').read_text() + '\n' + tail[b:]
a = tail.index('IG_ = not P.name'); b = tail.index('\n', a) + 1
tail = tail[:a] + tail[b:]
R = [("{'color': '#8a857d'}, {'color': '#e7ff57' if k else '#f1eee7'}", f"{{'color': '#8A8A93'}}, {{'color': '{ACC[0]}' if k else '#18181B'}}"),
     ("'note': 'Gemini TTS Orus'", "'note': 'Gemini TTS Orus (voz IA)'"),
     ('<title>El botón de los 300 millones · desarrollo web</title>', f'<title>{CFG["titulo"].replace(chr(92), "&#92;").replace(chr(0), "&#92;0").replace(chr(39), "&#39;")} · 42 Prep Studio</title>'),
     ("+ hosts + hud + '<div id=\"grainA\" data-layout-ignore></div><div id=\"grainB\" data-layout-ignore></div>' +", "+ hosts + hud +")]
for x, y in R:
    assert x in tail, x[:60]; tail = tail.replace(x, y)
a = tail.index("MJ.append(f'tl.fromTo(\"#grainA\""); b = tail.index('\n\nS = []')
tail = tail[:a] + "MJ.append(f'tl.fromTo(\"#hudbar\",{{scaleX:0}},{{scaleX:1,duration:{D},ease:\"none\"}},0);')" + tail[b:]
a = tail.index('STY = ('); b = tail.index('index = (')
tail = tail[:a] + f'''STY = (FONTS + "*{{box-sizing:border-box}}html,body{{margin:0;width:1920px;height:1080px;overflow:hidden;background:#FAFAFA}}body{{font-family:Inter,sans-serif}}"
       "#root{{position:relative;width:100%;height:100%;overflow:hidden;color:#18181B}}"
       ".hud{{position:absolute;left:48px;top:26px;width:1824px;height:76px;z-index:42;pointer-events:none;background:rgba(255,255,255,.96);border:2px solid #E4E4E7;border-radius:22px;box-shadow:0 2px 6px rgba(24,24,27,.06),0 18px 36px -20px rgba(24,24,27,.3);overflow:hidden}}"
       ".hud .lg{{position:absolute;left:14px;top:12px;width:48px;height:48px;border-radius:13px;background:#18181B;color:#fff;font-weight:700;font-size:22px;line-height:48px;text-align:center;letter-spacing:-.02em}}"
       ".hud .pr{{position:absolute;left:76px;top:16px;font-weight:700;font-size:28px;line-height:40px;color:#18181B;letter-spacing:-.02em}}"
       ".hud .bc{{position:absolute;left:258px;top:16px;font-size:24px;line-height:40px;color:#A1A1AA;white-space:nowrap}}"
       ".hud .bc b{{font-weight:600;color:#18181B}}"
       ".hud .lv{{position:absolute;right:16px;top:14px;height:44px;padding:0 16px;border-radius:999px;background:{ACC[2]};border:2px solid {ACC[3]};color:{ACC[1]};font-weight:600;font-size:21px;line-height:40px;white-space:nowrap}}"
       ".hud .lv i{{display:inline-block;width:11px;height:11px;border-radius:50%;background:{ACC[0]};margin-right:9px;vertical-align:1px}}"
       "#hudbar{{position:absolute;left:0;bottom:0;width:100%;height:5px;background:{ACC[0]};transform-origin:0 50%;transform:scaleX(0)}}"
       ".capgroup{{position:absolute;left:160px;top:928px;width:1600px;height:120px;display:flex;align-items:center;justify-content:center;opacity:0;z-index:50}}"
       ".cappill{{max-width:1500px;background:#FFFFFF;border:2px solid #E4E4E7;border-radius:24px;box-shadow:0 2px 6px rgba(24,24,27,.08),0 22px 44px -22px rgba(24,24,27,.4);padding:14px 30px;color:#18181B;font-size:44px;font-weight:700;line-height:1.12;text-align:center;letter-spacing:-.025em;white-space:nowrap}}"
       ".cw{{display:inline-block;margin:0 .14em;color:#8A8A93}}")
hud = ('<div class="hud" data-layout-ignore><div class="lg">42</div><div class="pr">Prep Studio</div><div class="bc">{CFG['crumb']}</div>'
       '<div class="lv"><i></i>{CFG['pill']}</div><div id="hudbar"></div></div>')
''' + tail[b:]
tail = tail.replace('width=1080,height=1920', 'width=1920,height=1080').replace('data-width="1080" data-height="1920"', 'data-width="1920" data-height="1080"')
(P / 'build_reel.py').write_text(head + frames + '\n' + tail)
print('ok', len(CAP), 'caption groups')
for c in CAP: print('  |', c)
