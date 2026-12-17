# Lays every recorded line on one track from narration_cues.json, then evens the loudness.
# Run: uv run --no-project --with soundfile python -I mix.py
import json, os, re, subprocess
import numpy as np, soundfile as sf

P = os.path.dirname(os.path.abspath(__file__))
SR = 24000
c = json.load(open(f'{P}/narration_cues.json'))
out = np.zeros(int(c['film'] * SR), dtype='float32')
for q in c['cues']:
    a, sr = sf.read(f'{P}/assets/vo/{q["file"]}', dtype='float32')
    assert sr == SR, (q['file'], sr)
    i = int(q['start'] * SR)
    assert i + len(a) <= len(out), f'{q["file"]} runs past the end of the film'
    out[i:i + len(a)] += a
out *= min(1, .89 / max(np.abs(out).max(), 1e-9))
os.makedirs(f'{P}/assets/narration', exist_ok=True)
f = f'{P}/assets/narration/film.wav'
sf.write(f, out, SR)

# Two-pass loudness: measure, then apply.
flt = 'loudnorm=I=-16:TP=-1.5:LRA=7'
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', flt + ':print_format=json', '-f', 'null', '-'],
                     capture_output=True, text=True, check=True).stderr
m = json.loads(re.findall(r'\{[^{}]+\}', log)[-1])
flt += (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', flt, '-ar', '48000', f + '.tmp.wav'], check=True)
os.replace(f + '.tmp.wav', f)
print(f'mixed {c["film"] / 60:.2f} min into {f}')
