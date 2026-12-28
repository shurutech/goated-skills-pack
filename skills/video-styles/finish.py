#!/usr/bin/env python3
"""finish.py <film folder> "<Readable name>" [poster second] : hands a film over.
Puts into ~/Movies (OUT=... to change): the video with captions as a track that is ON by default (never burnt in),
an .srt, a transcript, and a cover picture. Never overwrites: a second version gets " 2"."""
import json, os, re, subprocess, sys, textwrap
if len(sys.argv) < 3 or not sys.argv[2].strip(' .'): sys.exit(__doc__)
d, name = sys.argv[1], re.sub(r'[/:\\%]', '-', sys.argv[2]).strip(' .')
cues = json.load(open(f'{d}/narration_cues.json'))['cues']
out = os.path.expanduser(os.environ.get('OUT', '~/Movies')); os.makedirs(out, exist_ok=True)
base, n = f'{out}/{name}', 2
while any(os.path.exists(base + e) for e in ('.mp4', '.srt', '.txt', '.jpg')): base = f'{out}/{name} {n}'; n += 1
def t(s): ms = round(s * 1000); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
rows = []                                   # one or two short lines on screen at a time, split where a sentence breathes
for c in cues:
    parts = re.split(r'(?<=[.?!])\s+|(?<=[.?!]["”])\s+', c['text'].strip())
    parts = [q for p in parts for q in textwrap.wrap(p, 84)]
    size, at = sum(map(len, parts)), c['start']
    for p in parts: end = at + (c['end'] - c['start']) * len(p) / size; rows.append((at, end, p.strip())); at = end
open(base + '.srt', 'w').write('\n'.join(f'{i}\n{t(a)} --> {t(b)}\n{p}\n' for i, (a, b, p) in enumerate(rows, 1)))
open(base + '.txt', 'w').write(name + '\n\n' + '\n'.join(f"[{int(c['start'])//60}:{int(c['start'])%60:02d}] {c['text']}" for c in cues) + '\n')
subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/film.mp4', '-i', base + '.srt', '-map', '0:v', '-map', '0:a', '-map', '1', '-c', 'copy', '-c:s', 'mov_text',
                '-metadata:s:s:0', 'language=eng', '-disposition:s:0', 'default', '-movflags', '+faststart', base + '.mp4'], check=True)
film = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{d}/film.mp4'], capture_output=True, text=True, check=True).stdout)
at = str(max(0, min(float(sys.argv[3]) if len(sys.argv) > 3 else cues[-1]['end'] - .3, film - .2)))
subprocess.run(['ffmpeg', '-v', 'error', '-ss', at, '-i', f'{d}/film.mp4', '-frames:v', '1', '-q:v', '3', base + '.jpg'], check=True)
print(base + '.mp4')
