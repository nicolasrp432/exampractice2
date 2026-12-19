# ======================================================================== Fundamentos 02 · 2 · Código ASCII y caracteres (16:9)
import math as _m
RDC = '#F38BA8'      # rojo Catppuccin (resultados malos dentro de la terminal)

def chl_(c, col='str', i=None):
    """literal de carácter C coloreado: chl_('a') → 'a'"""
    return sp(html.escape(f"'{c}'"), col, i)

def spo(t, c, i):
    """token de código con opacidad 0 (aparece por partes)"""
    return f'<span id="{F_.i(i)}" style="color:{CT[c]};opacity:0">{t}</span>'

def bigtile(F, name, lab, ch, num, left, top, w=480, h=420, extra='opacity:0'):
    """ancla grande: etiqueta + carácter entre comillas + «= número» (#name-n)"""
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a lab" style="left:0;top:34px;width:{w}px;text-align:center">{lab}</div>'
                 f'<div class="a mono" style="left:0;top:96px;width:{w}px;text-align:center;font-size:150px;font-weight:800;line-height:1;color:{Z9}">{html.escape(ch)}</div>'
                 f'<div id="{F.i(name + "-n")}" class="a mono" style="left:0;top:282px;width:{w}px;text-align:center;font-size:88px;font-weight:800;line-height:1;color:{GR};opacity:0">= {num}</div></div>')

def ctile(F, name, ch, num, left, top, cs=170, tone='v', extra='opacity:0'):
    """carácter + su código debajo (#name-b = caja)"""
    bg, bd, fg = {'v': ('#FFFFFF', Z2, Z9), 'a': (GR50, GR, GRD)}[tone]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:{cs}px;{extra}">'
                 f'<div id="{F.i(name + "-b")}" class="a" style="left:0;top:0;width:{cs}px;height:{cs}px;border-radius:26px;background:{bg};border:3px solid {bd};box-shadow:0 2px 6px rgba(24,24,27,.06),0 24px 44px -26px rgba(24,24,27,.35)"></div>'
                 f'<div class="a mono" style="left:0;top:22px;width:{cs}px;text-align:center;font-size:{cs * .4:.0f}px;font-weight:800;line-height:1;color:{fg}">{html.escape(ch)}</div>'
                 f'<div class="a mono" style="left:0;top:{cs - 58}px;width:{cs}px;text-align:center;font-size:34px;font-weight:700;line-height:1;color:{GR}">{num}</div></div>')

def strip(F, name, left, top, letters, cs=120, gap=14, idx=True, nums=None, extra='opacity:0'):
    """fila de letras: celdas #name-c{k}, índices #name-i{k} (≥ 28 px), números opcionales #name-n{k}"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(letters)}px;height:{cs + 60}px;{extra}">'
    for k, c in enumerate(letters):
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:{cs * .2:.0f}px;background:#FFFFFF;border:3px solid {Z2};'
                f'text-align:center;line-height:{cs - 6}px;font-family:JBM,monospace;font-weight:800;font-size:{cs * .46:.0f}px;color:{Z9}">{html.escape(c)}</div>')
        if idx: out += f'<div id="{F.i(name + "-i" + str(k))}" class="a mono" style="left:{k * st}px;top:{cs + 10}px;width:{cs}px;text-align:center;font-size:32px;font-weight:700;color:{GR};opacity:0">{k}</div>'
        if nums and nums.get(k): out += f'<div id="{F.i(name + "-n" + str(k))}" class="a mono" style="left:{k * st - 20}px;top:{cs + 10}px;width:{cs + 40}px;text-align:center;font-size:30px;font-weight:700;color:{GR};opacity:0">{nums[k]}</div>'
    return F.add(out + '</div>')

def lit(F, sid, t, col='rgba(250,179,135,.28)'):
    F.ft(sid, {'backgroundColor': 'rgba(250,179,135,0)'}, {'backgroundColor': col}, t - .05, .2)

def fts(F, names, a, b, t, d=.3, e='power3.out'):
    for n_ in names: F.ft(n_, dict(a), dict(b), t, d, e)

def pop(F, name, t, dy=40, d=.35, e='back.out(1.8)'):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, d, e)

def slide(F, name, t, dx=-30, d=.3):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, d, 'back.out(2)')

# ---- F1 GANCHO
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'regla', '70% 40%')
close_stage(F)
kicker(F, 'k', 'Módulo 02 · lección 2', extra='opacity:1')
title(F, 'h1', f'Código ASCII<br>y <span style="color:{GR}">caracteres</span>', top=210, size=112, extra='opacity:1')
note(F, 'n1', 'un char = un número de 1 byte', 96, 520, 'k', 34)
note(F, 'n2', f'tabla ASCII: <span style="font-family:JBM,monospace;font-weight:700">65</span> → <span style="font-family:JBM,monospace;font-weight:700">\'A\'</span>', 96, 620, 'b', 34)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
pop(F, 'n1', cf(F, 'char') - .1, 30)
pop(F, 'n2', cf(F, 'ascii') - .1, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 TRES ANCLAS · '0' = 48 · 'A' = 65 · 'a' = 97
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
note(F, 'nm', 'no hace falta memorizar la tabla', 96, 160, 'z', 30)
title(F, 'h1', 'Basta con tres anclas', top=260, size=72)
for k, (lab, ch, num, x) in enumerate([('carácter cero', "'0'", 48, 96), ('A mayúscula', "'A'", 65, 720), ('a minúscula', "'a'", 97, 1344)]):
    bigtile(F, f't{k}', lab, ch, num, x, 380)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'nm', F.t0 + .15, 20)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'tres') - .1, .4, 'expo.out')
for k, (wc, n_, wn) in enumerate([('0', 1, '48'), ('a', 1, '65'), ('a', 2, '97')]):
    pop(F, f't{k}', cf(F, wc, n_) - .15, 60, .4)
    F.ft(f't{k}-n', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, wn) - .1, .35, 'back.out(2.2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 BLOQUES CONSECUTIVOS · 48–57 · 65–90 · 97–122 (hueco 91–96)
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
X = lambda v: 96 + (v - 44) * 1728 / 82
title(F, 'h1', 'Cada bloque es consecutivo', top=160, size=64)
F.add(f'<div id="{F.i("ax")}" class="a" style="left:96px;top:572px;width:1728px;height:6px;border-radius:3px;background:{Z3};transform-origin:0 50%"></div>')
ISL = [('dg', 'dígitos', "'0'…'9'", 48, 57), ('up', 'mayúsculas', "'A' … 'Z'", 65, 90), ('lo', 'minúsculas', "'a' … 'z'", 97, 122)]
for nm, lab, rg, a_, b_ in ISL:
    x0, x1 = X(a_), X(b_ + 1)
    F.add(f'<div id="{F.i(nm)}" class="a" data-layout-allow-overlap style="left:{x0:.0f}px;top:340px;width:{x1 - x0:.0f}px;height:230px;opacity:0">'
          f'<div class="a" style="left:0;top:0;width:{x1 - x0:.0f}px;text-align:center;font-size:30px;font-weight:700;color:{GRD};white-space:nowrap">{lab}</div>'
          f'<div class="a" style="left:0;top:60px;width:{x1 - x0:.0f}px;height:150px;border-radius:24px;background:{GR50};border:3px solid {GR};text-align:center;line-height:144px;'
          f'font-family:JBM,monospace;font-weight:800;font-size:{36 if nm == "dg" else 48}px;color:{GRD};white-space:nowrap">{html.escape(rg)}</div></div>')
    F.add(f'<div id="{F.i(nm + "-a")}" class="a mono" style="left:{x0 - 10:.0f}px;top:596px;width:120px;font-size:36px;font-weight:800;color:{Z9};opacity:0">{a_}</div>')
    F.add(f'<div id="{F.i(nm + "-b")}" class="a mono" style="left:{x1 - 130:.0f}px;top:596px;width:140px;text-align:right;font-size:36px;font-weight:800;color:{Z9};opacity:0">{b_}</div>')
gx0, gx1 = X(91), X(97)
F.add(f'<div id="{F.i("gap")}" class="a" data-layout-allow-overlap style="left:{gx0 + 8:.0f}px;top:400px;width:{gx1 - gx0 - 16:.0f}px;height:150px;border-radius:20px;border:4px dashed {AM7};background:{AM50};opacity:0"></div>')
note(F, 'gn', 'entre \'Z\' y \'a\': 91–96 = <span style="font-family:JBM,monospace;font-weight:700">[ \\ ] ^ _ `</span> (no son letras)', 640, 700, 'a', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('ax', {'scaleX': 0}, {'scaleX': 1}, cf(F, 'consecutivo') - .1, .6, 'power2.out')
for nm, w_, a_, b_ in [('dg', 'digitos', '48', '57'), ('up', 'mayusculas', '65', '90'), ('lo', 'minusculas', '97', '122')]:
    F.ft(nm, {'scaleX': .2, 'opacity': 0}, {'scaleX': 1, 'opacity': 1}, cf(F, w_) - .1, .4, 'expo.out')
    pop(F, nm + '-a', cf(F, a_) - .1, 20, .25); pop(F, nm + '-b', cf(F, b_) - .1, 20, .25)
tg = cf(F, '90') + .2
F.ft('gap', {'scale': .7, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tg, .35, 'back.out(2)')
pop(F, 'gn', tg + .25, 20)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 COMPARAR · if (c >= 'a' && c <= 'z')
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 1180, sp('if', 'kw') + sp(' (', 'sub') + sp(sp('c', 'text') + sp(' &gt;= ', 'sub') + chl_('a'), 'text', F.i('p1')) + sp(' &amp;&amp; ', 'sub')
      + sp(sp('c', 'text') + sp(' &lt;= ', 'sub') + chl_('z'), 'text', F.i('p2')) + sp(')', 'sub'), 60, 160)
ABCs = 'abcdefghijklmnopqrstuvwxyz'
strip(F, 'ab', 96, 440, list(ABCs), 62, 4, idx=False, nums={0: '97', 25: '122'})
F.add(f'<div id="{F.i("br")}" class="a" data-layout-allow-overlap style="left:96px;top:400px;width:1712px;height:26px;border:5px solid {GR};border-bottom:none;border-radius:14px 14px 0 0;opacity:0"></div>')
note(F, 'nc', 'son números → se pueden comparar', 1320, 220, 'b', 30)
note(F, 'nq', "comillas simples: <span style=\"font-family:JBM,monospace;font-weight:800\">'a'</span>, no <span style=\"font-family:JBM,monospace;text-decoration:line-through\">97</span>", 96, 640, 'g', 36)
blur_filter(F)
wipe_in(F, F.t0)
slide(F, 'nc', cf(F, 'numeros') - .1)
F.ft('ab', {'opacity': 0}, {'opacity': 1}, F.t0 + .15, .3)
for k in range(26): F.ft(f'ab-c{k}', {'y': 30}, {'y': 0}, F.t0 + .15 + k * .025, .3, 'back.out(2)')
pop(F, 'c1', cf(F, 'c') - .2, 40, .4, 'expo.out')
tm = cf(F, 'mayor'); lit(F, 'p1', tm)
F.to('ab-c0', {'borderColor': GR, 'backgroundColor': GR50}, tm + .1, .2); pop(F, 'ab-n0', tm + .1, 15, .25)
tn = cf(F, 'menor'); lit(F, 'p2', tn)
F.to('ab-c25', {'borderColor': GR, 'backgroundColor': GR50}, tn + .1, .2); pop(F, 'ab-n25', tn + .1, 15, .25)
tz = cf(F, 'z'); F.ft('br', {'scaleX': 0, 'opacity': 0}, {'scaleX': 1, 'opacity': 1}, tz, .5, 'power2.out')
for k in range(1, 25): F.to(f'ab-c{k}', {'backgroundColor': GR50}, tz + .1 + k * .015, .2)
pop(F, 'nq', cf(F, 'comillas') - .1, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 CUENTAS · minúscula − 32 = mayúscula
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
PAIRS = [('a', 97, 'A', 65), ('b', 98, 'B', 66), ('z', 122, 'Z', 90)]
F.add(f'<div id="{F.i("ll")}" class="a lab" style="left:96px;top:150px;opacity:0">minúsculas</div>')
F.add(f'<div id="{F.i("lu")}" class="a lab" style="left:96px;top:756px;opacity:0">mayúsculas</div>')
for k, (lc, ln, uc, un) in enumerate(PAIRS):
    x = 96 + k * 320
    ctile(F, f'l{k}', f"'{lc}'", ln, x, 200)
    ctile(F, f'u{k}', f"'{uc}'", un, x, 560)
    arrow(F, f'd{k}', x + 55, 392, x + 55, 540, GR, 6)
    arrow(F, f'up{k}', x + 115, 540, x + 115, 392, Z4, 6)
    F.add(f'<div id="{F.i("m" + str(k))}" class="a mono" style="left:{x - 60}px;top:446px;width:100px;text-align:right;font-size:30px;font-weight:800;color:{GR};opacity:0">−32</div>')
    F.add(f'<div id="{F.i("q" + str(k))}" class="a mono" style="left:{x + 132}px;top:446px;width:100px;font-size:30px;font-weight:800;color:{Z5};opacity:0">+32</div>')
code1(F, 'c1', 1100, 250, 724, chl_('a') + sp(' - ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + chl_('A'), 56, 140)
code1(F, 'c2', 1100, 420, 724, sp('97', 'num') + sp(' - ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + sp('65', 'num'), 56, 140)
note(F, 'ns', 'siempre 32 de distancia', 1100, 620, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
tl_ = cf(F, 'minuscula'); pop(F, 'll', tl_ - .1, 20, .3)
for k in range(3): pop(F, f'l{k}', tl_ - .1 + k * .1, 40)
tu = cf(F, 'mayuscula'); pop(F, 'lu', tu - .1, 20, .3)
for k in range(3): pop(F, f'u{k}', tu - .1 + k * .1, 40)
t3 = cf(F, '32')
for k in range(3):
    F.ft(f'd{k}', {'opacity': 0, 'y': -20}, {'opacity': 1, 'y': 0}, t3 - .1 + k * .1, .3, 'power2.out'); F.ft(f'm{k}', {'opacity': 0}, {'opacity': 1}, t3 + k * .1, .25)
    F.ft(f'up{k}', {'opacity': 0, 'y': 20}, {'opacity': 1, 'y': 0}, t3 + .3 + k * .1, .3, 'power2.out'); F.ft(f'q{k}', {'opacity': 0}, {'opacity': 1}, t3 + .4 + k * .1, .25)
slide(F, 'ns', t3 + .4)
ta = cf(F, 'a') - .1
pop(F, 'c1', ta, 40, .4, 'expo.out')
F.to('l0-b', {'borderColor': GR, 'backgroundColor': GR50}, ta, .2)
tA = cf(F, 'mayuscula', 2) - .2
F.to('u0-b', {'borderColor': GR, 'backgroundColor': GR50}, tA, .2); F.shake('u0', tA + .2, 6, 3)
pop(F, 'c2', cf(F, 'menos') + .2, 40, .4, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 PAUSA · ¿cuánto vale 'c' - 'a'?
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'predice antes de seguir')
code1(F, 'c1', 96, 300, 860, chl_('c') + sp(' - ', 'sub') + chl_('a') + sp('  →  ', 'ov') + sp('?', 'num'), 80, 190)
pausa(F, 'pz', 1080, 340, 'Pausa: ¿cuánto vale?', 660)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
pop(F, 'c1', cf(F, 'expresion') - .2, 40, .4, 'expo.out')
pausa_run(F, 'pz', F.t0 + .25, max(1.0, F.dur - .9))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 RESPUESTA 2 · posición en el alfabeto · rot_13 / rotone
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
F_ = F
code1(F, 'c1', 96, 170, 1100, chl_('c') + sp(' - ', 'sub') + chl_('a') + sp(' = ', 'sub') + f'<span id="{F.i("two")}" style="display:inline-block;color:{TT}">2</span>' + sp('   // 99 - 97', 'ov'), 64, 150)
strip(F, 'ab', 96, 420, list('abcdefgh'), 120, 14)
note(F, 'n0', 'la posición, contando desde 0', 96, 640, 'b', 34)
note(F, 'r1', '<span style="font-family:JBM,monospace;font-weight:800">rot_13</span>: posición + 13', 1240, 420, 'k', 34)
note(F, 'r2', '<span style="font-family:JBM,monospace;font-weight:800">rotone</span>: posición + 1', 1240, 530, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'c1', F.t0 + .05, 40, .4, 'expo.out')
F.ft('two', {'scale': 2.2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, F.t0 + .2, .45, 'back.out(2.4)')
tp = cf(F, 'posicion')
F.ft('ab', {'opacity': 0}, {'opacity': 1}, tp - .2, .2)
for k in range(8): F.ft(f'ab-c{k}', {'scale': 0}, {'scale': 1}, tp - .2 + k * .05, .3, 'back.out(2)')
F.to('ab-c2', {'borderColor': GR, 'backgroundColor': GR50, 'color': GRD}, cf(F, 'c') - .05, .2); F.ft('ab-c2', {'y': 0}, {'y': -16}, cf(F, 'c'), .25, 'back.out(3)')
t0_ = cf(F, 'contando')
for k in range(8): F.ft(f'ab-i{k}', {'y': -14, 'opacity': 0}, {'y': 0, 'opacity': 1}, t0_ - .1 + k * .07, .25, 'back.out(2)')
slide(F, 'n0', t0_)
slide(F, 'r1', cf(F, 'rot13') - .1, 30); slide(F, 'r2', cf(F, 'rotone') - .1, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 MÓDULO 26 · (c - 'a' + n) % 26 + 'a' · 'z' + 1 → 'a'
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
F_ = F
code1(F, 'fm', 96, 190, 1000, spo('(', 'sub', 'f1a') + spo('c', 'text', 'f1b') + spo(' - ', 'sub', 'f1c') + spo(html.escape("'a'"), 'str', 'f1d')
      + spo(' + ', 'sub', 'f2a') + spo('n', 'text', 'f2b') + spo(')', 'sub', 'f2c') + spo(' % ', 'sub', 'f3a') + spo('26', 'num', 'f3b')
      + spo(' + ', 'sub', 'f4a') + spo(html.escape("'a'"), 'str', 'f4b'), 56, 150)
for k, (txt, y) in enumerate([("c - 'a' → la posición (0..25)", 390), ('+ n → el desplazamiento', 476), ('% 26 → da la vuelta', 562), ("+ 'a' → vuelve a ser letra", 648)]):
    note(F, f'n{k}', f'<span style="font-family:JBM,monospace;font-weight:700">{html.escape(txt.split(" → ")[0])}</span> → {txt.split(" → ")[1]}', 96, y, 'z' if k < 3 else 'b', 30)
code1(F, 'ex', 96, 750, 1040, chl_('z') + sp(' + 1', 'num') + sp('  →  ', 'ov') + sp('(25 + 1) % 26 = 0', 'num') + sp('  →  ', 'ov') + chl_('a'), 40, 110)
CX, CY, R = 1490, 500, 255
ring = f'<div id="{F.i("rg")}" class="a" data-layout-allow-overlap style="left:0;top:0;width:1920px;height:1080px;opacity:0">'
ring += f'<div class="a disp" style="left:{CX - 150}px;top:{CY - 50}px;width:300px;text-align:center;font-size:64px;color:{Z9}">26</div><div class="a lab" style="left:{CX - 150}px;top:{CY + 24}px;width:300px;text-align:center">letras</div>'
for k, c in enumerate(ABCs):
    ang = -_m.pi / 2 + k * 2 * _m.pi / 26
    x, y = CX + R * _m.cos(ang) - 28, CY + R * _m.sin(ang) - 28
    hot = c in 'az'
    ring += (f'<div id="{F.i("r" + str(k))}" class="a" style="left:{x:.0f}px;top:{y:.0f}px;width:56px;height:56px;border-radius:50%;background:{GR50 if hot else "#FFFFFF"};border:3px solid {GR if hot else Z2};'
             f'text-align:center;line-height:50px;font-family:JBM,monospace;font-weight:800;font-size:30px;color:{GRD if hot else Z7}">{c}</div>')
ring += '</div>'
F.add(ring)
a0, a1 = -_m.pi / 2 - 2 * _m.pi / 26, -_m.pi / 2
R2 = R + 62
p0 = (CX + R2 * _m.cos(a0), CY + R2 * _m.sin(a0)); p1 = (CX + R2 * _m.cos(a1), CY + R2 * _m.sin(a1))
F.add(f'<svg class="a" width="1920" height="1080" style="left:0;top:0;overflow:visible"><path id="{F.i("arc")}" d="M{p0[0]:.1f} {p0[1]:.1f} A {R2} {R2} 0 0 1 {p1[0]:.1f} {p1[1]:.1f}" stroke="{GR}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="140" stroke-dashoffset="140"/>'
      f'<path id="{F.i("arh")}" d="M{p1[0] - 4:.1f} {p1[1] - 13:.1f} L{p1[0] + 14:.1f} {p1[1]:.1f} L{p1[0] - 4:.1f} {p1[1] + 13:.1f} Z" fill="{GR}" opacity="0"/></svg>')
blur_filter(F)
wipe_in(F, F.t0)
tv = cf(F, 'vuelta')
F.ft('rg', {'opacity': 0}, {'opacity': 1}, tv - .2, .2)
for k in range(26): F.ft(f'r{k}', {'scale': 0}, {'scale': 1}, tv - .2 + k * .03, .3, 'back.out(2)')
ta = tv + 1.0
F.ft('arc', {'attr': {'stroke-dashoffset': 140}}, {'attr': {'stroke-dashoffset': 0}}, ta, .5, 'power2.out'); F.ft('arh', {'opacity': 0}, {'opacity': 1}, ta + .45, .1)
F.shake('r0', ta + .5, 6, 3)
tm = cf(F, 'modulo')
pop(F, 'fm', tm - .3, 30, .35, 'expo.out')
fts(F, ['f3a', 'f3b'], {'opacity': 0}, {'opacity': 1}, tm, .3)
tp = cf(F, 'posicion'); fts(F, ['f1a', 'f1b', 'f1c', 'f1d'], {'opacity': 0}, {'opacity': 1}, tp - .1, .3); slide(F, 'n0', tp)
td = cf(F, 'desplazamiento'); fts(F, ['f2a', 'f2b', 'f2c'], {'opacity': 0}, {'opacity': 1}, td - .1, .3); slide(F, 'n1', td)
tm2 = cf(F, 'modulo', 2); lit(F, 'f3b', tm2); slide(F, 'n2', tm2)
pop(F, 'ex', tm2 + .35, 30, .35, 'expo.out')
ts = cf(F, 'sumar'); fts(F, ['f4a', 'f4b'], {'opacity': 0}, {'opacity': 1}, ts - .4, .3); slide(F, 'n3', ts - .4)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 DÍGITOS · '7' = 55 · 55 − 48 = 7 · c - '0' · ft_atoi
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("ca")}" class="a card" data-layout-allow-overlap style="left:96px;top:180px;width:380px;height:330px;opacity:0"><div class="a lab" style="left:0;top:30px;width:380px;text-align:center">el carácter</div>'
      f'<div class="a mono" style="left:0;top:84px;width:380px;text-align:center;font-size:130px;font-weight:800;line-height:1;color:{Z9}">\'7\'</div>'
      f'<div id="{F.i("c55")}" class="a mono" style="left:0;top:234px;width:380px;text-align:center;font-size:64px;font-weight:800;line-height:1;color:{GR};opacity:0">= 55</div></div>')
F.add(f'<div id="{F.i("ne")}" class="a disp" style="left:496px;top:270px;width:120px;text-align:center;font-size:110px;color:{RD};opacity:0">≠</div>')
F.add(f'<div id="{F.i("cb")}" class="a card" data-layout-allow-overlap style="left:636px;top:180px;width:380px;height:330px;opacity:0"><div class="a lab" style="left:0;top:30px;width:380px;text-align:center">el número</div>'
      f'<div class="a mono" style="left:0;top:84px;width:380px;text-align:center;font-size:130px;font-weight:800;line-height:1;color:{Z9}">7</div></div>')
DT = f'<div id="{F.i("dt")}" class="a" data-layout-allow-overlap style="left:1140px;top:180px;width:684px;height:330px;opacity:0">'
for r_, (lab, vals, col) in enumerate([('c', [f"'{d}'" for d in range(10)], Z9), ('', [str(48 + d) for d in range(10)], Z5), ("c - '0'", [str(d) for d in range(10)], GR)]):
    for d in range(10):
        DT += f'<div id="{F.i(f"d{r_}{d}")}" class="a mono" style="left:{d * 68}px;top:{r_ * 96}px;width:62px;height:76px;border-radius:14px;background:{"#FFFFFF" if r_ < 2 else GR50};border:2px solid {Z2 if r_ < 2 else GR200};text-align:center;line-height:72px;font-size:{28 if r_ == 0 else 30}px;font-weight:700;color:{col}{";opacity:0" if r_ == 2 else ""}">{html.escape(vals[d])}</div>'
DT += f'<div id="{F.i("dh")}" class="a" style="left:{7 * 68 - 6}px;top:-8px;width:74px;height:{2 * 96 + 92}px;border-radius:18px;border:4px solid {GR};opacity:0"></div></div>'
F.add(DT)
code1(F, 'c1', 96, 580, 1000, sp('c', 'text') + sp(' - ', 'sub') + chl_('0') + sp("    // 55 - 48 = 7", 'ov'), 60, 150)
F.add(f'<div id="{F.i("dl")}" class="a mono" style="left:1140px;top:480px;width:684px;text-align:center;font-size:30px;font-weight:700;color:{GR};opacity:0">c - \'0\'</div>')
note(F, 'fa', '<span style="font-family:JBM,monospace;font-weight:800">ft_atoi</span>: así convierte cada dígito', 96, 780, 'k', 34)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'ca', cf(F, '7') - .15, 50, .4)
t7 = cf(F, '7', 2); F.ft('ne', {'scale': .3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t7 - .3, .3, 'back.out(2.4)'); pop(F, 'cb', t7 - .2, 50, .4)
t55 = cf(F, '55'); F.ft('c55', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t55 - .1, .35, 'back.out(2.2)')
F.ft('dt', {'opacity': 0, 'x': 40}, {'opacity': 1, 'x': 0}, t55 + .3, .4, 'expo.out')
F.ft('dh', {'opacity': 0, 'scale': 1.2}, {'opacity': 1, 'scale': 1}, t55 + .8, .3, 'back.out(2)')
tr = cf(F, 'restas')
pop(F, 'c1', tr - .2, 40, .4, 'expo.out')
pop(F, 'dl', tr + .4, 15, .3)
for d in range(10): F.ft(f'd2{d}', {'y': -30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr + .5 + d * .05, .3, 'back.out(2)')
slide(F, 'fa', cf(F, 'ftatoi') - .15, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 EN EL EXAMEN · ulstr (subject real) + 2 preguntas
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'en el examen · ulstr', top=140)
SUBJ = ('Assignment name  : ulstr\nExpected files   : ulstr.c\nAllowed functions: write\n\n'
        'Write a program that takes a string and [[m1|reverses the case of all its letters]].\n[[m2|Other characters remain unchanged.]]')
subcard(F, 'sub', 96, 190, 1728, 350, 'subject · ulstr', SUBJ, 28)
qcard(F, 'q1', 96, 580, 846, '¿en qué rango está?', "letras: 'a'..'z' o 'A'..'Z'; el resto, igual", "rango", 170)
qcard(F, 'q2', 978, 580, 846, '¿cuánto sumo o resto?', "minúscula − 32 · mayúscula + 32", '±32', 170)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('sub', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .15, .45, 'expo.out')
mark(F, 'm1', cf(F, 'cambiar'))
mark(F, 'm2', cf(F, 'reves') + .2, 'rgba(253,230,138,1)')
for k, w_ in enumerate(['rango', 'cuanto']):
    t = cf(F, w_) - .3
    pop(F, f'q{k + 1}', t, 50, .4, 'back.out(1.6)')
    F.ft(f'q{k + 1}-a', {'opacity': 0, 'y': 10}, {'opacity': 1, 'y': 0}, t + .4, .3, 'expo.out')
    F.ft(f'q{k + 1}-c', {'opacity': 0, 'scale': .6}, {'opacity': 1, 'scale': 1}, t + .5, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRAMPA · ±32 sin comprobar el rango
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica', extra='opacity:0;color:#B91C1C')
note(F, 'n0', '± 32 a todo, sin mirar el rango', 96, 200, 'r', 34)
ROWS = [(' ', '-', '\\0', '32 - 32 = 0', "'\\0': corta el string", 'espacio'), ('7', '+', 'W', '55 + 32 = 87', "'7' ya no es un dígito", 'digito'),
        ('!', '+', 'A', '33 + 32 = 65', "'!' se vuelve una letra", 'signo')]
for k, (a_, op, b_, cm, nt, _) in enumerate(ROWS):
    code1(F, f'r{k}', 96, 310 + k * 130, 1000, chl_(a_) + sp(f' {op} ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + sp(html.escape(f"'{b_}'"), 'text', F.i(f'x{k}')) + sp(f'   // {cm}', 'ov'), 42, 110)
    note(F, f'e{k}', html.escape(nt), 1140, 331 + k * 130, 'r', 30)
note(F, 'bb', 'el corrector compara byte a byte', 96, 720, 'k', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
slide(F, 'n0', cf(F, 'sumar') - .1)
for k, row in enumerate(ROWS):
    t = cf(F, row[5]) - .15
    pop(F, f'r{k}', t, 30, .35, 'expo.out')
    F.ft(f'x{k}', {'color': CT['text']}, {'color': RDC}, t + .35, .2)
    slide(F, f'e{k}', t + .3, 30)
tb = cf(F, 'corrector') - .1
F.ft('bb', {'scale': 1.15, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tb, .35, 'back.out(2)'); F.shake('bb', tb + .9, 6, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 RESUMEN
F = Frame(12, 'app')
resumen(F, 'regla', '70% 40%', ["anclas: '0' = 48 · 'A' = 65 · 'a' = 97", 'rangos consecutivos: compara con \'a\' y \'z\'', '± 32 entre minúscula y mayúscula', "c - '0': del carácter al número"],
        ['tres', 'rangos', 'mas', 'caracter'], 'siguiente lección · Dos punteros', 120, 36)
