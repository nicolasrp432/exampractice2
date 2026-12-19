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


# ======================================================================== Exam Rank 02 · nivel 1 · ft_strlen (16:9) · personaje: El Alien Elástico (nevera)
SUBJ = ('Assignment name  : ft_strlen\nExpected files   : ft_strlen.c\nAllowed functions: [[al|(ninguna)]]\n------------------------------------------------------------\n\n'
        'Write a function that [[s1|returns the length of a string.]]\n\n'
        'Your function must be declared as follows:\n\n[[pr|int\tft_strlen(char *str);]]')
ST = 4 * 0 + 104   # paso de celda de cinta(cs=96, gap=8)

def counter(F, name, left, top, lab='i', extra='opacity:0'):
    """contador grande: valores apilados #name-v0..v5"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:300px;height:260px;{extra}">'
           f'<div class="a lab" style="left:34px;top:28px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{lab}</div>')
    for k in range(6):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a" style="left:0;top:76px;width:300px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:130px;line-height:150px;color:{GR if k else Z9};opacity:{1 if k == 0 else 0}">{k}</div>'
    return F.add(out + '</div>')

def count_to(F, name, k, t):
    F.to(f'{name}-v{k - 1}', {'opacity': 0}, t, .1); F.to(f'{name}-v{k}', {'opacity': 1, 'scale': 1.2}, t, .1); F.to(f'{name}-v{k}', {'scale': 1}, t + .1, .25, 'back.out(2)')

# ---- F1 GANCHO · el Alien Elástico
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'alien', '62% 50%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · ft_strlen', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">ft_<span style="color:{GR}">strlen</span></span>', top=200, size=118, w=1000, extra='opacity:1')
note(F, 'n0', 'El Alien Elástico · la nevera', 96, 360, 'z', 30, 'opacity:1')
cinta(F, 'c', 96, 500, 'hola', 96, 8, idx=False)
counter(F, 'ct', 640, 470, '+1 por celda')
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
ts = cf(F, 'estira')
F.ft('c', {'opacity': 0}, {'opacity': 1}, ts - .2, .3); pop(F, 'ct', ts)
tc = cf(F, 'celda')
for k in range(4): F.to(f'c-h{k}', {'opacity': 1}, tc + k * .3, .15); count_to(F, 'ct', k + 1, tc + k * .3)
tz = cf(F, 'congela')
F.to('c-x4', {'opacity': 1}, tz - .2, .2); F.shake('c-c4', tz, 6, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 SUBJECT
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 170, 1160, 520, 'subject · ft_strlen', SUBJ, 32)
note(F, 'n1', 'función: sin main', 1320, 260, 'b', 32)
note(F, 'n2', 'devuelve un int', 1320, 360, 'b', 32)
note(F, 'n3', 'recibe la dirección del 1.er char', 1320, 460, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
tf = cf(F, 'funcion'); slide(F, 'n1', tf)
td = cf(F, 'devuelve'); mark(F, 's1', td)
tp = cf(F, 'prototipo'); mark(F, 'pr', tp); slide(F, 'n2', tp + .3); slide(F, 'n3', tp + .9)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 LONGITUD = caracteres antes del '\0'
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 300, 'hola', 130, 12)
F.add(f'<div id="{F.i("br")}" class="a" data-layout-allow-overlap style="left:96px;top:250px;width:{4 * 142 - 12}px;height:26px;border:5px solid {GR};border-bottom:none;border-radius:14px 14px 0 0;opacity:0"></div>')
note(F, 'n4', 'longitud = 4', 96, 180, 'b', 36)
note(F, 'nz', "el '\\0' no se cuenta", 96 + 4 * 142 - 60, 520, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .3)
tc = cf(F, 'caracteres')
for k in range(4): F.to(f'c-h{k}', {'opacity': 1}, tc + k * .12, .15)
F.ft('br', {'scaleX': 0, 'opacity': 0}, {'scaleX': 1, 'opacity': 1}, tc + .5, .4, 'power2.out'); slide(F, 'n4', tc + .7)
tn = cf(F, 'cuenta'); F.to('c-x4', {'opacity': 1}, tn - .4, .2); slide(F, 'nz', tn - .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · ft_strlen("")
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 210, 900, sp('ft_strlen', 'fn') + sp('(', 'sub') + sp('""', 'str') + sp(')', 'sub') + sp('  →  ?', 'sub'), 64, 160)
pausa(F, 'pz', 1080, 240, 'Pausa: ¿qué devuelve?', 700)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'c1', F.t0 + .1)
tq = F.t0 + .25
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · 0
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 190, 900, sp('ft_strlen', 'fn') + sp('(', 'sub') + sp('""', 'str') + sp(')', 'sub') + sp('  →  ', 'sub') + sp('0', 'str'), 64, 160, 'opacity:1')
cinta(F, 'c', 96, 470, '', 130, 12, 's')
ptr(F, 'p', 96, 470 + 130 + 44, 130, 'i = 0')
note(F, 'nv', "str[0] ya es '\\0' → 0 vueltas", 360, 500, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
tp = cf(F, 'primer')
F.ft('c', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tp - .1, .35, 'expo.out'); F.ft('p', {'opacity': 0}, {'opacity': 1}, tp + .2, .3)
F.to('c-x0', {'opacity': 1}, tp + .5, .2)
slide(F, 'nv', cf(F, 'vuelta') - .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PLAN · esqueleto con huecos
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
steps(F, 'pl', 96, 170, 820, ['contador que empieza en 0', "avanza mientras str[i] != '\\0'", 'al final: return'], 34, 110)
codeblock(F, 'cd', 980, 170, 844, ['int\tft_strlen(char *str)', '{', '    int\ti;', '', '    i = ___;', '    while (________)', '        i++;', '    return (___);', '}'], 32, 'ft_strlen.c · esqueleto', 1.45)
blur_filter(F)
wipe_in(F, F.t0)
for k in range(3): F.set(f'pl-r{k}', {'opacity': 0}, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
tc = cf(F, 'contador'); F.ft('pl-r0', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, tc - .1, .3, 'back.out(1.6)'); hl(F, 'cd', [4], tc)
ta = cf(F, 'avanza'); F.ft('pl-r1', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, ta - .1, .3, 'back.out(1.6)'); unhl(F, 'cd', [4], ta); hl(F, 'cd', [5, 6], ta)
tf = cf(F, 'devuelve'); F.ft('pl-r2', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, tf - .1, .3, 'back.out(1.6)'); unhl(F, 'cd', [5, 6], tf); hl(F, 'cd', [7], tf)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 EL ÍNDICE ES LA RESPUESTA
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 260, 'hola', 130, 12)
ptr(F, 'p', 96, 260 + 130 + 44, 130, 'i')
counter(F, 'ct', 1000, 230, 'i')
note(F, 'nr', 'cuando el bucle para: i == longitud', 96, 620, 'g', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'opacity': 0}, {'opacity': 1}, F.t0 + .05, .3); F.ft('p', {'opacity': 0}, {'opacity': 1}, F.t0 + .2, .3); pop(F, 'ct', F.t0 + .2)
tr = cf(F, 'recorre')
for k in range(1, 5):
    F.to('p', {'x': k * 142}, tr + (k - 1) * .35, .25, 'power3.inOut'); count_to(F, 'ct', k, tr + (k - 1) * .35 + .1)
tp = cf(F, 'para'); F.to('c-x4', {'opacity': 1}, tp - .1, .2)
slide(F, 'nr', cf(F, 'exactamente') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas', extra='opacity:0;color:#B91C1C')
for k, (code_, why) in enumerate([('int i;          // sin = 0', 'empieza con basura'), ('return (i - 1);', '"hola" daría 3'), ('return (strlen(str));', 'Allowed functions: ninguna')]):
    code1(F, f't{k}', 96, 200 + k * 190, 980, sp(code_, 'text') + sp('   ✕', 'sub'), 40, 130)
    note(F, f'w{k}', why, 1140, 236 + k * 190, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, (w_, n) in enumerate([('inicializar', 1), ('devolver', 1), ('llamar', 1)]):
    t = cf(F, w_, n); pop(F, f't{k}', t - .1); slide(F, f'w{k}', t + .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'alien', '62% 50%', ['tu turno: son cuatro líneas', 'compáralas con la animación del ejercicio'], ['cuatro', 'animacion'], None, 130, 42)
