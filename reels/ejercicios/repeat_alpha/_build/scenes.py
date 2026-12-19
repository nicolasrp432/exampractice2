TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
PAUSE_IN = '  hi  42 '      # entrada de la pausa

def cinta(F, name, left, top, s, cs=96, gap=8, label='', nul=True, idx=True, extra='opacity:0'):
    """string con espacios visibles (␣): celdas #name-c{k}, resalte azul #name-h{k}, resalte rojo #name-x{k}"""
    cells = list(s) + (['\\0'] if nul else [])
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 50}px;{extra}">'
    if label: out += f'<div class="a lab" style="left:0;top:-46px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{label}</div>'
    for k, ch in enumerate(cells):
        sp_, nu = ch == ' ', ch == '\\0'
        txt = '␣' if sp_ else html.escape(ch)
        fs = max(28, cs * (.34 if nu else .5))
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:{Z1 if nu else "#FFFFFF"};border:2px solid {Z2};box-shadow:0 2px 4px rgba(24,24,27,.05)">'
                f'<div class="a" style="left:0;top:0;width:{cs - 4}px;height:{cs - 4}px;text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:{500 if (nu or sp_) else 700};font-size:{fs:.0f}px;color:{Z5 if (nu or sp_) else Z9}">{txt}</div></div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(124,58,237,.10);border:4px solid {GR};opacity:0"></div>'
                f'<div id="{F.i(name + "-x" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(220,38,38,.10);border:4px solid {RD};opacity:0"></div>')
        if idx: out += f'<div class="a mono" style="left:{k * st}px;top:{cs + 6}px;width:{cs}px;text-align:center;font-size:28px;color:{Z5}">{k}</div>'
    return F.add(out + '</div>')

def ptr(F, name, left, top, cs, label, up=True, col=None, extra='opacity:0'):
    """flecha-índice bajo (up=True) o sobre (up=False) una celda; se mueve con F.to(name, {'x': k * st})"""
    col = col or GR
    tri = (f'<svg class="a" width="{cs}" height="24" style="left:0;top:{0 if up else 46}px"><path d="{f"M{cs / 2} 0 L{cs / 2 + 15} 22 L{cs / 2 - 15} 22 Z" if up else f"M{cs / 2} 22 L{cs / 2 + 15} 0 L{cs / 2 - 15} 0 Z"}" fill="{col}"/></svg>')
    lab = f'<div class="a mono" style="left:{cs / 2 - 110}px;top:{26 if up else 0}px;width:220px;text-align:center;font-size:30px;font-weight:700;color:{col}">{label}</div>'
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:72px;{extra}">{tri}{lab}</div>')

def flagbox(F, name, left, top, w=340, h=220, v=0, extra='opacity:0'):
    """variable int flag: valor 0/1 (#name-v0 / #name-v1) + banderita que sube (#name-cl)"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
           f'<div class="a lab" style="left:30px;top:24px;text-transform:none;letter-spacing:0;font-family:JBM,monospace;color:{Z7}">int flag</div>')
    for k in (0, 1):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a mono" style="left:30px;top:70px;width:150px;text-align:center;font-size:112px;font-weight:800;line-height:130px;color:{GR if k else Z9};opacity:{1 if k == v else 0}">{k}</div>'
    out += (f'<div class="a" style="left:{w - 112}px;top:30px;width:8px;height:{h - 54}px;border-radius:4px;background:{Z4}"></div>'
            f'<div id="{F.i(name + "-cl")}" class="a" style="left:{w - 104}px;top:{h - 84}px;width:78px;height:52px;border-radius:4px 10px 10px 4px;background:{GR if v else Z3}"></div>')
    F.add(out + '</div>')
    if v: F.set(name + '-cl', {'y': -(h - 118)}, F.t0)

def flag_set(F, name, v, t, h=220):
    F.to(f'{name}-v{1 - v}', {'opacity': 0}, t, .12)
    F.to(f'{name}-v{v}', {'opacity': 1, 'scale': 1.25}, t, .12)
    F.to(f'{name}-v{v}', {'scale': 1}, t + .12, .3, 'back.out(2.2)')
    F.to(f'{name}-cl', {'y': -(h - 118) if v else 0, 'backgroundColor': GR if v else Z3}, t, .4, 'back.out(1.6)' if v else 'power3.inOut')

def termout(F, name, left, top, w, h, cmd, chars, size=72, csize=32, extra='opacity:0'):
    """terminal: línea de comando + salida carácter a carácter (#name-o{k}); '·' = espacio visible, '$' = fin de línea de cat -e"""
    out = (f'<div id="{F.i(name)}" class="a term" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
           f'<div class="a" style="left:40px;top:34px;white-space:pre;font-family:JBM,monospace;font-weight:600;font-size:{csize}px;color:{CT["text"]}"><span style="color:{CT["sub"]}">$&gt; </span>{html.escape(cmd)}</div>'
           f'<div class="a" style="left:40px;top:{34 + csize * 1.5 + 24:.0f}px;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:{size}px;line-height:1.3;color:{TT}">')
    for k, ch in enumerate(chars):
        col = CT['sub'] if ch in '·$' else TT
        out += f'<span id="{F.i(name + "-o" + str(k))}" style="display:inline-block;border-radius:10px;color:{col};opacity:0">{html.escape(ch)}</span>'
    return F.add(out + '</div></div>')

def typeout(F, name, ks, t, step=.07):
    for j, k in enumerate(ks): F.to(f'{name}-o{k}', {'opacity': 1}, t + j * step, .06, 'none')

def redch(F, name, k, t):
    F.to(f'{name}-o{k}', {'color': TRED, 'backgroundColor': 'rgba(243,139,168,.25)'}, t, .2)

def fbox(F, name, left, top, w, h, html_, kind='z', size=32, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'k': (Z9, Z9, '#FFFFFF')}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:24px;background:{bg};border:3px solid {bd};'
                 f'box-shadow:0 2px 6px rgba(24,24,27,.06),0 22px 44px -26px rgba(24,24,27,.3);display:flex;align-items:center;gap:18px;padding:0 32px;font-size:{size}px;font-weight:700;color:{fg};white-space:nowrap;{extra}">{html_}</div>')

def mono(t, col=None):
    return f'<span style="font-family:JBM,monospace;{f"color:{col};" if col else ""}">{html.escape(t)}</span>'

def pop(F, name, t, dy=40):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .4, 'back.out(1.6)')

def slide(F, name, t, dx=-30):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .3, 'back.out(2)')






# ======================================================================== Exam Rank 02 · nivel 1 · repeat_alpha (16:9) · personaje: El Loro Alfa (cocina)
IN = 'ab.c'                     # entrada de la pausa (argv[1])
YEL = '#F9E2AF'                 # amarillo Catppuccin (sobre terminal)
LORO_FADE = 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.96) 30%,rgba(250,250,250,.55) 42%,rgba(250,250,250,0) 54%)'

SUBJ = ('Assignment name  : repeat_alpha\nExpected files   : repeat_alpha.c\nAllowed functions: write\n------------------------------------------------------------\n\n'
        'Write a program called repeat_alpha that takes a string and\ndisplay it [[r1|repeating each alphabetical character as many\ntimes as its alphabetical index]], followed by a newline.\n\n'
        "[[ex|'a' becomes 'a', 'b' becomes 'bb', 'e' becomes 'eeeee']], etc...\n\n"
        '[[cs|Case remains unchanged.]]\n\n'
        'If the number of arguments is not 1, just display a newline.')

def chip(F, name, txt, left, top, kind='z', size=40, w=None, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'r': (RD50, RD, '#B91C1C'), 'g': (OKG50, OKG, OKGD)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;{f"width:{w}px;" if w else ""}height:{size * 2}px;padding:0 {size * .6:.0f}px;border-radius:{size * .5:.0f}px;background:{bg};border:3px solid {bd};'
                 f'font-family:JBM,monospace;font-weight:800;font-size:{size}px;line-height:{size * 2 - 6}px;color:{fg};text-align:center;white-space:nowrap;{extra}">{txt}</div>')

def abc_row(F, name, left, top, cells, cs=96, gap=12, extra='opacity:0'):
    """fila de letras con su índice alfabético debajo: cells = [(letra, índice)]; resalte #name-h{k}"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 60}px;{extra}">'
    for k, (ch, ix) in enumerate(cells):
        dots = ch == '…'
        out += (f'<div class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:{Z1 if dots else "#FFFFFF"};border:2px solid {Z2};'
                f'text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:700;font-size:{cs * .5:.0f}px;color:{Z5 if dots else Z9}">{ch}</div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(124,58,237,.10);border:4px solid {GR};opacity:0"></div>'
                f'<div class="a mono" style="left:{k * st}px;top:{cs + 8}px;width:{cs}px;text-align:center;font-size:30px;font-weight:700;color:{GR if ix else Z4}">{ix}</div>')
    return F.add(out + '</div>')

def times_lab(F, name, left, top, k, txt, cs=96, gap=8, col=None):
    """etiqueta ×n bajo la celda k de una cinta"""
    return F.add(f'<div id="{F.i(name)}" class="a mono" style="left:{left + k * (cs + gap)}px;top:{top}px;width:{cs}px;text-align:center;font-size:32px;font-weight:800;color:{col or GR};opacity:0">{txt}</div>')

def trap(F, name, left, top, w, h, lab, code, bad, ok, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a card" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border:3px solid {RD};{extra}">'
                 f'<div class="a lab" style="left:34px;top:30px;color:#B91C1C;text-transform:none;letter-spacing:0;font-size:30px">{lab}</div>'
                 f'<div class="a" style="left:34px;top:92px;font-family:JBM,monospace;font-weight:700;font-size:30px;color:{Z7};white-space:pre">{html.escape(code)}</div>'
                 f'<div class="a" style="left:34px;top:160px;font-size:28px;font-weight:600;color:{Z5}">con el error</div>'
                 f'<div class="a" style="left:34px;top:200px;font-family:JBM,monospace;font-weight:800;font-size:40px;color:#B91C1C;white-space:pre">{html.escape(bad)}</div>'
                 f'<div class="a" style="left:34px;top:290px;font-size:28px;font-weight:600;color:{Z5}">correcto</div>'
                 f'<div class="a" style="left:34px;top:330px;font-family:JBM,monospace;font-weight:800;font-size:40px;color:{OKGD};white-space:pre">{html.escape(ok)}</div></div>')

# ---- F1 GANCHO · El Loro Alfa
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'loro', '50% 45%', LORO_FADE)
close_stage(F)
kicker(F, 'k', 'Nivel 1 · repeat_alpha', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">repeat_<span style="color:{GR}">alpha</span></span>', top=200, size=112, w=1000, extra='opacity:1')
note(F, 'n0', 'El Loro Alfa · la cocina', 96, 360, 'z', 30, 'opacity:1')
for k, (txt, kind) in enumerate([('a → a', 'b'), ('b → bb', 'b'), ('z → ' + 'z' * 26, 'b')]):
    chip(F, f'c{k}', txt, 96, 480 + k * 112, kind, 34)
note(F, 'n26', '×26', 790, 714, 'k', 30)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
for k, w_ in enumerate(['a', 'b', 'z']): pop(F, f'c{k}', cf(F, w_) - .1)
slide(F, 'n26', cf(F, '26') - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 SUBJECT · repetir cada letra tantas veces como su índice · Case remains unchanged
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 140, 1180, 730, 'subject · repeat_alpha', SUBJ, 28)
note(F, 'n1', 'cada letra × su índice', 1330, 250, 'b', 30)
note(F, 'n2', "'e' → eeeee", 1330, 360, 'b', 30)
note(F, 'n3', 'al final: "\\n"', 1330, 470, 'b', 30)
note(F, 'n4', "'B' → BB, no bb", 1330, 580, 'g', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
tr = cf(F, 'repitiendo'); mark(F, 'r1', tr - .05); slide(F, 'n1', tr + .3)
ti = cf(F, 'indice'); mark(F, 'ex', ti); slide(F, 'n2', ti + .3)
slide(F, 'n3', cf(F, 'salto') - .1)
tm = cf(F, 'mayusculas'); mark(F, 'cs', tm - .1); slide(F, 'n4', tm - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 ÍNDICE ALFABÉTICO · empieza en 1 · c - 'a' + 1 / c - 'A' + 1
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'índice alfabético: empieza en 1')
abc_row(F, 'ab', 96, 210, [('a', 1), ('b', 2), ('c', 3), ('d', 4), ('e', 5), ('…', ''), ('z', 26)])
code1(F, 'f1', 96, 470, 720, sp('c', 'text') + sp(' - ', 'sub') + sp("'a'", 'str') + sp(' + ', 'sub') + sp('1', 'num'), 60, 130)
code1(F, 'e1', 860, 470, 964, sp("'e'", 'str') + sp(' → ', 'sub') + sp('101', 'num') + sp(' - ', 'sub') + sp('97', 'num') + sp(' + ', 'sub') + sp('1', 'num') + sp(' = ', 'sub') + sp('5', 'str'), 46, 130)
code1(F, 'f2', 96, 660, 720, sp('c', 'text') + sp(' - ', 'sub') + sp("'A'", 'str') + sp(' + ', 'sub') + sp('1', 'num'), 60, 130)
code1(F, 'e2', 860, 660, 964, sp("'E'", 'str') + sp(' → ', 'sub') + sp('69', 'num') + sp(' - ', 'sub') + sp('65', 'num') + sp(' + ', 'sub') + sp('1', 'num') + sp(' = ', 'sub') + sp('5', 'str'), 46, 130)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('ab', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'empieza') - .1, .4, 'expo.out')
ta = cf(F, 'a'); F.to('ab-h0', {'opacity': 1}, ta - .05, .2)
te = cf(F, 'e'); F.to('ab-h0', {'opacity': 0}, te - .05, .2); F.to('ab-h4', {'opacity': 1}, te - .05, .2)
tc = cf(F, 'c'); F.ft('f1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .1, .4, 'expo.out')
pop(F, 'e1', cf(F, '1', 3) + .15)
tc2 = cf(F, 'c', 2); F.to('ab-h4', {'opacity': 0}, tc2 - .3, .2)
F.ft('f2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc2 - .1, .4, 'expo.out')
pop(F, 'e2', tc2 + .35)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · "ab.c"
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 470, IN, 110, 10, 'argv[1]', idx=False)
pausa(F, 'pz', 96, 220, 'Pausa: ¿qué sale?', 640)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
tq = cf(F, 'abc')
for k in range(4): F.to(f'c-h{k}', {'opacity': 1}, tq + k * .12, .15)
pausa_run(F, 'pz', F.t0 + .15, F.t1 - .5 - (F.t0 + .15))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · abb.ccc$ · el punto no es letra
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 200, IN, 96, 8, 'argv[1]', idx=False, extra='opacity:1')
for k, (txt, col) in enumerate([('×1', None), ('×2', None), ('×1', Z5), ('×3', None)]): times_lab(F, f'x{k}', 96, 306, k, txt, 96, 8, col)
termout(F, 't', 96, 420, 1000, 260, './repeat_alpha "ab.c" | cat -e', list('abb.ccc$'), 76, 30)
note(F, 'np', 'el punto no es letra: una vez', 1160, 540, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
t0 = cf(F, 'abbccc')
for j, (k, ks) in enumerate([(0, [0]), (1, [1, 2]), (2, [3]), (3, [4, 5, 6])]):
    tt = t0 + j * .42
    F.to(f'c-h{k}', {'opacity': 1}, tt, .15); F.to(f'c-h{k}', {'opacity': 0}, tt + .4, .15)
    typeout(F, 't', ks, tt + .05, .1); pop(F, f'x{k}', tt, 20)
typeout(F, 't', [7], t0 + 1.8)
tp = cf(F, 'punto')
F.to('c-h2', {'opacity': 1}, tp - .1, .2)
F.to('t-o3', {'color': YEL, 'backgroundColor': 'rgba(249,226,175,.22)'}, tp - .1, .2)
slide(F, 'np', tp + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PLAN · recorrer, contar, escribir n veces, "\n"
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
steps(F, 'pl', 96, 170, 1000, ['<span>recorrer <span style="font-family:JBM,monospace">argv[1]</span></span>',
                               'si es letra: calcular n, y un segundo bucle la escribe n veces',
                               'si no: escribirla una vez',
                               '<span>al final, el salto de línea: <span style="font-family:JBM,monospace">"\\n"</span></span>'], 34, 130)
cinta(F, 'c', 1170, 220, IN, 96, 10, 'argv[1]', idx=False, extra='opacity:1')
ptr(F, 'p', 1170, 220 + 96 + 10, 96, 'i')
termout(F, 't', 1170, 480, 654, 240, './repeat_alpha "ab.c" | cat -e', list('abb.ccc$'), 60, 28)
blur_filter(F)
wipe_in(F, F.t0)
for k in range(4): F.set(f'pl-r{k}', {'opacity': 0}, F.t0)
F.ft('t', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .1, .35, 'expo.out')
def row_in(k, t): F.ft(f'pl-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .1, .3, 'back.out(1.6)')
def ptr_go(k, t): F.to('p', {'x': k * 106}, t, .25, 'power3.inOut')
tr = cf(F, 'recorrer'); row_in(0, tr); F.ft('p', {'opacity': 0}, {'opacity': 1}, tr, .2)
tl = cf(F, 'si'); row_in(1, tl); F.to('c-h0', {'opacity': 1}, tl, .15)
tk = cf(F, 'calcular'); typeout(F, 't', [0], tk + .2)
tb = cf(F, 'segundo'); F.to('c-h0', {'opacity': 0}, tb - .3, .15); ptr_go(1, tb - .3); F.to('c-h1', {'opacity': 1}, tb - .1, .15); typeout(F, 't', [1, 2], tb + .1, .18)
tn = cf(F, 'si', 2); row_in(2, tn); F.to('c-h1', {'opacity': 0}, tn - .1, .15); ptr_go(2, tn - .1); F.to('c-x2', {'opacity': 1}, tn + .05, .15); typeout(F, 't', [3], tn + .4)
tv = cf(F, 'vez'); F.to('c-x2', {'opacity': 0}, tv + .2, .15); ptr_go(3, tv + .2); F.to('c-h3', {'opacity': 1}, tv + .35, .15); typeout(F, 't', [4, 5, 6], tv + .45, .15)
tf = cf(F, 'final'); row_in(3, tf); F.to('c-h3', {'opacity': 0}, tf, .15); ptr_go(4, tf); typeout(F, 't', [7], tf + .4)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 DOS BUCLES ANIDADOS · esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 1000, ['while (argv[1][i])', '{', '    n = ____;', '    while (____)', '        write(1, &argv[1][i], 1);', '    ...', '}'], 36, 'repeat_alpha.c · esqueleto', 1.55)
note(F, 'h1', 'fuera: recorre el string', 1160, 220, 'b', 32)
note(F, 'h2', 'dentro: cuenta las repeticiones', 1160, 340, 'b', 32)
note(F, 'h3', 'los huecos son tuyos', 1160, 500, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tb = cf(F, 'anidados'); hl(F, 'cd', [0, 3], tb - .1)
ta = cf(F, 'afuera'); unhl(F, 'cd', [3], ta - .1); hl(F, 'cd', [1, 6], ta - .1); slide(F, 'h1', ta)
td = cf(F, 'dentro'); unhl(F, 'cd', [0, 1, 6], td - .1); hl(F, 'cd', [3, 4], td - .1); slide(F, 'h2', td)
slide(F, 'h3', td + .6)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · sin +1 · mayúsculas con base 'a' · repetir símbolos
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas', extra='opacity:0;color:#B91C1C')
trap(F, 't0', 96, 220, 550, 430, 'olvidar el + 1', "n = c - 'a';", '"abc" → bcc', 'abbccc')
trap(F, 't1', 686, 220, 550, 430, "mayúsculas con base 'a'", "'A' - 'a' + 1", 'n = -31', "'A' - 'A' + 1 = 1")
trap(F, 't2', 1276, 220, 548, 430, 'repetir los símbolos', "'.' - 'a' + 1", 'n = -50', "'.' una sola vez")
note(F, 'na', "sin el + 1, la 'a' da n = 0: desaparece", 96, 710, 'r', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, w_ in enumerate(['olvidar', 'tratar', 'repetir']): pop(F, f't{k}', cf(F, w_) - .1)
slide(F, 'na', cf(F, 'desaparecer'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO (foto en tarjeta a la derecha: el loro queda al centro-derecha)
F = Frame(9, 'app')
open_stage(F)
pcard(F, 'ph', 'loro', 1180, 160, 644, 700, '68% 50%', 'opacity:1')
close_stage(F)
steps(F, 'sm', 96, 200, 1020, ['tu turno: escribe los dos bucles', 'compáralos con la animación del ejercicio'], 42, 130)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('ph-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
for k, w_ in enumerate(['escribe', 'animacion']):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
F.write()
