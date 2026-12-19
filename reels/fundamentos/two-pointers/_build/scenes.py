# ======================================================================== Fundamentos 02 · 3 · Dos punteros (left / right) (16:9)
LC, RC = GR, AM7          # color de left (L) y de right (R)

def cells(F, name, left, top, chars, cs=140, gap=16, idx=True, extra='opacity:0'):
    """fila de chars: cajas #name-c{k}, letras móviles #name-t{k}, índices #name-i{k}. '\\0' y ' ' (␣) en gris"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(chars)}px;height:{cs + 50}px;{extra}">'
    for k, ch in enumerate(chars):
        grey = ch in ('\0', ' ')
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:20px;background:{Z1 if grey else "#FFFFFF"};'
                f'border:3px solid {Z2};box-shadow:0 2px 4px rgba(24,24,27,.05)"></div>')
        if idx: out += f'<div id="{F.i(name + "-i" + str(k))}" class="a mono" style="left:{k * st}px;top:{cs + 8}px;width:{cs}px;text-align:center;font-size:28px;font-weight:600;color:{Z5}">{k}</div>'
    for k, ch in enumerate(chars):
        txt = '\\0' if ch == '\0' else ('␣' if ch == ' ' else html.escape(ch))
        fs = cs * (.34 if ch == '\0' else .5)
        out += (f'<div id="{F.i(name + "-t" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;text-align:center;line-height:{cs}px;font-family:JBM,monospace;'
                f'font-weight:{600 if ch == chr(0) else 700};font-size:{fs:.0f}px;color:{Z5 if ch in (chr(0), " ") else Z9}">{txt}</div>')
    return F.add(out + '</div>')

def ptr(F, name, lab, left, top, col, w=140, up=False, extra='opacity:0'):
    """marcador de índice: círculo con letra + triángulo (abajo, o arriba si up=True). Alto 96."""
    c = w / 2
    tri = (f'<svg class="a" width="{w}" height="30" style="left:0;top:{0 if up else 64}px"><path d="' + (f'M{c} 2 L{c + 15} 28 L{c - 15} 28 Z' if up else f'M{c - 15} 2 L{c + 15} 2 L{c} 28 Z') + f'" fill="{col}"/></svg>')
    bad = (f'<div class="a" style="left:{c - 30}px;top:{34 if up else 0}px;width:60px;height:60px;border-radius:50%;background:{col};color:#fff;text-align:center;line-height:60px;'
           f'font-family:JBM,monospace;font-weight:800;font-size:34px;box-shadow:0 10px 20px -10px rgba(24,24,27,.5)">{lab}</div>')
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:96px;{extra}">{tri}{bad}</div>')

def mv(F, name, k, t, st, d=.32, off=0):
    F.to(name, {'x': k * st + off}, t, d, 'power3.inOut')

def swap(F, name, a, b, t, st, d=.6):
    dx = (b - a) * st
    F.to(f'{name}-t{a}', {'x': dx}, t, d, 'power2.inOut'); F.to(f'{name}-t{b}', {'x': -dx}, t, d, 'power2.inOut')
    F.to(f'{name}-t{a}', {'y': -90}, t, d / 2, 'power2.out'); F.to(f'{name}-t{a}', {'y': 0}, t + d / 2, d / 2, 'power2.in')
    F.to(f'{name}-t{b}', {'y': 90}, t, d / 2, 'power2.out'); F.to(f'{name}-t{b}', {'y': 0}, t + d / 2, d / 2, 'power2.in')

def cell_on(F, name, k, t, col=None, bg=None):
    F.to(f'{name}-c{k}', {'borderColor': col or GR, 'backgroundColor': bg or GR50}, t, .2)

def pin(F, name, t, dy=30):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .35, 'back.out(1.8)')

def nin(F, name, t):
    F.ft(name, {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .3, 'back.out(2)')

# ---- F1 GANCHO
F = Frame(1, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'Módulo 02 · lección 3', extra='opacity:1')
title(F, 'h1', f'Dos punteros<br><span style="color:{LC}">left</span> / <span style="color:{RC}">right</span>', top=210, size=104, w=880, extra='opacity:1')
pcard(F, 'pc', 'libros', 1000, 200, 824, 549)
ptr(F, 'pl', 'L', 1367 - 40, 244, LC, 80)
ptr(F, 'pr', 'R', 1676 - 40, 244, RC, 80)
note(F, 'n1', 'una mano en cada extremo', 96, 520, 'k', 32)
note(F, 'n2', 'cambias · y avanzas hacia el centro', 96, 620, 'b', 32)
blur_filter(F)
F.ft('pc', {'x': 80, 'opacity': 0}, {'x': 0, 'opacity': 1}, 0, .6, 'expo.out')
F.ft('pc-in', {'scale': 1.06}, {'scale': 1.0}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
te = cf(F, 'extremo')
nin(F, 'n1', cf(F, 'mano') - .1)
F.ft('pl', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, te - .2, .35, 'back.out(2)'); F.ft('pr', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, te, .35, 'back.out(2)')
nin(F, 'n2', cf(F, 'cambias') - .1)
ta = cf(F, 'avanzan')
F.to('pl', {'x': 100}, ta, .7, 'power2.inOut'); F.to('pr', {'x': -100}, ta, .7, 'power2.inOut')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 DOS ÍNDICES SOBRE EL MISMO ARRAY
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', f'La técnica de los <span style="color:{GR}">dos punteros</span>', top=170, size=72, w=1700)
X2, T2, ST2 = 304, 450, 164
cells(F, 'a', X2, T2, 'punteros', 150, 14)
ptr(F, 'pl', 'L', X2, T2 - 104, LC, 150)
ptr(F, 'pr', 'R', X2 + 7 * ST2, T2 - 104, RC, 150)
note(F, 'n1', 'dos índices · un mismo array', X2, 700, 'b', 34)
note(F, 'n2', 'se mueven de forma coordinada', 1040, 700, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('a', {'opacity': 0}, {'opacity': 1}, cf(F, 'array') - .5, .1)
for k in range(8): F.ft(f'a-c{k}', {'scale': 0}, {'scale': 1}, cf(F, 'array') - .4 + k * .05, .3, 'back.out(2)')
ti = cf(F, 'indices')
F.ft('pl', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'dos', 2) - .1, .35, 'back.out(2)'); F.ft('pr', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, ti - .1, .35, 'back.out(2)')
nin(F, 'n1', cf(F, 'mismo') - .1)
tm = cf(F, 'mueven'); mv(F, 'pl', 1, tm, ST2); mv(F, 'pr', -1, tm, ST2)
tc = cf(F, 'coordinada'); mv(F, 'pl', 2, tc, ST2); mv(F, 'pr', -2, tc, ST2)
nin(F, 'n2', tm - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 left = 0; right = len - 1;
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 1040, sp('left = 0;', 'text', F.i('cl')) + sp('  ', 'sub') + sp('right = len - 1;', 'text', F.i('cr')), 54, 120)
X3, T3, ST3 = 96, 500, 156
cells(F, 's', X3, T3, 'hola\0', 140, 16)
ptr(F, 'pl', 'L', X3, T3 - 104, LC, 140)
ptr(F, 'pr', 'R', X3 + 3 * ST3, T3 - 104, RC, 140)
note(F, 'ln', 'len = 4  (h, o, l, a)', 1000, 400, 'b', 34)
note(F, 'ul', 'right = 3 → el último carácter', 1000, 500, 'g', 34)
note(F, 'no', "'\\0': aquí no", X3 + 4 * ST3 - 70, 720, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
tl = cf(F, 'left')
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl - .25, .35, 'expo.out')
F.ft('cr', {'opacity': 0}, {'opacity': 1}, cf(F, 'right') - .1, .25)
F.ft('s', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .3)
F.ft('pl', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, '0') - .1, .35, 'back.out(2)'); cell_on(F, 's', 0, cf(F, '0'), LC)
tr = cf(F, 'right')
F.ft('pr', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr + .1, .35, 'back.out(2)')
nin(F, 'ln', cf(F, 'len') - .1)
tu = cf(F, 'ultimo'); cell_on(F, 's', 3, tu - .1, RC, AM50); nin(F, 'ul', tu - .1)
tn = cf(F, 'no') - .3
F.to('s-c4', {'borderColor': RD, 'backgroundColor': RD50}, tn, .2); F.shake('s-c4', tn + .2, 6, 3); pin(F, 'no', tn)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 s[left] · s[right] · left++ · right--
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
X4, T4, ST4 = 96, 420, 156
cells(F, 's', X4, T4, 'hola\0', 140, 16)
ptr(F, 'pl', 'L', X4, T4 - 104, LC, 140, extra='')
ptr(F, 'pr', 'R', X4 + 3 * ST4, T4 - 104, RC, 140, extra='')
pill(F, 'sl', "s[left] → 'h'", 1000, 300, 'b', 36, mono=True)
pill(F, 'sr', "s[right] → 'a'", 1000, 410, 'a', 36, mono=True)
code1(F, 'mv', 1000, 560, 824, sp('left++', 'text', F.i('l1')) + sp(';', 'sub') + sp('   ', 'sub') + sp('right--', 'text', F.i('r1')) + sp(';', 'sub'), 54, 120)
note(F, 'su', 'left sube · right baja', 1000, 720, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('s', {'opacity': 0}, {'opacity': 1}, F.t0, .2)
ts = cf(F, 'sleft'); cell_on(F, 's', 0, ts - .1, LC); nin(F, 'sl', ts - .1)
tr = cf(F, 'sright'); cell_on(F, 's', 3, tr - .1, RC, AM50); nin(F, 'sr', tr - .1)
tp = cf(F, 'left')
F.ft('mv', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tp - .35, .35, 'expo.out')
F.ft('l1', {'backgroundColor': 'rgba(137,180,250,0)'}, {'backgroundColor': 'rgba(137,180,250,.3)'}, tp - .05, .2)
mv(F, 'pl', 1, tp + .05, ST4, .45)
F.to('s-c0', {'borderColor': Z2, 'backgroundColor': '#FFFFFF'}, tp + .05, .2)
cell_on(F, 's', 1, tp + .3, LC)
tm = cf(F, 'right')
F.ft('r1', {'backgroundColor': 'rgba(249,226,175,0)'}, {'backgroundColor': 'rgba(249,226,175,.3)'}, tm - .05, .2)
mv(F, 'pr', -1, tm + .05, ST4, .45); F.to('s-c3', {'borderColor': Z2, 'backgroundColor': '#FFFFFF'}, tm + .05, .2); cell_on(F, 's', 2, tm + .3, RC, AM50)
nin(F, 'su', cf(F, 'luego') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 while (left < right) · par se cruzan · impar se encuentran
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 170, 900, sp('while', 'kw') + ' ' + sp('(', 'sub') + sp('left < right', 'text', F.i('cd')) + sp(')', 'sub'), 54, 120)
ST5, CS5 = 122, 110
for nm, x, wd, lab in (('A', 96, 'hola', 'par · "hola"'), ('B', 980, 'mundo', 'impar · "mundo"')):
    F.add(f'<div id="{F.i("k" + nm)}" class="a card" data-layout-allow-overlap style="left:{x}px;top:330px;width:844px;height:470px;opacity:0">'
          f'<div class="a lab" style="left:34px;top:28px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{lab}</div></div>')
    cx = x + (844 - len(wd) * ST5 + 12) / 2
    cells(F, nm, cx, 530, wd, CS5, 12)
    ptr(F, nm + 'l', 'L', cx, 530 - 100, LC, CS5)
    ptr(F, nm + 'r', 'R', cx + (len(wd) - 1) * ST5, 530 - 100, RC, CS5)
note(F, 'rA', 'L > R: se cruzan → fin', 96 + 422 - 200, 715, 'k', 32)
note(F, 'rB', 'L == R: se encuentran → fin', 980 + 422 - 245, 715, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('kA', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out'); F.ft('kB', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2, .4, 'expo.out')
for nm, t_ in (('A', .2), ('B', .3)):
    F.ft(nm, {'opacity': 0}, {'opacity': 1}, F.t0 + t_, .3)
    F.ft(nm + 'l', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + t_ + .2, .3, 'back.out(2)'); F.ft(nm + 'r', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + t_ + .2, .3, 'back.out(2)')
tw = cf(F, 'mientras')
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tw - .1, .35, 'expo.out')
F.ft('cd', {'backgroundColor': 'rgba(137,180,250,0)'}, {'backgroundColor': 'rgba(137,180,250,.3)'}, cf(F, '<') - .1, .2)
tg = cf(F, 'sigues')
mv(F, 'Al', 1, tg, ST5); mv(F, 'Ar', -1, tg, ST5); mv(F, 'Bl', 1, tg, ST5); mv(F, 'Br', -1, tg, ST5)
te = cf(F, 'encuentran')
mv(F, 'Bl', 2, te, ST5, off=-28); mv(F, 'Br', -2, te, ST5, off=28); cell_on(F, 'B', 2, te + .3, OKG, OKG50); pin(F, 'rB', te + .3)
tc = cf(F, 'cruzan')
mv(F, 'Al', 2, tc, ST5); mv(F, 'Ar', -2, tc, ST5); pin(F, 'rA', tc - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PAUSA · "hola": ¿cuántos intercambios?
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 760, sp('char', 'ty') + ' ' + sp('s[]', 'text') + sp(' = ', 'sub') + sp('"hola"', 'str') + sp(';', 'sub'), 48, 110)
X6, T6, ST6 = 96, 470, 166
cells(F, 's', X6, T6, 'hola\0', 150, 16)
ptr(F, 'pl', 'L', X6, T6 - 104, LC, 150)
ptr(F, 'pr', 'R', X6 + 3 * ST6, T6 - 104, RC, 150)
pausa(F, 'pz', 1000, 470, 'Pausa: ¿cuántos intercambios?', 820)
blur_filter(F)
wipe_in(F, F.t0)
th = cf(F, 'hola')
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.ft('s', {'opacity': 0}, {'opacity': 1}, th - .3, .1)
for k in range(5): F.ft(f's-c{k}', {'scale': 0}, {'scale': 1}, th - .2 + k * .06, .3, 'back.out(2)')
tq = cf(F, 'cuatro')
F.ft('pl', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tq, .3, 'back.out(2)'); F.ft('pr', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tq + .1, .3, 'back.out(2)')
pausa_run(F, 'pz', cf(F, 'cuantos') - .3, 1.3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 DOS · h↔a, o↔l → "aloh" · solo la mitad
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
X7, T7, ST7 = 96, 470, 166
cells(F, 's', X7, T7, 'hola\0', 150, 16)
ptr(F, 'pl', 'L', X7, T7 - 104, LC, 150, extra='')
ptr(F, 'pr', 'R', X7 + 3 * ST7, T7 - 104, RC, 150, extra='')
note(F, 'dos', '2 intercambios', 1000, 300, 'b', 40)
pill(F, 'res', '"hola" → "aloh"', 1000, 430, 'w', 36, mono=True)
note(F, 'co', 'cada intercambio coloca 2 letras', 1000, 550, 'g', 32)
note(F, 'mi', 'solo la mitad: 2 vueltas', 1000, 660, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('s', {'opacity': 0}, {'opacity': 1}, F.t0, .2)
pin(F, 'dos', cf(F, 'dos'))
t1 = cf(F, 'h') - .05
swap(F, 's', 0, 3, t1, ST7); cell_on(F, 's', 0, t1 + .6, OKG, OKG50); cell_on(F, 's', 3, t1 + .6, OKG, OKG50)
mv(F, 'pl', 1, t1 + .75, ST7); mv(F, 'pr', -1, t1 + .75, ST7)
t2 = cf(F, 'o') - .05
swap(F, 's', 1, 2, max(t2, t1 + 1.1), ST7, .5); cell_on(F, 's', 1, max(t2, t1 + 1.1) + .5, OKG, OKG50); cell_on(F, 's', 2, max(t2, t1 + 1.1) + .5, OKG, OKG50)
t3 = max(t2, t1 + 1.1) + .7
mv(F, 'pl', 2, t3, ST7); mv(F, 'pr', -2, t3, ST7)
F.to('pl', {'opacity': .35}, t3 + .4, .3); F.to('pr', {'opacity': .35}, t3 + .4, .3)
nin(F, 'res', t3 + .2)
nin(F, 'co', cf(F, 'cada') - .1)
nin(F, 'mi', cf(F, 'letras') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 SUBJECT REAL · ft_strrev
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
SUBJ = ('Assignment name  : ft_strrev\nExpected files   : ft_strrev.c\nAllowed functions:\n' + '-' * 60 + '\n\n'
        'Write a function that [[ip|reverses (in-place)]] a string.\n\nIt must return its parameter.\n\nYour function must be declared as follows:\n\n'
        '[[pr|char    *ft_strrev(char *str);]]')
subcard(F, 'sc', 96, 160, 1120, 600, 'subject · ft_strrev', SUBJ, 28)
note(F, 'n1', 'in-place = en el mismo array', 1260, 220, 'b', 30)
note(F, 'n2', 'sin memoria extra (sin malloc)', 1260, 320, 'k', 30)
F.add(f'<div id="{F.i("tu")}" class="a card" style="left:1260px;top:460px;width:564px;height:230px;opacity:0"><div class="a lab" style="left:34px;top:30px;color:{GR}">tu turno</div>'
      f'<div class="a" style="left:34px;top:80px;width:500px;font-size:34px;font-weight:700;color:{Z9};line-height:1.2">swap con una variable temporal</div>'
      f'<div class="a mono" style="left:34px;top:150px;font-size:32px;font-weight:700;color:{GR}">char tmp;</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sc', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
mark(F, 'pr', cf(F, 'ftstrrev') + .2)
mark(F, 'ip', cf(F, 'invertir'))
nin(F, 'n1', cf(F, 'sitio') - .2)
nin(F, 'n2', cf(F, 'memoria') - .1)
F.ft('tu', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'intercambiar') - .1, .4, 'back.out(1.6)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 last_word · mismo sentido: al final, atrás saltando espacios, j marca el inicio
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'en el examen · last_word')
note(F, 'n0', 'no siempre en sentidos opuestos', 96, 200, 'b', 32)
X9, T9, ST9 = 120, 470, 112
S9 = '  hola mundo  \0'
F.add(f'<div id="{F.i("lb")}" class="a lab" style="left:{X9}px;top:300px;text-transform:none;letter-spacing:0;font-family:JBM,monospace;opacity:0">argv[1] = "␣␣hola mundo␣␣"</div>')
cells(F, 's', X9, T9, S9, 104, 8)
ptr(F, 'pi', 'i', X9, T9 - 104, LC, 104)
ptr(F, 'pj', 'j', X9 + 11 * ST9, T9 + 104 + 54, RC, 104, up=True)
note(F, 'n1', 'salta los espacios ␣', 96, 770, 'z', 32)
note(F, 'n2', 'j: inicio de la última palabra, s[7]', 620, 770, 'a', 32)
blur_filter(F)
wipe_in(F, F.t0)
nin(F, 'n0', cf(F, 'siempre') - .1)
tl = cf(F, 'lastword')
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tl - .1, .3, 'expo.out')
F.ft('lb', {'opacity': 0}, {'opacity': 1}, tl, .3)
F.ft('s', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .3)
ta = cf(F, 'avanzas')
F.ft('pi', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta - .2, .3, 'back.out(2)')
F.to('pi', {'x': 14 * ST9}, ta + .15, cf(F, 'final') - ta, 'power1.inOut')
tr = cf(F, 'retrocedes')
nin(F, 'n1', cf(F, 'saltando') - .1)
for j, k in enumerate((13, 12, 11)):
    mv(F, 'pi', k, tr + j * .4, ST9, .25)
    if k in (13, 12): F.to(f's-c{k}', {'borderColor': Z4}, tr + j * .4 + .1, .15)
cell_on(F, 's', 11, tr + .95, LC)
tsg = cf(F, 'segundo')
F.ft('pj', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tsg - .1, .3, 'back.out(2)')
for j, k in enumerate((10, 9, 8, 7)): mv(F, 'pj', k - 11, tsg + .45 + j * .32, ST9, .22)
tem = cf(F, 'empieza')
for k in range(7, 11): cell_on(F, 's', k, tem - .1 + (k - 7) * .05, RC, AM50)
cell_on(F, 's', 11, tem + .1, RC, AM50)
nin(F, 'n2', tsg + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 TRES PREGUNTAS ANTES DE ESCRIBIR
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', f'Antes de escribir, <span style="color:{GR}">pregúntate</span>', top=170, size=64, w=1600)
for k, (q, a_, ch) in enumerate([('¿Dónde empieza cada índice?', 'left = 0 · right = len - 1', 'inicio'),
                                  ('¿Cuándo se mueve cada uno?', 'tras el intercambio: left++ · right--', 'movimiento'),
                                  ('¿Cuándo paro?', 'left >= right', 'parada')]):
    qcard(F, f'q{k}', 96, 290 + k * 180, 1400, q, a_, ch, 150)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
for k, (w_, n_) in enumerate([('donde', 1), ('cuando', 1), ('uno', 1)]):
    t = cf(F, w_, n_)
    F.ft(f'q{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .15, .35, 'back.out(1.6)')
    F.ft(f'q{k}-a', {'opacity': 0}, {'opacity': 1}, t + (.3 if k < 2 else .0), .3); F.ft(f'q{k}-c', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t + .25, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRAMPA · right = len → el '\0' va a s[0] → ""
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica · right = len', extra='opacity:0;color:#B91C1C')
code1(F, 'bad', 96, 210, 860, sp('right', 'text') + sp(' = ', 'sub') + sp('len', 'text', F.i('le')) + sp(';', 'sub') + sp('      // ✕', 'ov'), 52, 120)
note(F, 'fa', 'falta el - 1', 1000, 240, 'r', 34)
X11, T11, ST11 = 96, 520, 166
cells(F, 's', X11, T11, 'hola\0', 150, 16)
ptr(F, 'pl', 'L', X11, T11 - 104, LC, 150)
ptr(F, 'pr', 'R', X11 + 4 * ST11, T11 - 104, RD, 150)
pill(F, 's0', "s[0] = '\\0'", 1000, 470, 'r', 36, mono=True)
note(F, 'va', 'el string queda "" (vacío)', 1000, 590, 'r', 40)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('s', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .3)
F.ft('pl', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .3, .3, 'back.out(2)')
tr = cf(F, 'right')
F.ft('bad', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr - .2, .35, 'expo.out')
tl = cf(F, 'len')
F.ft('le', {'backgroundColor': 'rgba(243,139,168,0)'}, {'backgroundColor': 'rgba(243,139,168,.35)'}, tl - .1, .2)
F.ft('pr', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl, .3, 'back.out(2)'); F.to('s-c4', {'borderColor': RD}, tl + .2, .2)
nin(F, 'fa', cf(F, '-') - .1)
tm = cf(F, 'intercambio') + .1
swap(F, 's', 0, 4, tm, ST11, .7)
F.to('s-c0', {'borderColor': RD, 'backgroundColor': RD50}, tm + .7, .2); F.to('s-c4', {'borderColor': Z2, 'backgroundColor': '#FFFFFF'}, tm + .7, .2)
F.shake('s-c0', tm + .8, 8, 3)
nin(F, 's0', cf(F, 'principio') - .1)
tv = cf(F, 'string')
F.ft('va', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tv - .1, .35, 'back.out(2)')
for k in range(1, 4): F.to(f's-t{k}', {'opacity': .25}, tv + .1, .3)
F.to('s-t4', {'opacity': .25}, tv + .1, .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 RESUMEN (foto como tarjeta a la derecha)
F = Frame(12, 'app')
open_stage(F)
close_stage(F)
steps(F, 'sm', 96, 200, 1040, ['dos índices: left = 0 · right = len - 1', 'un movimiento: left++ · right--', 'parada: while (left &lt; right)'], 38, 130)
pcard(F, 'pc', 'libros', 1200, 210, 624, 416, extra='opacity:0')
F.add(f'<div id="{F.i("nx")}" class="a" style="left:96px;top:620px;height:80px;padding:0 30px;border-radius:22px;background:{Z9};color:#fff;font-size:32px;font-weight:700;line-height:80px;white-space:nowrap;opacity:0">siguiente lección · Ventana deslizante y banderas →</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('pc', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .1, .5, 'expo.out')
F.ft('pc-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
for k, w_ in enumerate(['indices', 'movimiento', 'condicion']):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
F.ft('nx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'siguiente') - .1, .35, 'expo.out')
F.write()
