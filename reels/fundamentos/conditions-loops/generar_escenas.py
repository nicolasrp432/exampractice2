"""Apoyo visual de «Fundamentos #0 · Primitivas» (exampractice). Personaje ficticio: Rosa, panadera (NO es Nicolás).
1) retrato de referencia; 2) escenas con ella usando el retrato como referencia. Formato horizontal (landscape). Proveedor ChatGPT/Codex de Hermes.
Uso: ~/.hermes/hermes-agent/venv/bin/python generar_escenas.py [nombre ...]"""
from pathlib import Path
import sys, importlib, json, shutil, concurrent.futures
sys.path.insert(0, '/Users/nicolas/.hermes/hermes-agent')
OUT = Path(__file__).resolve().parent
A = OUT / 'assets/escenas'; A.mkdir(parents=True, exist_ok=True)
module = importlib.import_module('plugins.image_gen.openai-codex')
NO_TXT = ' No text, no letters, no numbers, no signs, no logos, no brand names, no watermark.'
LOOK = ('Cinematic photorealistic still, 35 mm film look, full-frame camera, shallow depth of field, soft natural light, clean airy colour grade: '
        'off-white tiles and walls, pale wood, flour dust, warm bread tones, and ONE blue accent (#2563EB) somewhere in the scene. Calm, precise, premium tutorial film. Horizontal 3:2 composition.' + NO_TXT + ' ')
CHAR = ('THE CHARACTER «Rosa»: a fictional baker woman in her mid 40s, curly black hair tied up under a simple white cotton cap, warm brown skin, smile lines, '
        'a white baker jacket with sleeves rolled up and a navy-blue linen apron, flour on her forearms. ')
REF = 'Keep the SAME woman as in the reference image (same face, curly hair, white cap, white jacket, navy-blue apron). '
SCENES = {
    'rosa': ('landscape', LOOK + CHAR + 'SCENE: dawn in a small artisan bakery, she stands on the RIGHT third of the frame behind a floured wooden worktable, turning on the light, looking at the camera with a calm confident half smile; on the LEFT two thirds a clean softly blurred bakery wall with shelves, generous empty space for text.'),
    'frascos': ('landscape', LOOK + 'SCENE: straight-on view of a wooden shelf with a row of glass storage jars of DIFFERENT sizes (small, medium, large), filled with flour, sugar and dough balls, each jar with a BLANK white paper label (nothing written), one jar has a blue lid, soft side light, empty wall above.'),
    'barras': ('landscape', LOOK + 'SCENE: overhead view of a floured worktable: on the left a few remaining round dough balls, on the right a neat row of shaped baguettes, a blue-handled bench scraper, rhythm and repetition.'),
    'noche': ('landscape', LOOK + 'SCENE: the same small bakery at night seen from the street through the window, all lights still on, an endless row of baguettes covering every surface, flour everywhere, a wall clock without numbers, comic feeling of a day that never ends, nobody visible.'),
}
WITH_REF = {
    'masa': ('landscape', LOOK + REF + 'SCENE: medium close shot, she leans over a big bowl of risen dough on the RIGHT side of the frame, pressing it gently with one finger to test it, curious decisive look, the oven glowing softly behind her, empty space on the left.'),
    'formar': ('landscape', LOOK + REF + 'SCENE: medium shot from the side, her hands rolling a long baguette on the floured table while she looks at the remaining dough balls, a row of finished baguettes, flow and repetition, empty space on the left.'),
}
def run(name):
    if name in WITH_REF:
        (aspect, prompt), kw = WITH_REF[name], {'reference_image_urls': [str(A / 'rosa.png')]}
    else:
        (aspect, prompt), kw = SCENES[name], {}
    target = A / f'{name}.png'
    if target.exists(): return {'asset': name, 'status': 'reused'}
    r = module.OpenAICodexImageGenProvider().generate(prompt=prompt, aspect_ratio=aspect, **kw)
    meta = {k: v for k, v in r.items() if k != 'prompt'}
    meta.update({'prompt': prompt, 'synthetic_photo': True, 'reference': kw.get('reference_image_urls'),
                 'note': 'Imagen generada con IA; personaje ficticio «Rosa, la panadera» de los Fundamentos de exampractice; no retrata a personas reales ni a Nicolás.'})
    (A / f'{name}-procedencia.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2, default=str))
    if not r.get('success'): return {'asset': name, 'status': 'FAILED', 'error': str(meta)[:300]}
    shutil.copyfile(r['image'], target); return {'asset': name, 'status': 'generated'}
names = sys.argv[1:] or (list(SCENES) + list(WITH_REF))
first = [n for n in names if n in SCENES]; later = [n for n in names if n in WITH_REF]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    for item in pool.map(run, first): print(json.dumps(item, ensure_ascii=False), flush=True)
    for item in pool.map(run, later): print(json.dumps(item, ensure_ascii=False), flush=True)
