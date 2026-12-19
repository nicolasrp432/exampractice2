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


# ======================================================================== Exam Rank 02 · nivel 1 · rotone (16:9) · personaje: El Ratón Teletransportador (especiero)
SUBJ = ('Assignment name  : rotone\nExpected files   : rotone.c\nAllowed functions: write\n------------------------------------------------------------\n\n'
        'Write a program that takes a string and displays it, replacing\neach of its letters by [[s1|the next one in alphabetical order.]]\n\n'
        "[[s2|'z' becomes 'a' and 'Z' becomes 'A'.]] [[s3|Case remains unaffected.]]\n\n"
        'The output will be followed by a \\n.\n\nIf the number of arguments is not 1, the program displays \\n.')

def chip(F, name, txt, left, top, kind='z', size=40, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'r': (RD50, RD, '#B91C1C'), 'g': (OKG50, OKG, OKGD)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;height:{size * 2}px;padding:0 {size * .6:.0f}px;border-radius:{size * .5:.0f}px;background:{bg};border:3px solid {bd};'
                 f'font-family:JBM,monospace;font-weight:800;font-size:{size}px;line-height:{size * 2 - 6}px;color:{fg};white-space:nowrap;{extra}">{txt}</div>')

# ---- F1 GANCHO · el Ratón
F = Frame(1, 'app')
open_stage(F)
pcard(F, 'ph', 'raton', 1000, 150, 824, 600, '38% 60%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · rotone', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">rot<span style="color:{GR}">one</span></span>', top=200, size=124, w=820, extra='opacity:1')
note(F, 'n0', 'El Ratón Teletransportador', 96, 370, 'z', 30, 'opacity:1')
for k, (t, kind) in enumerate([("'a' → 'b'", 'b'), ("'h' → 'i'", 'b'), ("'z' → 'a'", 'g')]):
    chip(F, f'c{k}', t, 96, 480 + k * 110, kind, 38)
blur_filter(F)
F.ft('ph', {'x': 80, 'opacity': 0}, {'x': 0, 'opacity': 1}, 0, .6, 'expo.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
tp = cf(F, 'peldano')
for k in range(3): pop(F, f'c{k}', tp - .2 + k * .35)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 SUBJECT
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 150, 1180, 620, 'subject · rotone', SUBJ, 28)
note(F, 'n1', 'cada letra → la siguiente', 1330, 280, 'b', 30)
note(F, 'n2', "'z' y 'Z' dan la vuelta", 1330, 380, 'g', 30)
note(F, 'n3', 'mayúsculas siguen mayúsculas', 1330, 480, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
ts = cf(F, 'siguiente'); mark(F, 's1', ts - .2); slide(F, 'n1', ts)
tz = cf(F, 'pasa'); mark(F, 's2', tz - .2); slide(F, 'n2', tz + .4)
tm = cf(F, 'conservan'); mark(F, 's3', tm - .3); slide(F, 'n3', tm)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 rot_13 con desplazamiento 1 · +1
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 190, 820, sp('rot_13', 'fn') + sp('  →  ', 'sub') + sp('+13', 'num'), 60, 150)
code1(F, 'c2', 96, 380, 820, sp('rotone', 'fn') + sp('  →  ', 'sub') + sp('+1', 'num'), 60, 150)
cinta(F, 'in', 1000, 240, 'hola', 110, 10, 'c', nul=False, idx=False)
cinta(F, 'out', 1000, 470, 'ipmb', 110, 10, 'c + 1', nul=False, idx=False)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'c1', cf(F, 'rot13') - .1)
td = cf(F, 'desplazamiento'); pop(F, 'c2', td)
F.ft('in', {'opacity': 0}, {'opacity': 1}, cf(F, 'casi') - .1, .3)
tsu = cf(F, 'sumar')
F.ft('out', {'opacity': 0}, {'opacity': 1}, tsu - .1, .2)
for k in range(4): F.ft(f'out-c{k}', {'y': -40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tsu + k * .12, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · 'z' + 1
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 220, 860, sp("'z'", 'str') + sp(' + ', 'sub') + sp('1', 'num') + sp('  →  ?', 'sub'), 76, 170)
pausa(F, 'pz', 1060, 260, 'Pausa: ¿qué carácter?', 700)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'c1', F.t0 + .1)
tq = F.t0 + .25
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · '{' (123)
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 190, 860, sp("'z'", 'str') + sp(' + ', 'sub') + sp('1', 'num') + sp('  →  ', 'sub') + sp("'{'", 'ov'), 76, 170, 'opacity:1')
for k, (ch, n, kind) in enumerate([('x', '120', 'z'), ('y', '121', 'z'), ('z', '122', 'b'), ('{', '123', 'r')]):
    F.add(f'<div id="{F.i("t" + str(k))}" class="a card" style="left:{96 + k * 250}px;top:450px;width:220px;height:240px;opacity:0;{"border:3px solid " + RD + ";" if kind == "r" else ("border:3px solid " + GR + ";" if kind == "b" else "")}">'
          f'<div class="a" style="left:0;top:30px;width:220px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:96px;color:{RD if kind == "r" else Z9}">{ch}</div>'
          f'<div class="a" style="left:0;top:160px;width:220px;text-align:center;font-family:JBM,monospace;font-weight:700;font-size:40px;color:{Z5}">{n}</div></div>')
note(F, 'nl', '123 ya no es una letra', 1120, 540, 'r', 34)
blur_filter(F)
wipe_in(F, F.t0)
tl = cf(F, 'llave')
for k in range(4): pop(F, f't{k}', tl + .1 + k * .12)
F.shake('t3', cf(F, '123') + .1, 8, 3); slide(F, 'nl', cf(F, 'letra') - .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 CASOS APARTE
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
for k, (q, kind) in enumerate([("'z'  →  'a'", 'g'), ("'Z'  →  'A'", 'g'), ("otra letra  →  c + 1", 'b'), ("no es letra  →  igual", 'z')]):
    chip(F, f'o{k}', q, 96, 190 + k * 130, kind, 40)
termout(F, 't', 1000, 230, 824, 300, './rotone "AkjhZ zLKIJz , 23y " | cat -e', list('BlkiA aMLJKa , 23z $'), 52, 28)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'o0', cf(F, 'z') - .1); pop(F, 'o1', cf(F, 'mayuscula') - .1)
F.ft('t', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'aparte') - .2, .35, 'expo.out')
typeout(F, 't', range(20), cf(F, 'vuelven'), .05)
pop(F, 'o2', cf(F, 'demas') - .1); pop(F, 'o3', cf(F, 'igual') - .5)
for k in (15, 16, 17): F.to(f't-o{k}', {'backgroundColor': 'rgba(203,166,247,.25)'}, cf(F, 'igual') - .3, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 EL ORDEN · esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 1100, ["if (c == 'z')", '    c = ____;', "else if (c == 'Z')", '    c = ____;', 'else if (________)', '    c = ____;', 'write(1, &c, 1);'], 36, 'rotone.c · el orden', 1.5)
note(F, 'n1', "1º las excepciones: 'z' y 'Z'", 1260, 230, 'g', 32)
note(F, 'n2', '2º el resto de letras', 1260, 440, 'b', 32)
note(F, 'n3', 'los huecos son tuyos', 1260, 620, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tp = cf(F, 'primero'); hl(F, 'cd', [0, 1, 2, 3], tp); slide(F, 'n1', tp + .2)
td = cf(F, 'despues'); unhl(F, 'cd', [0, 1, 2, 3], td); hl(F, 'cd', [4, 5], td); slide(F, 'n2', td + .2)
slide(F, 'n3', cf(F, 'letras') - .4)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas', extra='opacity:0;color:#B91C1C')
for k, (lab, bad, ok) in enumerate([("olvidar 'Z'", "'Z' → '['", "'Z' → 'A'"), ("'Z' → minúscula", "'Z' → 'a'", "'Z' → 'A'"), ('tocar no-letras', "' ' → '!'", "' ' → ' '")]):
    F.add(f'<div id="{F.i("t" + str(k))}" class="a card" style="left:{96 + k * 590}px;top:230px;width:550px;height:400px;opacity:0;border:3px solid {RD}">'
          f'<div class="a lab" style="left:34px;top:30px;color:#B91C1C;text-transform:none;letter-spacing:0">{lab}</div>'
          f'<div class="a" style="left:34px;top:100px;font-size:28px;font-weight:600;color:{Z5}">sale</div>'
          f'<div class="a" style="left:34px;top:140px;font-family:JBM,monospace;font-weight:800;font-size:46px;color:#B91C1C;white-space:pre">{bad}</div>'
          f'<div class="a" style="left:34px;top:240px;font-size:28px;font-weight:600;color:{Z5}">esperado</div>'
          f'<div class="a" style="left:34px;top:280px;font-family:JBM,monospace;font-weight:800;font-size:46px;color:{OKGD};white-space:pre">{ok}</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, w_ in enumerate(['olvidar', 'convertirla', 'modificar']): pop(F, f't{k}', cf(F, w_) - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
open_stage(F)
pcard(F, 'ph', 'raton', 1000, 150, 824, 600, '38% 60%')
close_stage(F)
steps(F, 'sm', 96, 200, 860, ['tu turno: las condiciones, en orden', 'compáralas con la animación del ejercicio'], 40, 140)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('ph', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0, .5, 'expo.out')
for k, w_ in enumerate(['escribe', 'animacion']):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
F.write()
