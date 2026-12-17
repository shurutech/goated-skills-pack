# Tiles a folder of frames into one picture, in number order.
# Run: uv run --no-project --with pillow python -I sheet.py <frames-dir> <out.png> [columns]
import glob, re, sys
from PIL import Image

src, dst, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 4
key = lambda f: [float(x) for x in re.findall(r'\d+(?:\.\d+)?', f.rsplit('/', 1)[-1].rsplit('.', 1)[0])]
frames = sorted(glob.glob(src + '/*.png') + glob.glob(src + '/*.jpg'), key=key)
assert frames, f'no frames in {src}'
w = 2000 // cols
h = w * 9 // 16
sheet = Image.new('RGB', (cols * w, -(-len(frames) // cols) * h))
for i, f in enumerate(frames):
    sheet.paste(Image.open(f).convert('RGB').resize((w - 6, h - 6)), (i % cols * w, i // cols * h))
sheet.save(dst)
print(len(frames), 'frames in', dst)
