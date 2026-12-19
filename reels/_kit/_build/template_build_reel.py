"""La pieza que falla · ep. 3 DESARROLLO WEB «El botón de los 300 millones» (Jared Spool, 2009) (9:16, variante Instagram).
Voz: Gemini TTS «Orus». Web real de Suly Pretty Nails (cliente de Nicolás, capturas propias). Recreaciones = imágenes generadas con IA, sin rostros.
Fuente: J. Spool, «The $300 Million Button» (2009). Reloj = assets/voice/vo-final.words.json."""
from pathlib import Path
import json, re, html, unicodedata, math, subprocess

P = Path(__file__).resolve().parent
W = json.loads((P / 'assets/voice/vo-final.words.json').read_text())
MAN = json.loads((P / 'assets/sfx-stock/manifest.json').read_text())
VO_DUR = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(P / 'assets/voice/vo-final.wav')]).decode())
D = round(W[-1]['e'] + 1.4, 2)
H = 1920
norm = lambda t: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode())

def c(word, after=0.0):
    for w in W:
        if norm(w['t']) == norm(word) and w['s'] >= after - 1e-6:
            return w['s']
    raise KeyError((word, after))

BEATS = ['gancho', 'form', 'cita', 'pass', 'arreglo', 'result', 'tuweb', 'suly', 'menos', 'cta']
SPEC = [('era', 1, 0), ('pruebas', 1, 2), ('tenian', 1, 4), ('arreglo', 1, 1), ('resultado', 1, 0), ('ahora', 1, 0), ('mira', 1, 0), ('bonita', 1, 6), ('comenta', 1, 0)]
def _anchor(word, occ, back):
    idx = [i for i, w in enumerate(W) if norm(w['t']) == norm(word)][occ - 1]
    return W[idx - back]['s']
starts = [0.0] + [round(_anchor(*s_) - .10, 3) for s_ in SPEC]
ends = starts[1:] + [D]

FONTS = ''.join(
    f"@font-face{{font-family:'{fam}';src:url('assets/fonts/{fn}') format('truetype');font-weight:{wt};font-style:{st};font-display:block}}"
    for fam, fn, wt, st in [('Manrope', 'Manrope-400.ttf', 400, 'normal'), ('Manrope', 'Manrope-600.ttf', 600, 'normal'),
                            ('Manrope', 'Manrope-700.ttf', 700, 'normal'), ('Manrope', 'Manrope-800.ttf', 800, 'normal'),
                            ('Playfair', 'PlayfairDisplay-600Italic.ttf', 600, 'italic'), ('DMMono', 'DMMono-400.ttf', 400, 'normal'),
                            ('DMMono', 'DMMono-500.ttf', 500, 'normal')])

G = {
    'ink-vignette': 'radial-gradient(120% 85% at 50% 38%, #2a2725 0%, #171614 55%, #0e0d0c 100%)',
    'ink-coral-ember': 'radial-gradient(90% 60% at 80% 105%, rgba(255,90,54,0.42) 0%, rgba(255,90,54,0) 60%), radial-gradient(120% 85% at 50% 30%, #262321 0%, #171614 60%, #0e0d0c 100%)',
    'paper-sun': 'radial-gradient(110% 70% at 20% 0%, #faf8f4 0%, #f1eee7 50%, #e7e0d5 100%)',
    'paper-coral-dawn': 'linear-gradient(165deg, #f1eee7 0%, #f1eee7 52%, #f6c9b8 82%, #ff8a6a 100%)',
    'coral-forge': 'radial-gradient(100% 80% at 30% 20%, #ff6d4d 0%, #ff5a36 45%, #e0431f 78%, #a8321a 100%)',
}
SHEEN = 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 40%)'

class Frame:
    def __init__(self, n, ground, dark=True):
        self.n = n; self.id = f'f{n:02}'; self.t0 = starts[n - 1]; self.t1 = ends[n - 1]; self.dur = round(self.t1 - self.t0, 3)
        self.ground = ground; self.dark = dark; self.body = []; self.tw = []; self.css = []
    def i(self, name): return f'{self.id}-{name}'
    def q(self, name): return f'#{self.id}-{name}'
    def lt(self, t): return round(max(0.0, t - self.t0), 4)
    def add(self, h): self.body.append(h); return h
    def ft(self, names, a, b, t, d=.5, e='power3.out'):
        self.tw.append(['fromTo', self.q(names), a, {**b, 'duration': d, 'ease': e}, self.lt(t)])
    def to(self, names, b, t, d=.5, e='power3.out'):
        self.tw.append(['to', self.q(names), None, {**b, 'duration': d, 'ease': e}, self.lt(t)])
    def set(self, names, b, t):
        self.tw.append(['set', self.q(names), None, b, self.lt(t)])
    def shake(self, name, t, amp=12, frames=3):
        seq = [(amp, -amp * .6), (-amp * .8, amp * .5), (amp * .4, -amp * .3), (0, 0)][:frames] + [(0, 0)]
        for k, (x, y) in enumerate(seq):
            self.to(name, {'x': x, 'y': y}, t + k * .034, .034, 'none')
    def chroma(self, base, t, dx=7):
        """two coloured copies (coral, acid) of a shape flash offset for ~0.12 s"""
        self.ft(base + '-ca', {'opacity': .0, 'x': 0}, {'opacity': .85, 'x': -dx}, t, .03, 'none')
        self.to(base + '-ca', {'opacity': 0, 'x': 0}, t + .1, .06, 'none')
        self.ft(base + '-cb', {'opacity': .0, 'x': 0}, {'opacity': .85, 'x': dx}, t, .03, 'none')
        self.to(base + '-cb', {'opacity': 0, 'x': 0}, t + .1, .06, 'none')
    def js(self):
        # every target with >1 fromTo: immediateRender:false on all but the earliest
        first = {}
        for k, (kind, sel, a, b, t) in enumerate(self.tw):
            if kind == 'fromTo' and (sel not in first or t < self.tw[first[sel]][4]): first[sel] = k
        out = ['const tl=gsap.timeline({paused:true});']
        for k, (kind, sel, a, b, t) in enumerate(self.tw):
            if kind == 'fromTo':
                if first[sel] != k: b = {**b, 'immediateRender': False}
                out.append(f'tl.fromTo({json.dumps(sel)},{json.dumps(a)},{json.dumps(b)},{t});')
            elif kind == 'to': out.append(f'tl.to({json.dumps(sel)},{json.dumps(b)},{t});')
            else: out.append(f'tl.set({json.dumps(sel)},{json.dumps(b)},{t});')
        out.append(f'tl.set({{}},{{}},{self.dur});window.__timelines["{self.id}"]=tl;')
        return ''.join(out)
    def write(self):
        r = f'#{self.id}-root'
        base = (f"{r}{{position:relative;width:100%;height:100%;overflow:hidden;font-family:Manrope,sans-serif;color:{'#f1eee7' if self.dark else '#171614'}}}"
                f"{r} *{{box-sizing:border-box}}{r} .a{{position:absolute}}"
                f"{r} .full{{position:absolute;left:0;top:0;width:1080px;height:1920px}}"
                f"{r} .cam{{position:absolute;left:0;top:0;width:1080px;height:1920px;perspective:1700px;perspective-origin:50% 45%}}"
                f"{r} .stage{{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d}}"
                f"{r} .p3{{transform-style:preserve-3d}}"
                f"{r} .mono{{font-family:DMMono,monospace;font-weight:500;letter-spacing:.09em;text-transform:uppercase;line-height:1.2}}"
                f"{r} .serif{{font-family:Playfair,serif;font-style:italic;font-weight:600;letter-spacing:-.03em}}"
                f"{r} .disp{{font-weight:800;letter-spacing:-.05em;line-height:.95}}"
                f"{r} .slab{{background:{SHEEN},#faf8f4;border:2px solid #171614;border-radius:6px;box-shadow:12px 12px 0 #ff5a36,0 30px 40px -20px rgba(14,13,12,.45);color:#171614}}"
                f"{r} .slab-ink{{background:{SHEEN},#171614;border:2px solid #171614;border-radius:6px;box-shadow:12px 12px 0 #ff5a36,0 30px 40px -20px rgba(14,13,12,.6);color:#f1eee7}}"
                f"{r} .glass{{background:{SHEEN},rgba(35,33,32,.92);border:1px solid rgba(241,238,231,.16);border-radius:10px;color:#f1eee7}}"
                f"{r} .hair{{position:absolute;left:8px;top:8px;right:8px;bottom:8px;border:1px solid rgba(23,22,20,.22);border-radius:3px;pointer-events:none}}"
                f"{r} .hair-i{{position:absolute;left:8px;top:8px;right:8px;bottom:8px;border:1px solid rgba(241,238,231,.16);border-radius:3px;pointer-events:none}}"
                f"{r} .chip{{font-family:DMMono,monospace;font-weight:500;letter-spacing:.09em;text-transform:uppercase;background:#171614;color:#f1eee7;padding:9px 14px;font-size:22px;line-height:1.15;white-space:nowrap;border-radius:3px}}"
                f"{r} .chip-p{{font-family:DMMono,monospace;font-weight:500;letter-spacing:.09em;text-transform:uppercase;background:#faf8f4;color:#171614;border:2px solid #171614;padding:8px 13px;font-size:22px;line-height:1.15;white-space:nowrap;border-radius:3px}}"
                f"{r} .photo{{position:absolute;object-fit:cover;display:block}}"
                f"{r} .halftone{{background-image:radial-gradient(rgba(23,22,20,.16) 1.6px,transparent 1.8px);background-size:8px 8px}}"
                f"{r} .halftone-i{{background-image:radial-gradient(rgba(241,238,231,.10) 1.6px,transparent 1.8px);background-size:8px 8px}}"
                f"{r} .outline{{color:transparent;-webkit-text-stroke:3px #ff5a36;font-weight:800;letter-spacing:-.06em;line-height:.8}}")
        html_ = (f'<template><div id="{self.id}-root" data-composition-id="{self.id}" data-width="1080" data-height="1920" data-duration="{self.dur}" style="position:relative;width:100%;height:100%">'
                 f'<style>{FONTS}{base}{"".join(self.css)}</style>'
                 f'<div id="{self.id}-ground" class="full" style="background:{G[self.ground]}"></div>'
                 + ''.join(self.body) + f'<script>{self.js()}</script></div></template>')
        (P / 'compositions/frames').mkdir(parents=True, exist_ok=True)
        (P / f'compositions/frames/{self.id}.html').write_text(html_)
        return self

def blur_filter(F):
    return F.add(f'<svg class="a" width="0" height="0" style="left:0;top:0" aria-hidden="true"><filter id="{F.i("mb")}" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur id="{F.i("mbb")}" stdDeviation="0 0"/></filter></svg>')

def whip(F, t, direction, out=True, dist=1150, d=.26):
    """directional-blur whip on the .fx wrapper. out: leave toward -direction; in: arrive from +direction"""
    if out:
        F.ft('fx', {'x': 0}, {'x': -direction * dist}, t, d, 'power3.in')
        F.ft('mbb', {'attr': {'stdDeviation': '0 0'}}, {'attr': {'stdDeviation': '70 0'}}, t, d, 'power2.in')
    else:
        F.ft('fx', {'x': direction * dist}, {'x': 0}, t, d, 'expo.out')
        F.ft('mbb', {'attr': {'stdDeviation': '70 0'}}, {'attr': {'stdDeviation': '0 0'}}, t, d, 'power2.out')

def outline_numeral(F, txt, left, top, size, op=.22, color='#ff5a36'):
    F.add(f'<div id="{F.i("bignum")}" class="a outline" data-layout-ignore style="left:{left}px;top:{top}px;font-size:{size}px;opacity:{op};-webkit-text-stroke-color:{color}">{txt}</div>')

def phone(F, name, left, top, w=430, h=860):
    return (f'<div id="{F.i(name)}" class="a p3" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px">'
            f'<div class="a" style="left:22px;top:44px;width:{w}px;height:{h}px;border-radius:56px;background:#0e0d0c;opacity:.55" data-layout-ignore></div>'
            f'<div class="a" style="left:0;top:0;width:{w}px;height:{h}px;border-radius:56px;background:linear-gradient(160deg,#3a3633 0%,#232120 30%,#0e0d0c 100%);border:2px solid #4e4b46"></div>'
            f'<div id="{F.i(name + "-scr")}" class="a" style="left:16px;top:16px;width:{w - 32}px;height:{h - 32}px;border-radius:42px;background:radial-gradient(120% 70% at 50% 0%,#2a2725 0%,#171614 60%,#0e0d0c 100%);overflow:hidden">'
            f'<div class="a" style="left:{(w - 32) / 2 - 60}px;top:14px;width:120px;height:30px;border-radius:15px;background:#0e0d0c"></div>')

def cutout(F, name, img, left, top, w, shadow='#ff5a36', fade=.86, extra=''):
    """Nicolás' real PNG cutout (RGBA), hard brand shadow, soft fade at the cropped bottom edge."""
    h = round(w * 1402 / 1122)
    return F.add(f'<div id="{F.i(name)}" class="a p3" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<img id="{F.i(name + "-img")}" src="assets/nicolas/nicolas-{img}.png" alt="Nicolás Rodríguez" style="position:absolute;left:0;top:0;width:{w}px;height:{h}px;'
                 f'filter:drop-shadow(14px 14px 0 {shadow}) drop-shadow(0 30px 40px rgba(14,13,12,.45));-webkit-mask-image:linear-gradient(180deg,#000 0%,#000 {fade * 100:.0f}%,rgba(0,0,0,0) 100%)"></div>')



def photo_bg(F, name, img, pos='50% 50%', extra_filter='', w=1080, h=1920):
    F.add(f'<div id="{F.i(name)}" class="a" style="left:0;top:0;width:{w}px;height:{h}px;overflow:hidden">'
          f'<img id="{F.i(name + "-img")}" class="photo" src="assets/nicolas/{img}" alt="Nicolás Rodríguez (imagen generada con IA)" style="left:0;top:0;width:{w}px;height:{h}px;object-position:{pos};{extra_filter}"></div>')

def strike(F, name, w, top=None, col='#ff5a36', th=8):
    return f'<div id="{F.i(name)}" class="a" style="left:-10px;top:{f"{top}px" if top is not None else "calc(50% - 4px)"};width:{w + 20}px;height:{th}px;background:{col};transform-origin:0 50%;transform:scaleX(0)"></div>'

def xbox(size=56):
    return (f'<div class="a" style="left:0;top:0;width:{size}px;height:{size}px;background:#ff5a36;border:3px solid #171614;color:#171614;font-size:{int(size * .7)}px;font-weight:800;line-height:{size - 6}px;text-align:center">✕</div>')

TS = lambda col1, col2: ','.join(f'{k}px {k * 1.4:.1f}px 0 {col1 if k < 3 else (col2 if k < 11 else "#0e0d0c")}' for k in range(1, 13)) + ',0 30px 40px rgba(14,13,12,.6)'


GL = lambda F, name, src, left, top, size, extra='': F.add(
    f'<div id="{F.i(name)}" class="a p3" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{size}px;height:{size}px;opacity:0;{extra}">'
    f'<img src="assets/glass/{src}.webp" alt="" style="position:absolute;left:0;top:0;width:{size}px;height:{size}px;filter:drop-shadow(0 26px 30px rgba(14,13,12,.45))"></div>')

def cursor(F, name, left, top, size=110):
    """oversized cursor (oversized-cursor skill): ink arrow, paper stroke, coral hard shadow"""
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{size}px;height:{size}px;opacity:0;z-index:30">'
                 f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" style="overflow:visible"><path d="M8 4 L8 78 L28 60 L42 92 L56 86 L42 55 L70 55 Z" fill="#ff5a36" transform="translate(6 6)"/>'
                 f'<path d="M8 4 L8 78 L28 60 L42 92 L56 86 L42 55 L70 55 Z" fill="#171614" stroke="#faf8f4" stroke-width="5" stroke-linejoin="round"/></svg></div>')

def click(F, name, t):
    F.to(name, {'scale': .9}, t, .06, 'power2.out'); F.to(name, {'scale': 1}, t + .06, .12, 'power2.out')

def word_in(F, name, t, dy=40, d=.4):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, d, 'expo.out')


def room(dark):
    """CSS listing photo: dark/blurry 2009 phone shot vs bright professional shot (illustrative)"""
    if dark:
        return ('<div class="a" style="left:0;top:0;width:100%;height:100%;background:linear-gradient(160deg,#3a3633,#1b1a18 70%);filter:blur(5px) saturate(.4)">'
                '<div class="a" style="left:12%;top:22%;width:26%;height:34%;background:#6f6a62;opacity:.5"></div>'
                '<div class="a" style="left:30%;top:58%;width:58%;height:26%;background:#4e4b46;transform:rotate(-6deg)"></div></div>')
    return ('<div class="a" style="left:0;top:0;width:100%;height:100%;background:linear-gradient(180deg,#f6efe4 0%,#efe3cf 62%,#d9c3a2 62%,#c9ae86 100%)">'
            '<div class="a" style="left:8%;top:10%;width:30%;height:44%;background:linear-gradient(160deg,#ffffff,#dff0ff);border:5px solid #faf8f4;box-shadow:0 0 30px rgba(255,240,200,.9)"></div>'
            '<div class="a" style="left:38%;top:46%;width:54%;height:26%;background:#faf8f4;border-radius:8px;box-shadow:0 10px 18px rgba(14,13,12,.25)"></div>'
            '<div class="a" style="left:38%;top:58%;width:54%;height:16%;background:#ff5a36;border-radius:0 0 8px 8px"></div>'
            '<div class="a" style="left:76%;top:18%;width:12%;height:30%;background:#5d7a4a;border-radius:50% 50% 10% 10%"></div></div>')

GRID = [(72 + (k % 2) * 480, 400 + (k // 2) * 300) for k in range(6)]
def listing(F, k, dark, extra=''):
    x, y = GRID[k]
    return F.add(f'<div id="{F.i("L" + str(k))}" class="a p3" style="left:{x}px;top:{y}px;width:456px;height:276px;{extra}"><div class="a slab" style="left:0;top:0;width:456px;height:276px;overflow:hidden;box-shadow:8px 8px 0 #171614">'
                 f'<div class="a" style="left:10px;top:10px;width:436px;height:190px;overflow:hidden;border:2px solid #171614">'
                 f'<div id="{F.i("Ld" + str(k))}" class="a" style="left:0;top:0;width:436px;height:190px">{room(True)}</div>'
                 f'<div id="{F.i("Lb" + str(k))}" class="a" style="left:0;top:0;width:436px;height:190px;opacity:{0 if dark else 1}">{room(False)}</div>'
                 f'<div id="{F.i("Lf" + str(k))}" class="a" style="left:0;top:0;width:436px;height:190px;background:#faf8f4;opacity:0"></div></div>'
                 f'<div class="a" style="left:16px;top:214px;width:{[230, 190, 250, 210, 170, 240][k]}px;height:16px;background:#171614"></div>'
                 f'<div class="a" style="left:16px;top:242px;width:130px;height:12px;background:#b4afa6"></div>'
                 f'<div id="{F.i("Lr" + str(k))}" class="a mono" style="left:290px;top:224px;font-size:20px;color:#4e4b46">0 RESERVAS</div></div></div>')


def laptop(F, name, left, top, w=250, label='', lit=False, extra=''):
    h = round(w * .62)
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;width:{w}px;height:{h + 30}px;{extra}">'
                 f'<div class="a" style="left:{w * .06}px;top:0;width:{w * .88}px;height:{h}px;border-radius:12px 12px 0 0;background:#171614;border:4px solid #4e4b46">'
                 f'<div id="{F.i(name + "-scr")}" class="a" style="left:8px;top:8px;width:{w * .88 - 24}px;height:{h - 16}px;border-radius:5px;background:{"#e7ff57" if lit else "#2a2725"}">'
                 + ''.join(f'<div class="a" style="left:12px;top:{14 + j * 20}px;width:{[60, 80, 50, 70][j]}%;height:9px;background:{"#171614" if lit else "#4e4b46"}"></div>' for j in range(4)) +
                 f'</div></div><div class="a" style="left:0;top:{h}px;width:{w}px;height:20px;border-radius:0 0 12px 12px;background:#8a857d;border:3px solid #171614"></div>'
                 + (f'<div class="a mono" style="left:0;top:{h + 34}px;width:{w}px;text-align:center;font-size:20px;color:#b4afa6">{label}</div>' if label else '') + '</div>')

def board(F, name, left, top, size, extra=''):
    cells = ''.join(f'<div class="a" style="left:{(k % 8) * size / 8}px;top:{(k // 8) * size / 8}px;width:{size / 8}px;height:{size / 8}px;background:{"#e7e0d5" if (k % 8 + k // 8) % 2 == 0 else "#4e4b46"}"></div>' for k in range(64))
    return F.add(f'<div id="{F.i(name)}" class="a p3" style="left:{left}px;top:{top}px;width:{size}px;height:{size}px;{extra}"><div class="a" style="left:-14px;top:-14px;width:{size + 28}px;height:{size + 28}px;background:#2a2725;border:3px solid #171614;box-shadow:14px 14px 0 #ff5a36"></div>{cells}</div>')




import random as _rnd
PW = {'king': (48, 859 / 336), 'knight': (62, 804 / 418), 'rook': (56, 774 / 412)}
def pimg(kind, col):
    return f'assets/glass/chess-{kind}-{"ivory" if col == "w" else "3d"}-t.png'

# a real-looking middlegame (illustrative), 16 pieces: (file, rank, kind, colour)
REAL = [(6, 7, 'king', 'w'), (5, 7, 'rook', 'w'), (0, 7, 'rook', 'w'), (5, 5, 'knight', 'w'), (2, 5, 'knight', 'w'), (3, 6, 'rook', 'w'), (7, 6, 'rook', 'w'), (4, 4, 'knight', 'w'),
        (6, 0, 'king', 'b'), (5, 0, 'rook', 'b'), (0, 0, 'rook', 'b'), (5, 2, 'knight', 'b'), (2, 2, 'knight', 'b'), (3, 1, 'rook', 'b'), (7, 1, 'rook', 'b'), (3, 3, 'knight', 'b')]
_r = _rnd.Random(11)
_sq = _r.sample([(f, r) for f in range(8) for r in range(8)], 16)
RANDOM = [(f, r, p[2], p[3]) for (f, r), p in zip(_sq, REAL)]

ESC = 'assets/escenas/'
def eimg(src, w, h, pos='50% 50%', extra=''):
    return f'<img class="photo" src="{ESC}{src}.png" alt="" style="left:0;top:0;width:{w}px;height:{h}px;object-position:{pos};{extra}">'

def pcard(F, name, src, left, top, w, h, pos='50% 50%', lab='', extra='', shadow='#ff5a36', border='#171614'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;overflow:hidden;border:4px solid {border};box-shadow:14px 14px 0 {shadow};{extra}">'
                 f'<div id="{F.i(name + "-in")}" class="a" style="left:0;top:0;width:{w}px;height:{h}px">' + eimg(src, w, h, pos) + '</div>'
                 + (f'<div class="a chip-p" style="left:12px;top:{h - 46}px;font-size:15px">{lab}</div>' if lab else '') + '</div>')

def board3d(F, name, left, top, size, pieces, extra='', rings=False, frame_col='#ff5a36'):
    """CSS 3D chessboard: plane div (GSAP sets rotationX/Z), standing billboard pieces (rotateX(-90deg) about their base)."""
    sq = size / 8
    cells = ''.join(f'<div class="a" style="left:{(k % 8) * sq}px;top:{(k // 8) * sq}px;width:{sq}px;height:{sq}px;background:{"#e7e0d5" if (k % 8 + k // 8) % 2 == 0 else "#6f6a62"}"></div>' for k in range(64))
    out = (f'<div id="{F.i(name)}" class="a p3" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{size}px;height:{size}px;{extra}">'
           f'<div class="a" style="left:-18px;top:-18px;width:{size + 36}px;height:{size + 36}px;background:#2a2725;border:4px solid #171614;box-shadow:16px 16px 0 {frame_col}"></div>{cells}')
    for k, (fl, rk, kind, col) in enumerate(pieces):
        w, asp = PW[kind]; w = w * size / 600; h = w * asp
        cx, cy = (fl + .5) * sq, (rk + .5) * sq
        if rings:
            out += f'<div id="{F.i(name + "-r" + str(k))}" class="a" style="left:{cx - sq * .42}px;top:{cy - sq * .42}px;width:{sq * .84}px;height:{sq * .84}px;border-radius:50%;border:{max(3, sq * .07):.0f}px solid #ff5a36;opacity:0"></div>'
        out += (f'<div id="{F.i(name + "-p" + str(k))}" class="a p3" data-layout-allow-overlap style="left:{cx}px;top:{cy}px;width:0;height:0">'
                f'<div class="a" style="left:{-w / 2}px;top:{-h}px;width:{w}px;height:{h}px;transform-origin:50% 100%;transform:rotateX(-90deg)">'
                f'<img src="{pimg(kind, col)}" alt="" style="position:absolute;left:0;top:0;width:{w}px;height:{h}px"></div></div>')
    return F.add(out + '</div>')

def pose(F, name, rx, rz, t, extra=None):
    F.set(name, {'rotationX': rx, 'rotationZ': rz, **(extra or {})}, t)

def chip_big(F, nm, txt, left, top, bg='#e7ff57', fg='#171614', size=34, op=0):
    F.add(f'<div id="{F.i(nm)}" class="a chip" style="left:{left}px;top:{top}px;font-size:{size}px;padding:12px 18px;background:{bg};color:{fg};opacity:{op}">{txt}</div>')

# ======================================================================== helpers (Botón 300 M · La pieza que falla ep. 3)
IG = not P.name.endswith('-tiktok')
def cf(F, word, n=1):
    k = 0
    for w in W:
        if w['s'] >= F.t0 - .2 and norm(w['t']) == norm(word):
            k += 1
            if k == n: return w['s']
    raise KeyError((word, n, F.n))

def ext(F, name, txt, left, top, size, col='#e7ff57', c1='#ff5a36', c2='#a8321a', cls='disp', extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a {cls}" data-layout-allow-overlap style="left:{left}px;top:{top}px;font-size:{size}px;line-height:.9;color:{col};text-shadow:{TS(c1, c2)};white-space:nowrap;{extra}">{txt}</div>')

def bgphoto(F, name, src, op=1, grad=None, pos='50% 50%', path=None, extra=''):
    grad = grad or DARK
    s_ = path or f'{ESC}{src}.png'
    F.add(f'<div id="{F.i(name)}" class="a" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;opacity:{op}"><div id="{F.i(name + "-in")}" class="a" style="left:0;top:0;width:1080px;height:1920px">'
          f'<img class="photo" src="{s_}" alt="" style="left:0;top:0;width:1080px;height:1920px;object-position:{pos};{extra}"></div>'
          f'<div class="a" style="left:0;top:0;width:1080px;height:1920px;background:{grad}"></div></div>')

def stamp(F, name, txt, left, top, size=44, col='#ff5a36', rot=-8):
    return F.add(f'<div id="{F.i(name)}" class="a mono" data-layout-allow-overlap style="left:{left}px;top:{top}px;font-size:{size}px;font-weight:500;letter-spacing:.12em;color:{col};border:6px solid {col};padding:8px 18px;transform:rotate({rot}deg);opacity:0;background:rgba(14,13,12,.8);white-space:nowrap">{txt}</div>')

def mchip(F, name, txt, left, top, size=20, bg='#171614', fg='#f1eee7', extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a chip" data-layout-allow-overlap style="left:{left}px;top:{top}px;font-size:{size}px;padding:10px 14px;background:{bg};color:{fg};border:2px solid {fg if bg == "#171614" else bg};{extra}">{txt}</div>')

def rec(F, top=1180, name='rc', extra=''):
    return F.add(f'<div id="{F.i(name)}" class="a chip-p" style="left:806px;top:{top}px;font-size:15px;{extra}">RECREACIÓN ILUSTRATIVA</div>')

def phone(F, name, inner, left, top, w, h, label, lab_bg='#e7ff57', extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a" style="left:0;top:0;width:{w}px;height:{h}px;border-radius:40px;background:#0e0d0c;border:4px solid #4e4b46;box-shadow:14px 14px 0 #ff5a36;overflow:hidden">'
                 f'<div class="a" style="left:10px;top:10px;width:{w - 28}px;height:{h - 28}px;border-radius:32px;overflow:hidden;background:#fff">{inner}</div></div>'
                 f'<div class="a chip" style="left:-14px;top:-26px;font-size:20px;padding:8px 14px;background:{lab_bg};color:#171614;white-space:nowrap">{label}</div></div>')

def cursor(F, name, left, top, size=96):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{size}px;height:{size}px;opacity:0;z-index:30">'
                 f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" style="overflow:visible"><path d="M8 4 L8 78 L28 60 L42 92 L56 86 L42 55 L70 55 Z" fill="#ff5a36" transform="translate(6 6)"/>'
                 f'<path d="M8 4 L8 78 L28 60 L42 92 L56 86 L42 55 L70 55 Z" fill="#171614" stroke="#faf8f4" stroke-width="5" stroke-linejoin="round"/></svg></div>')

def ripple(F, name, cx, cy, col='#ff5a36'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{cx - 50}px;top:{cy - 50}px;width:100px;height:100px;border-radius:50%;border:6px solid {col};opacity:0;z-index:29"></div>')

def tap(F, cur, rip, t):
    F.to(cur, {'scale': .86}, t, .06, 'power2.out'); F.to(cur, {'scale': 1}, t + .06, .14, 'power2.out')
    F.tw.append(['fromTo', F.q(rip), {'scale': .2, 'opacity': 1}, {'scale': 1.4, 'opacity': 0, 'duration': .45, 'ease': 'power2.out', 'immediateRender': False}, F.lt(t)])

def btn(F, name, txt, left, top, w, h=78, bg='#ff5a36', fg='#faf8f4', size=30, extra='', depth=10, edge='#a8321a'):
    return F.add(f'<div id="{F.i(name)}" class="a disp" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;line-height:{h}px;text-align:center;font-size:{size}px;'
                 f'border-radius:16px;background:{bg};color:{fg};border:3px solid #171614;box-shadow:0 {depth}px 0 {edge};white-space:nowrap;{extra}">{txt}</div>')

def field(F, name, label, left, top, w, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:120px;{extra}">'
                 f'<div class="a mono" style="left:0;top:0;font-size:20px;color:#4e4b46">{label}</div>'
                 f'<div class="a" style="left:0;top:36px;width:{w}px;height:72px;border-radius:12px;background:#fff;border:3px solid #b4afa6"></div></div>')

DARK = 'linear-gradient(180deg,rgba(14,13,12,.92) 0%,rgba(14,13,12,.5) 25%,rgba(14,13,12,.45) 55%,rgba(14,13,12,.95) 72%)'
GRAD = 'linear-gradient(180deg,rgba(14,13,12,.9) 0%,rgba(14,13,12,.25) 24%,rgba(14,13,12,.1) 42%,rgba(14,13,12,.45) 58%,rgba(14,13,12,.95) 72%)'
SRC = 'FUENTE: JARED SPOOL, «THE $300 MILLION BUTTON» (2009, PUBLICADO EN «WEB FORM DESIGN», L. WROBLEWSKI) · WEB REAL DE SULY PRETTY NAILS, HECHA POR NICOLÁS'
_fn = iter(range(1, 20))
CK = 'assets/clientes/'

# ======================================================================== F GANCHO · un botón de 300 millones al año
F = Frame(next(_fn), 'ink-vignette')
F.add(f'<div id="{F.i("fx")}" class="full" style="filter:url(#{F.i("mb")})">')
bgphoto(F, 'co', 'checkout', 1, GRAD, '40% 50%')
F.add('</div>')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:56px;color:#faf8f4;opacity:0">Un botón le costaba</div>')
NUM = ['0 $', '9.600.000 $', '48.000.000 $', '131.000.000 $', '226.000.000 $', '300.000.000 $']
for k, n_ in enumerate(NUM):
    ext(F, 'n' + str(k), n_, 60, 280, 118, '#e7ff57' if k == len(NUM) - 1 else '#faf8f4', '#ff5a36', '#a8321a')
F.add(f'<div id="{F.i("yr")}" class="a mono" style="left:76px;top:420px;font-size:28px;letter-spacing:.14em;color:#f1eee7;opacity:0">AL AÑO · A UNA TIENDA ONLINE</div>')
btn(F, 'bt', 'Registrarse', 300, 600, 480, 120, '#ff5a36', '#faf8f4', 54, 'opacity:0', 18)
cursor(F, 'cu', 660, 720)
ripple(F, 'rp', 680, 680)
if IG:
    stamp(F, 'na', 'Y NADIE LO SABÍA', 340, 790, 40, '#e7ff57', -5)
F.add(f'<div id="{F.i("sp")}" class="a" data-layout-allow-overlap style="left:72px;top:940px;width:936px;height:200px;background:#faf8f4;border:4px solid #171614;box-shadow:14px 14px 0 #ff5a36;opacity:0">'
      f'<div class="a mono" style="left:30px;top:24px;font-size:18px;color:#a8321a;letter-spacing:.14em">LO CUENTA</div>'
      f'<div class="a disp" style="left:30px;top:58px;font-size:56px;color:#171614">Jared Spool</div>'
      f'<div class="a mono" style="left:30px;top:132px;width:870px;font-size:19px;line-height:1.3;color:#4e4b46">EXPERTO EN USABILIDAD · «THE $300 MILLION BUTTON», 2009</div></div>')
rec(F, 1180, 'rc')
blur_filter(F)
F.ft('co-in', {'scale': 1.22}, {'scale': 1.04}, 0, F.dur, 'power1.out')
F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, .03, .3, 'expo.out')
F.ft('bt', {'y': -300, 'opacity': 0}, {'y': 0, 'opacity': 1}, .05, .35, 'expo.out')
F.ft('cu', {'x': 220, 'y': 260, 'opacity': 0}, {'x': 0, 'y': 0, 'opacity': 1}, .15, .3, 'power3.out')
tb = cf(F, 'boton') + .05
F.to('bt', {'y': 14, 'boxShadow': '0 4px 0 #a8321a'}, tb, .07, 'power2.out'); F.to('bt', {'y': 0, 'boxShadow': '0 18px 0 #a8321a'}, tb + .1, .2, 'power2.out')
tap(F, 'cu', 'rp', tb)
t300 = cf(F, '300') - .9
for k in range(len(NUM)):
    tk = t300 + k * .17
    F.set('n' + str(k), {'opacity': 1}, tk)
    if k < len(NUM) - 1: F.set('n' + str(k), {'opacity': 0}, tk + .17)
F.ft('n' + str(len(NUM) - 1), {'scale': 1.25}, {'scale': 1}, t300 + (len(NUM) - 1) * .17, .3, 'expo.out')
F.ft('yr', {'opacity': 0}, {'opacity': 1}, cf(F, 'ano') - .1, .3)
if IG:
    F.ft('na', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'nadie') - .05, .14, 'power4.in')
F.ft('sp', {'y': 300, 'rotation': 4, 'opacity': 0}, {'y': 0, 'rotation': 0, 'opacity': 1}, cf(F, 'jared') - .25, .45, 'expo.out')
F.to('cu', {'opacity': 0}, cf(F, 'jared') - .3, .2)
whip(F, F.t1 - .24, 1, out=True, d=.24)
for n_ in ['h1', 'yr', 'bt', 'sp', 'n' + str(len(NUM) - 1)] + (['na'] if IG else []): F.to(n_, {'x': -1200}, F.t1 - .24, .24, 'power3.in')
F.write()

# ======================================================================== F EL FORMULARIO + «Finalizar compra»
def form(F, name, left, top, second='Registrarse', extra='opacity:0'):
    F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:700px;height:660px;{extra}">'
          f'<div class="a" style="left:0;top:0;width:700px;height:660px;border-radius:26px;background:#f1eee7;border:4px solid #171614;box-shadow:16px 16px 0 #ff5a36"></div>'
          f'<div class="a" style="left:0;top:0;width:700px;height:56px;border-radius:26px 26px 0 0;background:#171614"></div>'
          f'<div class="a mono" style="left:110px;top:14px;font-size:20px;color:#b4afa6">…/checkout</div>'
          + ''.join(f'<div class="a" style="left:{24 + k * 26}px;top:20px;width:16px;height:16px;border-radius:50%;background:{c_}"></div>' for k, c_ in enumerate(['#ff5a36', '#e7ff57', '#b4afa6']))
          + f'<div class="a disp" style="left:50px;top:84px;font-size:40px;color:#171614">Inicia sesión</div></div>')
    field(F, name + '-f1', 'CORREO ELECTRÓNICO', left + 50, top + 160, 600)
    field(F, name + '-f2', 'CONTRASEÑA', left + 50, top + 290, 600)
    btn(F, name + '-b1', 'Entrar', left + 50, top + 440, 270, 78, '#171614', '#faf8f4', 30, 'opacity:0', 8, '#4e4b46')
    btn(F, name + '-b2', second, left + 350, top + 440, 300, 78, '#ff5a36', '#faf8f4', 30, 'opacity:0', 8)
    F.add(f'<div id="{F.i(name + "-lk")}" class="a mono" style="left:{left + 50}px;top:{top + 560}px;font-size:20px;color:#4e4b46;text-decoration:underline;opacity:0">¿Olvidaste tu contraseña?</div>')

F = Frame(next(_fn), 'ink-vignette')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:56px;color:#faf8f4;opacity:0">El formulario <span class="serif" style="color:#e7ff57">más simple del mundo.</span></div>')
F.add(f'<div id="{F.i("st")}" class="a" style="left:0;top:0;width:1080px;height:1920px">')
form(F, 'fm', 190, 330)
F.add('</div>')
F.add(f'<div id="{F.i("ct")}" class="a" data-layout-allow-overlap style="left:60px;top:420px;width:380px;height:470px;border-radius:24px;background:#faf8f4;border:4px solid #171614;box-shadow:14px 14px 0 #e7ff57;opacity:0">'
      f'<div class="a disp" style="left:28px;top:24px;font-size:36px;color:#171614">Tu carrito</div>'
      + ''.join(f'<div class="a" style="left:28px;top:{96 + k * 82}px;width:64px;height:64px;border-radius:10px;background:{c_}"></div><div class="a" style="left:108px;top:{106 + k * 82}px;width:{200 - k * 30}px;height:16px;border-radius:8px;background:#b4afa6"></div><div class="a" style="left:108px;top:{134 + k * 82}px;width:90px;height:14px;border-radius:7px;background:#d6d2ca"></div>' for k, c_ in enumerate(['#ff5a36', '#4e4b46', '#e7ff57']))
      + '</div>')
btn(F, 'fc', 'Finalizar compra', 88, 790, 324, 74, '#171614', '#e7ff57', 28, 'opacity:0', 8, '#4e4b46')
F.add(f'<svg class="a" width="1080" height="1920" style="left:0;top:0" data-layout-ignore><path id="{F.i("ar")}" d="M420 830 C 480 830, 500 700, 560 640" fill="none" stroke="#e7ff57" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>')
cursor(F, 'cu', 300, 880)
ripple(F, 'rp', 250, 827, '#e7ff57')
rec(F, 1180, 'rc')
F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
F.ft('fm', {'y': 500, 'rotationX': 30, 'opacity': 0}, {'y': 0, 'rotationX': 0, 'opacity': 1}, F.t0 + .08, .5, 'expo.out')
F.ft('fm-f1', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'correo') - .1, .3, 'expo.out')
F.ft('fm-f2', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'contrasena') - .1, .3, 'expo.out')
F.ft('fm-b1', {'scale': .4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'entrar') - .08, .25, 'expo.out')
F.ft('fm-b2', {'scale': .4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'registrarse') - .08, .25, 'expo.out')
F.ft('fm-lk', {'opacity': 0}, {'opacity': 1}, cf(F, 'registrarse') + .3, .3)
ts = cf(F, 'salia') - .1
F.to('st', {'x': 230, 'y': 40, 'scale': .72}, ts, .5, 'power3.inOut')
F.ft('ct', {'x': -500, 'opacity': 0}, {'x': 0, 'opacity': 1}, ts + .1, .45, 'expo.out')
F.ft('fc', {'x': -500, 'opacity': 0}, {'x': 0, 'opacity': 1}, ts + .15, .45, 'expo.out')
tf = cf(F, 'finalizar')
F.ft('cu', {'x': 260, 'y': 200, 'opacity': 0}, {'x': -40, 'y': -40, 'opacity': 1}, tf - .55, .45, 'power3.out')
tap(F, 'cu', 'rp', tf)
F.to('fc', {'y': 6, 'boxShadow': '0 2px 0 #4e4b46'}, tf, .07); F.to('fc', {'y': 0, 'boxShadow': '0 8px 0 #4e4b46'}, tf + .1, .2)
F.ft('ar', {'attr': {'stroke-dashoffset': 1}}, {'attr': {'stroke-dashoffset': 0}}, tf + .1, .4, 'power2.out')
F.to('st', {'scale': .78}, cf(F, 'compra') , .3, 'expo.out')
F.write()

# ======================================================================== F «NO VENGO A TENER UNA RELACIÓN»
F = Frame(next(_fn), 'ink-vignette')
bgphoto(F, 'fr', 'frustrado', 1, DARK, '50% 50%')
mchip(F, 'pr', 'EN LAS PRUEBAS CON USUARIOS · UN CLIENTE NUEVO', 72, 200, 22, '#e7ff57', '#171614')
F.add(f'<div id="{F.i("q1")}" class="a serif" style="left:72px;top:330px;width:940px;font-size:96px;line-height:1;color:#faf8f4;opacity:0">«No vengo a tener una relación.</div>')
F.add(f'<div id="{F.i("q2")}" class="a serif" style="left:72px;top:640px;width:940px;font-size:96px;line-height:1;color:#e7ff57;opacity:0">Solo quiero comprar».</div>')
mchip(F, 'cr', 'CITA REAL · JARED SPOOL, 2009', 72, 1110, 18)
rec(F, 1180, 'rc')
F.ft('fr-in', {'scale': 1.2}, {'scale': 1.04}, F.t0, F.dur, 'power1.out')
F.ft('pr', {'x': 120, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
F.ft('q1', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'no') - .1, .4, 'expo.out')
F.ft('q2', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'solo') - .1, .4, 'expo.out')
F.ft('cr', {'opacity': 0}, {'opacity': 1}, cf(F, 'no') + .4, .3)
F.to('q1', {'opacity': .55}, cf(F, 'solo') - .1, .3)
F.write()

# ======================================================================== F (IG) CONTRASEÑAS · 160.000 al día · 3 de 4 no compran
if IG:
    F = Frame(next(_fn), 'ink-vignette')
    bgphoto(F, 'ml', 'correo', .8, DARK, '50% 50%')
    F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:52px;color:#faf8f4;opacity:0">Los que ya tenían cuenta… <span class="serif" style="color:#ff5a36">no recordaban la contraseña.</span></div>')
    ext(F, 'nm', '160.000', 60, 360, 190, '#e7ff57')
    F.add(f'<div id="{F.i("lb")}" class="a mono" style="left:76px;top:560px;width:900px;font-size:26px;letter-spacing:.1em;color:#f1eee7;opacity:0">PETICIONES DE «OLVIDÉ MI CONTRASEÑA» AL DÍA</div>')
    CART = '<svg width="120" height="110" viewBox="0 0 120 110"><path d="M6 10 H26 L40 70 H100 L112 28 H32" fill="none" stroke="#faf8f4" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="48" cy="92" r="10" fill="#faf8f4"/><circle cx="92" cy="92" r="10" fill="#faf8f4"/></svg>'
    for k in range(4):
        F.add(f'<div id="{F.i("c" + str(k))}" class="a" data-layout-allow-overlap style="left:{80 + k * 240}px;top:700px;width:180px;height:170px;border-radius:20px;background:#171614;border:4px solid {"#e7ff57" if k == 3 else "#4e4b46"};opacity:0">'
              f'<div class="a" style="left:30px;top:30px">{CART}</div>'
              + (f'<div id="{F.i("x" + str(k))}" class="a disp" style="left:0;top:0;width:180px;height:170px;line-height:170px;text-align:center;font-size:150px;color:#ff5a36;opacity:0">✕</div>' if k < 3 else '') + '</div>')
    F.add(f'<div id="{F.i("tl")}" class="a disp" style="left:72px;top:910px;width:940px;font-size:50px;color:#faf8f4;opacity:0"><span style="color:#ff5a36">3 de cada 4</span> nunca terminaban la compra.</div>')
    mchip(F, 'dt', 'DATO: EL 45 % DE LOS CLIENTES TENÍA VARIAS CUENTAS. ALGUNO, HASTA 10.', 72, 1050, 18, '#e7ff57', '#171614')
    rec(F, 1180, 'rc')
    F.ft('ml-in', {'scale': 1.2}, {'scale': 1.02}, F.t0, F.dur, 'power1.out')
    F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
    tn = cf(F, '160.000') - .1
    F.ft('nm', {'scale': 1.8, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tn, .25, 'power4.in')
    F.ft('lb', {'opacity': 0}, {'opacity': 1}, cf(F, 'peticiones') - .1, .3)
    tt3 = cf(F, 'tres') - .15
    for k in range(4):
        F.ft('c' + str(k), {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, tt3 + k * .08, .3, 'expo.out')
    for k in range(3):
        F.ft('x' + str(k), {'scale': 2.2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'nunca') - .05 + k * .1, .14, 'power4.in')
        F.to('c' + str(k), {'opacity': .45}, cf(F, 'nunca') + .1 + k * .1, .2)
    F.ft('tl', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'nunca') - .1, .35, 'expo.out')
    F.ft('dt', {'opacity': 0}, {'opacity': 1}, cf(F, 'terminaban'), .3)
    F.write()

# ======================================================================== F EL ARREGLO · «Registrarse» → «Continuar» + la frase
F = Frame(next(_fn), 'ink-coral-ember')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:64px;color:#faf8f4;opacity:0">El arreglo:</div>')
form(F, 'fm', 190, 310, 'Registrarse', 'opacity:1')
btn(F, 'nw', 'Continuar →', 540, 750, 300, 78, '#e7ff57', '#171614', 30, 'opacity:0', 8, '#8a9a1e')
F.add(f'<div id="{F.i("ms")}" class="a" data-layout-allow-overlap style="left:150px;top:1010px;width:780px;padding:22px 28px;border-radius:18px;background:#faf8f4;border:4px solid #171614;box-shadow:12px 12px 0 #e7ff57;opacity:0">'
      f'<div class="mono" style="font-size:17px;color:#a8321a;letter-spacing:.12em">EL MENSAJE QUE AÑADIERON</div>'
      f'<div class="serif" style="font-size:44px;line-height:1.05;color:#171614;margin-top:8px">«No necesitas una cuenta para comprar».</div></div>')
F.add(f'<div id="{F.i("sk")}" class="a" style="left:520px;top:785px;width:340px;height:10px;background:#171614;transform-origin:0 50%;transform:scaleX(0);z-index:5"></div>')
rec(F, 1180, 'rc')
F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
for n_ in ('fm-f1', 'fm-f2', 'fm-b1', 'fm-b2', 'fm-lk'): F.set(n_, {'opacity': 1}, F.t0)
F.ft('fm', {'x': 900}, {'x': 0}, F.t0, .4, 'expo.out')
for n_ in ('fm-f1', 'fm-f2', 'fm-b1', 'fm-b2', 'fm-lk'): F.ft(n_, {'x': 900}, {'x': 0}, F.t0, .4, 'expo.out')
tq = cf(F, 'registrarse') - .1
F.ft('sk', {'scaleX': 0}, {'scaleX': 1}, tq, .2, 'power3.out')
F.to('fm-b2', {'x': 500, 'y': 260, 'rotation': 25, 'opacity': 0}, tq + .35, .4, 'power3.in')
F.to('sk', {'x': 500, 'y': 260, 'rotation': 25, 'opacity': 0}, tq + .35, .4, 'power3.in')
F.ft('nw', {'y': -260, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'continuar') - .12, .35, 'expo.out')
F.ft('ms', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'frase') - .05, .4, 'expo.out')
F.write()

# ======================================================================== F RESULTADO · +45 % · 15 M$ · 300 M$
F = Frame(next(_fn), 'ink-vignette')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:64px;color:#faf8f4;opacity:0">Resultado:</div>')
BARS = [('+45 %', 'MÁS GENTE COMPRANDO', 300, '#faf8f4', '45'), ('15 M$', 'EL PRIMER MES', 430, '#ff5a36', '15'), ('300 M$', 'EL PRIMER AÑO', 690, '#e7ff57', '300')]
for k, (v, lab, h, col, w_) in enumerate(BARS):
    x = 90 + k * 320
    F.add(f'<div id="{F.i("b" + str(k))}" class="a" data-layout-allow-overlap style="left:{x}px;top:{1080 - h}px;width:240px;height:{h}px;background:{col};border:4px solid #171614;box-shadow:16px -10px 0 {"#a8321a" if k == 1 else "#4e4b46"};transform-origin:50% 100%;opacity:0"></div>')
    F.add(f'<div id="{F.i("v" + str(k))}" class="a disp" data-layout-allow-overlap style="left:{x - 20}px;top:{1080 - h - 92}px;width:290px;text-align:center;font-size:{64 if k < 2 else 76}px;color:{col};opacity:0;white-space:nowrap">{v}</div>')
    F.add(f'<div id="{F.i("l" + str(k))}" class="a mono" style="left:{x - 10}px;top:1110px;width:260px;text-align:center;font-size:19px;color:#b4afa6;opacity:0">{lab}</div>')
F.add(f'<div class="a" style="left:60px;top:1084px;width:960px;height:4px;background:#4e4b46"></div>')
F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
T_ = [cf(F, '45') - .12, (cf(F, '15') - .12) if IG else (cf(F, 'comprando') + .3), cf(F, '300') - .12]
for k in range(3):
    F.ft('b' + str(k), {'scaleY': 0, 'opacity': 1}, {'scaleY': 1, 'opacity': 1}, T_[k], .5, 'expo.out')
    F.ft('v' + str(k), {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, T_[k] + .15, .35, 'expo.out')
    F.ft('l' + str(k), {'opacity': 0}, {'opacity': 1}, T_[k] + .2, .3)
F.ft('v2', {'scale': 1.4}, {'scale': 1}, T_[2] + .15, .4, 'expo.out')
F.write()

# ======================================================================== F TU WEB · ¿cuántos pasos entre «me interesa» y «reservo»?
F = Frame(next(_fn), 'ink-coral-ember')
bgphoto(F, 'sa', 'salon', .55, DARK, '50% 50%')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:60px;color:#faf8f4;opacity:0">Ahora piensa en <span class="serif" style="color:#e7ff57">tu web.</span></div>')
mchip(F, 'a0', '«ME INTERESA»', 72, 400, 30, '#faf8f4', '#171614')
mchip(F, 'a1', '«RESERVO»', 700, 960, 30, '#e7ff57', '#171614')
STEPS = [('LLAMAR', 140, 540), ('ESPERAR', 420, 600), ('CREAR CUENTA', 160, 700), ('CONTRASEÑA', 470, 790), ('FORMULARIO', 230, 880)]
for k, (s_, x, y) in enumerate(STEPS):
    mchip(F, 's' + str(k), f'{k + 1} · {s_}', x, y, 24, '#171614', '#f1eee7')
stamp(F, 'qq', '¿CUÁNTOS PASOS?', 330, 1070, 40, '#ff5a36', -4)
rec(F, 1180, 'rc')
F.ft('sa-in', {'scale': 1.2}, {'scale': 1.02}, F.t0, F.dur, 'power1.out')
F.ft('h1', {'x': 140, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .03, .3, 'expo.out')
F.ft('a0', {'x': -200, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'me') - .15, .3, 'expo.out')
for k in range(5):
    F.ft('s' + str(k), {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'interesa') + k * .13, .22, 'expo.out')
F.ft('a1', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'reservo') - .15, .3, 'expo.out')
F.ft('qq', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'reservo') + .15, .14, 'power4.in')
F.write()

# ======================================================================== F MIRA · la web real de Suly: 3 toques y eliges el día
F = Frame(next(_fn), 'ink-vignette')
SCR = ['suly-1-home', 'suly-2-reservas', 'suly-4-continuar', 'suly-4b-continuar', 'suly-5-fecha']
inner = ''.join(f'<img id="{F.i("s" + str(k))}" class="photo" src="{CK}{s_}.png" alt="" style="left:0;top:0;width:392px;height:852px;object-fit:cover;object-position:50% 0;opacity:{1 if k == 0 else 0}">' for k, s_ in enumerate(SCR))
phone(F, 'ph', inner, 90, 300, 420, 880, 'WEB REAL · SULY PRETTY NAILS')
F.add(f'<div id="{F.i("h1")}" class="a disp" style="left:72px;top:190px;width:940px;font-size:46px;color:#faf8f4;opacity:0">La web real que hice para <span class="serif" style="color:#e7ff57">Suly Pretty Nails.</span></div>')
PX, PY, SW, SH = 100, 310, 392, 852
def sp(fx, fy): return PX + fx * SW, PY + fy * SH
for k, (lab, y) in enumerate([('1 · RESERVAR', 380), ('2 · SERVICIO', 480), ('3 · CONTINUAR', 580)]):
    mchip(F, 'k' + str(k), lab, 580, y, 26, '#171614', '#e7ff57' if k == 2 else '#f1eee7')
mchip(F, 'dy', '→ YA ESTÁS ELIGIENDO EL DÍA', 580, 690, 20, '#e7ff57', '#171614')
stamp(F, 'nc', 'SIN CUENTA', 590, 860, 40, '#ff5a36', -5)
stamp(F, 'np', 'SIN CONTRASEÑA', 560, 980, 40, '#e7ff57', -5)
cursor(F, 'cu', 300, 700, 84)
x1, y1 = sp(.50, .53); x2, y2 = sp(.28, .70); x3, y3 = sp(.744, .50)
ripple(F, 'r1', x1, y1); ripple(F, 'r2', x2, y2); ripple(F, 'r3', x3, y3)
F.ft('ph', {'y': 700, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .5, 'expo.out')
F.ft('h1', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'esta') - .1, .35, 'expo.out')
def go(t, x, y, d=.35):
    F.to('cu', {'x': x - 300 - 6, 'y': y - 700 - 6}, t - d, d, 'power3.inOut')
F.ft('cu', {'opacity': 0}, {'opacity': 1}, cf(F, 'un') - .3, .2)
t1 = cf(F, 'reservar'); t2 = cf(F, 'servicio'); t3 = cf(F, 'continuar')
go(t1, x1, y1, .45); tap(F, 'cu', 'r1', t1); F.set('s1', {'opacity': 1}, t1 + .12)
F.ft('k0', {'x': 80, 'opacity': 0}, {'x': 0, 'opacity': 1}, t1, .25, 'expo.out')
F.set('s2', {'opacity': 1}, cf(F, 'eliges') - .05)
go(t2, x2, y2, .3); tap(F, 'cu', 'r2', t2)
F.ft('k1', {'x': 80, 'opacity': 0}, {'x': 0, 'opacity': 1}, t2, .25, 'expo.out')
F.set('s3', {'opacity': 1}, t2 + .3)
go(t3, x3, y3, .25); tap(F, 'cu', 'r3', t3); F.set('s4', {'opacity': 1}, t3 + .15)
F.ft('k2', {'x': 80, 'opacity': 0}, {'x': 0, 'opacity': 1}, t3, .25, 'expo.out')
F.ft('dy', {'opacity': 0}, {'opacity': 1}, cf(F, 'escogiendo') - .1, .3)
F.to('cu', {'opacity': 0}, cf(F, 'dia') + .1, .25)
F.ft('nc', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'sin') - .05, .14, 'power4.in')
F.ft('np', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'sin', 2) - .05, .14, 'power4.in')
F.write()

# ======================================================================== F UN BOTÓN MENOS
F = Frame(next(_fn), 'ink-coral-ember')
F.add(f'<div id="{F.i("h1")}" class="a serif" style="left:72px;top:230px;width:940px;font-size:80px;line-height:1.02;color:#faf8f4;opacity:0">Tu web no necesita ser <span id="{F.i("bo")}" style="color:#b4afa6">más bonita.</span></div>')
PILLS = [('Crear cuenta', '#ff5a36'), ('Llamar', '#4e4b46'), ('Formulario', '#4e4b46'), ('Reservar', '#e7ff57')]
for k, (p_, c_) in enumerate(PILLS):
    btn(F, 'p' + str(k), p_, 72 + k * 240, 600, 220, 84, c_, '#171614' if c_ == '#e7ff57' else '#faf8f4', 26, 'opacity:0', 8, '#171614')
ext(F, 'm1', '−1', 120, 470, 90, '#ff5a36', '#171614', '#171614')
F.add(f'<div id="{F.i("h2")}" class="a disp" style="left:72px;top:860px;width:940px;font-size:96px;line-height:.98;color:#e7ff57;opacity:0">Necesita un botón menos.</div>')
F.ft('h1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .03, .35, 'expo.out')
for k in range(4): F.ft('p' + str(k), {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2 + k * .08, .3, 'expo.out')
F.to('bo', {'opacity': .35}, cf(F, 'bonita') + .2, .3)
tm = cf(F, 'menos') - .1
F.ft('h2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'necesita', 2) - .1, .35, 'expo.out')
F.to('p0', {'y': -200, 'rotation': -18, 'opacity': 0}, tm, .4, 'power3.in')
F.ft('m1', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tm, .16, 'power4.in')
for k in range(1, 4): F.to('p' + str(k), {'x': -240}, tm + .25, .4, 'expo.out')
F.write()

# ======================================================================== F CTA · COMENTA WEB
F = Frame(next(_fn), 'ink-vignette')
photo_bg(F, 'ph', 'web-original.png' if IG else 'calle-original.png', '50% 50%', 'filter:contrast(1.04)', 1080, 1920)
F.add(f'<div class="a" data-layout-ignore style="left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,rgba(14,13,12,.95) 0%,rgba(14,13,12,.8) 20%,rgba(14,13,12,.1) 30%,rgba(14,13,12,0) 40%,rgba(14,13,12,.88) 51%,rgba(14,13,12,.97) 60%,rgba(14,13,12,.97) 100%)"></div>')
F.add(f'<div id="{F.i("cm")}" class="a disp" style="left:72px;top:190px;font-size:62px;color:#faf8f4;opacity:0">Comenta</div>')
ext(F, 'kw', 'WEB', 60, 260, 170, '#e7ff57', '#ff5a36', '#a8321a')
F.add(f'<div id="{F.i("of")}" class="a" data-layout-allow-overlap style="left:72px;top:990px;width:936px;opacity:0">'
      f'<div class="mono" style="font-size:24px;color:#b4afa6">MÁNDAME EL ENLACE DE TU WEB</div>'
      f'<div class="serif" style="font-size:60px;line-height:1.05;color:#faf8f4;margin-top:12px">y te digo cuál es <span style="color:#ff5a36">tu botón de 300 millones.</span></div></div>')
F.add(f'<div id="{F.i("sig")}" class="a mono" style="left:72px;top:1180px;font-size:22px;color:#f1eee7;opacity:0"><span style="color:#ff5a36">&lt;</span>N<span style="color:#ff5a36">/&gt;</span> NICOLÁS RODRÍGUEZ · DESARROLLO WEB</div>')
F.add(f'<div id="{F.i("src")}" class="a mono" style="left:72px;top:1220px;width:936px;font-size:13px;line-height:1.4;color:#b4afa6;opacity:0">{SRC}</div>')
F.set('ph', {'y': -170}, F.t0)
F.ft('ph-img', {'scale': 1.18, 'y': 50}, {'scale': 1.0, 'y': 0}, F.t0, 1.6, 'expo.out')
F.ft('cm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .02, .3, 'expo.out')
F.ft('kw', {'scale': 1.6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'web') - .05, .22, 'power4.in')
F.ft('of', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'mandame') - .1, .4, 'expo.out')
F.ft('sig', {'opacity': 0}, {'opacity': 1}, cf(F, 'digo') - .1, .4)
F.ft('src', {'opacity': 0}, {'opacity': 1}, cf(F, 'digo'), .4)
F.write()

# ======================================================================== CAPTIONS
CAP_TXT = ['Un botón le costaba', 'a una tienda online', '300 millones de dólares al año.', 'Y nadie en la empresa lo sabía.', 'Lo cuenta Jared Spool,', 'experto en usabilidad.', 'Era el formulario más simple del mundo:', 'Correo, contraseña...', '«Entrar» y «Registrarse».', 'Salía justo después de darle', 'a «Finalizar compra».', 'En las pruebas, un cliente nuevo', 'lo resumió:', '«No vengo a tener una relación.', 'Solo quiero comprar».', 'Y los que ya tenían cuenta', 'no recordaban la contraseña:', '160.000 peticiones al día', 'para recuperarla.', 'Tres de cada cuatro', 'nunca terminaban la compra.', 'El arreglo:', 'quitaron «Registrarse»', 'y pusieron «Continuar»,', 'con una frase:', '«No necesitas una cuenta para comprar».', 'Resultado:', 'un 45% más de gente comprando.', '15 millones el primer mes.', '300 millones el primer año.', 'Ahora piensa en tu web.', '¿Cuántos pasos hay', 'entre «me interesa»...', 'y «reservo»?', 'Mira.', 'Esta es la web real que hice', 'para Suly Pretty Nails.', 'Un toque en «Reservar»,', 'eliges tu servicio,', '«Continuar»...', 'y ya estás escogiendo el día.', 'Sin cuenta.', 'Sin contraseña.', 'Tu web no necesita', 'ser más bonita.', 'Necesita un botón menos.', 'Comenta WEB,', 'mándame el enlace de tu web...', 'y te digo cuál es', 'tu botón de 300 millones.']
assert sum(len(x.split()) for x in CAP_TXT) == len(W), (sum(len(x.split()) for x in CAP_TXT), len(W))
caps = []; idx = 0
for txt in CAP_TXT:
    n = len(txt.split()); ws = W[idx:idx + n]; idx += n
    assert [norm(x) for x in txt.split()] == [norm(w['t']) for w in ws], (txt, [w['t'] for w in ws])
    caps.append(ws)
KEY = {'boton', '300', 'millones', 'nadie', 'spool', 'formulario', 'registrarse', 'finalizar', 'relacion', 'comprar', 'contrasena', '160000', 'cuatro', 'continuar', 'cuenta', '45', '15', 'web', 'reservo', 'mira', 'suly', 'reservar', 'servicio', 'dia', 'bonita', 'menos', 'dolares'}
CH = []; CJ = []
def cft(sel, a, b, t, d, e='none', later=False):
    if later: b = {**b, 'immediateRender': False}
    CJ.append(f'tl.fromTo({json.dumps(sel)},{json.dumps(a)},{json.dumps({**b, "duration": d, "ease": e})},{t:.4f});')
def cto(sel, b, t, d, e='none'):
    CJ.append(f'tl.to({json.dumps(sel)},{json.dumps({**b, "duration": d, "ease": e})},{t:.4f});')
for gi, ws in enumerate(caps):
    start = max(0, ws[0]['s'] - .04)
    end = (caps[gi + 1][0]['s'] - .06) if gi + 1 < len(caps) else D - .05
    end = min(end, ws[-1]['e'] + 1.0)
    spans = ' '.join(f'<span id="cw{gi}-{wi}" class="cw" data-layout-allow-overlap>{html.escape(tw)}</span>' for wi, tw in enumerate(CAP_TXT[gi].split()))
    CH.append(f'<div id="cg{gi}" class="capgroup" data-layout-allow-caption-zone><div id="cp{gi}" class="cappill">{spans}</div></div>')
    cft(f'#cg{gi}', {'opacity': 0}, {'opacity': 1}, start, .01)
    cft(f'#cp{gi}', {'y': 12, 'scale': .96}, {'y': 0, 'scale': 1}, start, .14, 'power3.out')
    cft(f'#cg{gi}', {'opacity': 1}, {'opacity': 0}, end, .03, 'none', True)
    for wi, w in enumerate(ws):
        k = norm(w['t']) in KEY
        cft(f'#cw{gi}-{wi}', {'color': '#8a857d'}, {'color': '#e7ff57' if k else '#f1eee7'}, w['s'], .04)
        if k:
            cft(f'#cw{gi}-{wi}', {'scale': 1}, {'scale': 1.06}, w['s'], .08, 'power2.out', True)
            cto(f'#cw{gi}-{wi}', {'scale': 1}, w['s'] + .12, .18, 'power2.out')

# ======================================================================== MAIN
MJ = []
steps = int(D * 12)
MJ.append(f'tl.fromTo("#grainA",{{backgroundPosition:"0px 0px"}},{{backgroundPosition:"{173 * steps}px {311 * steps}px",duration:{D},ease:"steps({steps})"}},0);')
MJ.append(f'tl.fromTo("#grainB",{{backgroundPosition:"0px 0px"}},{{backgroundPosition:"{-239 * steps}px {157 * steps}px",duration:{D},ease:"steps({steps})"}},0);')

S = []
def sfx(name, t, v): S.append((name, t, v))
IG_ = not P.name.endswith('-tiktok')
def _c(w, n=1):
    k = 0
    for x in W:
        if norm(x['t']) == norm(w):
            k += 1
            if k == n: return x['s']
    raise KeyError((w, n))
FS = {b: starts[i] for i, b in enumerate(BEATS)}
# gancho
sfx('whoosh-low', .02, .14); sfx('ui-click', _c('boton') + .05, .3); sfx('hit-impact', _c('boton') + .08, .18)
for k in range(5): sfx('coin', _c('300') - .9 + k * .17, .1)
sfx('cash-register', _c('300') - .05, .26)
if IG_: sfx('stamp', _c('nadie') - .05, .26)
sfx('whoosh-clean', _c('jared') - .25, .14); sfx('swipe-whoosh', FS['form'] - .24, .22)
# formulario
sfx('whoosh-air', FS['form'] + .08, .14); sfx('key-stroke', _c('correo') - .1, .14); sfx('key-stroke', _c('contrasena') - .1, .14)
sfx('pop-a', _c('entrar') - .08, .14); sfx('pop-b', _c('registrarse') - .08, .14); sfx('whoosh-fast', _c('salia') - .1, .14)
sfx('ui-click2', _c('finalizar'), .3); sfx('error-signal', _c('compra') + .05, .12)
# cita
sfx('whoosh-low', FS['cita'] + .03, .14)
sfx('hit-impact', _c('solo') - .1, .14)
if IG_:
    sfx('notification', FS['pass'] + .1, .12)
    for k in range(4): sfx('phone-notification', _c('160.000') - .1 + k * .18, .07)
    sfx('bass-impact', _c('160.000') - .1, .22)
    for k in range(3): sfx('denied', _c('nunca') - .05 + k * .1, .12)
# arreglo
sfx('swipe-whoosh', FS['arreglo'] + .02, .18); sfx('paper-crumple-short', _c('registrarse', 2) - .1, .18); sfx('whoosh-fast', _c('registrarse', 2) + .35, .12)
sfx('powerup', _c('continuar') - .12, .2); sfx('key-enter', _c('frase') - .05, .16)
# resultado
sfx('riser', FS['result'] + .05, .12); sfx('pop-a', _c('45%') - .12, .16)
sfx('pop-b', (_c('15') - .12) if IG_ else (_c('comprando') + .3), .16); sfx('cash-register', _c('300', 2) - .12, .26); sfx('hit-impact', _c('300', 2) - .05, .2)
# tu web
sfx('whoosh-low', FS['tuweb'] + .03, .14)
for k in range(5): sfx('blip-mid', _c('interesa') + k * .13, .08)
sfx('stamp', _c('reservo') + .15, .22)
# suly (música cortada: solo los toques)
sfx('tape-stop', FS['suly'] - .2, .1); sfx('whoosh-clean', FS['suly'] + .05, .14)
sfx('ui-click', _c('reservar'), .36); sfx('ui-click', _c('servicio'), .36); sfx('ui-click', _c('continuar', 2), .36)
sfx('chime', _c('escogiendo') - .1, .16); sfx('stamp', _c('sin') - .05, .26); sfx('stamp', _c('sin', 2) - .05, .26)
# un botón menos
sfx('whoosh-air', FS['menos'] + .03, .14); sfx('plop', _c('menos') - .1, .2); sfx('whoosh-fast', _c('menos') + .25, .12)
# cta
sfx('bass-impact', FS['cta'] + .03, .24); sfx('stamp', _c('comenta') + .25, .24); sfx('ui-click', _c('mandame') - .1, .14); sfx('chime', _c('digo') - .1, .16)

AUD = [f'<audio id="vo" src="assets/voice/vo-final.wav" data-start="0" data-duration="{VO_DUR:.3f}" data-track-index="20" data-volume="1"></audio>',
       f'<audio id="bed" src="assets/bgm/bed.wav" data-start="0" data-duration="{D}" data-track-index="21" data-volume="0.2"></audio>']
AM = []
for n, (name, t, v) in enumerate(sorted(S, key=lambda x: x[1])):
    m = MAN[name]; st = max(0.0, t - m['peak_at']); dur = round(min(m['duration'], D - st), 3); vol = round(v * .62, 3)
    AUD.append(f'<audio id="sfx{n:02}" src="{m["file"]}" data-start="{st:.4f}" data-duration="{dur}" data-track-index="{22 + n}" data-volume="{vol}"></audio>')
    AM.append(dict(name=name, event_s=round(t, 3), peak_at=m['peak_at'], offset_s=round(st, 4), duration_s=dur, volume=vol, file=m['file']))
(P / 'audio_meta.json').write_text(json.dumps({'voice': {'path': 'assets/voice/vo-final.wav', 'volume': 1, 'note': 'Gemini TTS Orus'},
                                               'bgm': {'path': 'assets/bgm/bed.wav', 'volume': .2}, 'sfx_scaling': .62, 'sfx': AM}, ensure_ascii=False, indent=1))
N = len(starts)
hosts = ''.join(f'<div id="f{k + 1:02}" data-composition-id="f{k + 1:02}" data-composition-src="compositions/frames/f{k + 1:02}.html" data-start="{starts[k]}" data-duration="{round(ends[k] - starts[k], 3)}" data-track-index="{k + 1}" style="position:absolute;left:0;top:0;width:100%;height:100%"></div>' for k in range(N))
crop = ''.join(f'<div class="crop" data-layout-ignore style="left:{x}px;top:{y}px;width:22px;height:22px;border-{a}:2px solid rgba(241,238,231,.75);border-{b}:2px solid rgba(241,238,231,.75)"></div>'
               for x, y, a, b in [(26, 26, 'left', 'top'), (1032, 26, 'right', 'top'), (26, 1872, 'left', 'bottom'), (1032, 1872, 'right', 'bottom')])
STY = (FONTS + "*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#171614}body{font-family:Manrope,sans-serif}"
       "#root{position:relative;width:100%;height:100%;overflow:hidden;color:#f1eee7}"
       ".hud{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:40;pointer-events:none}"
       ".crop{position:absolute}.hudchip{position:absolute;white-space:nowrap;font-family:DMMono,monospace;font-weight:500;font-size:20px;letter-spacing:.1em;background:#171614;color:#f1eee7;padding:7px 12px;border:1px solid rgba(241,238,231,.25)}"
       "#hairframe{position:absolute;left:40px;top:40px;width:1000px;height:1840px;border:1px solid rgba(241,238,231,.2);mix-blend-mode:difference}"
       "#grainA,#grainB{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:45;pointer-events:none;background-size:512px 512px}"
       "#grainA{background-image:url(assets/textures/grain-512.png);mix-blend-mode:overlay;opacity:.42}"
       "#grainB{background-image:url(assets/textures/grain-512-b.png);mix-blend-mode:soft-light;opacity:.2}"
       ".capgroup{position:absolute;left:60px;top:1372px;width:960px;height:172px;display:flex;align-items:center;justify-content:center;opacity:0;z-index:50}"
       ".cappill{max-width:920px;background:#171614;border:3px solid #f1eee7;box-shadow:8px 8px 0 #ff5a36;padding:16px 26px;color:#f1eee7;font-size:58px;font-weight:800;line-height:1.1;text-align:center;letter-spacing:-.035em}"
       ".cw{display:inline-block;margin:0 .16em;color:#8a857d}")
hud = (f'<div class="hud" data-layout-ignore><div id="hairframe"></div>{crop}</div>'
       f'<div class="hudchip" style="left:72px;top:100px;z-index:42"><span style="color:#ff5a36">&lt;</span>N<span style="color:#ff5a36">/&gt;</span> LA PIEZA QUE FALLA</div>'
      )
index = ('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=1080,height=1920">'
         '<title>El botón de los 300 millones · desarrollo web</title><script src="assets/gsap.min.js"></script>'
         f'<style>{STY}</style></head><body><div id="root" data-composition-id="main" data-width="1080" data-height="1920" data-duration="{D}" data-start="0">'
         + hosts + hud + '<div id="grainA" data-layout-ignore></div><div id="grainB" data-layout-ignore></div>' + ''.join(CH) + ''.join(AUD)
         + '</div><script>const tl=gsap.timeline({paused:true});' + ''.join(MJ) + ''.join(CJ) + f'tl.set({{}},{{}},{D});window.__timelines["main"]=tl;</script></body></html>')
(P / 'index.html').write_text(index)
(P / 'qc').mkdir(exist_ok=True)
(P / 'qc/scene-times.json').write_text(json.dumps([dict(frame=f'f{k + 1:02}', beat=BEATS[k], start=starts[k], end=ends[k]) for k in range(N)], indent=1))
print('starts', starts, 'D', D, 'sfx', len(S), 'caption groups', len(CAP_TXT))
print('MIDS', ','.join(str(round((starts[k] + ends[k]) / 2, 2)) for k in range(N)))
