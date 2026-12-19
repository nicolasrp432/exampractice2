TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
TMAU = '#CBA6F7'            # malva Catppuccin (anotaciones sobre terminal)

def vbox(F, name, left, top, lab, vals, addr='', w=220, h=150, tone='v', dashed=False, extra='opacity:0'):
    """variable de memoria: nombre arriba, caja (#name-b) con valores apilados (#name-v{k}, el 0 visible), texto bajo la caja"""
    bg, bd, fg = {'v': ('#FFFFFF', Z2, Z9), 'a': (GR50, GR, GRD), 'k': (Z9, Z9, '#FFFFFF')}[tone]
    out = (f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h + (100 if addr else 56)}px;{extra}">'
           f'<div class="a mono" style="left:0;top:0;width:{w}px;text-align:center;font-size:34px;font-weight:700;color:{Z7};white-space:nowrap">{lab}</div>'
           f'<div id="{F.i(name + "-b")}" class="a" style="left:0;top:52px;width:{w}px;height:{h}px;border-radius:24px;background:{bg};border:3px {"dashed" if dashed else "solid"} {bd};box-shadow:0 2px 6px rgba(24,24,27,.06),0 22px 44px -26px rgba(24,24,27,.3)"></div>')
    for k, v in enumerate(vals):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a mono" style="left:0;top:{52 + h / 2 - 40:.0f}px;width:{w}px;text-align:center;font-size:72px;font-weight:800;line-height:80px;color:{fg};opacity:{1 if k == 0 else 0}">{v}</div>'
    if addr: out += f'<div class="a mono" style="left:0;top:{h + 62}px;width:{w}px;text-align:center;font-size:30px;font-weight:600;color:{Z5};white-space:nowrap">{addr}</div>'
    return F.add(out + '</div>')

def vset(F, name, old, new, t):
    F.to(f'{name}-v{old}', {'opacity': 0, 'y': 26}, t, .18, 'power2.in')
    F.ft(f'{name}-v{new}', {'opacity': 0, 'y': -30, 'scale': 1.3}, {'opacity': 1, 'y': 0, 'scale': 1}, t + .12, .3, 'back.out(2)')

def flash(F, name, t, col=None):
    col = col or GR
    F.to(f'{name}-b', {'borderColor': col, 'scale': 1.06}, t, .15)
    F.to(f'{name}-b', {'scale': 1}, t + .15, .3, 'back.out(2)')

def card(F, name, left, top, w, h, label, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a lab" style="left:30px;top:24px;text-transform:none;letter-spacing:0;font-family:JBM,monospace;color:{GR}">{label}</div></div>')

def harrow(F, name, x1, x2, y, col=None, extra='opacity:0'):
    """flecha horizontal de x1 a x2 (dibujable con #name-p stroke-dashoffset)"""
    col = col or GR
    L = abs(x1 - x2)
    hx = x2 + (22 if x2 < x1 else -22)
    return F.add(f'<svg id="{F.i(name)}" class="a" width="{VW}" height="{VH}" style="left:0;top:0;overflow:visible;{extra}">'
                 f'<path id="{F.i(name + "-p")}" d="M{x1} {y} L{hx} {y}" stroke="{col}" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="{L}" stroke-dashoffset="{L}"/>'
                 f'<path id="{F.i(name + "-h")}" d="M{hx} {y - 15} L{x2} {y} L{hx} {y + 15} Z" fill="{col}" opacity="0"/></svg>')

def draw(F, name, x1, x2, t, d=.45):
    L = abs(x1 - x2)
    F.set(name, {'opacity': 1}, t)
    F.ft(name + '-p', {'attr': {'stroke-dashoffset': L}}, {'attr': {'stroke-dashoffset': 0}}, t, d, 'power2.out')
    F.ft(name + '-h', {'opacity': 0}, {'opacity': 1}, t + d - .1, .12)

def cnote(F, name, left, top, txt, col=TMAU, size=34, extra='opacity:0'):
    """anotación sobre la terminal (Catppuccin)"""
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;white-space:pre;font-family:JBM,monospace;font-weight:600;font-size:{size}px;line-height:1.25;color:{col};{extra}">{html.escape(txt)}</div>')

def redbar(F, name, left, top, w, h, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:8px;background:rgba(243,139,168,.16);border-left:6px solid {TRED};{extra}"></div>')

def chip(F, name, num, txt, left, top, w=540, h=110, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:28px;background:#FFFFFF;border:2px solid {Z2};'
                 f'box-shadow:0 2px 6px rgba(24,24,27,.06),0 22px 44px -26px rgba(24,24,27,.3);{extra}">'
                 f'<div class="a" style="left:24px;top:{(h - 62) / 2:.0f}px;width:62px;height:62px;border-radius:18px;background:{GR};color:#fff;text-align:center;line-height:62px;font-weight:800;font-size:34px">{num}</div>'
                 f'<div class="a" style="left:108px;top:0;height:{h}px;line-height:{h}px;font-size:40px;font-weight:700;color:{Z9};white-space:nowrap">{txt}</div></div>')

def pop(F, name, t, dy=40):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .4, 'back.out(1.6)')

def slide(F, name, t, dx=-30):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .3, 'back.out(2)')

def lny(top, k, size, lh=1.5, hdr=68):
    """y absoluta de la línea k de un codeblock"""
    L = size * lh
    return top + hdr + k * L + (L - size * 1.25) / 2


# ======================================================================== Exam Rank 02 · nivel 1 · ft_swap (16:9) · personaje: El Sapo Mago (palacio: cocina, fregadero)
SUBJ = ('Assignment name  : ft_swap\nExpected files   : ft_swap.c\nAllowed functions:\n------------------------------------------------------------\n\n'
        'Write a function that [[d1|swaps the contents of two\nintegers]] [[d2|the adresses of which are passed as\nparameters.]]\n\n'
        'Your function must be declared as follows:\n\n[[d3|void\tft_swap(int *a, int *b);]]')
INTENTO = ['void ft_swap(int *a, int *b)', '{', '    *a = *b;', '    *b = *a;', '}']
CT_, CS_ = 200, 44          # codeblock del intento: top, font-size

# ---- F1 GANCHO · El Sapo Mago y los vasos
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'sapo', '72% 78%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · ft_swap', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">ft_<span style="color:{GR}">swap</span></span>', top=200, size=124, w=1000, extra='opacity:1')
note(F, 'n0', 'El Sapo Mago · el fregadero', 96, 370, 'z', 30, 'opacity:1')
note(F, 'c0', 'dos vasos', 96, 510, 'b', 36)
note(F, 'c1', '+ un vaso vacío', 410, 510, 'k', 36)
note(F, 'c2', 'intercambiar sin derramar', 96, 640, 'z', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
pop(F, 'c2', cf(F, 'intercambiar') - .1)
pop(F, 'c0', cf(F, 'vasos') - .2)
pop(F, 'c1', cf(F, 'tercer') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL SUBJECT · swaps the contents · the adresses · prototipo
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 150, 1180, 680, 'subject · ft_swap', SUBJ, 30)
note(F, 'n1', 'intercambia 2 int', 1340, 360, 'b', 32)
note(F, 'n2', 'recibe sus direcciones', 1340, 470, 'b', 32)
note(F, 'n3', 'no devuelve nada: void', 1340, 730, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
ti = cf(F, 'intercambia'); mark(F, 'd1', ti - .05); slide(F, 'n1', ti + .2)
td = cf(F, 'direcciones'); mark(F, 'd2', td - .05); slide(F, 'n2', td + .2)
tp = cf(F, 'prototipo'); mark(F, 'd3', tp)
slide(F, 'n3', cf(F, 'void'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 DIRECCIONES · a y b apuntan a x e y de main
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
card(F, 'mc', 96, 140, 560, 610, 'main')
card(F, 'sc', 1164, 140, 660, 610, 'ft_swap')
R1, R2 = 190, 450                   # filas (top de cada vbox); centro de caja = top + 52 + 75
vbox(F, 'x', 266, R1, 'int x', ['42'], '&amp;x = 1000')
vbox(F, 'y', 266, R2, 'int y', ['7'], '&amp;y = 1004')
vbox(F, 'a', 1384, R1, 'int *a', ['1000'], '', 240, 150, 'k')
vbox(F, 'b', 1384, R2, 'int *b', ['1004'], '', 240, 150, 'k')
harrow(F, 'ra', 1370, 500, R1 + 127)
harrow(F, 'rb', 1370, 500, R2 + 127)
F.add(f'<div id="{F.i("la")}" class="a mono" style="left:860px;top:{R1 + 50}px;width:120px;text-align:center;font-size:44px;font-weight:800;color:{GR};opacity:0">*a</div>')
F.add(f'<div id="{F.i("lb")}" class="a mono" style="left:860px;top:{R2 + 50}px;width:120px;text-align:center;font-size:44px;font-weight:800;color:{GR};opacity:0">*b</div>')
code1(F, 'call', 96, 790, 760, sp('ft_swap', 'fn') + sp('(', 'sub') + sp('&amp;x', 'text') + sp(', ', 'sub') + sp('&amp;y', 'text') + sp(');', 'sub'), 44, 96)
note(F, 'nw', 'trabajas con *a y *b', 1164, 804, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('mc', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
for n_ in ('x', 'y'): F.ft(n_, {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2, .35, 'back.out(1.6)')
td = cf(F, 'direcciones')
F.ft('call', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, td, .35, 'expo.out')
F.ft('sc', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, td + .3, .4, 'expo.out')
for n_ in ('a', 'b'): F.ft(n_, {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, td + .5, .35, 'back.out(1.6)')
tt = cf(F, 'tocar')
draw(F, 'ra', 1370, 500, tt); draw(F, 'rb', 1370, 500, tt + .25)
slide(F, 'nw', cf(F, 'trabajas') - .1)
ta = cf(F, 'a'); F.ft('la', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, ta - .05, .3, 'back.out(2)'); flash(F, 'x', ta)
tb = cf(F, 'b'); F.ft('lb', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tb - .05, .3, 'back.out(2)'); flash(F, 'y', tb)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · *a = *b; *b = *a; ¿qué pasa?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, CT_, 1000, INTENTO, CS_, 'ft_swap.c · intento', 1.5)
pausa(F, 'pz', 1180, CT_, 'Pausa: ¿qué pasa?', 600)
vbox(F, 'a', 1180, 380, '*a', ['42'], 'x de main', 240)
vbox(F, 'b', 1520, 380, '*b', ['7'], 'y de main', 240)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
for n_ in ('a', 'b'): F.ft(n_, {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .3, .35, 'back.out(1.6)')
tq = F.t0 + .15
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
hl(F, 'cd', [2], cf(F, 'a') - .1)
tl_ = cf(F, 'luego'); unhl(F, 'cd', [2], tl_); hl(F, 'cd', [3], tl_ + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · tras la línea 1 los dos valen 7; el 42 se pierde
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, CT_, 1000, INTENTO, CS_, 'ft_swap.c · intento', 1.5, 'opacity:1')
redbar(F, 'rx', 106, lny(CT_, 2, CS_) - 7, 980, 66)
cnote(F, 'c1', 96 + 470, lny(CT_, 2, CS_) + 2, '// *a: 42 → 7')
cnote(F, 'c2', 96 + 470, lny(CT_, 3, CS_) + 2, '// *b: 7 → 7')
vbox(F, 'a', 1180, 380, '*a', ['42', '7'], 'x de main', 240, extra='opacity:1')
vbox(F, 'b', 1520, 380, '*b', ['7', '7'], 'y de main', 240, extra='opacity:1')
note(F, 'n7', 'los dos acaban valiendo 7', 96, 680, 'z', 34)
note(F, 'nl', 'el 42 se perdió en la línea 1', 96, 790, 'r', 34)
F.add(f'<div id="{F.i("lost")}" class="a mono" style="left:1180px;top:680px;width:240px;text-align:center;font-size:64px;font-weight:800;color:{RD};text-decoration:line-through;opacity:0">42</div>')
blur_filter(F)
wipe_in(F, F.t0)
t1_ = cf(F, 'acaban') - .3
hl(F, 'cd', [2], t1_); vset(F, 'a', 0, 1, t1_ + .3); flash(F, 'a', t1_ + .3); slide(F, 'c1', t1_ + .2)
F.ft('lost', {'y': -120, 'opacity': 0}, {'y': 0, 'opacity': 1}, t1_ + .4, .45, 'power2.out')
t2_ = cf(F, 'valor')
unhl(F, 'cd', [2], t2_ - .2); hl(F, 'cd', [3], t2_ - .1); vset(F, 'b', 0, 1, t2_ + .2); flash(F, 'b', t2_ + .2); slide(F, 'c2', t2_)
F.ft('n7', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'b') - .1, .35, 'back.out(1.8)')
tp = cf(F, 'perdio')
unhl(F, 'cd', [3], tp - .3); F.ft('rx', {'opacity': 0}, {'opacity': 1}, tp - .2, .25)
F.to('c1', {'color': TRED}, tp - .2, .2)
F.ft('nl', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'valor', 2) - .1, .35, 'back.out(1.8)'); F.shake('lost', tp + .1, 8, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 EL TERCER VASO · int tmp entra entre *a y *b
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
vbox(F, 'a', 300, 220, '*a', ['42'], 'vaso A', 260, 170)
vbox(F, 't', 830, 220, 'int tmp', [''], 'vaso vacío', 260, 170, 'a', True)
vbox(F, 'b', 1360, 220, '*b', ['7'], 'vaso B', 260, 170)
code1(F, 'ct', 96, 620, 560, sp('int', 'ty') + ' ' + sp('tmp', 'text') + sp(';', 'sub'), 56, 120)
note(F, 'ng', 'guarda un valor antes de pisarlo', 760, 650, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('a', {'x': 260, 'opacity': 0}, {'x': 260, 'opacity': 1}, F.t0 + .05, .3)
F.ft('b', {'x': -260, 'opacity': 0}, {'x': -260, 'opacity': 1}, F.t0 + .05, .3)
tv = cf(F, 'tercer')
F.to('a', {'x': 0}, tv - .1, .5, 'power3.inOut'); F.to('b', {'x': 0}, tv - .1, .5, 'power3.inOut')
F.ft('t', {'y': 220, 'opacity': 0, 'scale': .8}, {'y': 0, 'opacity': 1, 'scale': 1}, tv + .2, .55, 'back.out(1.5)')
F.ft('ct', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'int') - .15, .35, 'expo.out'); flash(F, 't', cf(F, 'tmp'))
slide(F, 'ng', cf(F, 'guarda') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 EL PLAN · 3 movimientos + esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
for k, (lab, x) in enumerate([('guardar', 96), ('copiar encima', 676), ('recuperar', 1256)]):
    chip(F, f'p{k}', k + 1, lab, x, 140)
SK = ['void ft_swap(int *a, int *b)', '{', '    int tmp;', '', '    tmp = ____;', '    ____ = ____;', '    ____ = tmp;', '}']
codeblock(F, 'cd', 96, 300, 940, SK, 38, 'ft_swap.c · esqueleto', 1.5)
F.add(f'<div id="{F.i("tu")}" class="a card" style="left:1160px;top:420px;width:664px;height:230px;opacity:0"><div class="a lab" style="left:36px;top:32px;color:{GR}">el orden exacto</div>'
      f'<div class="a" style="left:36px;top:88px;width:600px;font-size:44px;font-weight:800;letter-spacing:-.02em;color:{Z9};line-height:1.2">tu turno: rellena los huecos</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'movimientos') - .2, .4, 'expo.out')
for k, (w_, ln) in enumerate([('guardar', 4), ('copiar', 5), ('recuperar', 6)]):
    t = cf(F, w_)
    pop(F, f'p{k}', t - .15)
    if k: unhl(F, 'cd', [ln - 1], t - .1)
    hl(F, 'cd', [ln], t - .05)
F.ft('tu', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'orden') - .1, .4, 'back.out(1.6)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · int *tmp sin inicializar · a = b sin asterisco
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
codeblock(F, 'c1', 96, 210, 820, ['int *tmp;    // ✕ puntero'], 40, 'trampa 1', 1.5)
redbar(F, 'r1', 106, lny(210, 0, 40) - 8, 800, 60)
note(F, 'n1', 'sin inicializar: apunta a basura', 96, 400, 'r', 30)
F.add(f'<div id="{F.i("sg")}" class="a term" style="left:96px;top:520px;width:820px;height:180px;opacity:0">'
      f'<div class="a" style="left:36px;top:34px;white-space:pre;font-family:JBM,monospace;font-weight:600;font-size:32px;color:{CT["text"]}"><span style="color:{CT["sub"]}">$&gt; </span>./test</div>'
      f'<div class="a" style="left:36px;top:98px;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:40px;color:{TRED}">Segmentation fault</div></div>')
note(F, 'ok', 'tmp es un int: int tmp;', 96, 750, 'g', 30)
codeblock(F, 'c2', 1004, 210, 820, ['a = b;       // ✕ sin *'], 40, 'trampa 2', 1.5)
redbar(F, 'r2', 1014, lny(210, 0, 40) - 8, 800, 60)
note(F, 'n2', 'solo cambia las copias locales', 1004, 400, 'r', 30)
card(F, 'mc', 1004, 520, 820, 300, 'main · después de ft_swap')
for k, (n_, v_, x_) in enumerate([('x', '42', 1100), ('y', '7', 1460)]):
    F.add(f'<div id="{F.i("m" + n_)}" class="a" style="left:{x_}px;top:600px;width:260px;height:150px;border-radius:24px;background:#FFFFFF;border:3px solid {Z2};opacity:0">'
          f'<div class="a mono" style="left:0;top:0;width:256px;height:144px;line-height:144px;text-align:center;font-size:52px;font-weight:800;color:{Z9};white-space:pre">{n_} = {v_}</div></div>')
note(F, 'nm', 'main no ve nada', 1004, 836, 'z', 28)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
tp = cf(F, 'puntero')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'declarar') - .1, .4, 'expo.out')
F.ft('r1', {'opacity': 0}, {'opacity': 1}, tp, .25); slide(F, 'n1', tp + .2)
ts = cf(F, 'tmp', 2)
F.ft('sg', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ts, .35, 'expo.out'); F.shake('sg', ts + .4, 8, 3)
slide(F, 'ok', ts + .6)
ti = cf(F, 'intercambiar')
F.ft('c2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, ti - .1, .4, 'expo.out')
F.ft('r2', {'opacity': 0}, {'opacity': 1}, cf(F, 'asterisco') - .1, .25)
tsn = cf(F, 'sin')
F.ft('mc', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tsn, .35, 'expo.out')
for n_ in ('mx', 'my'): F.ft(n_, {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tsn + .2, .3, 'back.out(1.6)')
tso = cf(F, 'solo')
slide(F, 'n2', tso - .2); slide(F, 'nm', tso + .15)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'sapo', '72% 78%', ['tu turno: escribe los tres movimientos', 'compáralos con la animación del ejercicio'], ['escribe', 'animacion'], None, 130, 44)
