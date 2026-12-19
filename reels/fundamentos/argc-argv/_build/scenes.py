# ======================================================================== Fundamentos 02 · 5 · argc y argv (16:9)
YB0, YB1 = 'rgba(249,226,175,0)', 'rgba(249,226,175,.3)'   # resaltado amarillo sobre la terminal
MONO = 'font-family:JBM,monospace;font-weight:700'

def hi(F, sid, t, on=True, a=YB0, b=YB1):
    if on: F.ft(sid, {'backgroundColor': a}, {'backgroundColor': b}, t, .2)
    else: F.to(sid, {'backgroundColor': a}, t, .2)

def cmd(F, name, left, top, w, parts, size=48, h=110, extra='opacity:0'):
    """terminal de una línea: $> + tokens [(texto, color, id)]"""
    html_ = sp('$> ', 'sub') + ''.join(sp(t, c, F.i(i) if i else None) + ('' if k == len(parts) - 1 else ' ') for k, (t, c, i) in enumerate(parts))
    return code1(F, name, left, top, w, html_, size, h, extra)

def argtab(F, name, left, top, w, rows, rh=100, size=40, vx=330, extra='opacity:0'):
    """tabla argv: rows = [(índice, valor_html, nota_html)]; filas #name-r{k}, notas #name-s{k}"""
    out = f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{len(rows) * rh + 30}px;{extra}">'
    for k, (ix, val, sub) in enumerate(rows):
        y = 15 + k * rh
        if k: out += f'<div class="a" style="left:30px;top:{y}px;width:{w - 60}px;height:2px;background:{Z1}"></div>'
        out += (f'<div id="{F.i(name + "-r" + str(k))}" class="a" style="left:0;top:{y}px;width:{w}px;height:{rh}px;opacity:0">'
                f'<div class="a" style="left:40px;top:0;height:{rh}px;line-height:{rh}px;{MONO};font-size:{size}px;color:{GR};white-space:pre">{ix}</div>'
                f'<div class="a" style="left:{vx - 70}px;top:0;height:{rh}px;line-height:{rh}px;{MONO};font-size:{size}px;color:{Z5}">=</div>'
                f'<div class="a" style="left:{vx}px;top:0;height:{rh}px;line-height:{rh}px;{MONO};font-size:{size}px;color:{Z9};white-space:pre">{val}</div></div>')
        if sub: out += f'<div id="{F.i(name + "-s" + str(k))}" class="a" style="right:40px;top:{y}px;height:{rh}px;line-height:{rh}px;font-size:30px;font-weight:600;color:{Z5};white-space:nowrap;opacity:0">{sub}</div>'
    return F.add(out + '</div>')

def bigval(F, name, left, top, w, h, lab, vals, col, size=170, bd=None, extra='opacity:0'):
    """tarjeta con etiqueta y valor grande; valores apilados #name-v{k} (el primero visible)"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{"border:3px solid " + bd + ";" if bd else ""}{extra}">'
           f'<div class="a lab" style="left:34px;top:28px;text-transform:none;letter-spacing:0;{MONO};font-size:34px;color:{Z7}">{lab}</div>')
    for k, v in enumerate(vals):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a" style="left:0;top:{h / 2 - size * .42 + 22:.0f}px;width:{w}px;text-align:center;{MONO};font-weight:800;font-size:{size}px;line-height:1;color:{col};opacity:{1 if k == 0 else 0}">{v}</div>'
    return F.add(out + '</div>')

def tape2(F, name, left, top, cells, cs=118, gap=10, label=''):
    """string celda a celda: #name-c{k} (marco de resalte #name-h{k}), índice debajo (28 px)"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 50}px;opacity:0">'
    if label: out += f'<div class="a" style="left:0;top:-56px;{MONO};font-size:36px;color:{GR}">{label}</div>'
    for k, ch in enumerate(cells):
        nul = ch == '\\0'
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:20px;background:{Z1 if nul else "#FFFFFF"};border:3px solid {Z2};'
                f'box-shadow:0 2px 4px rgba(24,24,27,.05);text-align:center;line-height:{cs - 6}px;{MONO};font-size:{cs * (.36 if nul else .48):.0f}px;color:{Z5 if nul else Z9}">{ch}</div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:20px;border:5px solid {GR};background:rgba(37,99,235,.08);opacity:0"></div>'
                f'<div class="a" style="left:{k * st}px;top:{cs + 8}px;width:{cs}px;text-align:center;font-family:JBM,monospace;font-size:28px;font-weight:600;color:{Z4}">{k}</div>')
    return F.add(out + '</div>')

def pbox(F, name, left, top, w=110, h=96, extra='opacity:0'):
    """casilla de puntero (un punto azul dentro)"""
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:20px;background:#FFFFFF;border:3px solid {GR};box-shadow:0 2px 6px rgba(24,24,27,.06);{extra}">'
                 f'<div class="a" style="left:{w / 2 - 13:.0f}px;top:{h / 2 - 13:.0f}px;width:26px;height:26px;border-radius:50%;background:{GR}"></div></div>')

def mtext(F, name, txt, left, top, size=36, col=None, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;{MONO};font-size:{size}px;color:{col or GR};white-space:pre;{extra}">{txt}</div>')

def pop(F, name, t, d=.35, y=30):
    F.ft(name, {'y': y, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, d, 'back.out(1.8)')

def slide(F, name, t, d=.3, x=-24):
    F.ft(name, {'x': x, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, d, 'back.out(2)')

Q = lambda s: f'<span style="color:{Z5}">"</span>{s}<span style="color:{Z5}">"</span>'

# ---- F1 GANCHO · Leo cuenta y apunta
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'leo', '50% 30%')
close_stage(F)
kicker(F, 'k', 'Módulo 02 · lección 5', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.04em">argc</span><br>y <span style="font-family:JBM,monospace;letter-spacing:-.04em;color:{GR}">argv</span>', top=210, size=128, extra='opacity:1')
note(F, 'n1', 'cuenta cuántos llegan', 96, 540, 'k', 34)
note(F, 'n2', 'apunta sus nombres, en orden', 96, 640, 'b', 34)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
pop(F, 'n1', cf(F, 'cuenta') - .1)
pop(F, 'n2', cf(F, 'apunta') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 int main(int argc, char **argv)
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'al arrancar, main recibe')
AC = f'<span id="{F.i("ac")}" style="border-radius:12px">' + sp('int', 'ty') + ' ' + sp('argc', 'text') + '</span>'
AV = f'<span id="{F.i("av")}" style="border-radius:12px">' + sp('char', 'ty') + ' ' + sp('**argv', 'text') + '</span>'
code1(F, 'c1', 96, 220, 1400, sp('int', 'ty') + ' ' + sp('main', 'fn') + sp('(', 'sub') + AC + sp(', ', 'sub') + AV + sp(')', 'sub'), 66, 170)
arrow(F, 'a1', 650, 410, 650, 488)
arrow(F, 'a2', 1100, 410, 1100, 618)
note(F, 'n1', 'argc: cuántos (Leo cuenta)', 430, 500, 'b', 34)
note(F, 'n2', 'argv: sus nombres (el libro)', 860, 630, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'programa') - .1, .3, 'expo.out')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'main') - .15, .4, 'expo.out')
ta = cf(F, 'argc'); hi(F, 'ac', ta - .1); F.ft('a1', {'opacity': 0}, {'opacity': 1}, ta, .25); pop(F, 'n1', ta + .1)
tv = cf(F, 'char'); hi(F, 'av', tv - .1); F.ft('a2', {'opacity': 0}, {'opacity': 1}, tv + .1, .25); pop(F, 'n2', tv + .2)
F.ft('c1', {'scale': 1}, {'scale': 1.02}, cf(F, 'main') + .3, F.t1 - cf(F, 'main') - .6, 'sine.inOut')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 argc = contador · argv = lista de punteros
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
cmd(F, 'tm', 96, 170, 1728, [('./a.out', 'fn', 'w0'), ('hola', 'str', 'w1'), ('mundo', 'str', 'w2')], 48, 110)
bigval(F, 'cnt', 96, 330, 620, 520, 'int argc · el contador', ['0', '1', '2', '3'], GR, 300)
F.add(f'<div id="{F.i("cap")}" class="a" style="left:96px;top:780px;width:620px;text-align:center;font-size:30px;font-weight:600;color:{Z5};opacity:0">palabras en la terminal</div>')
F.add(f'<div id="{F.i("lab")}" class="a lab" style="left:800px;top:336px;text-transform:none;letter-spacing:0;{MONO};font-size:34px;color:{Z7};opacity:0">char **argv · la lista</div>')
for k, w_ in enumerate(['./a.out', 'hola', 'mundo']):
    y = 410 + k * 140
    mtext(F, f'i{k}', f'argv[{k}]', 800, y + 22, 38)
    pbox(F, f'b{k}', 1010, y)
    arrow(F, f'a{k}', 1134, y + 48, 1320, y + 48)
    pill(F, f'p{k}', f'"{w_}"', 1340, y + 14, 'w', 34, mono=True)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cnt', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'contador') - .2, .4, 'expo.out')
tc = cf(F, 'cuantas')
F.ft('tm', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .35, .35, 'expo.out')
for k in range(3):
    t = tc + .1 + k * .4
    hi(F, f'w{k}', t)
    F.set(f'cnt-v{k}', {'opacity': 0}, t); F.ft(f'cnt-v{k + 1}', {'scale': 1.35, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t, .3, 'back.out(2.2)')
F.ft('cap', {'opacity': 0}, {'opacity': 1}, cf(F, 'terminal') - .2, .3)
tl = cf(F, 'lista')
F.ft('lab', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tl - .3, .3, 'expo.out')
for k in range(3):
    F.ft(f'i{k}', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, tl - .1 + k * .1, .3, 'expo.out')
    F.ft(f'b{k}', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tl + k * .1, .3, 'back.out(2)')
tp = cf(F, 'puntero')
for k in range(3):
    F.ft(f'a{k}', {'opacity': 0, 'x': -30}, {'opacity': 1, 'x': 0}, tp - .2 + k * .1, .25, 'expo.out')
    F.ft(f'p{k}', {'x': 30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tp - .05 + k * .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 ./a.out hola mundo → tabla argv
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
cmd(F, 'tm', 96, 170, 1100, [('./a.out', 'fn', 'w0'), ('hola', 'str', 'w1'), ('mundo', 'str', 'w2')], 48, 110)
argtab(F, 'tb', 96, 320, 1100, [('argv[0]', Q('./a.out'), 'nombre del programa'), ('argv[1]', Q('hola'), ''), ('argv[2]', Q('mundo'), ''),
                                ('argv[3]', f'<span style="color:{Z5}">NULL</span>', '<span style="font-family:JBM,monospace">= argv[argc]</span>')], 104, 42)
bigval(F, 'ac', 1280, 320, 544, 280, 'argc', ['3'], GR, 170)
note(F, 'nl', 'argv[argc] siempre es NULL', 1280, 640, 'k', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ejecutas') - .1, .35, 'expo.out')
F.ft('tb', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'mundo') - .1, .4, 'expo.out')
for k, w_ in enumerate(['argv0', 'argv1', 'argv2']):
    t = cf(F, w_)
    if k: hi(F, f'w{k - 1}', t - .1, False)
    hi(F, f'w{k}', t - .1); slide(F, f'tb-r{k}', t - .1)
F.ft('tb-s0', {'opacity': 0}, {'opacity': 1}, cf(F, 'nombre') - .1, .3)
tn = cf(F, 'argvargc'); hi(F, 'w2', tn - .2, False)
F.ft('ac', {'scale': .8, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tn - .15, .35, 'back.out(1.8)')
slide(F, 'tb-r3', tn + .2); F.ft('tb-s3', {'opacity': 0}, {'opacity': 1}, tn + .4, .3)
pop(F, 'nl', cf(F, 'null') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 PAUSA · ./a.out "hola mundo" → ¿argc?
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
cmd(F, 'tm', 96, 200, 1100, [('./a.out', 'fn', None), ('"hola mundo"', 'str', 'q')], 56, 140)
pausa(F, 'pz', 96, 440, 'Pausa: ¿cuánto vale argc?', 760)
bigval(F, 'qa', 1280, 200, 544, 380, 'argc', ['?'], Z4, 240)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tm', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ejecutas') - .1, .35, 'expo.out')
hi(F, 'q', cf(F, 'comillas') - .1)
tq = cf(F, 'cuanto')
F.ft('qa', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tq - .2, .4, 'back.out(1.6)')
F.ft('qa-v0', {'scale': 1}, {'scale': 1.12}, tq + .2, .35, 'sine.inOut'); F.to('qa-v0', {'scale': 1}, tq + .55, .3, 'sine.inOut')
pausa_run(F, 'pz', tq - .3, 1.1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 DOS · las comillas unen
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
cmd(F, 'tm', 96, 170, 1100, [('./a.out', 'fn', None), ('"hola mundo"', 'str', 'q')], 48, 110)
SPC = f'<span id="{F.i("sp")}" style="display:inline-block;border-radius:8px">&nbsp;</span>'
argtab(F, 'tb', 96, 320, 1100, [('argv[0]', Q('./a.out'), ''), ('argv[1]', Q('hola' + SPC + 'mundo'), 'un solo argumento'), ('argv[2]', f'<span style="color:{Z5}">NULL</span>', '<span style="font-family:JBM,monospace">= argv[argc]</span>')], 104, 42)
bigval(F, 'ok', 1280, 170, 544, 300, 'argc', ['2'], OKG, 190, OKG)
note(F, 'un', 'las comillas lo unen', 1280, 510, 'b', 32)
note(F, 'es', 'el espacio va dentro del argumento', 96, 700, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('tm', {'opacity': 0}, {'opacity': 1}, F.t0 + .05, .3)
F.ft('ok', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, F.t0 + .1, .4, 'back.out(2)')
tc = cf(F, 'comillas'); hi(F, 'q', tc - .1); pop(F, 'un', tc)
F.ft('tb', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'argumento') - .3, .4, 'expo.out'); slide(F, 'tb-r0', cf(F, 'argumento') - .1)
t1 = cf(F, 'argv1'); slide(F, 'tb-r1', t1 - .1); F.ft('tb-s1', {'opacity': 0}, {'opacity': 1}, t1 + .3, .3)
slide(F, 'tb-r2', t1 + .5); F.ft('tb-s2', {'opacity': 0}, {'opacity': 1}, t1 + .6, .3)
te = cf(F, 'espacio'); hi(F, 'sp', te - .1, True, 'rgba(253,230,138,0)', 'rgba(253,230,138,1)'); pop(F, 'es', te)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 argv[1] es un string · argv[1][i]
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 170, 1000, sp('argv[1]', 'text') + sp('  →  ', 'sub') + sp('"hola mundo"', 'str'), 48, 110)
note(F, 'cs', 'char * · un string normal', 1140, 192, 'b', 32)
CELLS = list('hola') + ['␣'] + list('mundo') + ['\\0']
tape2(F, 'tp', 96, 360, CELLS, 118, 10, 'argv[1]')
F.add(f'<div id="{F.i("pt")}" class="a" data-layout-allow-overlap style="left:96px;top:528px;width:118px;height:70px;opacity:0">'
      f'<svg class="a" width="118" height="26" style="left:0;top:0"><path d="M59 0 L75 24 L43 24 Z" fill="{GR}"/></svg>'
      f'<div class="a" style="left:-41px;top:26px;width:200px;text-align:center;{MONO};font-size:30px;color:{GR}">i</div></div>')
for k, ch in enumerate('hola'):
    code1(F, f'r{k}', 96, 650, 860, sp(f'argv[1][{k}]', 'text') + sp('  →  ', 'sub') + sp(f"'{ch}'", 'str'), 52, 130)
note(F, 'nz', "'\\0' marca el final", 1040, 660, 'b', 32)
note(F, 'np', 'argv[1] = el primer argumento', 1040, 760, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
ts = cf(F, 'string')
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .35, 'expo.out')
pop(F, 'cs', ts - .1)
F.ft('tp', {'opacity': 0}, {'opacity': 1}, ts, .1)
for k in range(11): F.ft(f'tp-c{k}', {'scale': 0}, {'scale': 1}, ts + .05 + k * .05, .3, 'back.out(2)')
tz = cf(F, '0'); F.ft('tp-h10', {'opacity': 0, 'scale': 1.3}, {'opacity': 1, 'scale': 1}, tz - .1, .25, 'back.out(2)'); pop(F, 'nz', tz)
ti = cf(F, 'argv1i')
F.ft('pt', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ti - .1, .3, 'back.out(2)')
for k in range(4):
    t = ti + .15 + k * .5
    if k: F.to('pt', {'x': k * 128}, t - .12, .22, 'power3.inOut'); F.set(f'r{k - 1}', {'opacity': 0}, t)
    F.set(f'tp-h{k}', {'opacity': 1}, t)
    if k: F.set(f'tp-h{k - 1}', {'opacity': 0}, t)
    F.ft(f'r{k}', {'opacity': 0, 'y': 14}, {'opacity': 1, 'y': 0}, t, .2, 'expo.out')
pop(F, 'np', cf(F, 'primer') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 SUBJECT real · first_word
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
SUBJ = ('Assignment name  : first_word\nExpected files   : first_word.c\nAllowed functions: write\n' + '-' * 80 + '\n\n'
        'Write a program that takes a string and displays its first word, followed by a\nnewline.\n\n'
        'A word is a section of string delimited by spaces/tabs or by the start/end of\nthe string.\n\n'
        '[[np|If the number of parameters is not 1]], or if there are no words, [[nl|simply display\na newline.]]')
subcard(F, 'sub', 96, 160, 1520, 680, 'subject · first_word', SUBJ, 28)
note(F, 'nn', 'casi todos los programas del examen', 860, 492, 'b', 28)
note(F, 'pa', 'parameters = argumentos, sin contar el nombre', 520, 738, 'k', 28)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'subject') - .2, .45, 'expo.out')
slide(F, 'nn', cf(F, 'programas') - .1)
tn = cf(F, 'number'); mark(F, 'np', tn - .1)
slide(F, 'pa', cf(F, 'parameters'))
mark(F, 'nl', cf(F, 'display') - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TRADUCIDO · if (argc != 2) → solo '\n'
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
NE = f'<span id="{F.i("ne")}" style="border-radius:12px">' + sp('argc', 'text') + sp(' != ', 'text') + sp('2', 'num') + '</span>'
code1(F, 'c1', 96, 190, 820, sp('if', 'kw') + ' ' + sp('(', 'sub') + NE + sp(')', 'sub'), 64, 150)
arrow(F, 'ar', 950, 265, 1050, 265)
F.add(f'<div id="{F.i("out")}" class="a term" style="left:1080px;top:170px;width:744px;height:190px;opacity:0"><div class="a" style="left:36px;top:34px;font-family:JBM,monospace;font-weight:600;font-size:30px;line-height:1.7;white-space:pre;color:{CT["text"]}">'
      f'<span style="color:{CT["sub"]}">$&gt; </span>./first_word "a" "b" | cat -e\n<span id="{F.i("nl")}" style="display:inline-block;color:{TT};opacity:0">$</span></div></div>')
note(F, 'n1', 'solo un salto de línea', 1080, 400, 'b', 32)
F.add(f'<div id="{F.i("cv")}" class="a lab" style="left:96px;top:440px;opacity:0">con un parámetro</div>')
pill(F, 'p0', 'argv[0]  "./first_word"', 96, 500, 'k', 34, mono=True)
pill(F, 'p1', 'argv[1]  "FOR PONY"', 96, 600, 'w', 34, mono=True)
F.add(f'<div id="{F.i("eq")}" class="a" style="left:900px;top:520px;{MONO};font-weight:800;font-size:120px;line-height:1;color:{GR};white-space:pre;opacity:0">argc = 2</div>')
note(F, 'n2', 'el nombre del programa también cuenta', 96, 730, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'si') - .2, .4, 'expo.out')
hi(F, 'ne', cf(F, 'distinto') - .1)
tw = cf(F, 'escribe')
F.ft('ar', {'opacity': 0, 'x': -20}, {'opacity': 1, 'x': 0}, tw - .2, .25, 'expo.out')
F.ft('out', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, tw - .1, .4, 'expo.out')
tsl = cf(F, 'salto'); F.ft('nl', {'opacity': 0, 'scale': 1.6}, {'opacity': 1, 'scale': 1}, tsl, .25, 'back.out(2)'); pop(F, 'n1', tsl + .1)
t2 = cf(F, '2', 2)
F.ft('cv', {'opacity': 0}, {'opacity': 1}, t2 - .2, .3); slide(F, 'p0', t2 - .1); slide(F, 'p1', t2 + .15)
F.ft('eq', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'porque') - .1, .35, 'back.out(2)')
pop(F, 'n2', cf(F, 'nombre') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 EL ESQUELETO (con huecos)
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 190, 900, ['if (argc == 2)', '{', '    while (____)', '        ...', '}', 'write(1, "\\n", 1);'], 44, 'esqueleto', 1.5)
steps(F, 'st', 1060, 220, 764, ['comprobar argc', 'recorrer argv[1]', "escribir el '\\n' al final"], 36, 116)
note(F, 'n1', 'fuera del if: se escribe en todos los casos', 96, 730, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'esqueleto') - .2, .45, 'expo.out')
tc = cf(F, 'comprobar'); hl(F, 'cd', [0], tc - .1); F.ft('st-r0', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tc - .1, .3, 'back.out(1.6)')
tr = cf(F, 'recorrer'); unhl(F, 'cd', [0], tr - .15); hl(F, 'cd', [2, 3], tr - .1); F.ft('st-r1', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tr - .1, .3, 'back.out(1.6)')
te = cf(F, 'escribir'); unhl(F, 'cd', [2, 3], te - .15); hl(F, 'cd', [5], te - .1); F.ft('st-r2', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, te - .1, .3, 'back.out(1.6)')
pop(F, 'n1', cf(F, 'todos') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRAMPA · ./a.out sin argumentos → argv[1] es NULL → segfault
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica', extra='opacity:0;color:#B91C1C')
BAD = sp('char', 'ty') + ' ' + sp('c', 'text') + sp(' = ', 'sub') + f'<span id="{F.i("a1")}" style="border-radius:10px">' + sp('argv[1][0]', 'text') + '</span>' + sp(';', 'sub') + sp('  // ✕ sin mirar argc', 'ov')
code1(F, 'bad', 96, 210, 1180, BAD, 44, 120)
note(F, 'sc', 'sin comprobar argc antes', 96, 352, 'r', 32)
F.add(f'<div id="{F.i("tm")}" class="a term" style="left:96px;top:460px;width:1180px;height:230px;opacity:0"><div class="a" style="left:40px;top:40px;font-family:JBM,monospace;font-weight:700;font-size:46px;line-height:1.6;white-space:pre;color:{CT["text"]}">'
      f'<span style="color:{CT["sub"]}">$&gt; </span><span style="color:{CT["fn"]}">./a.out</span>\n<span id="{F.i("sf")}" style="display:inline-block;color:#F87171;opacity:0">Segmentation fault</span></div></div>')
argtab(F, 'tb', 1300, 300, 524, [('argv[0]', Q('./a.out'), ''), ('argv[1]', f'<span id="{F.i("nu")}" style="display:inline-block;color:{RD}">NULL</span>', '')], 110, 38, 290)
F.add(f'<div id="{F.i("c1")}" class="a" style="left:1300px;top:210px;width:524px;text-align:center;{MONO};font-weight:800;font-size:56px;line-height:70px;color:{Z9};opacity:0">argc = 1</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
tl = cf(F, 'leer'); F.ft('bad', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl - .1, .35, 'expo.out')
hi(F, 'a1', cf(F, 'argv1') - .05, True, 'rgba(243,139,168,0)', 'rgba(243,139,168,.35)')
slide(F, 'sc', cf(F, 'comprobar') - .1)
tp = cf(F, 'pasaron'); F.ft('tm', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tp - .2, .4, 'expo.out')
ta = cf(F, 'argumentos')
F.ft('c1', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta, .3, 'back.out(2)')
F.ft('tb', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta + .1, .35, 'expo.out'); slide(F, 'tb-r0', ta + .2)
slide(F, 'tb-r1', cf(F, 'argv1', 2) - .1)
tn = cf(F, 'null'); F.ft('nu', {'scale': 1.5}, {'scale': 1}, tn - .1, .3, 'back.out(2)'); F.shake('tb', tn + .2, 8, 3)
tsf = cf(F, 'programa') - .15
F.ft('sf', {'opacity': 0, 'x': -10}, {'opacity': 1, 'x': 0}, tsf, .15, 'power2.out'); F.shake('tm', tsf + .15, 10, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 RESUMEN
F = Frame(12, 'app')
resumen(F, 'libro', '50% 50%', ['argc: cuántas palabras (el nombre cuenta)', 'argv: un puntero a cada palabra', 'tus argumentos empiezan en argv[1]'],
        ['argc', 'argv', 'argumentos'], 'siguiente módulo · 03 · Listas enlazadas', 130, 40)
