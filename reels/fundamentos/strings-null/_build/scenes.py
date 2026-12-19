# ======================================================================== Fundamentos 02 · 1 · Strings y el byte nulo \0 (16:9)
NUL = '\\0'
QN = "'\\0'"
TONE = {'v': ('#FFFFFF', Z2, Z9, 'solid'), 'n': (Z1, Z3, Z5, 'solid'), 'a': (GR50, GR, GRD, 'solid'), 'r': (RD50, RD, RD7, 'solid'),
        'q': ('#FFFFFF', Z3, Z4, 'dashed'), 'e': ('rgba(255,255,255,0)', Z3, Z4, 'dashed'), 'R': (RD50, RD, RD7, 'dashed')}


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
    """flecha ▲ con etiqueta debajo; se mueve con F.to(name, {'x': k * st})"""
    col = col or GR
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:80px;{extra}">'
                 f'<svg class="a" width="{cs}" height="30" style="left:0;top:0"><path d="M{cs / 2} 0 L{cs / 2 + 18} 28 L{cs / 2 - 18} 28 Z" fill="{col}"/></svg>'
                 f'<div class="a mono" style="left:{cs / 2 - 150}px;top:32px;width:300px;text-align:center;font-size:30px;font-weight:700;color:{col};white-space:nowrap">{lab}</div></div>')


def vagon(F, name, left, top, w, h, txt, gris=False, extra='opacity:0'):
    bg, bd, fg = (Z1, Z4, Z5) if gris else ('#FFFFFF', Z3, Z9)
    whl = ''.join(f'<div class="a" style="left:{x}px;top:{h - 14}px;width:54px;height:54px;border-radius:50%;background:{Z7};border:6px solid {Z5}"></div>' for x in (24, w - 78))
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h + 44}px;{extra}">{whl}'
                 f'<div class="a" style="left:0;top:0;width:{w}px;height:{h}px;border-radius:20px;background:{bg};border:4px solid {bd};box-shadow:0 2px 6px rgba(24,24,27,.06),0 24px 40px -24px rgba(24,24,27,.35)"></div>'
                 f'<div id="{F.i(name + "-t")}" class="a" style="left:0;top:0;width:{w}px;height:{h}px;text-align:center;line-height:{h}px;font-family:JBM,monospace;font-weight:800;font-size:{h * .5:.0f}px;color:{fg}">{txt}</div></div>')


def tarjeta_byte(F, name, left, top, w, titulo, lit, val, bits, acc=False, extra='opacity:0'):
    """tarjeta: carácter literal = valor + 8 bits (#name-v valor, #name-b bits)"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:480px;{extra}">'
           f'<div class="a lab" style="left:40px;top:34px">{titulo}</div>'
           f'<div class="a mono" style="left:40px;top:100px;font-size:120px;font-weight:800;line-height:1;color:{GR if acc else Z9}">{lit}</div>'
           f'<div id="{F.i(name + "-v")}" class="a mono" style="left:{w - 340}px;top:100px;width:300px;text-align:right;font-size:120px;font-weight:800;line-height:1;color:{Z9};opacity:0">= {val}</div>'
           f'<div id="{F.i(name + "-b")}" class="a" style="left:40px;top:290px;width:{w - 80}px;height:150px;opacity:0">'
           f'<div class="a lab" style="left:0;top:0">en binario</div>')
    for k, b in enumerate(bits):
        on = b == '1'
        out += (f'<div class="a" style="left:{k * 86}px;top:52px;width:76px;height:84px;border-radius:14px;background:{GR if on else Z1};border:2px solid {GR if on else Z2};'
                f'text-align:center;line-height:80px;font-family:JBM,monospace;font-weight:800;font-size:40px;color:{"#FFFFFF" if on else Z4}">{b}</div>')
    return F.add(out + '</div></div>')


# ---- F1 GANCHO
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'tren', '70% 50%')
close_stage(F)
kicker(F, 'k', 'Módulo 02 · lección 1', extra='opacity:1')
title(F, 'h1', f'Strings y el<br>byte nulo <span class="mono" style="color:{GR};font-weight:800">{NUL}</span>', top=210, size=112, extra='opacity:1')
note(F, 'n1', 'no sabe cuánto mide', 96, 520, 'k', 34)
note(F, 'n2', 'letras seguidas + un tope', 96, 620, 'b', 34)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('n1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'mide') - .1, .35, 'back.out(1.8)')
F.ft('n2', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'letras') - .1, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 TREN → VAGONES · el último, vacío, es el tope
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', 'Un vagón por letra', top=180, size=76)
pcard(F, 'ph', 'tren', 1250, 170, 570, 380, '70% 60%', extra='opacity:0')
VW_, VH_, VS_ = 190, 150, 226
F.add(f'<div id="{F.i("rail")}" class="a" style="left:96px;top:{470 + VH_ + 34}px;width:{5 * VS_ - 36}px;height:6px;border-radius:3px;background:{Z3};opacity:0"></div>')
for k in range(4):
    F.add(f'<div id="{F.i("cp" + str(k))}" class="a" style="left:{96 + k * VS_ + VW_ - 4}px;top:{470 + VH_ - 40}px;width:44px;height:12px;border-radius:6px;background:{Z5};opacity:0"></div>')
for k, ch in enumerate('hola'):
    vagon(F, f'v{k}', 96 + k * VS_, 470, VW_, VH_, ch)
vagon(F, 'v4', 96 + 4 * VS_, 470, VW_, VH_, '', gris=True)
F.add(f'<div id="{F.i("z")}" class="a mono" style="left:{96 + 4 * VS_}px;top:470px;width:{VW_}px;height:{VH_}px;text-align:center;line-height:{VH_}px;font-size:64px;font-weight:800;color:{GR};opacity:0">{NUL}</div>')
note(F, 'tp', 'tope', 96 + 4 * VS_ + 34, 380, 'k', 32)
note(F, 'by', f'byte 0 = {QN}', 96 + 4 * VS_ - 90, 730, 'b', 34)
note(F, 'lt', 'un vagón = un char', 96, 730, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('ph', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('ph-in', {'scale': 1.1}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'vagon') - .2, .4, 'expo.out')
tv = cf(F, 'vagon')
F.ft('rail', {'scaleX': 0, 'opacity': 1, 'transformOrigin': '0% 50%'}, {'scaleX': 1, 'opacity': 1}, tv - .2, .6, 'expo.out')
for k in range(4):
    F.ft(f'v{k}', {'x': -120, 'opacity': 0}, {'x': 0, 'opacity': 1}, tv + k * .14, .4, 'back.out(1.4)')
for k in range(3): F.ft(f'cp{k}', {'opacity': 0}, {'opacity': 1}, tv + (k + 1) * .14 + .2, .2)
F.ft('lt', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'letra') - .1, .3, 'back.out(2)')
tvac = cf(F, 'vacio')
F.ft('v4', {'x': -120, 'opacity': 0}, {'x': 0, 'opacity': 1}, tvac - .2, .4, 'back.out(1.4)'); F.ft('cp3', {'opacity': 0}, {'opacity': 1}, tvac + .1, .2)
tt = cf(F, 'tope')
F.ft('tp', {'y': -20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tt - .1, .3, 'back.out(2)'); F.shake('v4', tt + .15, 6, 3)
F.ft('by', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'byte') - .1, .3, 'back.out(2)')
F.ft('z', {'scale': 1.6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, '0', 2) - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 char *s = "hola"; · 5 bytes
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 860, sp('char', 'ty') + ' ' + sp('*s', 'text') + sp(' = ', 'sub') + sp('"hola"', 'str') + sp(';', 'sub'), 60, 140)
fila(F, 's', 96, 430, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 150, 18, extra='')
note(F, 'b5', '5 bytes', 970, 465, 'b', 40)
note(F, 'cp', 'el compilador lo añade solo', 96, 700, 'k', 34)
arrow(F, 'ar', 680, 732, 790, 640, Z9, 5)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'char') - .1, .4, 'expo.out')
for k in range(5):
    F.set(f's-c{k}', {'opacity': 0}, F.t0); F.set(f's-t{k}', {'opacity': 0}, F.t0); F.set(f's-i{k}', {'opacity': 0}, F.t0)
tm = cf(F, 'memoria')
for k in range(5):
    F.ft(f's-c{k}', {'scale': 0, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tm + k * .08, .3, 'back.out(2)')
    F.ft(f's-i{k}', {'y': 15, 'opacity': 0}, {'y': 0, 'opacity': 1}, tm + .3 + k * .08, .25, 'expo.out')
F.ft('b5', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, '5') - .1, .3, 'back.out(2)')
for k, w_ in enumerate(['h', 'o', 'l', 'a']):
    t = cf(F, w_)
    F.ft(f's-t{k}', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, t - .05, .3, 'back.out(2)')
    F.ft(f's-h{k}', {'opacity': 0}, {'opacity': 1}, t - .05, .15); F.to(f's-h{k}', {'opacity': 0}, t + .35, .2)
tz = cf(F, '0')
F.ft('s-t4', {'scale': 1.7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tz - .05, .35, 'back.out(2)'); F.to('s-c4', {'borderColor': GR}, tz, .2)
F.ft('cp', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tz + .15, .3, 'back.out(2)'); F.ft('ar', {'opacity': 0}, {'opacity': 1}, tz + .35, .25)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 OJO · '0' (48) no es '\0' (0)
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
tarjeta_byte(F, 'k0', 96, 220, 780, 'el carácter cero', "'0'", '48', '00110000')
tarjeta_byte(F, 'kz', 1044, 220, 780, 'la barra cero', QN, '0', '00000000', acc=True)
F.add(f'<div id="{F.i("ne")}" class="a disp" style="left:880px;top:390px;width:160px;text-align:center;font-size:110px;color:{Z9};opacity:0">≠</div>')
note(F, 'as', 'código ASCII del carácter', 96, 740, 'z', 32)
note(F, 'cv', 'cero de verdad', 1044, 740, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('kz', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, '0') - .15, .4, 'expo.out')
F.ft('ne', {'scale': .3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'no') - .05, .3, 'back.out(2.4)')
F.ft('k0', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'caracter') - .15, .4, 'expo.out')
t48 = cf(F, '48')
F.ft('k0-v', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t48 - .05, .3, 'back.out(2)')
F.ft('k0-b', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, t48 + .3, .3, 'expo.out')
F.ft('as', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ascii') - .1, .3, 'back.out(2)')
tv = cf(F, 'vale', 2)
F.ft('kz-v', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tv - .05, .3, 'back.out(2)')
F.ft('kz-b', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tv + .15, .3, 'expo.out')
F.ft('cv', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tv + .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RECORRIDO · while (s[i] != '\0') i++;
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'la forma de todos los recorridos')
codeblock(F, 'cd', 96, 220, 820, ["while (s[i] != '\\0')", '    i++;'], 50, 'recorrido.c', 1.6)
ST5 = 136
fila(F, 's', 1060, 250, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 120, 16, extra='opacity:0')
puntero(F, 'p', 1060, 250 + 120 + 56, 120, 'i')
note(F, 'pa', 'para en el tope', 1060 + 4 * ST5 - 150, 600, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('s', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .15, .4, 'expo.out')
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'forma') - .3, .4, 'expo.out')
tm = cf(F, 'mientras'); hl(F, 'cd', [0], tm - .05)
F.ft('p', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'si') - .1, .3, 'back.out(2)')
t0_ = cf(F, 'si') + .35
for k in range(1, 5):
    tk = t0_ + k * .42
    F.to('p', {'x': k * ST5}, tk, .24, 'power3.inOut')
    F.ft(f's-h{k - 1}', {'opacity': 0}, {'opacity': 1}, tk - .42 + .05, .12); F.to(f's-h{k - 1}', {'opacity': 0}, tk, .12)
tz = cf(F, '0')
F.to('s-c4', {'borderColor': Z9, 'backgroundColor': Z2}, tz - .1, .2); F.shake('s-c4', tz, 6, 3)
F.ft('pa', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tz, .3, 'back.out(2)')
ta = cf(F, 'avanza'); hl(F, 'cd', [1], ta - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 FORMA CORTA · while (s[i])
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 200, 860, sp('while', 'kw') + ' ' + sp('(', 'sub') + sp('s[i]', 'text') + sp(' != ', 'sub') + sp("'\\0'", 'str', F.i('z1')) + sp(')', 'sub'), 56, 130)
code1(F, 'c2', 96, 470, 860, sp('while', 'kw') + ' ' + sp('(', 'sub') + sp('s[i]', 'text', F.i('si2')) + sp(')', 'sub'), 56, 130)
F.add(f'<div id="{F.i("eq")}" class="a disp" style="left:300px;top:340px;width:200px;text-align:center;font-size:96px;color:{GR};opacity:0">=</div>')
note(F, 'v0', f"{QN} vale 0", 1060, 230, 'b', 38)
note(F, 'fl', '0 = falso en C', 1060, 340, 'k', 38)
note(F, 'cr', 'misma condición, más corta', 1060, 500, 'z', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tz = cf(F, '0')
F.ft('z1', {'backgroundColor': 'rgba(249,226,175,0)'}, {'backgroundColor': 'rgba(249,226,175,.3)'}, tz - .1, .2)
F.ft('v0', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'vale') - .1, .3, 'back.out(2)')
F.ft('fl', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'falso') - .1, .3, 'back.out(2)')
tc = cf(F, 'corto')
F.ft('eq', {'scale': .3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tc - .2, .3, 'back.out(2.4)')
F.ft('c2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .1, .4, 'expo.out')
F.ft('cr', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tc + .1, .3, 'back.out(2)')
F.ft('si2', {'backgroundColor': 'rgba(249,226,175,0)'}, {'backgroundColor': 'rgba(249,226,175,.3)'}, cf(F, 'si') - .1, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 PAUSA · ¿cuántos bytes ocupa "42!"?
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 190, 760, sp('char', 'ty') + ' ' + sp('*s', 'text') + sp(' = ', 'sub') + sp('"42!"', 'str') + sp(';', 'sub'), 56, 130)
fila(F, 's', 96, 440, [('4', 'v'), ('2', 'v'), ('!', 'v'), ('?', 'q')], 150, 18, idx=False, extra='opacity:0')
pausa(F, 'pz', 1080, 300, 'Pausa: ¿cuántos bytes?', 690)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.set('s', {'opacity': 1}, F.t0)
for k in range(4): F.set(f's-c{k}', {'opacity': 0}, F.t0); F.set(f's-t{k}', {'opacity': 0}, F.t0)
tc = cf(F, 'cadena')
for k in range(4):
    F.ft(f's-c{k}', {'scale': 0, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tc + k * .1, .3, 'back.out(2)')
    F.ft(f's-t{k}', {'opacity': 0}, {'opacity': 1}, tc + k * .1 + .1, .2)
tq = cf(F, 'cuantos') - .3
pausa_run(F, 'pz', tq, max(1.0, F.t1 - .5 - tq))
F.to('s-t3', {'scale': 1.15}, tq + .6, .5, 'sine.inOut'); F.to('s-t3', {'scale': 1}, tq + 1.1, .5, 'sine.inOut')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 CUATRO · ft_strlen("42!") devuelve 3
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
fila(F, 's', 96, 230, [('4', 'v'), ('2', 'v'), ('!', 'v'), (NUL, 'n')], 150, 18, extra='opacity:0')
F.add(f'<div id="{F.i("big")}" class="a disp" style="left:820px;top:250px;font-size:96px;color:{Z9};opacity:0">= 4 bytes</div>')
for k in range(3):
    F.add(f'<div id="{F.i("n" + str(k))}" class="a" style="left:{96 + k * 168 + 45}px;top:150px;width:60px;height:60px;border-radius:30px;background:{GR};color:#fff;text-align:center;line-height:60px;font-weight:800;font-size:32px;opacity:0">{k + 1}</div>')
F.add(f'<div id="{F.i("nx")}" class="a" style="left:{96 + 3 * 168 + 45}px;top:150px;width:60px;height:60px;border-radius:30px;background:{Z2};color:{Z5};text-align:center;line-height:58px;font-weight:800;font-size:34px;opacity:0">×</div>')
code1(F, 'c1', 96, 520, 1000, sp('ft_strlen', 'fn') + sp('(', 'sub') + sp('"42!"', 'str') + sp(');', 'sub') + sp('  // 3', 'ov', F.i('r3')), 56, 130)
note(F, 'cu', 'cuenta hasta el tope, sin contarlo', 96, 720, 'b', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('s', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.ft('big', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'cuatro') - .05, .35, 'back.out(1.8)')
tt = cf(F, 'tres')
for k in range(3): F.ft(f's-h{k}', {'opacity': 0}, {'opacity': 1}, tt + k * .1, .15); F.to(f's-h{k}', {'opacity': 0}, tt + .9, .2)
tz = cf(F, '0'); F.to('s-c3', {'borderColor': GR, 'backgroundColor': GR50}, tz - .1, .2); F.to('s-c3', {'borderColor': Z3, 'backgroundColor': Z1}, tz + .6, .3)
F.set('r3', {'opacity': 0}, F.t0)
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ftstrlen') - .1, .35, 'expo.out')
F.ft('r3', {'opacity': 0}, {'opacity': 1}, cf(F, '3') - .05, .25)
tc = cf(F, 'cuenta')
for k in range(3): F.ft(f'n{k}', {'scale': 0, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tc + k * .18, .25, 'back.out(2.4)')
F.ft('cu', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .1, .3, 'back.out(2)')
F.ft('nx', {'scale': 0, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'sin') - .05, .25, 'back.out(2.4)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 SUBJECT REAL · int ft_strlen(char *str);
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
SUBJ = ('Assignment name  : ft_strlen\nExpected files   : ft_strlen.c\nAllowed functions:\n' + '-' * 80 + '\n\n'
        'Write a function that returns the length of a string.\n\nYour function must be declared as follows:\n\n'
        'int\t[[pr|ft_strlen(]][[st|char *str]][[pe|);]]')
subcard(F, 'sc', 96, 140, 1420, 520, 'subject · ft_strlen', SUBJ, 28)
note(F, 'di', 'solo la dirección del primer carácter', 96, 694, 'b', 34)
note(F, 'fi', f'el final: buscas tú la {QN}', 96, 796, 'k', 34)
fila(F, 'm', 1120, 694, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), (NUL, 'n')], 100, 12, idx=False, extra='opacity:0')
puntero(F, 'p', 1120, 804, 100, 'str')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sc', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'subject') - .1, .4, 'expo.out')
tp = cf(F, 'prototipo'); mark(F, 'pr', tp); mark(F, 'pe', tp)
mark(F, 'st', cf(F, 'char') - .05, 'rgba(253,230,138,1)')
td = cf(F, 'direccion')
F.ft('m', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'dan') - .1, .35, 'expo.out')
F.ft('di', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, td - .1, .3, 'back.out(2)')
F.ft('p', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'primer') - .1, .3, 'back.out(2)')
F.ft('m-h0', {'opacity': 0}, {'opacity': 1}, cf(F, 'primer'), .15); F.to('m-h0', {'opacity': 0}, cf(F, 'final') - .1, .2)
F.ft('fi', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'final') - .1, .3, 'back.out(2)')
tb = cf(F, 'buscando')
for k in range(1, 5): F.to('p', {'x': k * 112}, tb - .4 + k * .2, .18, 'power3.inOut')
F.to('m-c4', {'borderColor': GR, 'backgroundColor': GR50}, tb + .45, .2); F.ft('m-h4', {'opacity': 0}, {'opacity': 1}, tb + .5, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 malloc(len + 1)
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 200, 1120, sp('char', 'ty') + ' ' + sp('*d', 'text') + sp(' = ', 'sub') + sp('malloc', 'fn') + sp('(', 'sub') + sp('len', 'text') + sp(' + 1', 'num', F.i('p1')) + sp(');', 'sub'), 56, 130)
fila(F, 'd', 96, 500, [('', 'e'), ('', 'e'), ('', 'e'), ('', 'e'), ('', 'a')], 150, 18, extra='opacity:0')
F.add(f'<div id="{F.i("zz")}" class="a mono" style="left:{96 + 4 * 168}px;top:500px;width:150px;height:150px;text-align:center;line-height:150px;font-size:50px;font-weight:800;color:{GRD};opacity:0">{NUL}</div>')
F.add(f'<div id="{F.i("br")}" class="a" style="left:96px;top:450px;width:{4 * 168 - 18}px;height:36px;border:4px solid {Z4};border-bottom:none;border-radius:14px 14px 0 0;opacity:0"></div>'
      f'<div id="{F.i("brl")}" class="a mono" style="left:96px;top:400px;width:{4 * 168 - 18}px;text-align:center;font-size:32px;font-weight:700;color:{Z5};opacity:0">len = 4 letras</div>'
      f'<div id="{F.i("pl")}" class="a mono" style="left:{96 + 4 * 168}px;top:410px;width:150px;text-align:center;font-size:40px;font-weight:800;color:{GR};opacity:0">+ 1</div>')
code1(F, 'c2', 1060, 500, 620, sp('d', 'text') + sp('[', 'sub') + sp('len', 'text') + sp('] = ', 'sub') + sp("'\\0'", 'str') + sp(';', 'sub'), 50, 120)
note(F, 'tu', f"y escribe {QN} tú", 1060, 660, 'k', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'malloc') - .2, .4, 'expo.out')
tr = cf(F, 'reserva')
F.ft('d', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr - .05, .35, 'expo.out')
F.set('d-c4', {'opacity': 0}, F.t0); F.set('d-i4', {'opacity': 0}, F.t0)
tl_ = cf(F, 'longitud')
F.ft('br', {'opacity': 0, 'scaleX': .2}, {'opacity': 1, 'scaleX': 1}, tl_ - .05, .3, 'expo.out'); F.ft('brl', {'y': 10, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl_, .3, 'expo.out')
t1 = cf(F, '1')
F.ft('p1', {'backgroundColor': 'rgba(250,179,135,0)'}, {'backgroundColor': 'rgba(250,179,135,.3)'}, cf(F, '+') - .1, .2)
F.ft('d-c4', {'scale': 0, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t1 - .05, .3, 'back.out(2)'); F.ft('d-i4', {'opacity': 0}, {'opacity': 1}, t1 + .1, .2)
F.ft('pl', {'y': 15, 'opacity': 0}, {'y': 0, 'opacity': 1}, t1, .3, 'back.out(2)')
tz = cf(F, '0')
F.ft('zz', {'scale': 1.7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tz - .05, .3, 'back.out(2)')
te = cf(F, 'escribirla')
F.ft('c2', {'x': 40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'tienes') - .3, .35, 'expo.out')
F.ft('tu', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'tienes') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRAMPA · copia sin '\0' → se sigue leyendo basura
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica', extra='opacity:0;color:#B91C1C')
code1(F, 'c1', 96, 200, 620, sp('d', 'text') + sp('[', 'sub') + sp('i', 'text') + sp('] = ', 'sub') + sp("'\\0'", 'str') + sp(';', 'sub'), 50, 120)
F.add(f'<div id="{F.i("sk")}" class="a" style="left:120px;top:256px;width:420px;height:8px;border-radius:4px;background:{RD};opacity:0"></div>')
note(F, 'ol', 'olvidada', 760, 228, 'r', 32)
CS11, ST11 = 116, 130
cells11 = [(c, 'v') for c in 'hola'] + [('?', 'R')] * 6 + [('0', 'n')]
fila(F, 'm', 96, 420, cells11, CS11, 14, idx=False, label='la copia, sin tope', extra='opacity:0')
puntero(F, 'p', 96, 420 + CS11 + 14, CS11, 'ft_strlen / printf', RD)
note(F, 'nt', 'memoria que no es tuya', 96 + 4 * ST11, 680, 'r', 34)
note(F, 'ca', 'un 0 por casualidad', 1240, 690, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .35, 'expo.out')
F.ft('m', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2, .35, 'expo.out')
for k in range(4, 11): F.set(f'm-c{k}', {'opacity': 0}, F.t0); F.set(f'm-t{k}', {'opacity': 0}, F.t0)
to_ = cf(F, 'olvidar')
F.ft('sk', {'scaleX': 0, 'opacity': 1, 'transformOrigin': '0% 50%'}, {'scaleX': 1, 'opacity': 1}, to_ + .2, .35, 'power3.out')
F.ft('ol', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, '0') - .1, .3, 'back.out(2)')
F.ft('m-c4', {'opacity': 0}, {'opacity': .5}, cf(F, '0') - .05, .2)
tf = cf(F, 'ftstrlen')
F.ft('p', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tf - .1, .3, 'back.out(2)')
tc = cf(F, '0', 2)
step = (tc - (tf + .3)) / 10
for k in range(1, 11):
    tk = tf + .3 + k * step
    F.to('p', {'x': k * ST11}, tk - .18, .18, 'power3.inOut')
    if k >= 4:
        F.ft(f'm-c{k}', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tk - .05, .2, 'back.out(2)')
        F.ft(f'm-t{k}', {'opacity': 0}, {'opacity': 1}, tk, .15)
F.ft('nt', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'memoria') - .1, .3, 'back.out(2)'); F.shake('nt', cf(F, 'tuya'), 8, 3)
F.to('m-c10', {'borderColor': Z9}, tc + .05, .2); F.shake('m-c10', tc + .1, 6, 3)
F.ft('ca', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 RESUMEN
F = Frame(12, 'app')
resumen(F, 'tren', '70% 50%', ['letras seguidas en memoria', f'un tope al final: {QN} (vale 0)', 'bucles que paran en el tope'],
        ['letras', 'tope', 'bucles'], 'siguiente lección · Código ASCII', 130, 42)
