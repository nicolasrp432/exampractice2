"""Kit 42 Prep Studio · bed musical. Cues en CFG['music'] = dict(entra=beat, corte=beat|None, vuelve=beat, lp=(beat, beat)|None).
Uso: $PY ../../_kit/make_bed.py desde la carpeta del vídeo. (Texto original:: toma Lyria (study groove) alineada a compás con el reloj de la voz.
F1 gancho bajo y filtrado → entra completa en «Tranquilo» (downbeat) → CORTE en «Las cuatro palabras» (solo golpes) → vuelve en «Uno: cuenta»
→ filtrada en el resumen/código (concentración) → completa en el CTA → fade. loudnorm I=-16."""
from pathlib import Path
import json, subprocess
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfiltfilt

import runpy
P = Path.cwd()
CFG = runpy.run_path(str(P / '_build/config.py'))['CFG']; MU = CFG['music']
BG = P / 'assets/bgm'; BG.mkdir(parents=True, exist_ok=True)
SC = json.loads((P / 'qc/scene-times.json').read_text())
S = {s['beat']: s['start'] for s in SC}
D = SC[-1]['end']; SR = 48000
y22, _ = librosa.load(str(Path(__file__).resolve().parent / 'assets/bgm/lyria-raw.wav'), sr=22050, mono=True)
oenv = librosa.onset.onset_strength(y=y22, sr=22050)
_, bt = librosa.beat.beat_track(onset_envelope=oenv, sr=22050, start_bpm=104, units='time', tightness=400)
k = np.arange(len(bt)); per, ic = np.polyfit(k, bt, 1); resid = float(np.std(bt - (per * k + ic)))
A, sr0 = sf.read(Path(__file__).resolve().parent / 'assets/bgm/lyria-raw.wav', always_2d=True); assert sr0 == SR, sr0
_x = int(2.0 * SR); _f = np.linspace(0, 1, _x)[:, None]  # bucle con fundido de 2 s (el vídeo dura más que la toma)
_lp = int(round((len(A) - 4 * SR - ic * SR) / (per * 4 * SR))) * int(round(per * 4 * SR)); _B = A[int(ic * SR):int(ic * SR) + _lp + _x]
A = np.concatenate([A[:int(ic * SR) + _lp], A[int(ic * SR) + _lp:int(ic * SR) + _lp + _x] * (1 - _f) + _B[:_x] * _f, _B[_x:]])
T_in = S[MU['entra']]
src_beat = ic + per * 4 * np.ceil((T_in + 3.0 - ic) / (per * 4))
off = src_beat - T_in
N = int(D * SR)
seg = A[int(off * SR):int(off * SR) + N]; seg = np.pad(seg, ((0, N - len(seg)), (0, 0)))
t = np.arange(N) / SR
lp = butter(2, 700, 'lowpass', fs=SR, output='sos'); seg_lp = sosfiltfilt(lp, seg, axis=0)
T_cut, T_back = (S[MU['corte']] + .02, S[MU['vuelve']] + .02) if MU.get('corte') else (D + 10, D + 11)
T_f0, T_f1 = (S[MU['lp'][0]] + .2, S[MU['lp'][1]]) if MU.get('lp') else (D + 10, D + 11)
lpm = np.clip((T_in - t) / .25, 0, 1) + np.clip((t - T_f0) / .4, 0, 1) * np.clip((T_f1 - t) / .3, 0, 1)
lpm = np.clip(lpm, 0, 1)
seg = seg * (1 - lpm[:, None]) + seg_lp * lpm[:, None]
def env(points):
    return np.interp(t, [p[0] for p in points], [10 ** (p[1] / 20) for p in points])[:, None]
g = env([(0, -8), (T_in - .05, -6), (T_in, 0), (T_cut - .05, 0), (T_cut + .15, -45), (T_back - .05, -45), (T_back + .05, 0),
         (T_f0, 0), (T_f0 + .4, -2), (T_f1, -2), (T_f1 + .2, 0), (D - 2.0, 0), (D, -60)])
mix = seg * g
sf.write(BG / 'bed-arranged.wav', mix.astype(np.float32), SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(BG / 'bed-arranged.wav'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'pcm_s24le', str(BG / 'bed.wav')], check=True)
prov = {'generator': 'Google Lyria RealTime via ~/.hermes/skills/media-use/audio/scripts/lyria-recipe.py', 'raw': 'lyria-raw.wav (100 s)',
        'prompt': 'Focused late-night coding study groove: warm muted Rhodes chords, soft round sub bass, crisp brushed hi-hats and a tight rimshot, a gentle ticking clock-like pluck arpeggio, subtle tension that resolves into confident calm, clean modern lo-fi electronic, steady and motivating, no vocals',
        'negative_prompt': 'vocals, choir, EDM drop, dubstep, electric guitar solo, cheesy, chiptune, horror, orchestral epic, heavy distortion', 'bpm_requested': 104, 'bpm_measured': round(60 / per, 2), 'beat_resid_s': round(resid, 4),
        'source_offset_s': round(float(off), 3), 'cues_s': dict(full_on_rosa=round(T_in, 2), cut=round(T_cut, 2), back=round(T_back, 2), lowpass_code=[round(T_f0, 2), round(T_f1, 2)]),
        'duration_s': D, 'license_note': 'Generated via Google Gemini API (Lyria RealTime experimental); usage per Google Generative AI terms.'}
(BG / 'provenance.json').write_text(json.dumps(prov, ensure_ascii=False, indent=2)); print(json.dumps(prov['cues_s']), 'BPM', 60 / per, 'resid', resid)
