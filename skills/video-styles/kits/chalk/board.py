"""Draws board.png: a dark board with old wiped chalk on it. Run: uv run --no-project --with numpy --with pillow python board.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
r = np.random.default_rng(4); W, H = 1920, 1080
def cloud(x, y): return np.asarray(Image.fromarray((r.random((y, x)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), dtype=float) / 255 - .5
wipe = Image.new("L", (W * 2, H * 2)); d = ImageDraw.Draw(wipe)
for _ in range(26):  # the arcs a cloth leaves
    x, y, a = r.integers(-600, W * 2), r.integers(-400, H * 2), r.integers(500, 1700); d.arc([x, y, x + a * 1.6, y + a], int(r.integers(180, 230)), int(r.integers(300, 350)), fill=int(r.integers(40, 120)), width=int(r.integers(60, 150)))
wipe = np.asarray(wipe.filter(ImageFilter.GaussianBlur(26)).resize((W, H)), dtype=float) / 255
v = 13 * cloud(9, 5) + 7 * cloud(40, 22) + 26 * wipe + r.normal(0, 1.1, (H, W))
v -= 12 * (((np.mgrid[0:H, 0:W][0] / H - .5) ** 2 + (np.mgrid[0:H, 0:W][1] / W - .5) ** 2) * 2)
img = np.stack([27 + v * .92, 32 + v, 30 + v * .97], -1).clip(0, 255).astype('uint8')
Image.fromarray(img).quantize(64, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'board.png'), optimize=True)
