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


FW = ('Assignment name  : first_word\nExpected files   : first_word.c\nAllowed functions: write\n----------------------------------------------\n\n'
      'Write a program [[tk|that takes a string]] and displays its\nfirst word, followed by a newline.\n\n'
      '[[np|If the number of parameters is not 1]], or if there are no\nwords, [[nl|simply display a newline.]]')

# ---- F1 GANCHO · Leo · «write a program that takes»
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'leo', '72% 40%')
close_stage(F)
kicker(F, 'k', 'Herramienta 3 · argc / argv', extra='opacity:1')
title(F, 'h1', f'El esqueleto<br><span style="color:{GR}">argc / argv</span>', top=200, size=104, extra='opacity:1')
F.add(f'<div id="{F.i("wp")}" class="a term" style="left:96px;top:560px;width:900px;height:130px;opacity:0"><div class="a" style="left:40px;top:0;height:130px;display:flex;align-items:center;{MONO};font-size:44px;color:{CT["text"]}">'
      f'<span style="white-space:pre"><span style="color:{CT["sub"]}">Write a program </span><span id="{F.i("tk")}" style="color:{CT["str"]};border-radius:10px">that takes</span><span style="color:{CT["sub"]}"> …</span></span></div></div>')
note(F, 'n1', 'señal: es un programa → recibe argumentos', 96, 720, 'b', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
tw = cf(F, 'write')
F.ft('wp', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tw - .3, .4, 'expo.out')
hi(F, 'tk', cf(F, 'takes') - .05)
slide(F, 'n1', cf(F, 'takes') + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 «If the number of parameters is not 1, display a newline»
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 160, 1120, 560, 'subject · first_word', FW, 28)
note(F, 'n1', 'parámetros = lo que escribes tras ./a.out', 1260, 330, 'b', 30)
note(F, 'n2', 'si no cuadra: solo "\\n"', 1260, 440, 'g', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
mark(F, 'tk', F.t0 + .5)
tn = cf(F, 'number'); mark(F, 'np', tn - .1); slide(F, 'n1', tn + .2)
td = cf(F, 'display'); mark(F, 'nl', td - .1); slide(F, 'n2', td + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 TRADUCIDO · esqueleto
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 1000, ['int\tmain(int argc, char **argv)', '{', '    if (argc == 2)', '    {', '        ... argv[1] ...', '    }', '    write(1, "\\n", 1);', '    return (0);', '}'], 36, 'esqueleto.c', 1.5)
note(F, 'n1', '1 parámetro → argc == 2', 1200, 300, 'b', 34)
note(F, 'n2', 'tu dato: argv[1]', 1200, 400, 'b', 34)
note(F, 'n3', 'fuera del if: siempre', 1200, 560, 'g', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
ta = cf(F, 'argc'); hl(F, 'cd', [2], ta - .1); slide(F, 'n1', ta + .1)
tv = cf(F, 'argv1'); unhl(F, 'cd', [2], tv - .1); hl(F, 'cd', [4], tv - .1); slide(F, 'n2', tv + .1)
tf = cf(F, 'fuera'); unhl(F, 'cd', [4], tf - .1); hl(F, 'cd', [6], tf - .1); slide(F, 'n3', tf + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 TABLA · parámetros + 1 = argc
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', f'parámetros <span style="color:{GR}">+ 1</span> = argc', top=170, size=72, w=1400)
argtab(F, 't', 96, 300, 1300, [('1 parámetro', 'argc == 2', 'first_word, rev_print'), ('2 parámetros', 'argc == 3', 'inter, union'), ('3 parámetros', 'argc == 4', 'do_op, search_and_replace')], 120, 44, 520)
note(F, 'pn', '+1: argv[0] es el nombre del programa', 96, 720, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('t', {'opacity': 0}, {'opacity': 1}, F.t0 + .2, .3)
for k, t in enumerate([F.t0 + .3, cf(F, 'parametros') - .3, cf(F, 'pide', 2) - .1]):
    pop(F, f't-r{k}', t); F.ft(f't-s{k}', {'opacity': 0}, {'opacity': 1}, t + .2, .3)
slide(F, 'pn', cf(F, 'doop') + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 PAUSA · search_and_replace
SR = ('Assignment name  : search_and_replace\nAllowed functions: write, exit\n----------------------------------------------\n\n'
      'Write a program called search_and_replace that\n[[t3|takes 3 arguments]], the first arguments is a string\nin which to replace a letter (2nd argument) by\nanother one (3rd argument).')
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 170, 1080, 440, 'subject · search_and_replace', SR, 30)
pausa(F, 'pz', 1240, 300, 'Pausa: ¿qué argc?', 600)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
mark(F, 't3', cf(F, 'tres') - .1)
tq = cf(F, 'que') - .2
pausa_run(F, 'pz', tq, max(1.0, F.t1 - .45 - tq))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 argc == 4
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
cmd(F, 'c1', 96, 170, 1500, [('./a.out', 'fn', None), ('"Papache est un sabre"', 'str', None), ('"a"', 'str', None), ('"o"', 'str', None)], 40, 100)
argtab(F, 't', 96, 320, 1060, [('argv[0]', Q('./a.out'), 'el programa'), ('argv[1]', Q('Papache est un sabre'), '1'), ('argv[2]', Q('a'), '2'), ('argv[3]', Q('o'), '3')], 96, 38, 330)
bigval(F, 'bv', 1260, 320, 560, 400, 'argc', ['4'], GR, 200)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
pop(F, 'bv', F.t0 + .15)
F.ft('t', {'opacity': 0}, {'opacity': 1}, F.t0 + .3, .2)
tn = cf(F, 'nombre'); pop(F, 't-r0', tn - .1); F.ft('t-s0', {'opacity': 0}, {'opacity': 1}, tn + .1, .3)
ta = cf(F, 'argumentos')
for k in (1, 2, 3): pop(F, f't-r{k}', ta - .6 + k * .15); F.ft(f't-s{k}', {'opacity': 0}, {'opacity': 1}, ta - .4 + k * .15, .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 TRAMPA · newline dentro del if
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa', extra='opacity:0;color:#B91C1C')
codeblock(F, 'bad', 96, 220, 880, ['if (argc == 2)', '{', '    ...', '    write(1, "\\n", 1);   // ✕', '}'], 36, 'dentro del if', 1.5)
cmd(F, 'run', 1060, 220, 780, [('./a.out', 'fn', None), ('"a"', 'str', None), ('"b"', 'str', None), ('|', 'sub', None), ('cat -e', 'fn', None)], 34, 100)
F.add(f'<div id="{F.i("o1")}" class="a term" style="left:1060px;top:350px;width:780px;height:110px;opacity:0;border:3px solid {RD}"><div class="a" style="left:36px;top:0;height:110px;line-height:110px;{MONO};font-size:34px;color:#F38BA8">(nada)</div></div>')
F.add(f'<div id="{F.i("o2")}" class="a term" style="left:1060px;top:490px;width:780px;height:110px;opacity:0;border:3px solid {OKG}"><div class="a" style="left:36px;top:0;height:110px;line-height:110px;{MONO};font-size:34px;color:{CT["str"]};white-space:pre">$<span style="color:{CT["sub"]}">    ← lo que espera el tester</span></div></div>')
note(F, 'nn', 'no sale nada: KO', 96, 620, 'r', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('bad', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .15, .4, 'expo.out')
hl(F, 'bad', [3], cf(F, 'dentro') - .1)
ti = cf(F, 'if')
F.ft('run', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, ti + .1, .35, 'expo.out')
tc = cf(F, 'cuadran')
pop(F, 'o1', tc - .3); F.shake('o1', tc + .1, 8, 3)
tn = cf(F, 'nada'); slide(F, 'nn', tn - .2)
pop(F, 'o2', tn - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 RESUMEN
F = Frame(8, 'app')
resumen(F, 'libro', '62% 50%', ['reconócela: «Write a program that takes»', 'parámetros + 1 = argc', 'el "\\n" va fuera del if'], ['usaras', 'programas', 'examen'], None, 130, 38)
