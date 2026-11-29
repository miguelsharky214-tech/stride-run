# Builds the single-file pages.
#   src/motion.js            -> pasted into both pages at /*@@MOTION@@*/
#   src/world.js, runner.js  -> pasted into the game at /*@@WORLD@@*/ and /*@@RUNNER@@*/
#   src/config.js            -> pasted into every page at /*@@CONFIG@@*/ (Supabase keys, coupon promo settings)
#   src/assets/*.png         -> inlined as data URIs where @@ASSET:name.png@@ appears
#   src/assets/negros/*      -> copied to negros-assets/ and listed in negros.html (painted art for the preview)
# Usage: python3 build.py [output_dir]   (default: repo root)
import base64, json, pathlib, re, shutil, sys
root = pathlib.Path(__file__).parent
src = root / 'src'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root
out.mkdir(parents=True, exist_ok=True)
parts = {name: (src / f).read_text() for name, f in [('MOTION', 'motion.js'), ('WORLD', 'world.js'), ('RUNNER', 'runner.js'), ('CONFIG', 'config.js'), ('COUPONCARD', 'couponcard.js'), ('NEGROS', 'negros.js')] if (src / f).exists()}
for code in parts.values():
    assert '</script' not in code
def asset(m):
    data = (src / 'assets' / m.group(1)).read_bytes()
    return 'data:image/png;base64,' + base64.b64encode(data).decode()
pages = ['index.html', 'phone.html', 'coupon.html', 'staff.html']
for name in pages:
    html = (src / name).read_text()
    for key, code in parts.items():
        html = html.replace('/*@@%s@@*/' % key, code)
    html = re.sub(r'@@ASSET:([\w.\-]+)@@', asset, html)
    assert '@@' not in html.replace('@@MOTION@@', ''), 'unreplaced placeholder in ' + name
    (out / name).write_text(html)
    if name == 'index.html':   # the 60-second Negros route preview: the same game, started in preview mode
        # painted art for the preview lives next to it in negros-assets/ (loaded only by negros.html)
        art_src, art_out = src / 'assets' / 'negros', out / 'negros-assets'
        files = sorted(f.name for f in art_src.iterdir() if f.suffix in ('.png', '.jpg', '.webp')) if art_src.exists() else []
        if 'backdrop.png' in files and 'backdrop.jpg' in files: files.remove('backdrop.jpg')   # a regenerated backdrop wins
        art_out.mkdir(exist_ok=True)
        for f in files: shutil.copyfile(art_src / f, art_out / f)
        prev = html.replace('<head>', '<head>\n<script>window.SR_PREVIEW = "negros"; window.SR_NEGROS_ART = %s;</script>' % json.dumps(files), 1)
        prev = re.sub(r'<title>[^<]*</title>', '<title>Stride Run · Negros route preview</title>', prev, count=1)
        (out / 'negros.html').write_text(prev)
print('built', ', '.join(pages + ['negros.html']), '->', out)
