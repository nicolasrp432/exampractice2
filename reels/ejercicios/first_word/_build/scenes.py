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


# ======================================================================== Exam Rank 02 · nivel 1 · first_word (16:9) · personaje: El Cuchillo (palacio: cocina, encimera)
IN = '  lorem,ipsum  '          # entrada de la pausa (argv[1])

SUBJ = ('Assignment name  : first_word\nExpected files   : first_word.c\nAllowed functions: write\n------------------------------------------------------------\n\n'
        'Write a program that takes a string and displays its\n[[d1|first word, followed by a newline.]]\n\n'
        'A word is a section of string [[d2|delimited by spaces/tabs\nor by the start/end of the string.]]\n\n'
        '[[d3|If the number of parameters is not 1, or if there are no\nwords, simply display a newline.]]')

# ---- F1 GANCHO · El Cuchillo
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'cuchillo', '72% 50%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · first_word', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">first_<span style="color:{GR}">word</span></span>', top=200, size=118, w=1100, extra='opacity:1')
note(F, 'n0', 'El Cuchillo · la encimera', 96, 360, 'z', 30, 'opacity:1')
for k, (lab, x) in enumerate([('1 · salta ␣ y \\t', 96), ('2 · corta la palabra', 420), ('3 · para en el hueco', 800)]):
    note(F, f'c{k}', lab, x, 500, 'b', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
for k, w_ in enumerate(['salta', 'corta', 'detiene']): pop(F, f'c{k}', cf(F, w_) - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL SUBJECT · primera palabra + newline · delimitada por ␣/\t
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 140, 1150, 720, 'subject · first_word', SUBJ, 28)
note(F, 'n1', 'programa → main(argc, argv)', 1310, 300, 'b', 30)
note(F, 'n2', 'salida: la palabra + "\\n"', 1310, 400, 'b', 30)
note(F, 'n3', 'separadores: \' \' y \'\\t\'', 1310, 500, 'g', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
slide(F, 'n1', cf(F, 'programa'))
tm = cf(F, 'muestra'); mark(F, 'd1', tm); slide(F, 'n2', tm + .3)
td = cf(F, 'delimitada'); mark(F, 'd2', td - .05); slide(F, 'n3', cf(F, 'tabulaciones'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 PARÁMETROS ≠ 1 o sin palabras → solo "\n"
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
S3 = '[[d3|If the number of parameters is not 1, or if there are no\nwords, simply display a newline.]]'
subcard(F, 'sub', 96, 150, 1150, 230, 'subject · first_word', S3, 30, 'opacity:1')
termout(F, 't1', 96, 500, 860, 240, './first_word "a" "b" | cat -e', list('$'), 64, 30)
termout(F, 't2', 1000, 500, 824, 240, './first_word "   " | cat -e', list('$'), 64, 30)
note(F, 'n1', 'argc != 2 → solo "\\n"', 96, 430, 'r', 30)
note(F, 'n2', 'sin palabras → solo "\\n"', 1000, 430, 'r', 30)
blur_filter(F)
wipe_in(F, F.t0)
tn = cf(F, 'numero'); mark(F, 'd3', tn - .1)
F.ft('t1', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, tn + .1, .35, 'expo.out'); slide(F, 'n1', tn + .3); typeout(F, 't1', [0], tn + .6)
tp = cf(F, 'palabras')
F.ft('t2', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, tp - .1, .35, 'expo.out'); slide(F, 'n2', tp + .1); typeout(F, 't2', [0], tp + .4)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · "␣␣lorem,ipsum␣␣"
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 460, IN, 76, 8, 'argv[1]')
pausa(F, 'pz', 96, 220, 'Pausa: ¿qué sale?', 640)
blur_filter(F)
wipe_in(F, F.t0)
te = cf(F, 'entrada')
F.ft('c', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, te - .1, .4, 'expo.out')
for k in (0, 1, 13, 14): F.to(f'c-h{k}', {'opacity': 1}, te + .3 + (k > 2) * 1.6, .2)
tq = F.t0 + .15
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · lorem,ipsum$ · la coma no separa
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 220, IN, 76, 8, 'argv[1]', extra='opacity:1')
termout(F, 't', 96, 450, 900, 230, './first_word "  lorem,ipsum  " | cat -e', list('lorem,ipsum$'), 64, 28)
note(F, 'nc', "la coma no separa: solo ' ' y '\\t'", 1060, 520, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
for k in range(2, 13): F.to(f'c-h{k}', {'opacity': 1}, F.t0 + .2 + (k - 2) * .04, .15)
typeout(F, 't', range(12), F.t0 + .3, .05)
tc = cf(F, 'coma'); F.to('c-h7', {'borderColor': OKG}, tc - .1, .2); F.to('t-o5', {'backgroundColor': 'rgba(166,227,161,.25)'}, tc - .1, .2)
slide(F, 'nc', cf(F, 'separador'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PLAN · 3 fases sobre la cinta
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
steps(F, 'pl', 96, 170, 1400, ['saltar separadores ( \' \' y \'\\t\' )', "escribir hasta el siguiente separador o '\\0'", 'al final, siempre: "\\n"'], 36, 96)
cinta(F, 'c', 96, 540, IN, 76, 8, 'argv[1]', extra='opacity:1')
ptr(F, 'p', 96, 540 + 76 + 48, 76, 'i')
blur_filter(F)
wipe_in(F, F.t0)
for k in range(3): F.set(f'pl-r{k}', {'opacity': 0}, F.t0)
ts = cf(F, 'saltar')
F.ft('pl-r0', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, ts - .1, .3, 'back.out(1.6)')
F.ft('p', {'opacity': 0}, {'opacity': 1}, ts, .2)
for k in (1, 2): F.to('p', {'x': k * 84}, ts + .2 + (k - 1) * .3, .25, 'power3.inOut')
tw = cf(F, 'escribir')
F.ft('pl-r1', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, tw - .1, .3, 'back.out(1.6)')
for k in range(3, 14):
    F.to(f'c-h{k - 1}', {'opacity': 1}, tw + (k - 3) * .17, .12); F.to('p', {'x': k * 84}, tw + (k - 3) * .17, .14, 'power2.out')
F.to('c-x13', {'opacity': 1}, tw + 11 * .17 + .1, .2)
F.ft('pl-r2', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'final') - .1, .3, 'back.out(1.6)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 HERRAMIENTAS · esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 160, 1080, ['if (argc == 2)', '{', '    while (________)      // fase 1', '        i++;', '    while (________)      // fase 2', '        write(1, &argv[1][i++], 1);', '}', 'write(1, "\\n", 1);       // fase 3'], 34, 'first_word.c · esqueleto', 1.5)
note(F, 'h1', 'herramienta · argc / argv', 1260, 230, 'b', 32)
note(F, 'h2', 'herramienta · recorrer un string', 1260, 330, 'b', 32)
note(F, 'h3', 'los huecos son tuyos', 1260, 480, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
ta = cf(F, 'argc'); hl(F, 'cd', [0], ta - .1); slide(F, 'h1', ta)
tw = cf(F, 'while'); unhl(F, 'cd', [0], tw - .1); hl(F, 'cd', [2, 4], tw - .1); slide(F, 'h2', tw)
slide(F, 'h3', cf(F, 'argv1') + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS DEL TESTER · el tab · solo espacios
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
termout(F, 'a1', 96, 210, 820, 220, './first_word "\\thello" | cat -e', list('^Ihello$'), 60, 28)
termout(F, 'a2', 96, 470, 820, 220, 'esperado', list('hello$'), 60, 28)
note(F, 'na', "olvidas '\\t': se escribe el tab (^I)", 96, 730, 'r', 30)
termout(F, 'b1', 1000, 210, 824, 220, './first_word "     " | cat -e', list('$'), 60, 28)
note(F, 'nb', 'solo espacios → solo "\\n"', 1000, 470, 'g', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
tt = cf(F, 'tab')
F.ft('a1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tt - .4, .35, 'expo.out'); typeout(F, 'a1', range(8), tt - .1, .05)
redch(F, 'a1', 0, tt + .4); redch(F, 'a1', 1, tt + .4)
F.ft('a2', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tt + .5, .35, 'expo.out'); typeout(F, 'a2', range(6), tt + .8, .05); slide(F, 'na', tt + .7)
te = cf(F, 'espacios')
F.ft('b1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, te - .3, .35, 'expo.out'); typeout(F, 'b1', [0], cf(F, 'salto') - .1)
slide(F, 'nb', cf(F, 'salto'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'cuchillo', '72% 50%', ['tu turno: escribe los dos bucles', 'compáralo con la animación del ejercicio'], ['escribe', 'animacion'], None, 130, 44)
