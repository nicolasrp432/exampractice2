# ======================================================================== Herramientas · 1 · Strings y char * (16:9, vídeo corto)
NUL = '\\0'
QN = "'\\0'"
TONE = {'v': ('#FFFFFF', Z2, Z9, 'solid'), 'n': (Z1, Z3, Z5, 'solid'), 'a': (GR50, GR, GRD, 'solid'), 'r': (RD50, RD, RD7, 'solid'),
        'q': ('#FFFFFF', Z3, Z4, 'dashed'), 'R': (RD50, RD, RD7, 'dashed')}

_chl0 = chl
def chl(line):
    """chl del kit + comentarios // en gris"""
    if '//' in line:
        a = line.index('//')
        return _chl0(line[:a]) + f'<span style="color:{CT["ov"]}">{html.escape(line[a:])}</span>'
    return _chl0(line)


def fila(F, name, left, top, cells, cs=150, gap=16, idx=True, label='', extra='opacity:0', fs=None):
    """fila de bytes: cells = [(texto, tono)]; ids #name-c{k} (caja), #name-t{k} (texto), #name-i{k} (índice), #name-h{k} (aro)"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 60}px;{extra}">'
    if label: out += f'<div class="a lab" style="left:0;top:-48px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{label}</div>'
    for k, (txt, tone) in enumerate(cells):
        bg, bd, fg, bs = TONE[tone]
        f_ = fs or (cs * (.3 if '\\' in txt else .42))
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:22px;background:{bg};border:3px {bs} {bd};'
                f'box-shadow:0 2px 4px rgba(24,24,27,.05)"></div>'
                f'<div id="{F.i(name + "-t" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;text-align:center;line-height:{cs}px;'
                f'font-family:JBM,monospace;font-weight:800;font-size:{f_:.0f}px;color:{fg}">{txt}</div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st - 6}px;top:-6px;width:{cs + 12}px;height:{cs + 12}px;border-radius:26px;border:5px solid {GR};opacity:0"></div>')
        if idx: out += f'<div id="{F.i(name + "-i" + str(k))}" class="a mono" style="left:{k * st}px;top:{cs + 10}px;width:{cs}px;text-align:center;font-size:30px;font-weight:700;color:{GR}">[{k}]</div>'
    return F.add(out + '</div>')


def puntero(F, name, left, top, cs, lab, col=None, extra='opacity:0'):
    """flecha ▲ con etiqueta debajo (#name-l); se mueve con F.to(name, {'x': k * st})"""
    col = col or GR
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:80px;{extra}">'
                 f'<svg class="a" width="{cs}" height="30" style="left:0;top:0"><path d="M{cs / 2} 0 L{cs / 2 + 18} 28 L{cs / 2 - 18} 28 Z" fill="{col}"/></svg>'
                 f'<div id="{F.i(name + "-l")}" class="a mono" style="left:{cs / 2 - 150}px;top:32px;width:300px;text-align:center;font-size:32px;font-weight:700;color:{col};white-space:nowrap">{lab}</div></div>')


def chip(F, name, html_, left, top, size=34, kind='w', extra='opacity:0'):
    bg, fg, bd = PST[kind]
    return F.add(f'<div id="{F.i(name)}" class="pill" data-layout-allow-overlap style="left:{left}px;top:{top}px;height:{size * 2:.0f}px;padding:0 {size * .8:.0f}px;font-size:{size}px;'
                 f'font-family:JBM,monospace;font-weight:700;background:{bg};color:{fg};border:2px solid {bd};box-shadow:0 2px 6px rgba(24,24,27,.06),0 18px 30px -20px rgba(24,24,27,.35);{extra}">{html_}</div>')


# ---- F1 GANCHO · recorrer un string: char * y ningún tamaño
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'tren', '70% 50%')
close_stage(F)
kicker(F, 'k', 'Herramienta 1 · strings', extra='opacity:1')
title(F, 'h1', f'Recorrer<br>un <span style="color:{GR}">string</span>', top=210, size=124, extra='opacity:1')
chip(F, 'ch', f'<span style="color:#fff">char *</span><span id="{F.i("ch2")}" style="color:{GR200};white-space:pre">  ·  sin tamaño</span>', 96, 520, 44, 'k')
note(F, 'n1', f'el final lo marca el vagón gris: {QN}', 96, 680, 'z', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
tc = cf(F, 'char')
F.set('ch2', {'opacity': 0}, F.t0)
F.ft('ch', {'y': 30, 'scale': .9, 'opacity': 0}, {'y': 0, 'scale': 1, 'opacity': 1}, tc - .12, .35, 'back.out(1.8)')
F.ft('ch2', {'opacity': 0, 'x': -16}, {'opacity': 1, 'x': 0}, cf(F, 'ningun') - .05, .3, 'expo.out')
F.ft('n1', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'tamano') + .25, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL BUCLE · int i = 0; while (s[i]) { ... s[i] ... i++; }
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
CODE2 = ['int i = 0;', 'while (s[i])', '{', '    // trabajas con s[i]', '    i++;', '}']
codeblock(F, 'cd', 96, 170, 800, CODE2, 42, 'recorrer.c', 1.5)
ST2 = 150
fila(F, 's', 1000, 230, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 132, 18, extra='opacity:0')
puntero(F, 'p', 1000, 230 + 132 + 56, 132, 'i')
note(F, 'fn', f'el final: {QN}', 1000 + 4 * ST2 - 160, 560, 'b', 34)
note(F, 'sm', 'siempre el mismo bucle', 96, 700, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('s', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
tz = cf(F, '0')
F.to('s-c4', {'borderColor': GR, 'backgroundColor': GR50}, tz - .1, .2); F.ft('s-h4', {'opacity': 0, 'scale': 1.2}, {'opacity': 1, 'scale': 1}, tz - .05, .25, 'back.out(2)')
F.ft('fn', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tz, .3, 'back.out(2)')
tb = cf(F, 'bucle')
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tb - .2, .4, 'expo.out')
F.ft('sm', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'mismo') - .1, .3, 'back.out(2)')
F.to('s-h4', {'opacity': 0}, tb, .2)
ti = cf(F, 'i')
hl(F, 'cd', [0], ti - .05)
F.ft('p', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, ti, .3, 'back.out(2)')
tw = cf(F, 'mientras')
unhl(F, 'cd', [0], tw - .1); hl(F, 'cd', [1], tw - .05)
F.ft('s-h0', {'opacity': 0}, {'opacity': 1}, cf(F, 'si') - .05, .15)
tt = cf(F, 'trabajas')
unhl(F, 'cd', [1], tt - .1); hl(F, 'cd', [3], tt - .05)
tp = cf(F, 'i', 2)
unhl(F, 'cd', [3], tp - .3); hl(F, 'cd', [4], tp - .25)
F.to('s-h0', {'opacity': 0}, tp - .1, .15)
for k in range(1, 4):
    tk = tp + (k - 1) * .4
    F.to('p', {'x': k * ST2}, tk, .24, 'power3.inOut')
    F.ft(f's-h{k}', {'opacity': 0}, {'opacity': 1}, tk + .1, .12); F.to(f's-h{k}', {'opacity': 0}, tk + .36, .12)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 PISTAS EN EL SUBJECT · takes a string · displays · char *str
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'pistas en el subject', top=140)
SA = ('Write a program that [[ta|takes a string]] and\n[[da|displays]] its first word, followed by a\nnewline.')
SB = ('Write a function that [[db|displays]] a string on\nthe standard output.\n\nvoid\tft_putstr([[cs|char *str]]);')
subcard(F, 'sa', 96, 200, 1140, 250, 'subject · first_word', SA, 28)
subcard(F, 'sb', 96, 480, 1140, 290, 'subject · ft_putstr', SB, 28)
chip(F, 'p0', 'takes a string', 1310, 250, 34, 'b')
chip(F, 'p1', 'displays', 1310, 380, 34, 'b')
chip(F, 'p2', 'char *str', 1310, 510, 34, 'b')
note(F, 'ok', '→ recorrer un string', 1310, 660, 'k', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('sa', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'subject') - .2, .4, 'expo.out')
F.ft('sb', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'subject') - .05, .4, 'expo.out')
COL = f'rgba(153,246,228,1)'
tk_ = cf(F, 'takes'); mark(F, 'ta', tk_, COL); F.ft('p0', {'x': 30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tk_ - .05, .3, 'back.out(2)')
td = cf(F, 'displays'); mark(F, 'da', td, COL); mark(F, 'db', td + .1, COL); F.ft('p1', {'x': 30, 'opacity': 0}, {'x': 0, 'opacity': 1}, td - .05, .3, 'back.out(2)')
tc = cf(F, 'char'); mark(F, 'cs', tc, COL); F.ft('p2', {'x': 30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tc - .05, .3, 'back.out(2)')
F.ft('ok', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc + .5, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · con "hola", ¿cuánto vale i al terminar?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 760, sp('char', 'ty') + ' ' + sp('*s', 'text') + sp(' = ', 'sub') + sp('"hola"', 'str') + sp(';', 'sub'), 56, 130)
code1(F, 'c2', 96, 340, 760, sp('while', 'kw') + ' ' + sp('(', 'sub') + sp('s[i]', 'text') + sp(')', 'sub') + ' ' + sp('i++;', 'text'), 56, 130)
fila(F, 's', 96, 560, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 132, 18, idx=False, extra='opacity:0')
pausa(F, 'pz', 1080, 250, 'Pausa: ¿cuánto vale i?', 700)
note(F, 'q', 'al terminar el bucle', 1080, 400, 'z', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.ft('s', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'hola') - .1, .35, 'expo.out')
tq = cf(F, 'cuanto') - .3
pausa_run(F, 'pz', tq, max(1.0, F.t1 - .5 - tq))
F.ft('c2', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'bucle') - .2, .35, 'expo.out')
F.ft('q', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'termina') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 i = 4 · justo en '\0' · i = longitud
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
ST5 = 168
fila(F, 's', 96, 260, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 150, 18, extra='opacity:0')
puntero(F, 'p', 96, 260 + 150 + 60, 150, 'i')
F.add(f'<div id="{F.i("big")}" class="a disp mono" style="left:1000px;top:250px;font-size:120px;font-weight:800;color:{OKG};opacity:0">i = 4</div>')
note(F, 'ju', f'justo en {QN}', 1000, 420, 'g', 36)
note(F, 'lo', 'i = longitud', 96, 660, 'k', 40)
note(F, 'cu', '4 letras: h o l a', 520, 670, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('s', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.ft('p', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .2)
t4 = cf(F, '4')
for k in range(1, 5): F.to('p', {'x': k * ST5}, t4 - .25 + k * .14, .14, 'power3.inOut')
F.ft('big', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t4 + .3, .35, 'back.out(2)')
tj = cf(F, 'justo')
F.to('s-c4', {'borderColor': OKG, 'backgroundColor': OKG50}, tj - .1, .2); F.ft('s-h4', {'opacity': 0, 'borderColor': OKG}, {'opacity': 1, 'borderColor': OKG}, tj, .2)
F.ft('ju', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tj, .3, 'back.out(2)')
tl_ = cf(F, 'longitud')
for k in range(4): F.ft(f's-h{k}', {'opacity': 0}, {'opacity': 1}, cf(F, 'mismo') + k * .1, .15)
F.ft('lo', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl_ - .1, .35, 'back.out(2)')
F.ft('cu', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tl_ + .25, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 TRAMPA · copia sin '\0' → basura detrás
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa', extra='opacity:0;color:#B91C1C')
CS6, ST6 = 104, 120
fila(F, 'o', 96, 260, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], CS6, 16, idx=False, label='original', extra='opacity:0')
cells6 = [(c, 'v') for c in 'hola'] + [('?', 'R')] * 6
fila(F, 'd', 96, 520, cells6, CS6, 16, idx=False, label='copia, sin tope', extra='opacity:0')
code1(F, 'c1', 1120, 230, 700, sp('copia', 'text') + sp('[', 'sub') + sp('i', 'text') + sp('] = ', 'sub') + sp("'\\0'", 'str') + sp(';', 'sub'), 46, 120)
F.add(f'<div id="{F.i("sk")}" class="a" style="left:1150px;top:286px;width:470px;height:8px;border-radius:4px;background:{RD};opacity:0"></div>')
note(F, 'ol', 'olvidada', 1120, 380, 'r', 32)
note(F, 'bs', 'sigue leyendo basura', 96 + 4 * ST6, 670, 'r', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('o', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .35, 'expo.out')
tcp = cf(F, 'copiar')
F.set('d', {'opacity': 1}, F.t0)
for k in range(10): F.set(f'd-c{k}', {'opacity': 0}, F.t0); F.set(f'd-t{k}', {'opacity': 0}, F.t0)
for k in range(4):
    tk = tcp + .1 + k * .18
    F.ft(f'd-c{k}', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tk, .25, 'back.out(2)')
    F.ft(f'd-t{k}', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tk + .05, .25, 'back.out(2)')
to_ = cf(F, 'olvidar')
F.ft('c1', {'x': 40, 'opacity': 0}, {'x': 0, 'opacity': 1}, to_ - .2, .35, 'expo.out')
F.ft('sk', {'scaleX': 0, 'opacity': 1, 'transformOrigin': '0% 50%'}, {'scaleX': 1, 'opacity': 1}, cf(F, 'escribir') + .05, .35, 'power3.out')
F.ft('ol', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'escribir') + .2, .3, 'back.out(2)')
tz = cf(F, '0')
for k in range(4, 10):
    tk = tz + (k - 4) * .1
    F.ft(f'd-c{k}', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tk, .2, 'back.out(2)')
    F.ft(f'd-t{k}', {'opacity': 0}, {'opacity': 1}, tk + .05, .15)
F.ft('bs', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'final') - .1, .3, 'back.out(2)'); F.shake('bs', cf(F, 'final') + .3, 8, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 RESUMEN · dónde la usarás (sin «siguiente»)
F = Frame(7, 'app')
resumen(F, 'tren', '70% 50%', ['ft_putstr: recorre y escribe', 'ft_strlen: recorre y cuenta', 'first_word: recorre y busca', 'y casi todo el nivel 1'],
        ['ftputstr', 'ftstrlen', 'firstword', 'nivel'], None, 130, 42)
