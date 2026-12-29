#!/bin/bash
# morph.sh <film folder> <scenes.py> <Scene> : renders one Manim scene and puts its sound on. MANIM = path to manim (pip install manim).
set -e; K="$(cd "$(dirname "$0")" && pwd)"; cd "$1"; cp "$K/morph.py" .; [ -f "$2" ] || cp "$K/$2" .; mkdir -p assets/sfx
${MANIM:-manim} -q${Q:-h} --disable_caching -o pic.mp4 "$2" "$3" > manim.log 2>&1 || { tail -20 manim.log; exit 1; }
python3 - <<'PY'
import json,shutil,os
c=json.load(open('cues.json')); d=os.environ.get('SFX',os.path.expanduser('~/.agents/skills/media-use/audio/assets/sfx'))
fx=[[round(a,3),n,g,r] for a,n,g,r,*_ in c['fx'] if os.path.exists(f'{d}/{n}.mp3')]
for f in fx: shutil.copy(f'{d}/{f[1]}.mp3','assets/sfx/')
json.dump(dict(film=round(c['dur'],3),cues=c['cues'],fx=fx),open('narration_cues.json','w'))
t=lambda s:'%02d:%02d:%06.3f'%(s//3600,s%3600//60,s%60)
open('captions.vtt','w').write('WEBVTT\n\n'+''.join(f"{t(q['start'])} --> {t(q['end'])}\n{q['text']}\n\n" for q in c['cues']))
PY
cp "${MIX:-$K/../../clear-explainer/scripts/mix.py}" mix.py; uv run -q --no-project --with soundfile python -I mix.py
ffmpeg -v error -y -i "$(find media -name pic.mp4 -newer morph.py | head -1)" -i assets/narration/film.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart film.mp4; ls -la film.mp4
