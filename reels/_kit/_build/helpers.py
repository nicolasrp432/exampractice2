# ======================================================================== helpers (exampractice · Fundamentos · 16:9 · acento azul)
# Derivados de reels/inter (estilo app). El acento de nivel (GR*) se reasigna al rojo del nivel 4; OK* = verde de «test OK».
# Paleta y tipografía de la app (exampractice/tailwind.config.js): zinc + verde de nivel 2, Inter + JetBrains Mono, terminal #1E1E2E.
Z9, Z7, Z5, Z4, Z3, Z2, Z1, Z0 = '#18181B', '#3F3F46', '#71717A', '#A1A1AA', '#D4D4D8', '#E4E4E7', '#F4F4F5', '#FAFAFA'
GR, GRD, GR50, GR200 = '#16A34A', '#15803D', '#F0FDF4', '#BBF7D0'
BL, BL7, BL50, BL200 = '#2563EB', '#1D4ED8', '#EFF6FF', '#BFDBFE'
RD, RD7, RD50, RD200 = '#DC2626', '#B91C1C', '#FEF2F2', '#FECACA'
OKG, OKGD, OKG50, OKG200 = GR, GRD, GR50, GR200
GR, GRD, GR50, GR200 = BL, BL7, BL50, BL200
AM7, AM50, AM200 = '#B45309', '#FFFBEB', '#FDE68A'
TB, TT = '#1E1E2E', '#A6E3A1'
CT = {'text': '#CDD6F4', 'sub': '#9399B2', 'ov': '#6C7086', 'kw': '#CBA6F7', 'fn': '#89B4FA', 'num': '#FAB387', 'str': '#A6E3A1', 'ty': '#F9E2AF', 's0': '#313244', 's1': '#45475A'}

FONTS = (f"@font-face{{font-family:'Inter';src:url('assets/fonts/Inter-var.ttf') format('truetype');font-weight:100 900;font-style:normal;font-display:block}}"
         f"@font-face{{font-family:'JBM';src:url('assets/fonts/JetBrainsMono-var.ttf') format('truetype');font-weight:100 800;font-style:normal;font-display:block}}")
G = {
    'app': f'radial-gradient({Z2} 1.6px, transparent 1.9px) 0 0 / 36px 36px, linear-gradient(180deg, #FFFFFF 0%, {Z0} 45%, {Z1} 100%)',
    'term': 'radial-gradient(120% 80% at 50% 28%, #2B2B42 0%, #1E1E2E 55%, #15151F 100%)',
    'green': f'radial-gradient(110% 80% at 30% 18%, #22C55E 0%, {OKG} 45%, {OKGD} 100%)',
    'red': f'radial-gradient(110% 80% at 30% 18%, #EF4444 0%, {RD} 45%, {RD7} 100%)',
    'dark': 'radial-gradient(120% 80% at 50% 30%, #27272A 0%, #18181B 60%, #09090B 100%)',
}

def _write(self):
    r = f'#{self.id}-root'
    base = (f"{r}{{position:relative;width:100%;height:100%;overflow:hidden;font-family:Inter,sans-serif;color:{'#FAFAFA' if self.dark else Z9}}}"
            f"{r} *{{box-sizing:border-box;font-variant-ligatures:none}}{r} .a{{position:absolute}}"
            f"{r} .full{{position:absolute;left:0;top:0;width:1920px;height:1080px}}"
            f"{r} .cam{{position:absolute;left:0;top:0;width:1920px;height:1080px;perspective:1700px;perspective-origin:50% 45%}}"
            f"{r} .stage{{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-style:preserve-3d}}"
            f"{r} .p3{{transform-style:preserve-3d}}"
            f"{r} .mono{{font-family:JBM,monospace;font-weight:500;letter-spacing:0}}"
            f"{r} .lab{{font-family:Inter,sans-serif;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:{Z5};font-size:28px;white-space:nowrap;line-height:1.2}}"
            f"{r} .disp{{font-weight:800;letter-spacing:-.045em;line-height:1;white-space:nowrap}}"
            f"{r} .card{{background:#FFFFFF;border:2px solid {Z2};border-radius:28px;box-shadow:0 2px 6px rgba(24,24,27,.06),0 28px 56px -28px rgba(24,24,27,.28)}}"
            f"{r} .term{{background:{TB};border-radius:28px;box-shadow:0 2px 6px rgba(24,24,27,.10),0 36px 64px -32px rgba(20,20,35,.55)}}"
            f"{r} .pill{{position:absolute;display:flex;align-items:center;gap:12px;border-radius:999px;font-weight:600;white-space:nowrap;line-height:1}}"
            f"{r} .btn{{position:absolute;display:flex;align-items:center;justify-content:center;gap:16px;background:{Z9};color:#FFFFFF;border-radius:22px;font-weight:600;white-space:nowrap}}"
            f"{r} .photo{{position:absolute;object-fit:cover;display:block}}")
    html_ = (f'<template><div id="{self.id}-root" data-composition-id="{self.id}" data-width="1920" data-height="1080" data-duration="{self.dur}" style="position:relative;width:100%;height:100%">'
             f'<style>{FONTS}{base}{"".join(self.css)}</style>'
             f'<div id="{self.id}-ground" class="full" style="background:{G[self.ground]}"></div>'
             + ''.join(self.body) + f'<script>{self.js()}</script></div></template>')
    (P / 'compositions/frames').mkdir(parents=True, exist_ok=True)
    (P / f'compositions/frames/{self.id}.html').write_text(html_)
    return self
Frame.write = _write

def whip(F, t, direction, out=True, dist=1150, d=.26):
    """cleaner page-push (app navigation) with a light directional blur on the .fx wrapper"""
    if out:
        F.ft('fx', {'x': 0}, {'x': -direction * dist}, t, d, 'power3.in')
        F.ft('mbb', {'attr': {'stdDeviation': '0 0'}}, {'attr': {'stdDeviation': '36 0'}}, t, d, 'power2.in')
    else:
        F.ft('fx', {'x': direction * dist}, {'x': 0}, t, d, 'expo.out')
        F.ft('mbb', {'attr': {'stdDeviation': '36 0'}}, {'attr': {'stdDeviation': '0 0'}}, t, d, 'power2.out')

def cf(F, word, n=1):
    k = 0
    for w in W:
        if w['s'] >= F.t0 - .2 and norm(w['t']) == norm(word):
            k += 1
            if k == n: return w['s']
    raise KeyError((word, n, F.n))

def open_stage(F, persp=1700):
    F.add(f'<div id="{F.i("fx")}" class="full" style="filter:url(#{F.i("mb")})"><div id="{F.i("cam")}" class="cam" style="perspective:{persp}px;perspective-origin:50% 45%"><div id="{F.i("stage")}" class="stage">')

def close_stage(F):
    F.add('</div></div></div>')

PST = {'g': (OKG50, OKGD, OKG200), 'R': (GR50, GRD, GR200), 'b': (BL50, BL7, BL200), 'r': (RD50, RD7, RD200), 'a': (AM50, AM7, AM200), 'z': (Z1, Z7, Z2), 'k': (Z9, '#FFFFFF', Z9), 'w': ('#FFFFFF', Z9, Z2), 'G': (GR, '#FFFFFF', GR)}
def pill(F, name, txt, left, top, kind='g', size=26, dot=False, mono=False, extra='opacity:0'):
    bg, fg, bd = PST[kind]
    d = f'<span style="display:block;width:{size * .45:.0f}px;height:{size * .45:.0f}px;border-radius:50%;background:{OKG if kind == "g" else fg}"></span>' if dot else ''
    fam = 'font-family:JBM,monospace;font-weight:600;' if mono else ''
    return F.add(f'<div id="{F.i(name)}" class="pill" data-layout-allow-overlap style="left:{left}px;top:{top}px;height:{size * 2:.0f}px;padding:0 {size * .8:.0f}px;font-size:{size}px;{fam}background:{bg};color:{fg};border:2px solid {bd};{extra}">{d}{txt}</div>')

def head(F, num, word, sub=''):
    """app step header: green rounded number tile + word + grey sub (paso n de 3)"""
    F.add(f'<div id="{F.i("hd")}" class="a" style="left:72px;top:236px;width:940px;height:150px;opacity:0">'
          f'<div class="a" style="left:0;top:6px;width:108px;height:108px;border-radius:28px;background:{GR};color:#FFFFFF;font-weight:800;font-size:66px;text-align:center;line-height:108px;box-shadow:0 16px 30px -14px rgba(220,38,38,.7)">{num}</div>'
          f'<div class="a disp" style="left:138px;top:0;font-size:98px;color:{Z9}">{word}</div>'
          + (f'<div class="a" style="left:142px;top:104px;font-size:30px;font-weight:500;color:{Z5};white-space:nowrap">{sub}</div>' if sub else '') + '</div>')

TABS = [('Subject', 168), ('Historia', 168), ('Fórmula', 172), ('Simulador', 196), ('GDB', 108)]
def tabbar(F, active, top=240):
    out = f'<div id="{F.i("tabs")}" class="a" style="left:72px;top:{top}px;width:936px;height:68px;opacity:0">'
    x = 0
    for k, (nm, w) in enumerate(TABS):
        on = k == active
        out += (f'<div id="{F.i("tab" + str(k))}" class="a" style="left:{x}px;top:0;width:{w}px;height:68px;border-radius:18px;text-align:center;line-height:64px;font-size:28px;font-weight:{600 if on else 500};'
                f'color:{Z9 if on else Z5};background:{"#FFFFFF" if on else "transparent"};border:2px solid {Z2 if on else "transparent"};{"box-shadow:0 2px 6px rgba(24,24,27,.06)" if on else ""}">{nm}</div>')
        x += w + 12
    return F.add(out + f'<div class="a" style="left:0;top:84px;width:936px;height:2px;background:{Z2}"></div></div>')

# ---- C code (Catppuccin Mocha sobre la terminal #1E1E2E de la app) ------------------------------------------
CKW = {'while', 'if', 'return', 'else', 'break', 'sizeof'}
CTY = {'char', 'int', 'unsigned'}
_TOK = re.compile(r"(#include|<(?:unistd|stdlib)\.h>|\"(?:\\.|[^\"])*\"|'(?:\\.|[^'])'|\b\d+\b|[A-Za-z_]\w*|\s+|.)")
def chl(line):
    out = ''
    toks = _TOK.findall(line)
    for k, t in enumerate(toks):
        nxt = next((x for x in toks[k + 1:] if not x.isspace()), '')
        e = html.escape(t)
        if t.isspace(): out += t
        elif t == '#include': out += f'<span style="color:{CT["kw"]}">{e}</span>'
        elif t in ('<unistd.h>', '<stdlib.h>') or t.startswith('"') or t.startswith("'"): out += f'<span style="color:{CT["str"]}">{e}</span>'
        elif t in CKW: out += f'<span style="color:{CT["kw"]}">{e}</span>'
        elif t in CTY: out += f'<span style="color:{CT["ty"]}">{e}</span>'
        elif t.isdigit(): out += f'<span style="color:{CT["num"]}">{e}</span>'
        elif re.match(r'[A-Za-z_]', t): out += f'<span style="color:{CT["fn"] if nxt == "(" else CT["text"]}">{e}</span>'
        else: out += f'<span style="color:{CT["sub"]}">{e}</span>'
    return out

def codeblock(F, name, left, top, w, lines, size=30, title='ft_split.c', lh=1.5, extra='opacity:0', pad=34, hdr=68, marks=None):
    """terminal code card; line k = #name-l{k}, highlight bar = #name-b{k} (opacity 0). Returns height."""
    L = size * lh
    hgt = hdr + len(lines) * L + 24
    body = ''
    for k, ln in enumerate(lines):
        y = hdr + k * L
        body += (f'<div id="{F.i(name + "-b" + str(k))}" class="a" style="left:10px;top:{y - 2:.0f}px;width:{w - 20}px;height:{L:.0f}px;border-radius:8px;background:rgba(166,227,161,.14);border-left:6px solid {TT};opacity:0"></div>'
                 f'<div id="{F.i(name + "-l" + str(k))}" class="a" style="left:{pad}px;top:{y + (L - size * 1.25) / 2:.0f}px;white-space:pre;font-family:JBM,monospace;font-weight:500;font-size:{size}px;line-height:1.25">{_mk(F, ln, (marks or {}).get(k))}</div>')
    F.add(f'<div id="{F.i(name)}" class="a p3" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{hgt:.0f}px;{extra}"><div class="a term" style="left:0;top:0;width:{w}px;height:{hgt:.0f}px;overflow:hidden">'
          f'<div class="a" style="left:{pad - 6}px;top:14px;height:38px;padding:0 14px;border-radius:9px;background:{CT["s0"]};font-family:JBM,monospace;font-size:28px;line-height:34px;color:{CT["text"]};white-space:nowrap">{title}</div>'
          f'<div class="a" style="left:0;top:{hdr - 12}px;width:{w}px;height:2px;background:{CT["s0"]}"></div>{body}</div></div>')
    return hgt

def _mk(F, ln, mk):
    if not mk: return chl(ln)
    sub, nm = mk; a = ln.index(sub)
    return chl(ln[:a]) + f'<span id="{F.i(nm)}" style="border-radius:6px;padding:0 4px;color:{CT["num"]}">{html.escape(sub)}</span>' + chl(ln[a + len(sub):])

def hl(F, name, ks, t, d=.18):
    for k in ks: F.ft(f'{name}-b{k}', {'opacity': 0}, {'opacity': 1}, t, d, 'power2.out')

def unhl(F, name, ks, t, d=.18):
    for k in ks: F.to(f'{name}-b{k}', {'opacity': 0}, t, d, 'power2.in')

# ---- string tape (white app cells) + seen[] table --------------------------------------------------------
def tape(F, name, left, top, s, cs=88, gap=8, ptr='i', label='', extra=''):
    cells = list(s) + ['\\0']
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 120}px;{extra}">'
    if label:
        out += f'<div class="a lab" style="left:0;top:-42px">{label}</div>'
    for k, ch in enumerate(cells):
        nul = ch == '\\0'
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:16px;background:{Z1 if nul else "#FFFFFF"};border:2px solid {Z2};box-shadow:0 2px 4px rgba(24,24,27,.05)">'
                f'<div class="a" style="left:0;top:0;width:{cs - 4}px;height:{cs - 4}px;text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:{500 if nul else 700};font-size:{cs * (.34 if nul else .52):.0f}px;color:{Z4 if nul else Z9}">{html.escape(ch)}</div></div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:16px;background:rgba(220,38,38,.12);border:4px solid {GR};opacity:0"></div>'
                f'<div id="{F.i(name + "-x" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:16px;background:rgba(220,38,38,.10);border:4px solid {RD};opacity:0"></div>'
                f'<div class="a mono" style="left:{k * st}px;top:{cs + 6}px;width:{cs}px;text-align:center;font-size:17px;color:{Z4}">{k}</div>')
    if ptr:
        out += (f'<div id="{F.i(name + "-p")}" class="a" data-layout-allow-overlap style="left:0;top:{cs + 32}px;width:{cs}px;height:70px">'
                f'<svg class="a" width="{cs}" height="24" style="left:0;top:0"><path d="M{cs / 2} 0 L{cs / 2 + 14} 22 L{cs / 2 - 14} 22 Z" fill="{GR}"/></svg>'
                f'<div class="a mono" style="left:{cs / 2 - 100}px;top:26px;width:200px;text-align:center;font-size:22px;font-weight:600;color:{GR}">{ptr}</div></div>')
    return F.add(out + '</div>')

def ptr_to(F, name, k, t, st=96, d=.2, e='power3.inOut'):
    F.to(f'{name}-p', {'x': k * st}, t, d, e)

ABC = 'abcdefghijklmnopqrstuvwxyz'
def table(F, name, left, top, init=None, cs=58, gap=8, cols=13, label='int seen[256]  ·  solo a–z', extra=''):
    """seen[] for a..z: per cell three stacked states v0 (0), v1 (1, green), v2 (2, struck)"""
    init = init or {}
    rowh = cs + 40
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cols * (cs + gap)}px;height:{2 * rowh}px;{extra}">'
    if label:
        out += f'<div class="a lab" style="left:0;top:-42px;text-transform:none;letter-spacing:0;font-family:JBM,monospace;font-weight:600;color:{Z5}">{label}</div>'
    for k, ch in enumerate(ABC):
        x, y = (k % cols) * (cs + gap), (k // cols) * rowh
        v = init.get(ch, 0)
        out += f'<div class="a mono" style="left:{x}px;top:{y}px;width:{cs}px;text-align:center;font-size:20px;font-weight:600;color:{Z5}">{ch}</div>'
        for val, (bg, bd, fg) in enumerate([('#FFFFFF', Z2, Z4), (GR, GR, '#FFFFFF'), (Z1, Z3, Z4)]):
            strike = f'<div class="a" style="left:6px;top:{cs / 2 - 3:.0f}px;width:{cs - 16}px;height:5px;border-radius:3px;background:{RD};transform:rotate(-38deg)"></div>' if val == 2 else ''
            out += (f'<div id="{F.i(f"{name}-{ch}{val}")}" class="a" style="left:{x}px;top:{y + 28}px;width:{cs}px;height:{cs}px;border-radius:14px;background:{bg};border:2px solid {bd};'
                    f'text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:700;font-size:{cs * .48:.0f}px;color:{fg};opacity:{1 if val == v else 0}">{val}{strike}</div>')
        out += f'<div id="{F.i(f"{name}-{ch}r")}" class="a" style="left:{x - 6}px;top:{y + 22}px;width:{cs + 12}px;height:{cs + 12}px;border-radius:18px;border:4px solid {GR};opacity:0"></div>'
    return F.add(out + '</div>')

def setv(F, name, ch, old, new, t):
    F.set(f'{name}-{ch}{old}', {'opacity': 0}, t)
    F.ft(f'{name}-{ch}{new}', {'opacity': 0, 'scale': 1.45}, {'opacity': 1, 'scale': 1}, t, .22, 'back.out(2.2)')

def ring(F, name, ch, t, col=GR, hold=.5):
    F.ft(f'{name}-{ch}r', {'opacity': 0, 'scale': 1.3, 'borderColor': col}, {'opacity': 1, 'scale': 1, 'borderColor': col}, t, .16, 'power3.out')
    F.to(f'{name}-{ch}r', {'opacity': 0}, t + hold, .18)

def outbar(F, name, left, top, w, chars, size=50, prompt='$>', extra='opacity:0'):
    """one-line terminal output: prompt + char slots (#name-o{k})"""
    out = (f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{size * 2.1:.0f}px;{extra}"><div class="a term" style="left:0;top:0;width:{w}px;height:{size * 2.1:.0f}px;border-radius:22px">'
           f'<div class="a lab" style="left:30px;top:-38px;color:{Z5}">salida</div>'
           f'<div class="a" style="left:30px;top:0;height:{size * 2.1:.0f}px;line-height:{size * 2.1:.0f}px;font-family:JBM,monospace;font-weight:600;font-size:{size}px;color:{CT["sub"]};white-space:pre">{prompt} ')
    for k, ch in enumerate(chars):
        out += f'<span id="{F.i(name + "-o" + str(k))}" style="display:inline-block;color:{TT};opacity:0">{html.escape(ch)}</span>'
    return F.add(out + '</div></div></div>')

def pcard(F, name, src, left, top, w, h, pos='50% 50%', extra='', path=None, alt=''):
    s_ = path or f'assets/escenas/{src}.png'
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}"><div class="a card" style="left:0;top:0;width:{w}px;height:{h}px;overflow:hidden;border-radius:36px;border:2px solid {Z2}">'
                 f'<div id="{F.i(name + "-in")}" class="a" style="left:0;top:0;width:{w}px;height:{h}px"><img class="photo" src="{s_}" alt="{alt}" style="left:0;top:0;width:{w}px;height:{h}px;object-position:{pos}"></div></div></div>')

def blur_filter(F):
    return F.add(f'<svg class="a" width="0" height="0" style="left:0;top:0" aria-hidden="true"><filter id="{F.i("mb")}" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur id="{F.i("mbb")}" stdDeviation="0 0"/></filter></svg>')

def rec(F, left=72, top=1300, name='rc'):
    return F.add(f'<div id="{F.i(name)}" class="a lab" style="left:{left}px;top:{top}px;font-size:15px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.88);color:{Z5};border:1px solid {Z2}">RECREACIÓN ILUSTRATIVA</div>')

def tile(F, name, ch, left, top, cs=118, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:{cs}px;border-radius:26px;background:{GR};color:#FFFFFF;text-align:center;line-height:{cs}px;'
                 f'font-family:JBM,monospace;font-weight:800;font-size:{cs * .56:.0f}px;box-shadow:0 18px 32px -16px rgba(220,38,38,.75);{extra}">{html.escape(ch)}</div>')

