# ======================================================================== Fundamentos 00 · 2 · Variables y tipos de datos  (16:9)
def bytes_row(F, name, left, top, n, label, cs=78, extra='opacity:0'):
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:1500px;height:{cs}px;{extra}">'
    out += f'<div class="a mono" style="left:0;top:{cs / 2 - 26:.0f}px;width:150px;font-size:44px;font-weight:800;color:{CT["ty"] if False else Z9}">{label}</div>'
    for k in range(n):
        out += f'<div id="{F.i(name + "-b" + str(k))}" class="a" style="left:{170 + k * (cs + 10)}px;top:0;width:{cs}px;height:{cs}px;border-radius:14px;background:{GR50};border:3px solid {GR}"></div>'
    out += f'<div class="a" style="left:{170 + n * (cs + 10) + 20}px;top:{cs / 2 - 22:.0f}px;font-size:36px;font-weight:700;color:{Z5};white-space:nowrap">{n} byte{"s" if n > 1 else ""} · {n * 8} bits</div>'
    return F.add(out + '</div>')

def code1(F, name, left, top, w, html_, size=64, h=150, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a term" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}"><div class="a" style="left:40px;top:0;height:{h}px;display:flex;align-items:center;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:{size}px;color:{CT["text"]}"><span style="white-space:pre">{html_}</span></div></div>')

def sp(t, c, i=None):
    return f'<span{f" id={chr(34)}{i}{chr(34)}" if i else ""} style="color:{CT[c]};border-radius:10px">{t}</span>'

# ---- F1 GANCHO · frascos de tamaños distintos
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'frascos', '58% 50%')
close_stage(F)
kicker(F, 'k', 'Módulo 00 · lección 2', extra='opacity:1')
title(F, 'h1', f'Variables<br>y <span style="color:{GR}">tipos</span>', top=210, size=124, extra='opacity:1')
note(F, 'n1', 'el tamaño no da igual', 96, 560, 'k', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('n1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'tamano') - .1, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 UNA VARIABLE = CAJA: nombre · tipo · valor
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', f'Una caja en la <span style="color:{GR}">memoria</span>', top=180, size=84)
jar(F, 'jar', 1260, 180, 'int', 'x', ('5',), 300, 420)
for k, (lab, w_) in enumerate([('nombre → x', 'nombre'), ('tipo → int', 'tipo'), ('valor → 5', 'valor')]):
    note(F, f'n{k}', lab, 96, 380 + k * 110, 'b', 40)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
F.ft('jar', {'y': 100, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'caja') - .1, .45, 'back.out(1.4)')
for k, (w_, part) in enumerate([('nombre', 'jar-lab'), ('tipo', 'jar-lid'), ('valor', 'jar-v0')]):
    t = cf(F, w_)
    F.ft(f'n{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .1, .3, 'back.out(2)')
    F.ft(part, {'scale': 1}, {'scale': 1.15}, t - .05, .15, 'power2.out'); F.to(part, {'scale': 1}, t + .12, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 EL TIPO DECIDE EL TAMAÑO · char 1 · int 4 · long 8
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'el tipo decide el tamaño de la caja')
for k, (n, lab) in enumerate([(1, 'char'), (4, 'int'), (8, 'long')]):
    bytes_row(F, f'r{k}', 96, 260 + k * 170, n, lab)
note(F, 'pc', 'en las máquinas de 64 bits de 42', 96, 790, 'z', 28)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, (n, w_) in enumerate([(1, 'char'), (4, 'int'), (8, 'long')]):
    t = cf(F, w_)
    F.ft(f'r{k}', {'opacity': 0}, {'opacity': 1}, t - .1, .2)
    for j in range(n): F.ft(f'r{k}-b{j}', {'scale': 0}, {'scale': 1}, t + j * .05, .25, 'back.out(2)')
F.ft('pc', {'opacity': 0}, {'opacity': 1}, cf(F, 'long') + .4, .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 DECLARAR y ASIGNAR · int x = 5; x = x + 3;
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 200, 900, sp('int', 'ty') + ' ' + sp('x', 'text') + sp(' = ', 'sub') + sp('5', 'num') + sp(';', 'sub'))
code1(F, 'c2', 96, 470, 900, sp('x', 'text', F.i('lhs')) + sp(' = ', 'sub') + sp('x + 3', 'text', F.i('rhs')) + sp(';', 'sub'))
note(F, 'd', 'declarar: reserva la caja', 96, 370, 'b', 32)
note(F, 'a', 'asignar: cambia lo de dentro', 96, 640, 'b', 32)
jar(F, 'jar', 1280, 180, 'int', 'x', ('5', '8'), 300, 420)
note(F, 'st', 'lee 5 → suma 3 → guarda 8', 1160, 720, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
td = cf(F, 'declarar')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, td - .1, .4, 'expo.out'); F.ft('d', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, td + .2, .3, 'back.out(2)')
F.ft('jar', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'reserva') - .1, .45, 'back.out(1.4)')
ta = cf(F, 'asignar')
F.ft('c2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta - .1, .4, 'expo.out'); F.ft('a', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, ta + .2, .3, 'back.out(2)')
tl_ = cf(F, 'lee')
F.ft('rhs', {'backgroundColor': 'rgba(137,180,250,0)'}, {'backgroundColor': 'rgba(137,180,250,.35)'}, tl_ - .05, .2)
F.ft('st', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl_, .3, 'back.out(2)')
tg = cf(F, 'guarda')
F.ft('lhs', {'backgroundColor': 'rgba(166,227,161,0)'}, {'backgroundColor': 'rgba(166,227,161,.35)'}, tg - .05, .2)
F.to('jar-v0', {'y': -60, 'opacity': 0}, tg, .25, 'power2.in'); F.ft('jar-v1', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, tg + .15, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 UN CHAR ES UN NÚMERO · 'A' = 65
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 200, 900, sp('char', 'ty') + ' ' + sp('c', 'text') + sp(' = ', 'sub') + sp("'A'", 'str', F.i('q')) + sp(';', 'sub'))
note(F, 'cs', "comillas simples = un carácter", 96, 380, 'b', 32)
F.add(f'<div id="{F.i("box")}" class="a card" style="left:1080px;top:200px;width:744px;height:420px;opacity:0"><div class="a lab" style="left:36px;top:30px;text-transform:none;font-family:JBM,monospace">char c · 1 byte</div>'
      f'<div class="a mono" style="left:36px;top:90px;font-size:150px;font-weight:800;color:{Z9}">\'A\'</div>'
      f'<div id="{F.i("eq")}" class="a mono" style="left:330px;top:90px;font-size:150px;font-weight:800;color:{GR};opacity:0">= 65</div>'
      f'<div id="{F.i("bin")}" class="a mono" style="left:36px;top:300px;font-size:52px;font-weight:700;color:{Z5};letter-spacing:.08em;opacity:0">0100 0001</div></div>')
note(F, 'as', 'su código ASCII', 1080, 660, 'g', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'char', 2) - .2, .4, 'expo.out')
F.ft('q', {'backgroundColor': 'rgba(166,227,161,0)'}, {'backgroundColor': 'rgba(166,227,161,.3)'}, cf(F, 'comillas') - .1, .2)
F.ft('cs', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'comillas') - .1, .3, 'back.out(2)')
F.ft('box', {'x': 120, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'numero') - .2, .4, 'expo.out')
t6 = cf(F, '65')
F.ft('eq', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t6 - .05, .3, 'back.out(2)')
F.ft('bin', {'opacity': 0}, {'opacity': 1}, t6 + .3, .3)
F.ft('as', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ascii') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PAUSA · ¿el int más grande? · 2.147.483.647 · overflow = comportamiento indefinido
F = Frame(6, 'app')
open_stage(F)
pcard(F, 'ph', 'rebosa', 1240, 170, 584, 420, '62% 50%', 'opacity:0')
close_stage(F)
pausa(F, 'pz', 96, 180, 'Pausa: ¿el int más grande?', 760)
F.add(f'<div id="{F.i("big")}" class="a card" style="left:96px;top:340px;width:1080px;height:230px;opacity:0"><div class="a lab" style="left:36px;top:30px">INT_MAX · 2³¹ − 1</div>'
      f'<div class="a mono" style="left:36px;top:86px;font-size:110px;font-weight:800;color:{Z9}">2147483647</div></div>')
F.add(f'<div id="{F.i("ov")}" class="a term" style="left:96px;top:620px;width:1080px;height:130px;opacity:0"><div class="a mono" style="left:36px;top:36px;font-size:48px;font-weight:700;white-space:pre;color:{CT["text"]}">'
      f'2147483647 <span style="color:{CT["sub"]}">+ 1 →</span> <span style="color:#F38BA8">overflow</span></div></div>')
note(F, 'ub', 'en C: comportamiento indefinido', 1240, 640, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
pausa_run(F, 'pz', cf(F, 'pausa') - .05, 1.6)
tn = cf(F, '2147483647')
F.ft('big', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tn - .1, .4, 'back.out(1.4)')
tp = cf(F, 'pasas')
F.ft('ov', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tp - .1, .4, 'expo.out')
F.ft('ph', {'x': 120, 'opacity': 0}, {'x': 0, 'opacity': 1}, tp - .2, .45, 'expo.out')
F.ft('ub', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'indefinido') - .1, .3, 'back.out(2)')
F.shake('ov', cf(F, 'negativo') - .1, 8, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 POR ESO, LONG · ft_itoa: -(-2147483648) no cabe en int
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'ejemplo · ft_itoa')
codeblock(F, 'cd', 96, 210, 1000, ['int  nb = INT_MIN;        // -2147483648', 'nb = -nb;                 // overflow: no cabe', '', 'long n = nb;              // 8 bytes', 'n = -n;                   // 2147483648 ✓'], 34, 'ft_itoa.c', 1.6,
          marks={1: ('-nb', 'neg'), 3: ('long', 'lg')})
F.add(f'<div id="{F.i("x")}" class="a disp" style="left:1180px;top:250px;font-size:120px;color:{RD};opacity:0">✕ int</div>')
F.add(f'<div id="{F.i("ok")}" class="a disp" style="left:1180px;top:470px;font-size:120px;color:{OKG};opacity:0">✓ long</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('cd', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ftitoa') - .3, .4, 'expo.out')
tc = cf(F, 'signo')
hl(F, 'cd', [0, 1], tc - .2)
F.ft('x', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'cabe') - .05, .3, 'back.out(2)')
tl_ = cf(F, 'long', 2)
unhl(F, 'cd', [0, 1], tl_ - .3); hl(F, 'cd', [3, 4], tl_ - .2)
F.ft('ok', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tl_, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 EN EL SUBJECT · el prototipo trae los tipos
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'en el subject · el prototipo ya te dice los tipos')
PROTOS = [('ft_strlen', sp('int', 'ty', F.i('t0')) + '  ' + sp('ft_strlen', 'fn') + sp('(', 'sub') + sp('char', 'ty') + ' ' + sp('*str', 'text') + sp(');', 'sub'), 'devuelve un int'),
          ('ft_swap', sp('void', 'ty') + ' ' + sp('ft_swap', 'fn') + sp('(', 'sub') + sp('int *a', 'ty', F.i('t1')) + sp(', ', 'sub') + sp('int *b', 'ty') + sp(');', 'sub'), 'recibe dos punteros a int'),
          ('ft_putstr', sp('void', 'ty') + ' ' + sp('ft_putstr', 'fn') + sp('(', 'sub') + sp('char *', 'ty', F.i('t2')) + sp('str', 'text') + sp(');', 'sub'), 'recibe un char *')]
for k, (nm, h_, lab) in enumerate(PROTOS):
    code1(F, f'p{k}', 96, 220 + k * 190, 1100, h_, 46, 130)
    note(F, f'n{k}', lab, 1250, 252 + k * 190, 'b', 32)
note(F, 'cp', 'cópialo tal cual', 1250, 800, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, w_ in enumerate(['ftstrlen', 'ftswap', 'ftputstr']):
    t = cf(F, w_)
    F.ft(f'p{k}', {'x': -60, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .2, .35, 'expo.out')
    F.ft(f't{k}', {'backgroundColor': 'rgba(249,226,175,0)'}, {'backgroundColor': 'rgba(249,226,175,.3)'}, t + .4, .2)
    F.ft(f'n{k}', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, t + .4, .3, 'back.out(2)')
F.ft('cp', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'copialo') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TRAMPA · sin inicializar = basura
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica', extra='opacity:0;color:#B91C1C')
code1(F, 'c1', 96, 230, 800, sp('int', 'ty') + ' ' + sp('i', 'text') + sp(';', 'sub') + sp('        // ¿?', 'ov'))
code1(F, 'c2', 96, 520, 800, sp('int', 'ty') + ' ' + sp('i', 'text') + sp(' = ', 'sub') + sp('0', 'num') + sp(';', 'sub') + sp('    // ✓', 'ov'))
jar(F, 'jar', 1260, 180, 'int', 'i', ('0', '-81', '32767', '?', '0'), 300, 420)
note(F, 'gb', 'vale lo que hubiera en esa memoria', 1020, 700, 'r', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'inicializar') - .3, .4, 'expo.out')
F.ft('jar', {'x': 160, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'inicializar') - .1, .4, 'expo.out')
F.set('jar-v0', {'opacity': 0}, F.t0)
tv = cf(F, 'vale', 2)
for k in (1, 2, 3):
    F.set(f'jar-v{k}', {'opacity': 1}, tv + (k - 1) * .35)
    if k < 3: F.set(f'jar-v{k}', {'opacity': 0}, tv + k * .35)
F.ft('gb', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'hubiera') - .1, .3, 'back.out(2)')
tz = cf(F, 'empieza')
F.ft('c2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tz - .1, .4, 'expo.out')
F.set('jar-v3', {'opacity': 0}, tz + .2); F.ft('jar-v4', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tz + .2, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 RESUMEN
F = Frame(10, 'app')
open_stage(F)
bgh(F, 'bg', 'frascos', '58% 50%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.97) 50%,rgba(250,250,250,.5) 66%,rgba(250,250,250,0) 80%)')
close_stage(F)
SUM = ['caja en memoria', 'nombre · tipo · valor', '= sobrescribe el valor', 'el tipo decide qué cabe (char 1 · int 4 · long 8)', 'inicializa antes de usar']
steps(F, 'sm', 96, 170, 1000, SUM, 38, 120)
F.add(f'<div id="{F.i("nx")}" class="a" style="left:96px;top:800px;height:80px;padding:0 30px;border-radius:22px;background:{Z9};color:#fff;font-size:32px;font-weight:700;line-height:80px;white-space:nowrap;opacity:0">siguiente lección · Decisiones y bucles →</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
for k, (w_, n_) in enumerate([('caja', 5), ('nombre', 1), ('valor', 1), ('tipo', 1), ('cabe', 1)]):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1 + (.5 if k == 2 else 0) + (.4 if k == 4 else 0), .3, 'back.out(1.6)')
F.ft('nx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'siguiente') - .1, .35, 'expo.out')
F.write()
