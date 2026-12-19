# ======================================================================== F1 GANCHO · 3 piezas
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'rosa', '50% 40%')
close_stage(F)
kicker(F, 'k', 'Módulo 00 · decisiones y bucles', extra='opacity:1')
title(F, 'h1', f'Todo programa en C<br>se construye con<br><span style="color:{BL}">3 piezas.</span>', top=200, size=96, extra='opacity:1')
for k, (w_, x) in enumerate([('variable', 96), ('if', 470), ('while', 844)]):
    piece_tile(F, f't{k}', k + 1, w_, x, 640, 340, 150)
note(F, 'pan', 'Hoy, en una panadería', 96, 830, 'k', 30)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, 7.5, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out')
F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
tp = c('piezas')
for k in range(3): F.ft(f't{k}', {'y': 80, 'rotationX': -60, 'opacity': 0}, {'y': 0, 'rotationX': 0, 'opacity': 1}, tp - .2 + k * .14, .4, 'back.out(1.6)')
F.ft('pan', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, c('panaderia') - .2, .35, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F2 ROSA · su día es un programa
F = Frame(2, 'app')
open_stage(F)
bgh(F, 'bg', 'rosa', '50% 40%')
close_stage(F)
F.add(f'<div id="{F.i("clk")}" class="a card" style="left:96px;top:170px;width:330px;height:150px;opacity:0"><div class="a lab" style="left:28px;top:24px">rosa abre a las</div>'
      f'<div class="a mono" style="left:28px;top:58px;font-size:72px;font-weight:800;color:{Z9}">05:00</div></div>')
DAY = ['int masas = 12;', 'if (masa_subio)', '    hornear();', 'while (masas > 0)', '    formar_barra();']
codeblock(F, 'cd', 96, 370, 760, DAY, 34, 'dia_de_rosa.c', 1.5)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.02}, {'scale': 1.1}, F.t0, F.dur, 'power1.inOut')
F.ft('clk', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
tpr = cf(F, 'programa')
F.ft('cd', {'y': 120, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'dia') - .2, .45, 'expo.out')
for k in range(5): F.ft(f'cd-l{k}', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'dia') + .05 + k * .12, .25, 'expo.out')
hl(F, 'cd', [0, 1, 3], tpr - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F3 PIEZA 1 · la variable = un frasco con etiqueta
F = Frame(3, 'app')
open_stage(F)
pcard(F, 'ph', 'frascos', 980, 150, 844, 560, '50% 55%', 'opacity:0')
close_stage(F)
piece_tile(F, 'pt', 1, 'variable', 96, 160, 420, 150, on=True)
title(F, 'h1', f'Un frasco<br>con <span style="color:{BL}">etiqueta.</span>', top=360, size=96)
for k, (lab, w_) in enumerate([('tamaño', 'tamano'), ('nombre', 'nombre'), ('algo dentro', 'dentro')]):
    note(F, f'n{k}', f'<b>{k + 1}</b>&nbsp; {lab}', 96 + k * 250, 620, 'b', 30)
jar(F, 'jar', 1250, 330, 'int', 'masas', ('12',), 260, 330, 'opacity:0')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('pt', {'x': -60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .08, .4, 'back.out(1.6)')
F.ft('h1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'frascos') - .2, .4, 'expo.out')
F.ft('ph', {'x': 300, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'guarda') - .2, .5, 'expo.out')
F.ft('ph-in', {'scale': 1.15}, {'scale': 1.0}, cf(F, 'guarda') - .2, 4, 'power2.out')
for k, w_ in enumerate(['tamano', 'nombre', 'dentro']):
    F.ft(f'n{k}', {'y': 30, 'scale': .8, 'opacity': 0}, {'y': 0, 'scale': 1, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(2)')
F.to('ph', {'opacity': .25}, cf(F, 'tamano') - .1, .3)
F.ft('jar', {'y': 120, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'tamano') - .1, .45, 'back.out(1.4)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F4 int masas = 12; · masas = masas - 1;
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("c1")}" class="a term" style="left:96px;top:190px;width:860px;height:150px;opacity:0"><div class="a" style="left:40px;top:40px;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:64px;line-height:72px">'
      f'<span id="{F.i("ty")}" style="color:{CT["ty"]};border-radius:12px;padding:0 6px">int</span> <span id="{F.i("nm")}" style="color:{CT["text"]};border-radius:12px;padding:0 6px">masas</span>'
      f'<span style="color:{CT["sub"]}"> = </span><span id="{F.i("vl")}" style="color:{CT["num"]};border-radius:12px;padding:0 6px">12</span><span style="color:{CT["sub"]}">;</span></div></div>')
F.add(f'<div id="{F.i("c2")}" class="a term" style="left:96px;top:580px;width:860px;height:150px;opacity:0"><div class="a" style="left:40px;top:40px;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:56px;line-height:72px">'
      f'<span style="color:{CT["text"]}">masas</span><span style="color:{CT["sub"]}"> = </span><span id="{F.i("rhs")}" style="color:{CT["text"]};border-radius:12px;padding:0 6px">masas - </span><span style="color:{CT["num"]}">1</span><span style="color:{CT["sub"]}">;</span></div></div>')
for k, (lab, x) in enumerate([('tamaño', 112), ('etiqueta', 300), ('lo de dentro', 560)]):
    note(F, f'l{k}', lab, x, 368, 'b', 28)
jar(F, 'jar', 1300, 220, 'int', 'masas', ('12', '11'), 300, 420)
note(F, 'same', 'mismo frasco, nuevo valor', 1170, 790, 'k', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('c1', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('jar', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .25, .45, 'expo.out')
for sel, w_, k in [('ty', 'tamano', 0), ('nm', 'etiqueta', 1), ('vl', 'dentro', 2)]:
    t = cf(F, w_)
    F.ft(sel, {'backgroundColor': 'rgba(37,99,235,0)'}, {'backgroundColor': 'rgba(37,99,235,.55)'}, t - .1, .15)
    F.ft(f'l{k}', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, t - .1, .3, 'back.out(2)')
    part = {'ty': 'jar-lid', 'nm': 'jar-lab', 'vl': 'jar-v0'}[sel]
    F.ft(part, {'scale': 1}, {'scale': 1.15}, t - .05, .15, 'power2.out'); F.to(part, {'scale': 1}, t + .12, .2)
tsi = cf(F, 'cambias')
F.ft('c2', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, tsi - .1, .4, 'expo.out')
tm = cf(F, 'menos')
F.ft('rhs', {'backgroundColor': 'rgba(37,99,235,0)'}, {'backgroundColor': 'rgba(37,99,235,.55)'}, tm - .5, .15)
tq = cf(F, 'quedan')
F.to('jar-v0', {'y': -60, 'opacity': 0}, tq, .25, 'power2.in')
F.ft('jar-v1', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, tq + .15, .3, 'back.out(2)')
F.ft('same', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'mismo') - .1, .3, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F5 PIEZA 2 · el if = mirar la masa y decidir
F = Frame(5, 'app')
open_stage(F)
bgh(F, 'bg', 'masa', '60% 45%')
close_stage(F)
piece_tile(F, 'pt', 2, 'if', 96, 160, 300, 150, on=True)
F.add(f'<div id="{F.i("dia")}" class="a" style="left:300px;top:380px;width:260px;height:260px;transform:rotate(45deg);border-radius:36px;background:#FFFFFF;border:4px solid {BL};box-shadow:0 30px 60px -30px rgba(37,99,235,.5);opacity:0"></div>')
F.add(f'<div id="{F.i("dq")}" class="a" style="left:300px;top:470px;width:260px;text-align:center;font-size:36px;font-weight:800;color:{Z9};line-height:1.1;opacity:0">¿ha<br>subido?</div>')
arrow(F, 'ay', 590, 510, 760, 420, OKG, 6); arrow(F, 'an', 590, 560, 760, 680, RD, 6)
note(F, 'si', 'sí → al horno', 780, 380, 'g', 32); note(F, 'no', 'no → espera', 780, 640, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, F.t0, F.dur, 'power1.out')
F.ft('pt', {'x': -60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .08, .4, 'back.out(1.6)')
tmi = cf(F, 'mira')
F.ft('dia', {'scale': .4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tmi - .1, .4, 'back.out(1.6)')
F.ft('dq', {'opacity': 0}, {'opacity': 1}, tmi + .1, .25)
ts = cf(F, 'subido')
F.ft('ay', {'opacity': 0}, {'opacity': 1}, ts, .2); F.ft('si', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'horno') - .2, .3, 'back.out(2)')
tn = cf(F, 'espera')
F.ft('an', {'opacity': 0}, {'opacity': 1}, tn - .5, .2); F.ft('no', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tn - .2, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F6 if (condición) { … } else { … }
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
IFC = ['if (masa_subio)', '{', '    hornear();', '}', 'else', '{', '    esperar();', '}']
codeblock(F, 'cd', 96, 170, 820, IFC, 44, 'el if', 1.4, marks={0: ('masa_subio', 'cond')})
F.add(f'<div id="{F.i("sw")}" class="a card" style="left:1060px;top:200px;width:760px;height:240px;opacity:0">'
      f'<div class="a lab" style="left:34px;top:30px">la condición vale…</div>'
      f'<div id="{F.i("tv")}" class="a disp" style="left:34px;top:80px;font-size:96px;color:{OKG};opacity:0">verdadera</div>'
      f'<div id="{F.i("fv")}" class="a disp" style="left:34px;top:80px;font-size:96px;color:{RD};opacity:0">falsa</div></div>')
note(F, 'r1', '→ se ejecuta lo de las llaves', 1060, 500, 'g', 32)
note(F, 'r2', '→ salta al else', 1060, 600, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .45, 'expo.out')
tp = cf(F, 'parentesis')
F.ft('cond', {'backgroundColor': 'rgba(250,179,135,0)', 'color': CT['num']}, {'backgroundColor': 'rgba(250,179,135,1)', 'color': TB}, tp - .1, .2)
F.ft('sw', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'condicion') - .2, .4, 'expo.out')
tv = cf(F, 'verdadera')
F.ft('tv', {'scale': 1.3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tv - .1, .25, 'back.out(2)')
hl(F, 'cd', [1, 2, 3], cf(F, 'ejecuta') - .1)
F.ft('r1', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'ejecuta') - .1, .3, 'expo.out')
tf = cf(F, 'falsa')
F.to('tv', {'opacity': 0}, tf - .1, .15); F.ft('fv', {'scale': 1.3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tf - .05, .25, 'back.out(2)')
unhl(F, 'cd', [1, 2, 3], tf); hl(F, 'cd', [4, 5, 6, 7], cf(F, 'else') - .2)
F.ft('r2', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'salta') - .1, .3, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F7 PIEZA 3 · el while = forma barras MIENTRAS quede masa
F = Frame(7, 'app')
open_stage(F)
bgh(F, 'bg', 'formar', '55% 45%')
close_stage(F)
piece_tile(F, 'pt', 3, 'while', 96, 160, 380, 150, on=True)
title(F, 'h1', f'No una barra:<br>barras <span style="color:{BL}">mientras</span><br>quede masa.', top=380, size=84)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.04}, {'scale': 1.14}, F.t0, F.dur, 'power1.inOut')
F.ft('pt', {'x': -60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .08, .4, 'back.out(1.6)')
F.ft('h1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'forma') - .2, .4, 'expo.out')
F.to('stage', {'z': -500}, F.t1 - .3, .3, 'power3.in')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F8 while (masas > 0) { forma; masas--; }
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
WC = ['while (masas > 0)', '{', '    formar_barra();', '    masas = masas - 1;', '}']
codeblock(F, 'cd', 96, 170, 820, WC, 44, 'el while', 1.45, marks={0: ('masas > 0', 'cond')})
F.add(f'<svg id="{F.i("loop")}" class="a" width="140" height="420" style="left:930px;top:190px;overflow:visible;opacity:0"><path d="M10 380 C110 380 110 380 110 210 C110 40 110 40 10 40" stroke="{BL}" stroke-width="10" fill="none" stroke-linecap="round"/>'
      f'<path d="M30 18 L4 40 L30 62" stroke="{BL}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')
jar(F, 'jar', 1200, 160, 'int', 'masas', ('3', '2', '1', '0'), 260, 300)
for k in range(3):
    F.add(f'<div id="{F.i("b" + str(k))}" class="a" style="left:{1150 + k * 130}px;top:600px;width:110px;height:250px;border-radius:55px;background:linear-gradient(90deg,#D6A86A,#F1D29C 45%,#C98E4E);border:3px solid #B07A3E;transform:rotate(14deg);opacity:0"></div>')
F.add(f'<div id="{F.i("ev")}" class="a card" style="left:96px;top:620px;width:820px;height:200px;opacity:0">'
      + ''.join(f'<div id="{F.i("e" + str(v))}" class="a mono" style="left:34px;top:62px;font-size:44px;font-weight:700;white-space:nowrap;color:{OKG if v else RD};opacity:0">{v} &gt; 0 → {"verdadero: otra vuelta" if v else "falso: fin del bucle"}</div>' for v in range(4)) + '</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
F.ft('jar', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .2, .45, 'expo.out')
tc = cf(F, 'mayor')
F.ft('cond', {'backgroundColor': 'rgba(250,179,135,0)', 'color': CT['num']}, {'backgroundColor': 'rgba(250,179,135,1)', 'color': TB}, tc - .1, .2)
F.ft('ev', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc, .35, 'expo.out')
F.ft('loop', {'opacity': 0}, {'opacity': 1}, cf(F, 'forma') - .2, .3)
t0 = cf(F, 'forma'); te = cf(F, 'termina'); per = (te - t0) / 3.4
for k in range(3):
    t = t0 + k * per
    if k: F.set(f'e{4 - k}', {'opacity': 0}, t)
    F.ft(f'e{3 - k}', {'opacity': 0, 'x': -20}, {'opacity': 1, 'x': 0}, t, .2, 'expo.out')
    hl(F, 'cd', [2], t, .1); unhl(F, 'cd', [2], t + per * .45, .1)
    F.ft(f'b{k}', {'y': -80, 'opacity': 0}, {'y': 0, 'opacity': 1}, t + .05, .3, 'back.out(1.6)')
    hl(F, 'cd', [3], t + per * .5, .1); unhl(F, 'cd', [3], t + per * .9, .1)
    F.set(f'jar-v{k}', {'opacity': 0}, t + per * .55); F.ft(f'jar-v{k + 1}', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t + per * .55, .2, 'back.out(2)')
tl = t0 + 3 * per
F.set('e1', {'opacity': 0}, tl); F.ft('e0', {'scale': 1.2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tl, .2, 'back.out(2)')
F.to('loop', {'opacity': .2}, tl, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F9 OJO · si olvidas restar → bucle infinito
F = Frame(9, 'app')
open_stage(F)
bgh(F, 'bg', 'noche', '50% 50%', 'linear-gradient(90deg,rgba(250,250,250,.97) 0%,rgba(250,250,250,.9) 38%,rgba(250,250,250,0) 58%)', 0)
close_stage(F)
codeblock(F, 'cd', 96, 170, 820, WC, 44, 'el while', 1.45)
F.add(f'<div id="{F.i("st")}" class="a" style="left:150px;top:460px;width:640px;height:8px;border-radius:4px;background:#F38BA8;transform-origin:0 50%;transform:scaleX(0)"></div>')
note(F, 'm', 'masas siempre vale 3', 96, 640, 'a', 30)
note(F, 'v', '3 > 0 → siempre verdadero', 96, 730, 'r', 30)
F.add(f'<div id="{F.i("inf")}" class="a disp" style="left:1060px;top:300px;font-size:300px;line-height:1;color:{RD};opacity:0">∞</div>')
note(F, 'bi', 'bucle infinito', 1110, 640, 'r', 40)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'opacity': 0}, {'opacity': 1}, F.t0, .3)
to = cf(F, 'olvidas')
hl(F, 'cd', [3], to - .1)
F.ft('st', {'scaleX': 0}, {'scaleX': 1}, cf(F, 'restar') - .05, .3, 'power3.inOut')
F.to('cd-l3', {'opacity': .35}, cf(F, 'restar') + .2, .2)
F.ft('m', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'cambia') - .2, .3, 'expo.out')
F.ft('v', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'verdadera') - .2, .3, 'expo.out')
tr = cf(F, 'rosa')
F.ft('bg', {'opacity': 0}, {'opacity': 1}, tr - .2, .5)
F.ft('bg-in', {'scale': 1.15}, {'scale': 1.0}, tr - .2, F.t1 - tr, 'power1.out')
ti = cf(F, 'infinito')
F.ft('inf', {'scale': .3, 'rotation': -90, 'opacity': 0}, {'scale': 1, 'rotation': 0, 'opacity': 1}, ti - .3, .45, 'back.out(1.6)')
F.ft('bi', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ti - .1, .3, 'back.out(2)')
F.to('inf', {'rotation': 360}, ti + .2, F.t1 - ti - .3, 'none')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F10 EL CONTADOR · i = 1; ... i++;
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
CC = ['int i = 1;', 'while (i <= 100)', '{', '    ...', '    i++;', '}']
codeblock(F, 'cd', 96, 170, 820, CC, 46, 'el contador', 1.45, marks={4: ('i++', 'pp')})
F.add(f'<div id="{F.i("ic")}" class="a card" style="left:1060px;top:200px;width:620px;height:420px;opacity:0"><div class="a lab" style="left:36px;top:30px;text-transform:none;font-family:JBM,monospace">int i</div>'
      + ''.join(f'<div id="{F.i("iv" + str(v))}" class="a mono" style="left:36px;top:90px;font-size:240px;font-weight:800;color:{BL};line-height:1;opacity:{1 if v == 1 else 0}">{v}</div>' for v in range(1, 6))
      + '</div>')
note(F, 'pl', 'i++  →  i = i + 1', 1060, 680, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
tco = cf(F, 'contador')
F.ft('ic', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, tco - .1, .4, 'expo.out')
hl(F, 'cd', [0], cf(F, 'empieza') - .1)
tv = cf(F, 'vuelta')
unhl(F, 'cd', [0], tv - .3); hl(F, 'cd', [4], tv)
F.ft('pp', {'backgroundColor': 'rgba(250,179,135,0)', 'color': CT['num']}, {'backgroundColor': 'rgba(250,179,135,1)', 'color': TB}, tv, .2)
for v in range(2, 6):
    t = tv + .15 + (v - 2) * .32
    F.set(f'iv{v - 1}', {'opacity': 0}, t); F.ft(f'iv{v}', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .18, 'power3.out')
F.ft('pl', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'mas') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F11 EL MÉTODO · fizzbuzz: ¿qué se repite? ¿qué se decide? ¿qué se guarda?
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'el método · pregunta antes de escribir')
F.add(f'<div id="{F.i("sub")}" class="a card" style="left:96px;top:200px;width:760px;height:620px;opacity:0">'
      f'<div class="a lab" style="left:34px;top:30px">subject · exam rank 02 · nivel 1</div>'
      f'<div class="a" style="left:34px;top:76px;width:690px;white-space:pre-wrap;font-family:JBM,monospace;font-size:25px;line-height:1.55;color:{Z7}">'
      f'Assignment name : <b style="color:{Z9}">fizzbuzz</b>\nAllowed functions: write\n\nWrite a program that prints the\n<span id="{F.i("s1")}" style="border-radius:8px;padding:0 4px">numbers from 1 to 100</span>, each\nseparated by a newline.\n\n'
      f'If the number is a <span id="{F.i("s2")}" style="border-radius:8px;padding:0 4px">multiple of 3</span>,\nit prints \'fizz\' instead. …</div></div>')
QS = [('¿Qué se repite?', 'contar del 1 al 100', 'while + contador', 'repite'), ('¿Qué se decide?', 'múltiplo de 3, de 5 o de los dos', 'if + %', 'decide'), ('¿Qué se guarda?', 'el número actual', 'variable i', 'guarda')]
for k, (q, a_, p_, _) in enumerate(QS):
    y = 200 + k * 210
    F.add(f'<div id="{F.i("q" + str(k))}" class="a card" data-layout-allow-overlap style="left:920px;top:{y}px;width:904px;height:186px;opacity:0">'
          f'<div class="a" style="left:30px;top:28px;font-size:44px;font-weight:800;letter-spacing:-.03em;color:{Z9}">{q}</div>'
          f'<div class="a" style="left:30px;top:100px;font-size:30px;font-weight:500;color:{Z5};white-space:nowrap">{a_}</div>'
          f'<div id="{F.i("p" + str(k))}" class="a" style="right:30px;top:58px;height:70px;padding:0 26px;border-radius:20px;background:{BL};color:#fff;font-family:JBM,monospace;font-weight:800;font-size:34px;line-height:70px;white-space:nowrap;opacity:0">{p_}</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('sub', {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'fizzbuzz') - .2, .45, 'expo.out')
for k, (_, _, _, w_) in enumerate(QS):
    t = cf(F, w_)
    F.ft(f'q{k}', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, t - .35, .4, 'expo.out')
F.ft('s1', {'backgroundColor': 'rgba(37,99,235,0)'}, {'backgroundColor': 'rgba(191,219,254,1)'}, cf(F, 'contar') - .05, .2)
F.ft('p0', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'while') - .05, .25, 'back.out(2)')
F.ft('s2', {'backgroundColor': 'rgba(37,99,235,0)'}, {'backgroundColor': 'rgba(191,219,254,1)'}, cf(F, 'multiplo') - .05, .2)
F.ft('p1', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'if') - .05, .25, 'back.out(2)')
F.ft('p2', {'scale': 1.4, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'variable') - .05, .25, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F12 PRUEBA A MANO · 3 fizz · 5 buzz · 15 fizzbuzz · el orden importa
F = Frame(12, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'prueba a mano')
OUTV = {3: 'fizz', 5: 'buzz', 6: 'fizz', 9: 'fizz', 10: 'buzz', 12: 'fizz', 15: 'fizzbuzz'}
for n in range(1, 16):
    x, y = 96 + ((n - 1) % 5) * 176, 200 + ((n - 1) // 5) * 170
    F.add(f'<div id="{F.i("n" + str(n))}" class="a card" data-layout-allow-overlap style="left:{x}px;top:{y}px;width:164px;height:150px;border-radius:24px;opacity:0">'
          f'<div class="a mono" style="left:0;top:{18 if n in OUTV else 40}px;width:160px;text-align:center;font-size:{40 if n in OUTV else 56}px;font-weight:800;color:{Z9}">{n}</div>'
          + (f'<div id="{F.i("o" + str(n))}" class="a" style="left:6px;top:84px;width:148px;height:46px;border-radius:12px;background:{BL};color:#fff;text-align:center;line-height:46px;font-family:JBM,monospace;font-weight:800;font-size:28px;opacity:0">{OUTV[n]}</div>' if n in OUTV else '')
          + '</div>')
F.add(f'<div id="{F.i("bad15")}" class="a" style="left:806px;top:624px;width:148px;height:46px;border-radius:12px;background:{RD};color:#fff;text-align:center;line-height:46px;font-family:JBM,monospace;font-weight:800;font-size:28px;opacity:0">fizz ✕</div>')
SK = ['while (i <= 100)', '{', '    if (i % 15 == 0)     // fizzbuzz', '    else if (i % 3 == 0) // fizz', '    else if (i % 5 == 0) // buzz', '    else                 // el número', '    i++;', '}']
codeblock(F, 'cd', 1010, 200, 814, SK, 30, 'fizzbuzz · esqueleto', 1.5)
note(F, 'ord', 'el 15 va primero', 1010, 720, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
for n in range(1, 16): F.ft(f'n{n}', {'y': 40, 'scale': .8, 'opacity': 0}, {'y': 0, 'scale': 1, 'opacity': 1}, F.t0 + .1 + n * .03, .3, 'back.out(1.6)')
t3 = cf(F, '3'); t5 = cf(F, '5'); t15 = cf(F, '15')
F.ft('o3', {'scale': 1.5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t3 + .2, .2, 'back.out(2)')
F.ft('o5', {'scale': 1.5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t5 + .2, .2, 'back.out(2)')
for n in (6, 9, 10, 12): F.ft(f'o{n}', {'scale': 1.5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t5 + .5 + (n - 6) * .05, .2, 'back.out(2)')
tfb = cf(F, 'fizzbuzz')
F.ft('o15', {'scale': 1.5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tfb - .05, .25, 'back.out(2)')
F.ft('cd', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, t15 - .3, .4, 'expo.out')
tpr = cf(F, 'primero')
hl(F, 'cd', [2], tpr - .5)
F.ft('ord', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tpr - .1, .3, 'back.out(2)')
tan = cf(F, 'antes')
unhl(F, 'cd', [2], tan - .1); hl(F, 'cd', [3], tan)
F.to('o15', {'opacity': 0}, cf(F, 'nunca') - .1, .15)
F.ft('bad15', {'scale': 1.5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'nunca'), .2, 'back.out(2)')
F.shake('n15', cf(F, 'nunca') + .2, 8, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ======================================================================== F13 CIERRE · variable · if · while · practica · siguiente: argc / argv
F = Frame(13, 'app')
open_stage(F)
bgh(F, 'bg', 'barras', '50% 50%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.96) 52%,rgba(250,250,250,.4) 72%,rgba(250,250,250,0) 86%)')
close_stage(F)
for k, (w_, x) in enumerate([('variable', 96), ('if', 470), ('while', 844)]):
    piece_tile(F, f't{k}', k + 1, w_, x, 180, 340, 150, on=True)
title(F, 'h1', f'Con estas 3 piezas lees<br><span style="color:{BL}">cualquier ejercicio.</span>', top=380, w=1200, size=72)
F.add(f'<div id="{F.i("pr")}" class="a" style="left:96px;top:600px;width:900px;height:120px;opacity:0"><div class="a lab" style="left:0;top:0">practícalas en</div>'
      + ''.join(f'<div class="a" style="left:{x}px;top:42px;height:64px;padding:0 24px;border-radius:18px;background:#FFFFFF;border:2px solid {Z2};font-family:JBM,monospace;font-weight:700;font-size:32px;line-height:60px;color:{Z9};white-space:nowrap">{n}</div>'
                for n, x in [('fizzbuzz', 0), ('ft_strlen', 236), ('ft_putstr', 494)]) + '</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.1}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
for k, w_ in enumerate(['variable', 'if', 'while']):
    F.ft(f't{k}', {'y': 60, 'scale': .8, 'opacity': 0}, {'y': 0, 'scale': 1, 'opacity': 1}, cf(F, w_) - .1, .35, 'back.out(1.8)')
F.ft('h1', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'piezas') - .3, .4, 'expo.out')
F.ft('pr', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'practicalas') - .1, .35, 'expo.out')
F.write()
