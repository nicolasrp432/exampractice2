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



# ======================================================================== Exam Rank 02 · nivel 1 · fizzbuzz (16:9) · personaje: El Microondas que cuenta mal
SUBJ = ('Assignment name  : fizzbuzz\nExpected files   : fizzbuzz.c\nAllowed functions: [[al|write]]\n------------------------------------------------------------\n\n'
        'Write a program that [[s1|prints the numbers from 1 to 100]], each\nseparated by a newline.\n\n'
        'If the number is a [[s3|multiple of 3, it prints \'fizz\']] instead.\n\n'
        'If the number is a [[s5|multiple of 5, it prints \'buzz\']] instead.\n\n'
        'If the number is [[s15|both a multiple of 3 and a multiple of 5]],\nit prints \'fizzbuzz\' instead.')

def chip(F, name, txt, left, top, kind='z', size=40, w=None, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'r': (RD50, RD, '#B91C1C'), 'g': (OKG50, OKG, OKGD)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;{f"width:{w}px;" if w else ""}height:{size * 2}px;padding:0 {size * .6:.0f}px;border-radius:{size * .5:.0f}px;background:{bg};border:3px solid {bd};'
                 f'font-family:JBM,monospace;font-weight:800;font-size:{size}px;line-height:{size * 2 - 6}px;color:{fg};text-align:center;white-space:nowrap;{extra}">{txt}</div>')

# ---- F1 GANCHO · el Microondas
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'microondas', '75% 50%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · fizzbuzz', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">fizz<span style="color:{GR}">buzz</span></span>', top=200, size=124, w=1000, extra='opacity:1')
note(F, 'n0', 'El Microondas que cuenta mal', 96, 370, 'z', 30, 'opacity:1')
for k, (t, kind) in enumerate([('1', 'z'), ('2', 'z'), ('fizz', 'b'), ('4', 'z'), ('buzz', 'b')]):
    chip(F, f'c{k}', t, 96 + sum([110, 110, 200, 110][:k]), 520, kind, 40)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
tc = cf(F, 'cuenta', 2)
for k in range(5): pop(F, f'c{k}', tc + k * .32 if k < 2 else cf(F, 'grita') + (k - 2) * .35)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 SUBJECT
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 140, 1180, 730, 'subject · fizzbuzz', SUBJ, 28)
note(F, 'n1', 'del 1 al 100 · cada uno + "\\n"', 1330, 250, 'b', 30)
chip(F, 'f3', '% 3 → fizz', 1330, 380, 'b', 36)
chip(F, 'f5', '% 5 → buzz', 1330, 490, 'b', 36)
chip(F, 'f15', 'los dos → fizzbuzz', 1330, 600, 'g', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
ti = cf(F, 'imprime'); mark(F, 's1', ti); slide(F, 'n1', cf(F, 'salto'))
for sid, cid, n in [('s3', 'f3', 1), ('s5', 'f5', 2), ('s15', 'f15', 3)]:
    t = cf(F, 'multiplo', n); mark(F, sid, t - .05); pop(F, cid, t + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 MÓDULO · n % 3 == 0
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 190, 900, sp('n', 'text') + sp(' % ', 'kw') + sp('3', 'num') + sp(' == ', 'sub') + sp('0', 'num'), 76, 170)
note(F, 'nm', '% = resto de la división', 1060, 240, 'b', 34)
code1(F, 'e1', 96, 440, 820, sp('9 % 3', 'text') + sp('  =  ', 'sub') + sp('0', 'str') + sp('   ✓ múltiplo', 'str'), 44, 110)
code1(F, 'e2', 96, 580, 820, sp('10 % 3', 'text') + sp(' =  ', 'sub') + sp('1', 'num') + sp('   ✕', 'sub'), 44, 110)
blur_filter(F)
wipe_in(F, F.t0)
tm = cf(F, 'modulo')
F.ft('c1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tm - .1, .4, 'expo.out'); slide(F, 'nm', tm + .3)
pop(F, 'e1', cf(F, 'n') + .4); pop(F, 'e2', cf(F, 'n') + .8)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · ¿30?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("n30")}" class="a card" style="left:96px;top:200px;width:520px;height:440px;opacity:0"><div class="a lab" style="left:40px;top:34px">n</div>'
      f'<div class="a disp" style="left:0;top:110px;width:520px;text-align:center;font-family:JBM,monospace;font-size:220px;color:{Z9}">30</div></div>')
pausa(F, 'pz', 760, 300, 'Pausa: ¿qué imprime?', 680)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'n30', F.t0 + .1)
tq = F.t0 + .25
pausa_run(F, 'pz', tq, F.t1 - .5 - tq)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · fizzbuzz · el orden importa
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
chip(F, 'ans', '30 → fizzbuzz', 96, 170, 'g', 52)
note(F, 'nb', '30 % 3 == 0  y  30 % 5 == 0', 96, 320, 'b', 32)
for k, (q, kind) in enumerate([('1º  ¿múltiplo de 15?  → fizzbuzz', 'b'), ('2º  ¿de 3?  → fizz', 'z'), ('3º  ¿de 5?  → buzz', 'z'), ('si no  → el número', 'z')]):
    chip(F, f'o{k}', q, 96, 420 + k * 108, kind, 34)
F.add(f'<div id="{F.i("bad")}" class="a card" style="left:1080px;top:420px;width:740px;height:300px;opacity:0;border:3px solid {RD}"><div class="a lab" style="left:36px;top:30px;color:#B91C1C">si preguntas el 3 primero</div>'
      f'<div class="a" style="left:36px;top:96px;font-family:JBM,monospace;font-weight:800;font-size:46px;color:{Z9};white-space:pre">30 → <span style="color:#B91C1C">fizz</span>  ✕</div>'
      f'<div class="a" style="left:36px;top:180px;font-size:30px;font-weight:600;color:{Z5};width:670px;line-height:1.3">el 15 nunca llega a comprobarse</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'ans', F.t0 + .05)
slide(F, 'nb', cf(F, 'multiplo') - .1)
ti = cf(F, 'importa')
pop(F, 'bad', ti - .2)
tp = cf(F, 'primero'); pop(F, 'o0', tp)
td = cf(F, 'despues'); pop(F, 'o1', td + .2); pop(F, 'o2', td + .5)
pop(F, 'o3', cf(F, 'else') + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 SOLO write · dígitos
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'Allowed functions: write')
F.add(f'<div id="{F.i("n42")}" class="a card" style="left:96px;top:220px;width:380px;height:300px;opacity:0"><div class="a lab" style="left:36px;top:30px">int n</div>'
      f'<div class="a" style="left:0;top:90px;width:380px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:150px;color:{Z9}">42</div></div>')
code1(F, 'd1', 560, 220, 1260, sp('n / 10', 'text') + sp(' + ', 'sub') + sp("'0'", 'str') + sp('   →  ', 'sub') + sp("'4'", 'str'), 50, 130)
code1(F, 'd2', 560, 390, 1260, sp('n % 10', 'text') + sp(' + ', 'sub') + sp("'0'", 'str') + sp('   →  ', 'sub') + sp("'2'", 'str'), 50, 130)
note(F, 'n1', 'si n < 10: un solo dígito', 560, 570, 'b', 32)
note(F, 'n2', '100 es buzz → nunca 3 dígitos', 560, 670, 'g', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'write') - .2, .3, 'expo.out')
pop(F, 'n42', cf(F, '42') - .1)
td = cf(F, 'digitos')
pop(F, 'd1', td + .1); pop(F, 'd2', cf(F, '10', 2) - .1)
slide(F, 'n1', cf(F, 'caracter') + .2)
slide(F, 'n2', cf(F, '100') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 PLAN · esqueleto con huecos
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
steps(F, 'pl', 96, 170, 820, ['bucle del 1 al 100, incluido', 'decidir: fizzbuzz, fizz, buzz o el número', 'siempre: "\\n"'], 34, 110)
codeblock(F, 'cd', 980, 170, 844, ['int\tn = 1;', '', 'while (n <= ___)', '{', '    if (________)', '        ...', '    ...', '    write(1, "\\n", 1);', '    n++;', '}'], 32, 'fizzbuzz.c · esqueleto', 1.45)
blur_filter(F)
wipe_in(F, F.t0)
for k in range(3): F.set(f'pl-r{k}', {'opacity': 0}, F.t0)
F.ft('cd', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
tb = cf(F, 'bucle'); F.ft('pl-r0', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, tb - .1, .3, 'back.out(1.6)'); hl(F, 'cd', [2], tb)
tv = cf(F, 'decides'); F.ft('pl-r1', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, tv - .1, .3, 'back.out(1.6)'); unhl(F, 'cd', [2], tv); hl(F, 'cd', [4, 5, 6], tv)
ts = cf(F, 'siempre'); F.ft('pl-r2', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, ts - .1, .3, 'back.out(1.6)'); unhl(F, 'cd', [4, 5, 6], ts); hl(F, 'cd', [7], ts)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS DEL TESTER
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas del tester', extra='opacity:0;color:#B91C1C')
for k, (lab, ok, bad) in enumerate([('empezar en 0', '1$', '0$'), ('parar en 99', 'buzz$  (100)', 'falta la última línea'), ('mayúscula', 'fizz$', 'Fizz$')]):
    F.add(f'<div id="{F.i("t" + str(k))}" class="a card" style="left:{96 + k * 590}px;top:230px;width:550px;height:420px;opacity:0;border:3px solid {RD}">'
          f'<div class="a lab" style="left:34px;top:30px;color:#B91C1C">{lab}</div>'
          f'<div class="a" style="left:34px;top:100px;font-size:28px;font-weight:600;color:{Z5}">sale</div>'
          f'<div class="a" style="left:34px;top:140px;font-family:JBM,monospace;font-weight:800;font-size:{40 if len(bad) < 12 else 30}px;color:#B91C1C;white-space:nowrap">{bad}</div>'
          f'<div class="a" style="left:34px;top:250px;font-size:28px;font-weight:600;color:{Z5}">esperado</div>'
          f'<div class="a" style="left:34px;top:290px;font-family:JBM,monospace;font-weight:800;font-size:40px;color:{OKGD};white-space:nowrap">{ok}</div></div>')
note(F, 'nc', 'el corrector compara cada byte', 96, 720, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for k, w_ in enumerate(['empezar', 'parar', 'escribir']): pop(F, f't{k}', cf(F, w_) - .1)
slide(F, 'nc', cf(F, 'corrector') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'microondas', '75% 50%', ['tu turno: las condiciones, en el orden correcto', 'compáralo con la animación del ejercicio'], ['escribe', 'animacion'], None, 130, 42)
