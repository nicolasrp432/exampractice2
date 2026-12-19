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


# ---- helpers de herramientas/argc (tabla argv, terminal de una línea, valor grande)
YB0, YB1 = 'rgba(249,226,175,0)', 'rgba(249,226,175,.3)'   # resaltado amarillo sobre la terminal
MONO = 'font-family:JBM,monospace;font-weight:700'
MK = '#DDD6FE'                                              # subrayado del subject (acento violeta)

def hi(F, sid, t, on=True, a=YB0, b=YB1):
    if on: F.ft(sid, {'backgroundColor': a}, {'backgroundColor': b}, t, .2)
    else: F.to(sid, {'backgroundColor': a}, t, .2)

def cmd(F, name, left, top, w, parts, size=48, h=110, extra='opacity:0'):
    """terminal de una línea: $> + tokens [(texto, color, id)]"""
    html_ = sp('$&gt; ', 'sub') + ''.join(sp(html.escape(t), c, F.i(i) if i else None) + ('' if k == len(parts) - 1 else ' ') for k, (t, c, i) in enumerate(parts))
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

_note = note
def note(F, name, txt, *a, **k):
    """note() con el texto en un solo span (el pill es flex y se comía los espacios junto a mono())"""
    return _note(F, name, f'<span style="white-space:pre">{txt}</span>', *a, **k)

def steps_(F, name, left, top, w, items, *a, **k):
    return steps(F, name, left, top, w, [f'<span>{t}</span>' for t in items], *a, **k)

Q = lambda s: f'<span style="color:{Z5}">"</span>{html.escape(s)}<span style="color:{Z5}">"</span>'

def trap(F, name, left, top, w, lab, cmd_, bad, ok, extra='opacity:0'):
    """tarjeta de trampa: título rojo, llamada, lo que sale (rojo) y lo esperado"""
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:470px;border:3px solid {RD};{extra}">'
                 f'<div class="a lab" style="left:34px;top:30px;text-transform:none;letter-spacing:0;font-size:32px;color:#B91C1C;white-space:nowrap">{lab}</div>'
                 f'<div class="a" style="left:34px;top:92px;height:58px;padding:0 18px;border-radius:14px;background:{TB};{MONO};font-size:28px;line-height:58px;color:{CT["str"]};white-space:pre">{html.escape(cmd_)}</div>'
                 f'<div class="a" style="left:34px;top:180px;font-size:28px;font-weight:600;color:{Z5}">sale</div>'
                 f'<div class="a" style="left:34px;top:220px;{MONO};font-weight:800;font-size:46px;color:#B91C1C;white-space:pre">{html.escape(bad)}</div>'
                 f'<div class="a" style="left:34px;top:310px;font-size:28px;font-weight:600;color:{Z5}">esperado</div>'
                 f'<div class="a" style="left:34px;top:350px;{MONO};font-weight:800;font-size:46px;color:{OKGD};white-space:pre">{html.escape(ok)}</div></div>')


# ======================================================================== Exam Rank 02 · nivel 1 · search_and_replace (16:9) · personaje: El Ninja Reemplazador (tabla de cortar)
SUBJ = ('Assignment name  : search_and_replace\nExpected files   : search_and_replace.c\nAllowed functions: write, exit\n----------------------------------------------------\n\n'
        'Write a program called search_and_replace that\n[[t3|takes 3 arguments]], the first arguments is a string\nin which to [[rl|replace a letter (2nd argument) by\nanother one (3rd argument).]]')
SUBJ2 = ('[[nl|If the number of arguments is not 3, just display a newline.]]\n\n'
         'If the second argument [[nc|is not contained in the first one]] (the string)\nthen the program [[rw|simply rewrites the string]] followed by a newline.')
PAP = 'Papache est un sabre'
POP = 'Popoche est un sobre'

# ---- F1 GANCHO · el Ninja Reemplazador
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'ninja', '50% 45%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · search_and_replace', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.03em">search_and_<span style="color:{GR}">replace</span></span>', top=200, size=88, w=1100, extra='opacity:1')
note(F, 'n0', 'El Ninja Reemplazador · la tabla de cortar', 96, 350, 'z', 30, 'opacity:1')
note(F, 'c0', '1 · recorre el string', 96, 490, 'b', 32)
note(F, 'c1', '2 · cambia ' + mono("'a'") + ' por ' + mono("'o'"), 96, 600, 'b', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
pop(F, 'c0', cf(F, 'recorre') - .1); pop(F, 'c1', cf(F, 'cambia') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 EL SUBJECT · takes 3 arguments · 2nd / 3rd argument
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 150, 1120, 520, 'subject · search_and_replace', SUBJ, 30)
note(F, 'n0', 'programa → main(argc, argv)', 1270, 200, 'z', 30)
note(F, 'n1', f'{mono("argv[1]")} · el string', 1270, 320, 'b', 30)
note(F, 'n2', f'{mono("argv[2]")} · la letra a buscar', 1270, 420, 'b', 30)
note(F, 'n3', f'{mono("argv[3]")} · la letra nueva', 1270, 520, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
slide(F, 'n0', cf(F, 'programa'))
mark(F, 't3', cf(F, 'tres') - .05, MK)
slide(F, 'n1', cf(F, 'string'))
tl = cf(F, 'letra'); mark(F, 'rl', tl - .05, MK); slide(F, 'n2', cf(F, 'buscar') - .1)
slide(F, 'n3', cf(F, 'otra') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 argc == 4 · si no, solo "\n" · si no aparece, tal cual
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
argtab(F, 't', 96, 150, 1200, [('argv[0]', Q('./search_and_replace'), 'el programa'), ('argv[1]', Q(PAP), 'el string'), ('argv[2]', Q('a'), 'buscar'), ('argv[3]', Q('o'), 'reemplazo')], 84, 36, 330)
bigval(F, 'bv', 1360, 150, 464, 366, 'argc', ['4'], GR, 180)
subcard(F, 'sub', 96, 590, 1728, 290, 'subject · search_and_replace', SUBJ2, 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'opacity': 0}, {'opacity': 1}, F.t0 + .05, .3)
tt = cf(F, 'tres')
for k in (1, 2, 3): pop(F, f't-r{k}', tt + (k - 1) * .12); F.ft(f't-s{k}', {'opacity': 0}, {'opacity': 1}, tt + .2 + (k - 1) * .12, .3)
ta = cf(F, 'argc'); pop(F, 't-r0', ta - .2); F.ft('t-s0', {'opacity': 0}, {'opacity': 1}, ta, .3)
pop(F, 'bv', ta)
t4 = cf(F, '4'); F.to('bv-v0', {'scale': 1.18}, t4 - .05, .15); F.to('bv-v0', {'scale': 1}, t4 + .1, .35, 'back.out(2.2)')
F.ft('sub', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'si') - .3, .4, 'expo.out')
mark(F, 'nl', cf(F, 'salto') - .1, MK)
mark(F, 'nc', cf(F, 'aparece') - .1, MK); mark(F, 'rw', cf(F, 'escribe') - .05, MK)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · "zaz" "art" "zul"
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'ejemplo del subject', extra='opacity:1')
cmd(F, 'c1', 96, 210, 1500, [('./search_and_replace', 'fn', None), ('"zaz"', 'str', 'a1'), ('"art"', 'str', 'a2'), ('"zul"', 'str', 'a3'), ('|', 'sub', None), ('cat -e', 'fn', None)], 44, 120)
for k, (ix, v) in enumerate([('argv[1]', 'zaz'), ('argv[2]', 'art'), ('argv[3]', 'zul')]):
    note(F, f'n{k}', f'{mono(ix)}  {mono(chr(34) + v + chr(34), Z9)}', 96 + k * 420, 390, 'z', 32)
pausa(F, 'pz', 96, 560, 'Pausa: ¿qué sale?', 640)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
for k, w_ in enumerate(['zaz', 'art', 'zul']):
    tw = cf(F, w_); hi(F, f'a{k + 1}', tw - .05); pop(F, f'n{k}', tw - .05)
pausa_run(F, 'pz', F.t0 + .15, F.t1 - .5 - (F.t0 + .15))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · solo "\n" · "art" no es una letra
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
termout(F, 't', 96, 150, 1120, 210, './search_and_replace "zaz" "art" "zul" | cat -e', list('$'), 64, 30)
note(F, 'ns', 'solo el salto de línea', 1270, 220, 'g', 34)
cinta(F, 'c', 96, 470, 'art', 118, 10, 'argv[2]')
note(F, 'nx', f"{mono('argv[2][1]')} = {mono(chr(39) + 'r' + chr(39))}  ≠  {mono(chr(39) + chr(92) + '0' + chr(39))}", 680, 480, 'r', 36)
note(F, 'nd', '→ deben ser una sola letra', 680, 590, 'r', 34)
note(F, 'nb', f'{mono("argv[2]")} y {mono("argv[3]")}: exactamente un carácter', 96, 740, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
typeout(F, 't', [0], F.t0 + .5); slide(F, 'ns', cf(F, 'salto') - .1)
ta = cf(F, 'art')
F.ft('c', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta - .1, .4, 'expo.out')
slide(F, 'nb', cf(F, 'segundo') - .1)
for k in (0, 1, 2): F.to(f'c-h{k}', {'opacity': 1}, cf(F, 'exactamente') + k * .15, .15)
tc = cf(F, 'compruebas')
for k in (0, 1, 2): F.to(f'c-h{k}', {'opacity': 0}, tc - .1, .15)
F.to('c-x1', {'opacity': 1}, tc + .2, .2); F.shake('c-c1', tc + .3, 6, 3)
slide(F, 'nx', tc + .3)
slide(F, 'nd', tc + .9)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PLAN · pasos + esqueleto con huecos
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
steps_(F, 'pl', 96, 170, 820, [f'validar {mono("argc")} y las dos letras', f'recorrer {mono("argv[1]")}', 'si es la letra buscada → escribe la nueva', 'si no → el carácter original', f'al final: {mono(chr(34) + chr(92) + "n" + chr(34))}'], 32, 104)
codeblock(F, 'cd', 980, 160, 844, ['if (argc == 4 && ________ && ________)', '{', '    while (argv[1][i])', '    {', '        if (________)', '            write(1, ____, 1);', '        else', '            write(1, ____, 1);', '        i++;', '    }', '}', 'write(1, "\\n", 1);'], 30, 'search_and_replace.c · esqueleto', 1.45)
note(F, 'nh', 'los huecos son tuyos', 96, 720, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
def row(k, t): F.ft(f'pl-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .1, .3, 'back.out(1.6)')
tv = cf(F, 'validar'); row(0, tv); hl(F, 'cd', [0], tv)
tr = cf(F, 'recorrer'); row(1, tr); unhl(F, 'cd', [0], tr); hl(F, 'cd', [2], tr)
ts = cf(F, 'si'); row(2, ts); unhl(F, 'cd', [2], ts); hl(F, 'cd', [4, 5], ts)
tn = cf(F, 'si', 2); row(3, tn); unhl(F, 'cd', [4, 5], tn); hl(F, 'cd', [6, 7], tn)
tz = cf(F, 'salto'); row(4, tz); unhl(F, 'cd', [6, 7], tz); hl(F, 'cd', [11], tz)
slide(F, 'nh', tv + .8)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 NO MODIFICAS LA MEMORIA · decides qué escribir
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
cinta(F, 'c', 96, 220, PAP, 72, 8, 'argv[1] · no cambia', idx=False)
termout(F, 't', 96, 400, 1500, 230, './search_and_replace "Papache est un sabre" "a" "o"', list(POP), 60, 30)
note(F, 'nm', 'no modificas la memoria: decides qué escribir', 96, 700, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .15, .35, 'expo.out')
for k in (1, 3, 16): F.to(f'c-h{k}', {'opacity': 1}, cf(F, 'memoria') - .1, .2)
slide(F, 'nm', cf(F, 'memoria'))
tb = cf(F, 'basta')
typeout(F, 't', range(len(POP)), tb, .07)
for k in (1, 3, 16): F.to(f't-o{k}', {'color': CT['kw'], 'backgroundColor': 'rgba(203,166,247,.22)'}, tb + k * .07 + .05, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · argc == 3 · aceptar "art" · perder el "\n"
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
trap(F, 't0', 96, 220, 560, 'argc == 3', '"zaz" "r" "u"', '$', 'zaz$')
trap(F, 't1', 680, 220, 560, 'aceptar "art"', '"zaz" "art" "zul"', 'zzz$', '$')
trap(F, 't2', 1264, 220, 560, 'perder el "\\n"', '"zaz" "r" "u"', 'zaz', 'zaz$')
note(F, 'n0', 'argv[0] también cuenta', 96, 730, 'r', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, w_ in enumerate(['comprobar', 'aceptar', 'perder']): pop(F, f't{k}', cf(F, w_) - .1)
slide(F, 'n0', cf(F, 'nombre') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'ninja', '50% 45%', ['tu turno: la validación y el bucle', 'compáralos con la animación del ejercicio'], ['escribe', 'animacion'], None, 130, 44)
