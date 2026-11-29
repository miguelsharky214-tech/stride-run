"""Prepare painted art (e.g. from ChatGPT) for the Negros preview.
Usage: python3 tools/prep_negros_art.py <folder with the 12 PNGs>
Trims transparent margins, removes faint halo pixels, scales each image to a web size, re-packs the runner
sheet so every frame shares one ground line and one body centre, crops the backdrop at its horizon, and
writes src/assets/negros/*.webp|jpg + art.json (backdrop horizon/centre, runner cell size in world units)."""
import json, pathlib, sys
import numpy as np
from PIL import Image

SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'assets' / 'negros'
OUT.mkdir(parents=True, exist_ok=True)
meta = {}

def clean(im):
    a = np.asarray(im.convert('RGBA')).copy()
    a[..., 3][a[..., 3] < 12] = 0
    return Image.fromarray(a, 'RGBA')

def trimmed(name):
    im = clean(Image.open(SRC / f'{name}.png'))
    a = np.asarray(im)[..., 3] > 24
    ys, xs = np.nonzero(a)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def save(im, name, max_w=None, max_h=None):
    s = min(1, (max_w or 1e9) / im.width, (max_h or 1e9) / im.height)
    if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', quality=88, method=6)
    print(f'{name}.webp', im.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')

# sprites: name -> (max width, max height)
for name, (mw, mh) in {'barricade': (512, None), 'gem': (192, None), 'carabao': (520, None), 'cane_a': (None, 640), 'cane_b': (None, 560),
                       'fence_post': (None, 360), 'fence_rail': (1024, None), 'grass_tuft': (288, None), 'broadleaf': (None, 384), 'shade_tree': (None, 720)}.items():
    if (SRC / f'{name}.png').exists(): save(trimmed(name), name, mw, mh)

# backdrop: find where the flat field starts (the horizon), keep a few rows below it, store the horizon fraction
if (SRC / 'backdrop.png').exists():
    bd = Image.open(SRC / 'backdrop.png').convert('RGB'); a = np.asarray(bd).astype(int)
    bright = a.mean(2).mean(1)
    lo = int(a.shape[0] * 0.45)
    hz = lo + int(np.argmax(np.diff(bright[lo:]) )) + 1          # the sharpest brightening row: dark tree line -> sunlit field
    keep = min(a.shape[0], hz + 14)
    bd = bd.crop((0, 0, bd.width, keep)); bd.save(OUT / 'backdrop.jpg', quality=86, optimize=True, progressive=True)
    mid = a[:hz, int(a.shape[1] * .35):int(a.shape[1] * .65)]
    land = ((mid[..., 1] > mid[..., 2] - 15) & (mid.sum(2) < 520)).mean(1) > 0.02
    peak = max(0, int(np.argmax(land)) - 30)                     # top of the volcano (with its cloud cap)
    meta['backdrop'] = {'hz': round(hz / keep, 4), 'cx': 0.51, 'peak': round(peak / keep, 4)}
    print('backdrop.jpg', bd.size, 'horizon row', hz)

# runner sheet: 4x2 cells -> common ground line and backpack-centred body, idle height = 1 world unit
if (SRC / 'runner_sheet.png').exists():
    sh = clean(Image.open(SRC / 'runner_sheet.png')); A = np.asarray(sh).astype(int)
    cw, ch = sh.width // 4, sh.height // 2
    frames = []
    for i in range(8):
        c = A[(i // 4) * ch:(i // 4 + 1) * ch, (i % 4) * cw:(i % 4 + 1) * cw]; a = c[..., 3] > 40
        ys, xs = np.nonzero(a)
        yel = (c[..., 0] > 200) & (c[..., 1] > 150) & (c[..., 2] < 90) & a
        cx = int(np.nonzero(yel)[1].mean()) if yel.any() else int(xs.mean())
        frames.append(dict(img=sh.crop(((i % 4) * cw, (i // 4) * ch, (i % 4 + 1) * cw, (i // 4 + 1) * ch)), x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max(), cx=cx))
    run_ground = max(f['y1'] for f in frames[:4])
    for i, f in enumerate(frames):        # run frames keep their own air time; the game lifts jumps itself
        f['ground'] = run_ground if i < 4 else f['y1']
    half = max(max(f['cx'] - f['x0'], f['x1'] - f['cx']) for f in frames) + 6
    top = max(f['ground'] - f['y0'] for f in frames) + 6
    CW, CH = 2 * half, top + 4
    out = Image.new('RGBA', (CW * 4, CH * 2), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        out.paste(f['img'], ((i % 4) * CW + half - f['cx'], (i // 4) * CH + top - f['ground']), f['img'])
    idle_h = frames[7]['ground'] - frames[7]['y0']
    meta['runner'] = {'cols': 4, 'rows': 2, 'h': round(CH / idle_h, 4), 'foot': round((CH - top) / CH, 4)}
    out.save(OUT / 'runner_sheet.webp', quality=90, method=6)
    print('runner_sheet.webp', out.size, 'cell', (CW, CH), meta['runner'])

(OUT / 'art.json').write_text(json.dumps(meta, indent=1))
