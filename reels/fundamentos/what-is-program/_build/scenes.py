# ======================================================================== Fundamentos 00 · 1 · ¿Qué es un programa?  (16:9)
CPU_SVG = ('<svg class="a" width="300" height="300" style="left:0;top:0"><rect x="60" y="60" width="180" height="180" rx="26" fill="#18181B"/>'
           + ''.join(f'<rect x="{x}" y="34" width="14" height="30" rx="4" fill="#A1A1AA"/><rect x="{x}" y="236" width="14" height="30" rx="4" fill="#A1A1AA"/>'
                     f'<rect x="34" y="{x}" width="30" height="14" rx="4" fill="#A1A1AA"/><rect x="236" y="{x}" width="30" height="14" rx="4" fill="#A1A1AA"/>' for x in (93, 143, 193))
           + '<text x="150" y="168" text-anchor="middle" font-family="JBM,monospace" font-weight="800" font-size="46" fill="#FFFFFF">CPU</text></svg>')
MAINC = ['#include <unistd.h>', '', 'int main(void)', '{', '    write(1, "42", 2);', '    write(1, "\\n", 1);', '    return (0);', '}']

# ---- F1 GANCHO
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'receta', '62% 40%')
close_stage(F)
kicker(F, 'k', 'Módulo 00 · lección 1', extra='opacity:1')
title(F, 'h1', f'¿Qué es<br>un <span style="color:{GR}">programa</span>?', top=210, size=120, extra='opacity:1')
note(F, 'n1', 'Rosa tiene la respuesta en la mano', 96, 560, 'k', 32)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out')
F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('n1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'rosa') - .1, .35, 'back.out(1.8)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 RECETA = TEXTO
F = Frame(2, 'app')
open_stage(F)
pcard(F, 'ph', 'pan', 1080, 170, 744, 560, '50% 50%', 'opacity:0')
close_stage(F)
REC = ['mezcla harina y agua', 'amasa 10 minutos', 'deja que suba', 'hornea a 220 °C']
F.add(f'<div id="{F.i("rc")}" class="a card" style="left:96px;top:170px;width:820px;height:560px;opacity:0"><div class="a lab" style="left:40px;top:34px">receta · solo texto</div></div>')
steps(F, 'st', 136, 250, 740, REC, 40, 110)
note(F, 'tx', 'texto: no hace pan', 1080, 760, 'a', 32)
note(F, 'ord', 'alguien la sigue · paso a paso · en orden', 96, 760, 'b', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('rc', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
for k in range(4): F.ft(f'st-r{k}', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': .35}, F.t0 + .2 + k * .1, .3, 'expo.out')
F.ft('ph', {'x': 200, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'pan') - .3, .45, 'expo.out')
F.ft('tx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'pan') - .1, .3, 'back.out(2)')
t = cf(F, 'paso')
F.ft('ord', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'seguirla') - .1, .3, 'back.out(2)')
for k in range(4): F.to(f'st-r{k}', {'opacity': 1}, t + k * .3, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 CÓDIGO FUENTE = TEXTO · la CPU no lo entiende
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 860, MAINC, 36, 'main.c', 1.45)
note(F, 'src', 'código fuente = texto', 96, 760, 'b', 34)
F.add(f'<div id="{F.i("cpu")}" class="a" style="left:1250px;top:220px;width:300px;height:300px;opacity:0">{CPU_SVG}</div>')
F.add(f'<div id="{F.i("q")}" class="a disp" style="left:1560px;top:190px;font-size:150px;color:{RD};opacity:0">?</div>')
note(F, 'no', 'no entiende texto', 1240, 560, 'r', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'y': 80, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
F.ft('src', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'fuente') - .1, .3, 'back.out(2)')
tc = cf(F, 'cpu')
F.ft('cpu', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tc - .2, .4, 'back.out(1.6)')
F.ft('q', {'scale': .3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'entiende') - .05, .3, 'back.out(2.2)')
F.ft('no', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'entiende'), .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 COMPILAR · main.c → cc -Wall -Wextra -Werror → a.out
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("f1")}" class="a card" style="left:96px;top:300px;width:300px;height:200px;opacity:0"><div class="a lab" style="left:30px;top:28px">texto</div>'
      f'<div class="a mono" style="left:30px;top:84px;font-size:54px;font-weight:800;color:{Z9}">main.c</div></div>')
F.add(f'<div id="{F.i("tm")}" class="a term" style="left:500px;top:300px;width:900px;height:200px;opacity:0"><div class="a lab" style="left:34px;top:28px;color:{CT["sub"]}">compilar</div>'
      f'<div class="a mono" style="left:34px;top:88px;font-size:40px;font-weight:600;white-space:pre;color:{CT["text"]}"><span style="color:{CT["sub"]}">$ </span><span id="{F.i("cc")}" style="border-radius:8px;padding:0 4px">cc</span> '
      f'<span id="{F.i("w1")}" style="border-radius:8px;padding:0 4px;color:{CT["num"]}">-Wall</span> <span id="{F.i("w2")}" style="border-radius:8px;padding:0 4px;color:{CT["num"]}">-Wextra</span> '
      f'<span id="{F.i("w3")}" style="border-radius:8px;padding:0 4px;color:{CT["num"]}">-Werror</span> main.c</div></div>')
F.add(f'<div id="{F.i("f2")}" class="a" style="left:1504px;top:300px;width:320px;height:200px;border-radius:28px;background:{Z9};opacity:0"><div class="a lab" style="left:30px;top:28px;color:{Z4}">ejecutable</div>'
      f'<div class="a mono" style="left:30px;top:84px;font-size:54px;font-weight:800;color:#fff">a.out</div>'
      f'<div class="a mono" style="left:30px;top:150px;font-size:20px;color:{Z5}" data-layout-ignore>0110 1001 0011 1100</div></div>')
arrow(F, 'a1', 400, 400, 492, 400, Z4, 6); arrow(F, 'a2', 1404, 400, 1496, 400, Z4, 6)
note(F, 'sx', 'comprueba la sintaxis', 500, 560, 'b', 32)
note(F, 'er', '42: cualquier aviso = error', 500, 660, 'r', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('f1', {'x': -60, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tl_ = cf(F, 'cc')
F.ft('tm', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tl_ - .3, .4, 'expo.out'); F.ft('a1', {'opacity': 0}, {'opacity': 1}, tl_ - .2, .2)
F.ft('cc', {'backgroundColor': 'rgba(137,180,250,0)'}, {'backgroundColor': 'rgba(137,180,250,.35)'}, tl_, .2)
F.ft('sx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'sintaxis') - .2, .3, 'back.out(2)')
te = cf(F, 'ejecutable')
F.ft('a2', {'opacity': 0}, {'opacity': 1}, te - .1, .2); F.ft('f2', {'x': 60, 'scale': .9, 'opacity': 0}, {'x': 0, 'scale': 1, 'opacity': 1}, te, .4, 'back.out(1.6)')
for k, w_ in enumerate(['wall', 'wextra', 'werror']):
    F.ft(f'w{k + 1}', {'backgroundColor': 'rgba(250,179,135,0)'}, {'backgroundColor': 'rgba(250,179,135,.35)'}, cf(F, w_) - .05, .2)
F.ft('er', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'aviso') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 ./a.out → entra por main → línea a línea
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("rn")}" class="a term" style="left:1080px;top:170px;width:744px;height:120px;opacity:0"><div class="a mono" style="left:34px;top:36px;font-size:44px;font-weight:600;color:{CT["text"]}"><span style="color:{CT["sub"]}">$ </span>./a.out</div></div>')
codeblock(F, 'cd', 96, 170, 860, MAINC, 36, 'main.c', 1.45)
note(F, 'pt', '→ la puerta: main', 1080, 340, 'b', 34)
F.add(f'<div id="{F.i("ord")}" class="a card" style="left:1080px;top:460px;width:744px;height:270px;opacity:0"><div class="a lab" style="left:34px;top:30px">orden de ejecución</div>'
      + ''.join(f'<div id="{F.i("o" + str(k))}" class="a mono" style="left:34px;top:{82 + k * 58}px;font-size:32px;font-weight:600;color:{Z9};opacity:0">{k + 1} → línea {ln}</div>' for k, ln in enumerate((5, 6, 7))) + '</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'opacity': 0}, {'opacity': 1}, F.t0, .3)
F.ft('rn', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'ejecutar') - .05, .35, 'expo.out')
tm_ = cf(F, 'main')
hl(F, 'cd', [2], tm_ - .1); F.ft('pt', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, tm_ - .1, .3, 'back.out(2)')
t0 = cf(F, 'linea'); F.ft('ord', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, t0 - .3, .35, 'expo.out')
unhl(F, 'cd', [2], t0)
for k, ln in enumerate((4, 5, 6)):
    t = t0 + k * .7
    hl(F, 'cd', [ln], t, .12)
    if k: unhl(F, 'cd', [ln - 1], t, .12)
    F.ft(f'o{k}', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .2, 'expo.out')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 write(1, "42", 2) · anatomía
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("wr")}" class="a term" style="left:260px;top:220px;width:1400px;height:200px;opacity:0"><div class="a mono" style="left:0;top:52px;width:1400px;text-align:center;font-size:92px;font-weight:700;white-space:pre;color:{CT["text"]}">'
      f'<span style="color:{CT["fn"]}">write</span><span style="color:{CT["sub"]}">(</span><span id="{F.i("p1")}" style="color:{CT["num"]};border-radius:12px;padding:0 6px">1</span><span style="color:{CT["sub"]}">, </span>'
      f'<span id="{F.i("p2")}" style="color:{CT["str"]};border-radius:12px;padding:0 6px">"42"</span><span style="color:{CT["sub"]}">, </span><span id="{F.i("p3")}" style="color:{CT["num"]};border-radius:12px;padding:0 6px">2</span><span style="color:{CT["sub"]}">);</span></div></div>')
for k, (lab, sub_, x) in enumerate([('destino', '1 = salida estándar (pantalla)', 230), ('el texto', 'dónde están los bytes', 760), ('cuántos bytes', 'exactamente', 1290)]):
    F.add(f'<div id="{F.i("l" + str(k))}" class="a card" style="left:{x}px;top:500px;width:470px;height:170px;opacity:0"><div class="a" style="left:30px;top:28px;font-size:44px;font-weight:800;color:{GR}">{k + 1} · {lab}</div>'
          f'<div class="a" style="left:30px;top:96px;font-size:30px;font-weight:500;color:{Z5};white-space:nowrap">{sub_}</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('wr', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
for k, w_ in enumerate(['primer', 'segundo', 'tercero']):
    t = cf(F, w_)
    F.ft(f'p{k + 1}', {'backgroundColor': 'rgba(255,255,255,0)'}, {'backgroundColor': 'rgba(255,255,255,.16)'}, t - .05, .2)
    F.ft(f'l{k}', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, t - .05, .35, 'back.out(1.6)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 PAUSA · write(1, "hola", 2) → "ho"
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
F.add(f'<div id="{F.i("wr")}" class="a term" style="left:96px;top:170px;width:1000px;height:150px;opacity:0"><div class="a mono" style="left:40px;top:44px;font-size:62px;font-weight:700;white-space:pre;color:{CT["text"]}">'
      f'<span style="color:{CT["fn"]}">write</span><span style="color:{CT["sub"]}">(</span><span style="color:{CT["num"]}">1</span><span style="color:{CT["sub"]}">, </span><span style="color:{CT["str"]}">"hola"</span>'
      f'<span style="color:{CT["sub"]}">, </span><span id="{F.i("n2")}" style="color:{CT["num"]};border-radius:10px;padding:0 6px">2</span><span style="color:{CT["sub"]}">);</span></div></div>')
mem(F, 'm', 96, 440, [('h', 'v'), ('o', 'v'), ('l', 'v'), ('a', 'v'), ('\\0', 'z')], 120, 14, 'los bytes de "hola" en memoria')
pausa(F, 'pz', 1240, 190, 'Pausa: ¿qué sale?', 584)
F.add(f'<div id="{F.i("out")}" class="a term" style="left:1240px;top:400px;width:584px;height:150px;opacity:0"><div class="a mono" style="left:34px;top:44px;font-size:60px;font-weight:700;color:{TT}"><span style="color:{CT["sub"]}">$> </span>ho</div></div>')
note(F, 'nb', 'escribe n bytes · no busca el final', 1240, 600, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('wr', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
F.ft('m', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .2, .4, 'expo.out')
pausa_run(F, 'pz', cf(F, 'imprime') - .3, 1.4)
ts_ = cf(F, 'solo')
F.ft('n2', {'backgroundColor': 'rgba(250,179,135,0)'}, {'backgroundColor': 'rgba(250,179,135,.35)'}, ts_ - .1, .2)
for k in (0, 1): F.to(f'm-c{k}', {'backgroundColor': GR50, 'borderColor': GR, 'color': GRD}, ts_ + k * .12, .2)
F.ft('out', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ts_, .35, 'back.out(1.6)')
for k in (2, 3, 4): F.to(f'm-c{k}', {'opacity': .35}, cf(F, 'busca'), .3)
F.ft('nb', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'busca') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 return (0) → código de salida 0
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
codeblock(F, 'cd', 96, 170, 860, MAINC, 36, 'main.c', 1.45)
F.add(f'<div id="{F.i("ex")}" class="a term" style="left:1080px;top:230px;width:744px;height:310px;opacity:0"><div class="a mono" style="left:34px;top:40px;font-size:40px;font-weight:600;line-height:1.6;white-space:pre;color:{CT["text"]}">'
      f'<span style="color:{CT["sub"]}">$ </span>./a.out\n42\n<span style="color:{CT["sub"]}">$ </span>echo $?\n</div>'
      f'<div id="{F.i("z")}" class="a mono" style="left:34px;top:232px;font-size:40px;font-weight:800;color:{TT};opacity:0">0</div></div>')
note(F, "ok", "0 = todo ha ido bien", 1080, 580, 'g', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('cd', {'opacity': 0}, {'opacity': 1}, F.t0, .3)
tr_ = cf(F, 'return')
hl(F, 'cd', [6], tr_ - .05)
F.ft('ex', {'x': 100, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'termina') - .2, .4, 'expo.out')
F.ft('z', {'scale': 1.6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'sistema'), .25, 'back.out(2)')
F.ft('ok', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'bien') - .3, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 CÓMO SE LEE UN SUBJECT · cabecera
F = Frame(9, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'cómo se lee un subject')
SUBJ = ('[[sa|Assignment name  : fizzbuzz]]\n[[sb|Expected files   : fizzbuzz.c]]\n[[sc|Allowed functions: write]]\n'
        '------------------------------------------\n\nWrite a program that prints the numbers\nfrom 1 to 100, each separated by a newline.')
subcard(F, 'sub', 96, 210, 1060, 560, 'subject · exam rank 02', SUBJ, 34)
for k, lab in enumerate(['name → el nombre exacto', 'files → lo que entregas', 'functions → lo único que puedes usar']):
    note(F, f'n{k}', lab, 1200, 290 + k * 100, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('sub', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .15, .45, 'expo.out')
for k, (w_, sid) in enumerate([('assignment', 'sa'), ('expected', 'sb'), ('allowed', 'sc')]):
    t = cf(F, w_)
    mark(F, sid, t); F.ft(f'n{k}', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, t + .2, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F10 write a program vs write a function
F = Frame(10, 'app')
open_stage(F)
close_stage(F)
for k, (hd, code_, ttl, pts, x) in enumerate([('Write a program', ['int main(int argc, char **argv)', '{', '    ...', '}'], 'fizzbuzz.c', ['tiene main', 'recibe argumentos', 'imprime con write'], 96),
                                                ('Write a function', ['int ft_strlen(char *str);'], 'prototipo del subject', ['solo la función', 'prototipo exacto', 'sin main'], 980)]):
    F.add(f'<div id="{F.i("c" + str(k))}" class="a card" style="left:{x}px;top:170px;width:844px;height:700px;opacity:0"><div class="a disp" style="left:40px;top:36px;font-size:56px;color:{Z9}">{hd}</div></div>')
    codeblock(F, f'cb{k}', x + 40, 290, 764, code_, 32, ttl, 1.45)
    for j, p_ in enumerate(pts):
        note(F, f'p{k}{j}', p_, x + 40, 560 + j * 84 if k == 0 else 440 + j * 84, 'g' if k == 0 else 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
tp_ = cf(F, 'program'); tf_ = cf(F, 'function')
F.ft('c0', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, tp_ - .3, .4, 'expo.out'); F.ft('cb0', {'opacity': 0}, {'opacity': 1}, tp_, .3)
for j, w_ in enumerate(['main', 'argumentos', 'imprime']): F.ft(f'p0{j}', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(2)')
F.ft('c1', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, tf_ - .3, .4, 'expo.out'); F.ft('cb1', {'opacity': 0}, {'opacity': 1}, tf_, .3)
for j, w_ in enumerate(['solo', 'prototipo', 'sin']): F.ft(f'p1{j}', {'x': -20, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F11 TRAMPA · el \n · byte a byte
F = Frame(11, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa típica', extra='opacity:0;color:#B91C1C')
mem(F, 'e', 96, 300, [('4', 'v'), ('2', 'v'), ('\\n', 'a')], 130, 16, 'esperado')
mem(F, 'y', 96, 600, [('4', 'v'), ('2', 'v'), ('', 'v')], 130, 16, 'tu salida')
F.add(f'<div id="{F.i("x")}" class="a" style="left:388px;top:600px;width:130px;height:130px;border-radius:16px;border:4px dashed {RD};opacity:0"></div>')
F.add(f'<div id="{F.i("ko")}" class="a disp" style="left:1100px;top:330px;font-size:220px;color:{RD};opacity:0">KO</div>')
note(F, 'bb', 'el corrector compara byte a byte', 1060, 600, 'r', 34)
note(F, 'vi', 'en pantalla se ve igual', 1060, 700, 'a', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
F.ft('e', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'salto') - .2, .4, 'expo.out')
F.ft('y', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'compara') - .2, .4, 'expo.out')
F.ft('bb', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'byte') - .1, .3, 'back.out(2)')
tn = cf(F, '\\n')
F.ft('x', {'scale': 1.3, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tn - .1, .25, 'back.out(2)')
F.ft('ko', {'scale': .4, 'rotation': -12, 'opacity': 0}, {'scale': 1, 'rotation': 0, 'opacity': 1}, cf(F, 'falla') - .1, .3, 'back.out(2)')
F.shake('ko', cf(F, 'falla') + .2, 10, 3)
F.ft('vi', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'pantalla') - .1, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F12 RESUMEN
F = Frame(12, 'app')
open_stage(F)
bgh(F, 'bg', 'receta', '62% 40%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.97) 50%,rgba(250,250,250,.5) 66%,rgba(250,250,250,0) 80%)')
close_stage(F)
SUM = ['texto: main.c', 'cc lo compila → a.out', 'entra por main', 'línea a línea, en orden', 'return (0) termina']
steps(F, 'sm', 96, 170, 980, SUM, 40, 120)
F.add(f'<div id="{F.i("nx")}" class="a" style="left:96px;top:800px;height:80px;padding:0 30px;border-radius:22px;background:{Z9};color:#fff;font-size:32px;font-weight:700;line-height:80px;white-space:nowrap;opacity:0">siguiente lección · Variables y tipos →</div>')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
for k, w_ in enumerate(['texto', 'compilar', 'main', 'orden', 'return']):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
F.ft('nx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'siguiente') - .1, .35, 'expo.out')
F.write()
