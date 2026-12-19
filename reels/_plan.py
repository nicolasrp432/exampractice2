"""Genera reels/plan.json y reels/PLAN.md: catálogo completo de vídeos, tier, mundo, fase y bloque (3 por bloque)."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent; APP = R.parent
def pers(lv, ex):
    m = re.search(r"personaje: '([^']*)'", (APP / f'src/data/exercises/level{lv}/{ex}.js').read_text()); return m.group(1) if m else ''
FUND = re.findall(r"\{ id: '([\w-]+)', modulo: '(\d+)', titulo: '([^']*)'", (APP / 'src/data/fundamentos/curso.js').read_text())
FT = {f[0]: f for f in FUND}
LIB = re.findall(r"\n    id: '(ft_\w+)',\n    nombre: '[^']*',\n    parte: '(\w+)',\n    categoria: '(\w+)'", (APP / 'src/data/libft/catalogo.js').read_text())
LV = {k: sorted(p.stem for p in (APP / f'src/data/exercises/level{k}').glob('*.js')) for k in range(1, 5)}
HERR = [('strings', 'Strings y char *'), ('ascii', 'ASCII: ±32 y - \'0\''), ('argc', 'argc / argv'), ('bandera', 'La bandera de estado'),
        ('recursion', 'Recursión'), ('bits', 'Bits y máscaras'), ('malloc', 'malloc + \\0 / NULL')]
HL = dict(HERR)
LONG_F = {'memory-pointers', 'recursion', 'stack-heap', 'linked-lists', 'graphs-flood-fill', 'value-vs-pointer'}
LONG_L = {'ft_split', 'ft_itoa', 'ft_strtrim', 'ft_memmove', 'ft_strlcat', 'ft_lstmap', 'ft_lstclear', 'ft_substr', 'ft_strnstr', 'ft_atoi'}
WORLD_L = {'caracteres': 'La aduana de caracteres', 'memoria': 'El almacén de cajas', 'strings': 'La imprenta', 'malloc': 'La inmobiliaria del heap',
           'adicionales': 'El taller de textos', 'fd': 'La centralita de radio', 'listas': 'El tren de vagones'}
TWINS = {'rotone': 'rot_13', 'snake_to_camel': 'camel_to_snake', 'ft_rrange': 'ft_range', 'rstr_capitalizer': 'str_capitalizer', 'reverse_bits': 'print_bits',
         'swap_bits': 'print_bits', 'union': 'inter', 'expand_str': 'epur_str', 'sort_list': 'sort_int_tab', 'last_word': 'first_word', 'ft_strpbrk': 'ft_strcspn', 'rev_wstr': 'rostring'}
def it(cat, id_, titulo, tier, mundo, extra=''):
    sec = {'S': 50, 'M': 75, 'L': 95}[tier]
    return dict(cat=cat, id=id_, titulo=titulo, tier=tier, seg=sec, mundo=mundo, nota=extra)
fund = lambda ids: [it('fundamentos', i, FT[i][2], 'L' if i in LONG_F else 'M', '', 'HECHO (rehacer con intro y cabecera nueva)' if i == 'conditions-loops' else '') for i in ids]
herr = lambda ids: [it('herramientas', i, HL[i], 'S', 'reusa el mundo de su fundamento') for i in ids]
def exs(lv, tier):
    return [it('ejercicios', e, e, tier, pers(lv, e), (f'gemelo de {TWINS[e]} (mismo mundo)' if e in TWINS else '') + (' · HAY versión 9:16 (rehacer en 16:9)' if e == 'ft_split' else '')) for e in LV[lv]]
def lib(parte):
    return [it('libft', i, i, 'L' if i in LONG_L else ('S' if c in ('caracteres', 'fd') else 'M'), WORLD_L[c]) for i, p, c in LIB if p == parte]
PH = [
    ('A', 'Fundamentos 00 · desde cero', fund(['what-is-program', 'variables-types', 'conditions-loops', 'functions-return', 'arrays-indices', 'value-vs-pointer'])),
    ('B', 'Fundamentos 02 + herramientas de texto', fund(['strings-null', 'ascii-numbers', 'argc-argv', 'two-pointers', 'sliding-window-flags']) + herr(['strings', 'ascii', 'argc', 'bandera'])),
    ('C', 'Exam Rank 02 · nivel 1', exs(1, 'S')),
    ('D', 'Fundamentos 01 + 05 + herramientas de memoria', fund(['big-o', 'memory-pointers', 'stack-heap', 'recursion', 'bits-masks']) + herr(['malloc', 'recursion', 'bits'])),
    ('E', 'Exam Rank 02 · nivel 2', exs(2, 'M')),
    ('F', 'Libft · parte 1', lib('parte1')),
    ('G', 'Fundamentos 03 + 04', fund(['linked-lists', 'stacks-queues', 'hashing-lookup', 'sorting-searching', 'divide-conquer', 'graphs-flood-fill'])),
    ('H', 'Exam Rank 02 · nivel 3', exs(3, 'M')),
    ('I', 'Libft · parte 2 + bonus', lib('parte2') + lib('bonus')),
    ('J', 'Exam Rank 02 · nivel 4', exs(4, 'L')),
]
plan, b, n = [], 1, 0
for ph, nombre, items in PH:
    for x in items:
        x.update(fase=ph, fase_nombre=nombre, bloque=b); n += 1
        if n % 3 == 0: b += 1
        plan.append(x)
(R / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1))
from collections import Counter
cat = Counter(x['cat'] for x in plan); tier = Counter(x['tier'] for x in plan); mins = sum(x['seg'] for x in plan) / 60
L = ['# Plan de vídeos · Prep Studio (exampractice2)', '', f'**{len(plan)} vídeos** · ' + ' · '.join(f'{k} {v}' for k, v in cat.items()) + f' · {plan[-1]["bloque"]} bloques de 3 · ≈{mins:.0f} min de vídeo en total', '',
     f'Duración: S ≈50 s ({tier["S"]}) · M ≈75 s ({tier["M"]}) · L ≈95 s ({tier["L"]})', '']
for ph, nombre, items in PH:
    L += [f'## Fase {ph} · {nombre} ({len(items)})', '', '| Bloque | Vídeo | Cat. | Tier | Personaje / mundo | Nota |', '|---|---|---|---|---|---|']
    L += [f'| {x["bloque"]} | {x["titulo"]} | {x["cat"]} | {x["tier"]} | {x["mundo"]} | {x["nota"]} |' for x in items] + ['']
(R / 'PLAN.md').write_text('\n'.join(L))
print(len(plan), dict(cat), dict(tier), plan[-1]['bloque'], round(mins))
for ph, nombre, items in PH: print(ph, nombre, len(items), 'bloques', items[0]['bloque'], '→', items[-1]['bloque'])
