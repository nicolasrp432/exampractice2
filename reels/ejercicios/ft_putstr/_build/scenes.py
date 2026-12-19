TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
TTEAL, TMAU = '#94E2D5', '#CBA6F7'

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


# ======================================================================== Exam Rank 02 · nivel 1 · ft_putstr (16:9) · personaje: La Tele que grita letras (palacio: cocina, ventana)
SUBJ = ('Assignment name  : ft_putstr\nExpected files   : ft_putstr.c\nAllowed functions: write\n------------------------------------------------------------\n\n'
        'Write a function that [[d1|displays a string on the standard\noutput.]]\n\n'
        'The pointer passed to the function contains the\n[[d2|address of the string\'s first character.]]\n\n'
        'Your function must be declared as follows:\n\n'
        '[[d3|void\tft_putstr(char *str);]]')

def card2(F, name, left, top, w, h, head_, sub_, code_, strike=False, extra='opacity:0'):
    """tarjeta blanca: título + subtítulo + línea de código (tachable: #name-st)"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
           f'<div class="a" style="left:40px;top:34px;font-size:42px;font-weight:800;letter-spacing:-.03em;color:{Z9};white-space:nowrap">{head_}</div>'
           f'<div class="a" style="left:40px;top:104px;font-size:32px;font-weight:500;color:{Z5};white-space:nowrap">{sub_}</div>'
           f'<div class="a" style="left:40px;top:{h - 110}px;height:72px;padding:0 22px;border-radius:16px;background:{Z1};border:2px solid {Z2};'
           f'font-family:JBM,monospace;font-weight:600;font-size:32px;line-height:68px;color:{Z9};white-space:pre">{html.escape(code_)}'
           + (f'<div id="{F.i(name + "-st")}" class="a" style="left:12px;top:32px;width:calc(100% - 24px);height:5px;border-radius:3px;background:{RD};transform-origin:0 50%"></div>' if strike else '')
           + '</div></div>')
    return F.add(out)

def cursor(F, name, left, top, size, t0, t1, col=None):
    F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;width:{size * .6:.0f}px;height:{size * 1.1:.0f}px;border-radius:4px;background:{col or CT["text"]};opacity:0"></div>')
    t = t0
    while t < t1 - .3:
        F.set(name, {'opacity': 1}, t); F.set(name, {'opacity': 0}, t + .45); t += .9

# ---- F1 GANCHO · La Tele que grita letras
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'tele', '50% 42%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · ft_putstr', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">ft_<span style="color:{GR}">putstr</span></span>', top=200, size=118, w=1000, extra='opacity:1')
note(F, 'n0', 'La Tele que grita letras', 96, 360, 'z', 30)
cinta(F, 'c', 96, 490, 'hola', 112, 10, nul=False, idx=False, extra='opacity:1')
note(F, 'n1', 'letra a letra · sin añadir nada', 96, 680, 'b', 34)
blur_filter(F)
for k in range(4): F.set(f'c-c{k}', {'opacity': 0}, 0)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
slide(F, 'n0', cf(F, 'tele') - .1)
tg = cf(F, 'grita', 2)
for k in range(4):
    F.ft(f'c-c{k}', {'scale': .3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tg + k * .28, .35, 'back.out(2.4)')
    F.to(f'c-h{k}', {'opacity': 1}, tg + k * .28, .12); F.to(f'c-h{k}', {'opacity': 0}, tg + k * .28 + .3, .2)
pop(F, 'n1', cf(F, 'sin') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL SUBJECT · displays a string · address of first char · prototipo
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 140, 1160, 740, 'subject · ft_putstr', SUBJ, 30)
note(F, 'n1', 'muestra → write en el fd 1', 1310, 300, 'b', 30)
note(F, 'n2', 'recibe char * → &str[0]', 1310, 420, 'b', 30)
note(F, 'n3', 'prototipo: void, un char *', 1310, 540, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
tm = cf(F, 'muestra'); mark(F, 'd1', tm); slide(F, 'n1', cf(F, 'salida'))
td = cf(F, 'direccion'); mark(F, 'd2', td - .05); slide(F, 'n2', td + .3)
tp = cf(F, 'prototipo'); mark(F, 'd3', tp); slide(F, 'n3', cf(F, 'void'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 FUNCIÓN, NO PROGRAMA · void
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c', 96, 170, 1100, sp('void', 'ty', F.i('pv')) + ' ' + sp('ft_putstr', 'fn') + sp('(', 'sub') + sp('char', 'ty') + ' ' + sp('*str', 'text') + sp(');', 'sub'), 60, 150)
card2(F, 'a', 96, 400, 840, 330, 'función, no programa', 'sin main ni argv: la llama otro código', 'int main(int argc, char **argv)', strike=True)
card2(F, 'b', 984, 400, 840, 330, f'<span style="font-family:JBM,monospace;color:{GR}">void</span>: no devuelve nada', 'se llama como una orden:', 'ft_putstr("hola");')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
pop(F, 'a', cf(F, 'funcion') - .1)
F.ft('a-st', {'scaleX': 0}, {'scaleX': 1}, cf(F, 'main') - .05, .35, 'power2.inOut')
tv = cf(F, 'void')
F.to('pv', {'backgroundColor': 'rgba(203,166,247,.28)'}, tv - .1, .2)
pop(F, 'b', tv - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · ft_putstr("hola"); ft_putstr("42"); ¿qué sale?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
pausa(F, 'pz', 96, 190, 'Pausa: ¿qué sale?', 640)
codeblock(F, 'cd', 96, 380, 900, ['ft_putstr("hola");', 'ft_putstr("42");'], 46, 'main.c · fragmento', 1.5)
termout(F, 't', 1060, 380, 764, 245, './a.out', [], 80, 30)
cursor(F, 'cu', 1100, 380 + 34 + 45 + 24 + 4, 80, F.t0 + .6, F.t1 - .3, TT)
blur_filter(F)
wipe_in(F, F.t0)
tq = F.t0 + .15
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
for k in range(2): F.set(f'cd-l{k}', {'opacity': 0}, F.t0)
F.ft('cd-l0', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'hola') - .15, .3, 'back.out(1.8)'); hl(F, 'cd', [0], cf(F, 'hola') - .1)
F.ft('cd-l1', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, '42') - .15, .3, 'back.out(1.8)'); unhl(F, 'cd', [0], cf(F, '42') - .1); hl(F, 'cd', [1], cf(F, '42') - .1)
F.ft('t', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'aparece') - .2, .35, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · hola42 pegado · el \n lo decide quien la llama
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
termout(F, 't', 96, 190, 980, 300, './a.out', list('hola42'), 120, 32)
fbox(F, 'l1', 96, 540, 470, 84, f'<span style="width:22px;height:22px;border-radius:6px;background:{TTEAL};display:inline-block;border:2px solid #5FB8AC"></span>' + mono('ft_putstr("hola");'), 'z', 30)
fbox(F, 'l2', 600, 540, 440, 84, f'<span style="width:22px;height:22px;border-radius:6px;background:{TMAU};display:inline-block;border:2px solid #A37FD6"></span>' + mono('ft_putstr("42");'), 'z', 30)
note(F, 'np', 'todo pegado: no añade "\\n"', 96, 680, 'z', 34)
codeblock(F, 'cd', 1160, 190, 560, ['ft_putstr("hola");', 'ft_putstr("\\n");'], 32, 'quien la llama', 1.5)
note(F, 'nd', 'el "\\n" lo decide quien la llama', 1160, 440, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
for k in range(6): F.set(f't-o{k}', {'color': TTEAL if k < 4 else TMAU}, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
typeout(F, 't', range(6), F.t0 + .3, .09)
slide(F, 'l1', F.t0 + .5); slide(F, 'l2', F.t0 + .8)
tpg = cf(F, 'pegado')
for k in range(6): F.ft(f't-o{k}', {'y': 0}, {'y': -16}, tpg - .1 + k * .04, .12, 'power2.out'); F.to(f't-o{k}', {'y': 0}, tpg + .05 + k * .04, .2, 'power2.in')
pop(F, 'np', cf(F, 'anade') - .2)
tdc = cf(F, 'decide')
F.ft('cd', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, tdc - .4, .35, 'expo.out'); hl(F, 'cd', [1], tdc + .2)
slide(F, 'nd', cf(F, 'llama') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PLAN · recorrer hasta '\0' · write(1, &str[i], 1)
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
CS = 110; ST = CS + 8
cinta(F, 'c', 96, 200, 'hola', CS, 8, 'char *str', extra='opacity:0')
ptr(F, 'p', 96, 200 + CS + 48, CS, 'i')
termout(F, 't', 1000, 170, 824, 250, './a.out', list('hola'), 80, 30)
code1(F, 'w', 96, 470, 920, sp('write', 'fn') + sp('(', 'sub') + sp('1', 'num', F.i('a1')) + sp(', ', 'sub') + sp('&amp;str[i]', 'text', F.i('a2')) + sp(', ', 'sub') + sp('1', 'num', F.i('a3')) + sp(');', 'sub'), 64, 150)
note(F, 'n1', 'fd 1 = salida estándar', 250, 650, 'b', 30)
note(F, 'n2', '&amp;str[i] = dirección del carácter', 420, 735, 'b', 30)
note(F, 'n3', '1 = un byte (un char)', 760, 820, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tr = cf(F, 'recorrer')
F.ft('p', {'opacity': 0}, {'opacity': 1}, tr - .1, .2)
for k in range(1, 5): F.to('p', {'x': k * ST}, tr + .1 + (k - 1) * .3, .25, 'power3.inOut')
F.to('c-x4', {'opacity': 1}, cf(F, '0') - .05, .2)
te = cf(F, 'escribir')
F.to('p', {'x': 0}, te - .1, .3, 'power3.inOut'); F.to('c-x4', {'opacity': 0}, te, .2)
F.ft('t', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, te - .1, .35, 'expo.out')
for k in range(4):
    tk = te + .3 + k * .32
    F.to('p', {'x': k * ST}, tk, .2, 'power3.inOut'); F.to(f'c-h{k}', {'opacity': 1}, tk + .1, .12); F.to(f'c-h{k}', {'opacity': 0}, tk + .32, .12)
    F.to(f't-o{k}', {'opacity': 1}, tk + .15, .06, 'none')
F.ft('w', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'write') - .2, .35, 'expo.out')
for a_, n_, w_ in [('a1', 'n1', '1'), ('a2', 'n2', 'direccion'), ('a3', 'n3', 'byte')]:
    tw = cf(F, w_) - (.25 if w_ == 'byte' else .05)
    F.to(a_, {'backgroundColor': 'rgba(203,166,247,.30)'}, tw, .2); pop(F, n_, tw, 24)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 HERRAMIENTA · recorrer un string · esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 1000, ['while (________)', '{', '    write(____, ____, ____);', '    i++;', '}'], 40, 'ft_putstr.c · esqueleto', 1.5)
note(F, 'h1', 'herramienta · recorrer un string', 1180, 210, 'b', 32)
note(F, 'h2', 'los huecos son tuyos', 1180, 330, 'k', 32)
cinta(F, 'c', 96, 650, 'hola', 80, 8, 'str', idx=False, extra='opacity:0')
ptr(F, 'p', 96, 650 + 80 + 8, 80, 'i')
blur_filter(F)
wipe_in(F, F.t0)
slide(F, 'h1', cf(F, 'herramienta') - .1)
tes = cf(F, 'esqueleto')
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tes - .2, .4, 'expo.out')
F.ft('c', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tes, .35, 'expo.out'); F.ft('p', {'opacity': 0}, {'opacity': 1}, tes + .1, .2)
tm = cf(F, 'mientras'); hl(F, 'cd', [0], tm - .1); F.to('c-h0', {'opacity': 1}, tm, .15)
tw = cf(F, 'write'); unhl(F, 'cd', [0], tw - .15); hl(F, 'cd', [2], tw - .15)
ti = cf(F, 'i'); unhl(F, 'cd', [2], ti - .1); hl(F, 'cd', [3], ti - .1)
for k in range(1, 5):
    tk = ti - .05 + (k - 1) * .16
    F.to('p', {'x': k * 88}, tk, .14, 'power3.inOut'); F.to(f'c-h{k - 1}', {'opacity': 0}, tk, .12)
    F.to(f'c-{"x" if k == 4 else "h"}{k}', {'opacity': 1}, tk + .02, .1)
slide(F, 'h2', ti + .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · "\n" extra · printf no permitido
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
termout(F, 'a1', 96, 210, 820, 220, './a.out | cat -e   # con "\\n" extra', list('hola$'), 64, 28)
termout(F, 'a2', 96, 470, 820, 220, './a.out | cat -e   # esperado', list('hola'), 64, 28)
note(F, 'na', 'un "\\n" de más al final → falla', 96, 730, 'r', 32)
card2(F, 'pf', 1000, 210, 824, 300, f'<span style="font-family:JBM,monospace;color:{RD}">printf</span>: no permitido', 'el subject solo deja usar write', 'printf("%s", str);', strike=True)
subcard(F, 'sb', 1000, 550, 824, 150, 'subject · ft_putstr', '[[aw|Allowed functions: write]]', 32)
note(F, 'nw', 'solo write', 1000, 740, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
ta = cf(F, 'anadir')
F.ft('a1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta - .2, .35, 'expo.out'); typeout(F, 'a1', range(5), ta + .1, .08)
tfi = cf(F, 'final'); redch(F, 'a1', 4, tfi - .1)
F.ft('a2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tfi, .35, 'expo.out'); typeout(F, 'a2', range(4), tfi + .25, .06)
slide(F, 'na', tfi + .3)
tpf = cf(F, 'printf')
pop(F, 'pf', tpf - .15)
tpe = cf(F, 'permitido')
F.ft('pf-st', {'scaleX': 0}, {'scaleX': 1}, tpe - .2, .35, 'power2.inOut')
F.ft('sb', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tpe - .1, .35, 'expo.out'); mark(F, 'aw', tpe + .3)
slide(F, 'nw', cf(F, 'solo') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'tele', '50% 42%', ['tu turno: escribe el bucle', 'compáralo con la animación del ejercicio'], ['escribe', 'animacion'], None, 130, 44)
