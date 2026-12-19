TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
NUL = '\\0'

def cinta(F, name, left, top, cells, cs=96, gap=8, label='', idx=True, blank=(), bad=(), extra='opacity:0'):
    """celdas de memoria: texto #name-t{k} (oculto si k en blank), resalte acento #name-h{k}, resalte rojo #name-x{k}; bad = celdas de basura (rojo)"""
    if isinstance(cells, str): cells = list(cells)
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 50}px;{extra}">'
    if label: out += f'<div class="a lab" style="left:0;top:-46px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{label}</div>'
    for k, ch in enumerate(cells):
        nu, bd_ = ch == NUL, k in bad
        txt = html.escape(ch)
        fs = max(28, cs * (.34 if nu else .5))
        bg = RD50 if bd_ else (Z1 if (nu and k not in blank) else '#FFFFFF')
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:{bg};border:2px solid {RD200 if bd_ else Z2};box-shadow:0 2px 4px rgba(24,24,27,.05)">'
                f'<div id="{F.i(name + "-t" + str(k))}" class="a" style="left:0;top:0;width:{cs - 4}px;height:{cs - 4}px;text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:{500 if nu else 700};font-size:{fs:.0f}px;'
                f'color:{RD7 if bd_ else (Z5 if nu else Z9)};opacity:{0 if k in blank else 1}">{txt}</div></div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(124,58,237,.10);border:4px solid {GR};opacity:0"></div>'
                f'<div id="{F.i(name + "-x" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(220,38,38,.10);border:4px solid {RD};opacity:0"></div>')
        if idx: out += f'<div class="a mono" style="left:{k * st}px;top:{cs + 6}px;width:{cs}px;text-align:center;font-size:28px;color:{Z5}">{k}</div>'
    return F.add(out + '</div>')

def copy_cell(F, src, dst, k, t):
    """copia la celda k de src a dst: resalta el origen, aparece la letra en el destino"""
    F.to(f'{src}-h{k}', {'opacity': 1}, t, .12)
    F.ft(f'{dst}-t{k}', {'opacity': 0, 'y': -30}, {'opacity': 1, 'y': 0}, t + .06, .22, 'back.out(2)')
    F.ft(f'{dst}-h{k}', {'opacity': 0}, {'opacity': 1}, t + .06, .15)
    F.to(f'{src}-h{k}', {'opacity': 0}, t + .3, .2)

def fbox(F, name, left, top, w, h, html_, kind='z', size=32, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'k': (Z9, Z9, '#FFFFFF'), 'r': (RD50, RD, RD7)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:24px;background:{bg};border:3px solid {bd};'
                 f'box-shadow:0 2px 6px rgba(24,24,27,.06),0 22px 44px -26px rgba(24,24,27,.3);display:flex;align-items:center;gap:18px;padding:0 32px;font-size:{size}px;font-weight:700;color:{fg};white-space:nowrap;{extra}">{html_}</div>')

def ficha(F, name, left, top, w, h, big, cap, extra='opacity:0'):
    """ficha del man: término grande + explicación"""
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a" style="left:0;top:0;width:12px;height:{h}px;border-radius:28px 0 0 28px;background:{GR}"></div>'
                 f'<div class="a" style="left:44px;top:30px;white-space:pre;font-family:JBM,monospace;font-weight:800;font-size:64px;line-height:1.1;color:{GR}">{big}</div>'
                 f'<div class="a" style="left:44px;top:{h - 78}px;white-space:pre;font-size:34px;font-weight:600;color:{Z9}">{cap}</div></div>')

def tag(F, name, cx, top, w, txt, sub_, kind='b', extra='opacity:0'):
    """etiqueta centrada en cx: pastilla + texto pequeño debajo"""
    bg, fg, bd = {'b': (GR50, GRD, GR200), 'z': (Z1, Z7, Z3)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{cx - w / 2:.0f}px;top:{top}px;width:{w}px;height:120px;{extra}">'
                 f'<div class="a" style="left:0;top:0;width:{w}px;height:64px;border-radius:999px;background:{bg};border:2px solid {bd};color:{fg};text-align:center;line-height:60px;font-size:32px;font-weight:800;white-space:pre;font-family:JBM,monospace">{txt}</div>'
                 f'<div class="a" style="left:0;top:76px;width:{w}px;text-align:center;font-size:28px;font-weight:500;color:{Z5};white-space:nowrap">{sub_}</div></div>')

def strike(F, name, left, top, w, col=None, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:8px;border-radius:4px;background:{col or RD};transform-origin:0 50%;{extra}"></div>')

def strike_run(F, name, t):
    F.ft(name, {'scaleX': 0, 'opacity': 1}, {'scaleX': 1, 'opacity': 1}, t, .3, 'power3.out')

def mono(t, col=None):
    return f'<span style="font-family:JBM,monospace;{f"color:{col};" if col else ""}">{html.escape(t)}</span>'

def pop(F, name, t, dy=40):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .4, 'back.out(1.6)')

def slide(F, name, t, dx=-30):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .3, 'back.out(2)')


# ======================================================================== Exam Rank 02 · nivel 1 · ft_strcpy (16:9) · personaje: La Fotocopiadora de recetas
PROTO = 'char *ft_strcpy(char *s1, char *s2);'
SUBJ = ('Assignment name  : ft_strcpy\nExpected files   : ft_strcpy.c\nAllowed functions:\n--------------------------------------------------------\n\n'
        '[[d0|Reproduce the behavior of the function strcpy]] [[d1|(man strcpy)]].\n\n'
        'Your function must be declared as follows:\n\n'
        '[[d2|char    *ft_strcpy(char *s1, char *s2);]]')
MANTXT = ('The strcpy() function copies the string pointed to by src,\n[[m1|including the terminating null byte (\'\\0\')]], to the buffer\npointed to by dest.\n\n'
       '[[m2|The strcpy() and strncpy() functions return a pointer to the\ndestination string dest.]]')

# ---- F1 GANCHO · La Fotocopiadora de recetas
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'fotocopiadora', '50% 62%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · ft_strcpy', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">ft_<span style="color:{GR}">strcpy</span></span>', top=196, size=118, w=1000, extra='opacity:1')
note(F, 'n0', 'La Fotocopiadora de recetas', 96, 350, 'z', 30, 'opacity:1')
cinta(F, 'o', 96, 520, list('flan') + [NUL], 80, 10, 'original')
cinta(F, 'cp', 96, 690, list('flan') + [NUL], 80, 10, 'copia', blank=range(5))
note(F, 'nl', 'original → copia, letra a letra', 96, 830, 'b', 30)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
pop(F, 'o', cf(F, 'original') - .15)
pop(F, 'cp', cf(F, 'blanco') - .15)
tl_ = cf(F, 'letra') - .3
for k in range(5): copy_cell(F, 'o', 'cp', k, tl_ + k * .18)
slide(F, 'nl', tl_ + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL SUBJECT · reproduce strcpy · manda el man · prototipo
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 150, 1150, 600, 'subject · ft_strcpy', SUBJ, 30)
note(F, 'n1', 'solo una línea de enunciado', 1300, 330, 'z', 30)
note(F, 'n2', 'manda el man', 1300, 430, 'k', 36)
note(F, 'n3', 'prototipo: cópialo tal cual', 1300, 640, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
tr = cf(F, 'reproduce'); mark(F, 'd0', tr); slide(F, 'n1', tr + .2)
tm = cf(F, 'man'); mark(F, 'd1', tm - .1); pop(F, 'n2', tm)
tp = cf(F, 'prototipo'); mark(F, 'd2', tp); slide(F, 'n3', tp + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 PRIMERA TRAMPA · s1 = destino, s2 = origen
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
CW, X0 = 36, 96 + 40                          # code1 a 60 px: 0.6 × 60 por carácter
cx1 = X0 + (PROTO.index('s1') + 1) * CW; cx2 = X0 + (PROTO.index('s2') + 1) * CW
kicker(F, 'k', 'primera trampa · el orden', extra='opacity:0;color:#B91C1C')
code1(F, 'pr', 96, 200, 1540, sp('char', 'ty') + ' ' + sp('*', 'sub') + sp('ft_strcpy', 'fn') + sp('(', 'sub') + sp('char', 'ty') + ' ' + sp('*', 'sub')
      + sp('s1', 'text', F.i('s1')) + sp(', ', 'sub') + sp('char', 'ty') + ' ' + sp('*', 'sub') + sp('s2', 'text', F.i('s2')) + sp(');', 'sub'), 60, 150)
tag(F, 'td', cx1, 390, 340, 's1 · DESTINO', 'el papel en blanco', 'b')
tag(F, 'to', cx2, 390, 340, 's2 · ORIGEN', 'el original', 'z')
L_ = 620
F.add(f'<svg id="{F.i("ar")}" class="a" width="1920" height="1080" style="left:0;top:0;overflow:visible;opacity:0">'
      f'<path id="{F.i("arp")}" d="M{cx2} 530 C{cx2} 690, {cx1} 690, {cx1} 545" stroke="{GR}" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="{L_}" stroke-dashoffset="{L_}"/>'
      f'<path id="{F.i("arh")}" d="M{cx1 - 16} 556 L{cx1} 530 L{cx1 + 16} 556 Z" fill="{GR}" opacity="0"/></svg>')
fbox(F, 'cp', (cx1 + cx2) // 2 - 290, 700, 580, 110, f'<span style="white-space:pre">se copia {mono("s2", Z5)} dentro de {mono("s1", GR)}</span>', 'z', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('pr', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'trampa') - .1, .3, 'expo.out')
ts1 = cf(F, 's1'); F.to('s1', {'backgroundColor': 'rgba(203,166,247,.30)', 'color': '#CBA6F7'}, ts1 - .1, .2)
pop(F, 'td', cf(F, 'destino') - .1)
ts2 = cf(F, 's2'); F.to('s2', {'backgroundColor': 'rgba(205,214,244,.18)'}, ts2 - .1, .2)
pop(F, 'to', cf(F, 'origen') - .1)
tc = cf(F, 'copia')
F.set('ar', {'opacity': 1}, tc - .1)
F.to('arp', {'attr': {'stroke-dashoffset': 0}}, tc - .1, .6, 'power2.inOut')
F.to('arh', {'attr': {'opacity': 1}}, tc + .45, .15)
pop(F, 'cp', cf(F, 'dentro') - .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 EL MAN · copia el '\0' y devuelve s1
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'man', 96, 140, 1728, 390, 'man 3 strcpy  ·  dest = s1, src = s2', MANTXT, 30)
ficha(F, 'f1', 96, 580, 840, 260, "'\\0'", "copia también el '\\0' final")
ficha(F, 'f2', 984, 580, 840, 260, 's1', 'devuelve s1 (el destino)')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('man', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
t0_ = cf(F, '0'); mark(F, 'm1', t0_ - .3); pop(F, 'f1', t0_ - .1)
td_ = cf(F, 'devuelve'); mark(F, 'm2', td_ - .1); pop(F, 'f2', td_ + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 PAUSA · s2 = "hola": ¿cuántos bytes escribe en s1?
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
pausa(F, 'pz', 96, 200, 'Pausa: ¿cuántos bytes escribe en s1?', 880)
cinta(F, 's2', 96, 480, list('hola') + [NUL], 96, 8, 's2 = "hola"')
cinta(F, 's1', 760, 480, ['?'] * 8, 96, 8, 's1 (destino)', blank=range(8))
blur_filter(F)
wipe_in(F, F.t0)
tq = F.t0 + .15
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
pop(F, 's2', cf(F, 's2') - .15)
pop(F, 's1', cf(F, 'escribe') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 RESPUESTA · 5 bytes: h o l a '\0'
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
cinta(F, 's2', 96, 250, list('hola') + [NUL], 96, 8, 's2 = "hola"', extra='opacity:1')
cinta(F, 's1', 96, 480, list('hola') + [NUL] + [''] * 3, 96, 8, 's1 (destino)', blank=range(8), extra='opacity:1')
F.add(f'<div id="{F.i("res")}" class="a card" data-layout-allow-overlap style="left:1000px;top:230px;width:720px;height:290px;opacity:0">'
      f'<div class="a disp" style="left:44px;top:36px;font-size:130px;color:{GR}">5 bytes</div>'
      f'<div class="a" style="left:48px;top:200px;white-space:pre;font-size:36px;font-weight:600;color:{Z7}">4 letras + <span style="font-family:JBM,monospace;color:{GR}">\'\\0\'</span></div></div>')
note(F, 'nv', "sin el '\\0', s1 no es un string válido", 96, 680, 'a', 32)
blur_filter(F)
wipe_in(F, F.t0)
t5 = cf(F, '5')
for k in range(4): copy_cell(F, 's2', 's1', k, F.t0 + .25 + k * .3)
tz = cf(F, '0')
copy_cell(F, 's2', 's1', 4, tz - .15)
F.to('s1-h4', {'backgroundColor': 'rgba(124,58,237,.22)', 'scale': 1.08}, tz + .1, .25, 'back.out(2)')
F.ft('res', {'scale': .85, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t5 - .05, .4, 'back.out(1.7)')
slide(F, 'nv', cf(F, 'string') - .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 PLAN · 3 pasos + esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
steps(F, 'pl', 96, 180, 820, ['recorrer s2 copiando cada carácter en la misma posición de s1', "al salir del bucle: escribir el '\\0'", 'devolver s1'], 34, 130)
codeblock(F, 'cd', 980, 150, 844, ['char *ft_strcpy(char *s1, char *s2)', '{', '    int i;', '', '    i = 0;', '    while (________)', '    {', '        s1[i] = ____;', '        i++;', '    }',
                                   "    ________ = '\\0';", '    return (____);', '}'], 30, 'ft_strcpy.c · esqueleto', 1.4)
note(F, 'nh', 'los huecos son tuyos', 96, 620, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
for k, w_ in enumerate(['recorrer', 'escribir', 'devolver']):
    t_ = cf(F, w_)
    F.ft(f'pl-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t_ - .1, .3, 'back.out(1.6)')
    prev = [[], [5, 6, 7, 8, 9], [10]][k]
    if prev: unhl(F, 'cd', prev, t_ - .1)
    hl(F, 'cd', [[5, 6, 7, 8, 9], [10], [11]][k], t_ - .1)
slide(F, 'nh', cf(F, 'devolver') + .5)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · sin '\0' · return (s2) · orden cambiado
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
cinta(F, 'g', 96, 250, list('hola???'), 80, 10, "s1 sin '\\0'", bad=(4, 5, 6))
note(F, 'na', "el bucle para antes del '\\0': basura", 760, 258, 'r', 30)
code1(F, 'rb', 96, 430, 520, sp('return', 'kw') + ' ' + sp('(', 'sub') + sp('s2', 'text') + sp(');', 'sub'), 52, 120)
strike(F, 'rbx', 120, 486, 470)
note(F, 'nb', 'devuelve s1, el destino', 680, 460, 'g', 30)
fbox(F, 'or', 96, 620, 640, 120, f'<span style="white-space:pre;font-family:JBM,monospace;color:{Z9}">ft_strcpy(<span style="color:{RD}">origen</span>, <span style="color:{RD}">destino</span>)</span>', 'r', 32)
strike(F, 'orx', 116, 676, 590)
note(F, 'nc', 'el orden es (destino, origen)', 780, 650, 'g', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
tg = cf(F, 'olvidar')
pop(F, 'g', tg - .1)
for k in (4, 5, 6): F.to(f'g-x{k}', {'opacity': 1}, cf(F, '0') + .1 + (k - 4) * .12, .15)
slide(F, 'na', cf(F, 'copiarla') - .4)
tr = cf(F, 'devolver')
pop(F, 'rb', tr - .1); strike_run(F, 'rbx', cf(F, 's2') + .1); slide(F, 'nb', cf(F, 's1') - .1)
tc = cf(F, 'cambiar')
pop(F, 'or', tc - .2); strike_run(F, 'orx', cf(F, 'parametros') - .2); slide(F, 'nc', cf(F, 'parametros') + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'fotocopiadora', '50% 62%', ['tu turno: escribe el bucle y la línea que falta', 'compáralo con la animación del ejercicio'], ['escribe', 'animacion'], None, 140, 42)
