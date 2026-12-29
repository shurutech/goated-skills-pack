# Lays every recorded line on one track from narration_cues.json, then evens the loudness.
# Optional in the same file: "fx": [[seconds, "pop", gain, rate, longest]] played from assets/sfx/<name>.mp3,
# and "music": {"file": "assets/music/x.mp3", "db": -20}, turned down 9 dB more under the voice.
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
def load(f, rate=1):
    """Any audio file as mono at SR; ffmpeg resamples it properly, so nothing hisses or crackles."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P}/{f}', '-af', f'aresample={SR},asetrate={int(SR * rate)},aresample={SR}',
                          '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, 'float32')


voice = out.copy()
for t, name, gain, rate, *cut in c.get('fx', []):
    a = load(f'assets/sfx/{name}.mp3', rate)
    i = int(t * SR)
    a = a[:max(0, min(len(out) - i, int(cut[0] * SR) if cut and cut[0] else len(a)))]
    out[i:i + len(a)] += a * gain
if c.get('music'):
    m = np.resize(load(c['music']['file']), len(out)).copy()
    talk = np.convolve(np.abs(voice) > .01, np.ones(SR // 2) / (SR // 2), 'same').clip(0, .4) / .4  # half-second glide
    m *= 10 ** ((c['music'].get('db', -20) - 9 * talk) / 20)
    n = min(SR, len(m) // 4)
    m[:n] *= np.linspace(0, 1, n)
    m[-n:] *= np.linspace(1, 0, n)
    out += m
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
