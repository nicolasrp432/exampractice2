# ======================================================================== Fundamentos 02 · 4 · Ventana deslizante y banderas (16:9)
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
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(37,99,235,.10);border:4px solid {GR};opacity:0"></div>'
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

# ---- F1 GANCHO
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'bandera', '50% 30%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.96) 32%,rgba(250,250,250,.55) 46%,rgba(250,250,250,0) 58%)')
close_stage(F)
kicker(F, 'k', 'Módulo 02 · lección 4', extra='opacity:1')
title(F, 'h1', f'Ventana deslizante<br>y <span style="color:{GR}">banderas</span>', top=210, w=1000, size=100, extra='opacity:1')
note(F, 'n0', 'el carácter actual no basta', 96, 480, 'z', 32)
note(F, 'n1', 'recuerda algo de lo que ya pasó', 96, 572, 'k', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('n0', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'caracter') - .1, .35, 'back.out(1.8)')
F.ft('n1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'recordar') - .1, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 LA BANDERA · int flag 0 → 1 → 0
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
jar(F, 'fl', 180, 230, 'int', 'flag', ('0', '1', '0'), 300, 380)
code1(F, 'c1', 640, 200, 620, sp('int', 'ty') + ' ' + sp('flag', 'text') + sp(' = ', 'sub') + sp('0', 'num') + sp(';', 'sub'), 56, 130)
note(F, 'n1', '0 = bajada  ·  1 = levantada', 640, 380, 'b', 34)
cinta(F, 'tp', 640, 560, 'hola mundo', 80, 8, 'una sola pasada', idx=False)
ptr(F, 'pt', 640, 650, 80, 'i')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('fl', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'bandera') - .15, .45, 'back.out(1.4)')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'variable') - .1, .4, 'expo.out')
t0_, t1_ = cf(F, '0'), cf(F, '1')
F.ft('n1', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, t0_ - .1, .3, 'back.out(2)')
F.to('fl-v0', {'opacity': 0, 'y': -40}, t1_ - .05, .2); F.ft('fl-v1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, t1_, .3, 'back.out(2)')
F.to('fl-lid', {'backgroundColor': GRD}, t1_, .2)
tr = cf(F, 'recorres')
F.ft('tp', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr - .3, .35, 'expo.out'); F.ft('pt', {'opacity': 0}, {'opacity': 1}, tr - .1, .2)
tv = cf(F, 'vez')
for k in range(1, 11): F.to('pt', {'x': k * 88}, tr + (tv - tr) * (k - 1) / 10, (tv - tr) / 10, 'power2.inOut')
F.to('fl-v1', {'opacity': 0, 'y': -40}, tv + .1, .2); F.ft('fl-v2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tv + .15, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 SUBJECT REAL · epur_str
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
SUBJ = ('Assignment name  : epur_str\nExpected files   : epur_str.c\nAllowed functions: write\n' + '-' * 80 + '\n\n'
        'Write a program that takes a string, and displays this string with [[m1|exactly one\nspace between words]], with [[m2|no spaces or tabs either at the beginning or the end]],\n'
        'followed by a \\n.\n\n$> ./epur_str " this        time it      will     be    more complex  . " | cat -e\n[[m3|this time it will be more complex .$]]')
subcard(F, 'sc', 96, 160, 1728, 620, 'subject real · epur_str', SUBJ, 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sc', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'epurstr') - .2, .45, 'expo.out')
mark(F, 'm1', cf(F, 'exactamente'))
mark(F, 'm2', cf(F, 'sin'))
mark(F, 'm3', cf(F, 'final') - .1, 'rgba(187,247,208,1)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 SALIDA INGENUA · cada espacio en cuanto lo ves
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'cn', 96, 170, 1420, sp('if', 'kw') + sp(' (', 'sub') + sp('s[i]', 'text') + sp(' == ', 'sub') + sp("' '", 'str') + sp(') ', 'sub') + sp('write', 'fn') + sp('(', 'sub')
      + sp('1', 'num') + sp(', ', 'sub') + sp('" "', 'str') + sp(', ', 'sub') + sp('1', 'num') + sp(');', 'sub') + sp('  // en cuanto lo ves', 'ov'), 38, 110)
NAIVE = list('hola··mundo·$')
termout(F, 'tm', 96, 330, 1360, 290, './epur_str "hola  mundo " | cat -e', NAIVE, 72, 34)
note(F, 'nd', 'los dobles', 250, 660, 'r', 32)
note(F, 'nf', 'el del final', 560, 660, 'r', 32)
note(F, 'fx', '✕ fallas', 1540, 410, 'r', 40)
blur_filter(F)
wipe_in(F, F.t0)
te = cf(F, 'escribes')
F.ft('cn', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, te - .1, .35, 'expo.out')
F.ft('tm', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'espacio') - .1, .4, 'expo.out')
typeout(F, 'tm', range(len(NAIVE)), cf(F, 'cuanto'), .07)
slide(F, 'fx', cf(F, 'fallas') - .1); F.shake('fx', cf(F, 'fallas') + .25, 8, 3)
td = cf(F, 'dobles'); redch(F, 'tm', 4, td - .1); redch(F, 'tm', 5, td - .1); F.ft('nd', {'y': -20, 'opacity': 0}, {'y': 0, 'opacity': 1}, td, .3, 'back.out(2)')
tf = cf(F, 'final'); redch(F, 'tm', 11, tf - .15); F.ft('nf', {'y': -20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tf - .05, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 APLAZAR · al ver ␣ sube la bandera y no se escribe nada
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'aplazar la decisión')
cinta(F, 'tp', 96, 250, 'hola  mundo ', 88, 8, '', idx=True)
ptr(F, 'pt', 96, 384, 88, 'i')
flagbox(F, 'fb', 1440, 220)
code1(F, 'cf', 1440, 470, 340, sp('flag', 'text') + sp(' = ', 'sub') + sp('1', 'num') + sp(';', 'sub'), 44, 110)
outbar(F, 'ob', 96, 580, 900, list('hola'), 54)
F.add(f'<div id="{F.i("cur")}" class="a" style="left:{96 + 30 + 54 * .6 * 7:.0f}px;top:604px;width:30px;height:62px;border-radius:4px;background:{TT};opacity:0"></div>')
note(F, 'nn', 'no escribes nada', 1040, 600, 'b', 36)
note(F, 'nt', "' '  o  '\\t'", 1040, 140, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('tp', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .35, 'expo.out')
F.ft('pt', {'opacity': 0}, {'opacity': 1}, F.t0 + .3, .2)
F.ft('ob', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2, .35, 'expo.out')
F.ft('fb', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .3, .35, 'expo.out')
ta = F.t0 + .5
for k in range(4):
    F.to('pt', {'x': k * 96}, ta + k * .3, .2, 'power3.inOut')
    F.to(f'ob-o{k}', {'opacity': 1}, ta + k * .3 + .12, .06, 'none')
F.ft('cur', {'opacity': 0}, {'opacity': 1}, ta + 1.3, .1)
for j in range(8): F.to('cur', {'opacity': 0 if j % 2 == 0 else 1}, ta + 1.8 + j * .5, .05, 'none')
ts = cf(F, 'espacio')
F.to('pt', {'x': 4 * 96}, ts - .1, .25, 'power3.inOut'); F.ft('tp-h4', {'opacity': 0}, {'opacity': 1}, ts, .2)
slide(F, 'nt', cf(F, 'tabulacion') - .1)
tn = cf(F, 'nada')
F.ft('nn', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tn - .3, .3, 'back.out(2)'); F.shake('ob', tn, 6, 3)
tl_ = cf(F, 'levantas')
flag_set(F, 'fb', 1, tl_)
F.to('fb', {'borderColor': GR}, tl_, .2)
F.ft('cf', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'flag') - .1, .35, 'back.out(1.6)')
F.to('tp-h4', {'opacity': 0}, cf(F, 'flag') + .1, .2)
F.to('pt', {'x': 5 * 96}, cf(F, 'flag') + .2, .25, 'power3.inOut'); F.ft('tp-h5', {'opacity': 0}, {'opacity': 1}, cf(F, 'flag') + .3, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 AL VER UNA LETRA · consultar, espacio, bajar, letra
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
BX = [('b1', 'llega una letra', 'z'), ('b2', '¿flag == 1 y ya escribí algo?', 'b'), ('b3', f'sí → escribe {mono(chr(34) + " " + chr(34))} (un solo espacio)', 'z'),
      ('b4', f'{mono("flag = 0")} (la bajas)', 'z'), ('b5', 'escribe la letra', 'k')]
for k, (nm, tx, kd) in enumerate(BX):
    fbox(F, nm, 96, 166 + k * 136, 800, 96, tx, kd, 32)
    if k: arrow(F, f'a{k}', 156, 166 + k * 136 - 36, 156, 166 + k * 136 - 4, GR, 5)
flagbox(F, 'fb', 1000, 166, v=1)
code1(F, 'sk', 1000, 440, 824, sp('if', 'kw') + sp(' (', 'sub') + sp('____', 'num') + sp(') ', 'sub') + sp('write', 'fn') + sp('(', 'sub') + sp('1', 'num') + sp(', ', 'sub')
      + sp('" "', 'str') + sp(', ', 'sub') + sp('1', 'num') + sp(');', 'sub'), 36, 120)
note(F, 'tu', 'el hueco lo completas tú', 1000, 600, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('fb', {'opacity': 0}, {'opacity': 1}, F.t0 + .1, .3)
pop(F, 'b1', cf(F, 'letra') - .15)
tm = cf(F, 'miras')
F.ft('a1', {'opacity': 0}, {'opacity': 1}, tm - .1, .2); pop(F, 'b2', tm - .05)
F.to('fb', {'borderColor': GR}, cf(F, 'bandera') - .05, .2); F.to('fb', {'scale': 1.05}, cf(F, 'bandera'), .15); F.to('fb', {'scale': 1}, cf(F, 'bandera') + .15, .3, 'back.out(2)')
te = cf(F, 'espacio')
F.ft('a2', {'opacity': 0}, {'opacity': 1}, te - .4, .2); pop(F, 'b3', te - .3)
F.ft('sk', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, te - .2, .35, 'expo.out')
F.ft('tu', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, te + .5, .3, 'back.out(2)')
tb = cf(F, 'bajas')
F.ft('a3', {'opacity': 0}, {'opacity': 1}, tb - .3, .2); pop(F, 'b4', tb - .2)
flag_set(F, 'fb', 0, tb); F.to('fb', {'borderColor': Z2}, tb, .2)
tl2 = cf(F, 'letra', 2)
F.ft('a4', {'opacity': 0}, {'opacity': 1}, tl2 - .4, .2); pop(F, 'b5', tl2 - .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 PAUSA · "␣␣hi␣␣42␣" ¿qué sale?
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'tp', 96, 250, PAUSE_IN, 110, 10, 'argv[1]')
code1(F, 'cm', 96, 480, 1000, sp('$> ', 'sub') + sp('./epur_str', 'fn') + ' ' + sp('"  hi  42 "', 'str') + sp(' | ', 'sub') + sp('cat -e', 'text'), 40, 110)
pausa(F, 'pz', 96, 650, 'Pausa: ¿qué sale?', 620)
F.add(f'<div id="{F.i("qq")}" class="a term" style="left:1200px;top:480px;width:620px;height:280px;opacity:0"><div class="a lab" style="left:34px;top:26px;color:{CT["sub"]}">salida</div>'
      f'<div class="a mono" style="left:0;top:80px;width:620px;text-align:center;font-size:120px;font-weight:800;line-height:160px;color:{CT["ov"]}">?</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tp', {'opacity': 0}, {'opacity': 1}, F.t0 + .05, .2)
te = cf(F, 'entrada')
pausa_run(F, 'pz', te - .2, F.t1 - te - .1)
seq = [(0, cf(F, 'espacio')), (1, cf(F, 'espacio', 2)), (2, cf(F, 'hi')), (3, cf(F, 'hi') + .12), (4, cf(F, 'espacio', 3)), (5, cf(F, 'espacio', 4)),
       (6, cf(F, '42')), (7, cf(F, '42') + .12), (8, cf(F, 'espacio', 5)), (9, cf(F, 'espacio', 5) + .2)]
for k, t in seq: F.ft(f'tp-c{k}', {'scale': .4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t - .08, .3, 'back.out(2)')
F.ft('cm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'espacio', 5) + .3, .35, 'expo.out')
F.ft('qq', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'sale') - .3, .35, 'back.out(1.6)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 RESPUESTA · hi 42$
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'tp', 96, 220, PAUSE_IN, 96, 8, 'argv[1]')
ANS = list('hi·42$')
termout(F, 'tm', 96, 450, 1040, 300, './epur_str "  hi  42 " | cat -e', ANS, 96, 30)
note(F, 'n1', 'un solo espacio entre palabras', 1190, 470, 'g', 32)
note(F, 'n2', 'nada al principio ni al final', 1190, 570, 'g', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tp', {'opacity': 0}, {'opacity': 1}, F.t0, .25)
F.ft('tm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
th = cf(F, 'hi'); typeout(F, 'tm', [0, 1], th, .1)
for k in (2, 3): F.ft(f'tp-h{k}', {'opacity': 0}, {'opacity': 1}, th, .2)
ts = cf(F, 'espacio')
F.to('tm-o2', {'opacity': 1, 'color': OKG200, 'backgroundColor': 'rgba(166,227,161,.22)'}, ts - .05, .2)
for k in (4, 5): F.ft(f'tp-h{k}', {'opacity': 0}, {'opacity': 1}, ts, .2)
t4 = cf(F, '42'); typeout(F, 'tm', [3, 4], t4, .1)
for k in (6, 7): F.ft(f'tp-h{k}', {'opacity': 0}, {'opacity': 1}, t4, .2)
F.ft('n1', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'solo') - .1, .3, 'back.out(2)')
tp = cf(F, 'principio')
F.ft('n2', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'nada') - .1, .3, 'back.out(2)')
for k in (0, 1): F.to(f'tp-c{k}', {'opacity': .3}, tp - .1, .25)
tf = cf(F, 'final')
F.to('tp-c8', {'opacity': .3}, tf - .1, .25); typeout(F, 'tm', [5], tf)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 ESPACIOS DEL FINAL · la bandera sube, pero no llega letra
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'tp', 96, 230, PAUSE_IN, 96, 8, 'argv[1]')
ptr(F, 'pt', 96, 364, 96, 'i')
flagbox(F, 'fb', 1240, 200)
termout(F, 'tm', 96, 520, 1040, 250, './epur_str "  hi  42 " | cat -e', list('hi·42$'), 84, 30)
note(F, 'n1', 'no llega ninguna letra', 1240, 470, 'b', 32)
note(F, 'n2', "'\\0': fin, la bandera no se usa", 1240, 570, 'z', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tp', {'opacity': 0}, {'opacity': 1}, F.t0, .25); F.ft('fb', {'opacity': 0}, {'opacity': 1}, F.t0, .25)
F.ft('tm', {'opacity': 0}, {'opacity': 1}, F.t0, .25)
for k in range(5): F.set(f'tm-o{k}', {'opacity': 1}, F.t0)
F.set('tm-o2', {'color': OKG200}, F.t0)
F.ft('pt', {'x': 7 * 104, 'opacity': 0}, {'x': 7 * 104, 'opacity': 1}, F.t0 + .2, .25)
tf = cf(F, 'final')
F.to('pt', {'x': 8 * 104}, tf - .1, .25, 'power3.inOut'); F.ft('tp-h8', {'opacity': 0}, {'opacity': 1}, tf, .2)
tl_ = cf(F, 'levanta'); flag_set(F, 'fb', 1, tl_ - .1); F.to('fb', {'borderColor': GR}, tl_ - .1, .2)
tg = cf(F, 'llega')
F.to('tp-h8', {'opacity': 0}, tg - .2, .2)
F.to('pt', {'x': 9 * 104}, tg - .15, .25, 'power3.inOut'); F.ft('tp-x9', {'opacity': 0}, {'opacity': 1}, tg - .05, .2)
F.ft('n1', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tg, .3, 'back.out(2)')
tu = cf(F, 'use')
F.ft('n2', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tu - .2, .3, 'back.out(2)'); typeout(F, 'tm', [5], tu)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 VENTANA · inicio y fin delimitan la palabra actual
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'ventana deslizante')
WS, CS, GP = 'hola que tal', 104, 10
STW = CS + GP
cinta(F, 'tp', 96, 380, WS, CS, GP, '')
F.add(f'<div id="{F.i("win")}" class="a" data-layout-allow-overlap style="left:{96 - 10}px;top:370px;width:{CS + 20}px;height:{CS + 20}px;border-radius:24px;border:6px solid {GR};background:rgba(37,99,235,.08);opacity:0"></div>')
ptr(F, 'pi', 96, 286, CS, 'inicio', up=False)
ptr(F, 'pf', 96, 530, CS, 'fin', up=True)
note(F, 'np', 'palabra actual: de s[inicio] a s[fin]', 96, 690, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('tp', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'trozo') - .1, .35, 'expo.out')
tv = cf(F, 'ventana')
F.ft('win', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tv - .05, .35, 'back.out(2)')
F.ft('pi', {'y': -20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'inicio') - .1, .3, 'back.out(2)')
tfi = cf(F, 'fin')
F.ft('pf', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tfi - .2, .3, 'back.out(2)')
F.to('pf', {'x': 3 * STW}, tfi + .1, .6, 'power2.inOut'); F.to('win', {'width': 4 * STW - GP + 20}, tfi + .1, .6, 'power2.inOut')
F.ft('np', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'palabra') - .1, .3, 'back.out(2)')
for a_, b_, t in [(5, 7, cf(F, 'actual') - .1), (9, 11, cf(F, 'avanzas'))]:
    F.to('win', {'x': a_ * STW, 'width': (b_ - a_ + 1) * STW - GP + 20}, t, .55, 'power3.inOut')
    F.to('pi', {'x': a_ * STW}, t, .55, 'power3.inOut'); F.to('pf', {'x': b_ * STW}, t + .08, .55, 'power3.inOut')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRES PREGUNTAS · str_capitalizer, expand_str
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'las mismas preguntas')
pill(F, 'e1', 'str_capitalizer', 96, 200, 'G', 30, mono=True)
pill(F, 'e2', 'expand_str', 470, 200, 'G', 30, mono=True)
QS = [('q1', '¿Qué tengo que recordar?', 'en epur_str: si vi espacios (flag)'), ('q2', '¿Cuándo lo activo?', "en epur_str: al ver ' ' o '\\t'"),
      ('q3', '¿Cuándo lo reinicio?', 'en epur_str: al escribir una letra')]
for k, (nm, q, a_) in enumerate(QS): qcard(F, nm, 96, 310 + k * 172, 1300, q, a_, h=150)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('e1', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'strcapitalizer') - .05, .3, 'back.out(2)')
F.ft('e2', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'expandstr') - .05, .3, 'back.out(2)')
for nm, t in [('q1', cf(F, 'que')), ('q2', cf(F, 'cuando')), ('q3', cf(F, 'cuando', 2))]:
    F.ft(nm, {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .15, .35, 'back.out(1.6)')
    F.ft(nm + '-a', {'opacity': 0}, {'opacity': 1}, t + .45, .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 TRAMPA · espacio al principio
F = Frame(12, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica · la primera palabra', extra='opacity:0;color:#B91C1C')
code1(F, 'bad', 96, 210, 1150, sp('if', 'kw') + sp(' (', 'sub') + sp('flag', 'text') + sp(')', 'sub') + sp('          // ✕ ¿y la primera?', 'ov'), 40, 110)
code1(F, 'ok', 96, 340, 1150, sp('if', 'kw') + sp(' (', 'sub') + sp('flag', 'text') + sp(' && ', 'sub') + sp('____', 'num') + sp(')', 'sub') + sp('    // ✓ ¿ya escribí algo?', 'ov'), 40, 110)
TRAP = list('·hi·42$')
termout(F, 'tm', 96, 490, 1150, 270, './epur_str "  hi  42 " | cat -e', TRAP, 88, 30)
note(F, 'nr', 'sale un espacio al principio', 1290, 600, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('tm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'primera') - .1, .35, 'expo.out')
F.ft('bad', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'compruebas') - .15, .35, 'expo.out')
F.ft('ok', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'escribiste') - .1, .35, 'expo.out')
ts = cf(F, 'sale')
typeout(F, 'tm', range(len(TRAP)), ts - .05, .06)
redch(F, 'tm', 0, cf(F, 'espacio') - .05); F.shake('tm', cf(F, 'espacio') + .1, 8, 3)
F.ft('nr', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'principio') - .2, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F13 RESUMEN
F = Frame(13, 'app')
resumen(F, 'bandera', '50% 30%', ['una variable de estado: int flag', "levantar: al ver ' ' o '\\t' → flag = 1", 'consultar: al ver una letra', 'bajar: tras el espacio → flag = 0'],
        ['variable', 'levantar', 'consultar', 'bajar'], 'siguiente lección · argc y argv', 120, 38)
